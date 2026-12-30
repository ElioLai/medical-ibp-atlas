"""Verify only isolated copies of a portable release. Never opens a normal user profile."""
from argparse import ArgumentParser
from contextlib import contextmanager
import csv
from datetime import date
import io
import json
import os
from pathlib import Path
import shutil
import socket
import struct
import subprocess
from tempfile import TemporaryDirectory
import time
from urllib.request import ProxyHandler, build_opener
from zipfile import ZipFile

from build import public_course, read
from build_portable import (
    ROOT, OUTPUT, FILES, PAGE, EXE, ARCHIVE, browser_zip, check_locations,
    check_payloads, compile_exe, get_package, make_resources, version_for,
)
from portable_guard import LICENSES, check_course, check_text

ORIGIN = 'https://ibp-atlas.invalid/'
MARKER = 'IBP-PRIVATE-模拟观察-731982'
VIEWPORT = {'width': 1440, 'height': 900}


def normalized_exe(data):
    """Framework csc changes the COFF timestamp and module GUID on every invocation."""
    raw = bytearray(data)
    pe = struct.unpack_from('<I', raw, 60)[0]
    assert raw[pe:pe+4] == b'PE\x00\x00'
    raw[pe+8:pe+12] = bytes(4)
    metadata = raw.index(b'BSJB\x01\x00\x01\x00')
    stream = raw.index(b'#GUID\x00', metadata, metadata + 256)
    offset, size = struct.unpack_from('<II', raw, stream - 8)
    assert size == 16 and metadata + offset + size <= len(raw)
    raw[metadata+offset:metadata+offset+size] = bytes(size)
    return raw


def negative_checks(course):
    # Synthetic test strings only. No private library is opened for this test.
    for payload in ('window.privateLibrary={}', '%PDF-1.7', 'deck.pptx', 'data:image/jpeg;base64,AAAA',
                    'http://127.0.0.1/fixture', r'X:\sample\fixture.txt', 'api_key="example-test-data"',
                    '<script src="https://example.org/a.js"></script>', '<img src="orphan.svg">'):
        try:
            if payload.startswith('<'):
                check_course(course.replace('</body>', payload + '</body>'))
            else:
                check_text(payload, 'synthetic input')
        except ValueError:
            pass
        else:
            raise AssertionError('Safety check missed a synthetic input')


def verify_files(folder):
    check_locations()
    assert {f.name for f in OUTPUT.iterdir()} == FILES
    course = public_course()
    assert (ROOT / PAGE).read_bytes() == (OUTPUT / PAGE).read_bytes() == course
    text = course.decode('utf8')
    negative_checks(text)
    for name in LICENSES:
        assert read(name).replace('--', '—') in text, name
    with ZipFile(OUTPUT / ARCHIVE) as archive:
        assert archive.namelist() == [PAGE, 'README.txt'] and not archive.testzip()
        assert not archive.comment and archive.read(PAGE) == course
        notes = archive.read('README.txt').decode('utf-8-sig')
    check_text(notes, 'README.txt')
    version = notes.splitlines()[0].split()[-1]
    assert version_for(course, date.fromisoformat(version[:10])) == version
    assert browser_zip(course, version) == (OUTPUT / ARCHIVE).read_bytes()
    exe = (OUTPUT / EXE).read_bytes()
    with get_package(offline=True) as sdk:
        resources = make_resources(sdk, course, version)
    check_payloads(exe, resources)
    # Compare the entire host to a new compilation, not only the named payloads.
    # This also rejects extra files, appended data, changed icons or unlisted code.
    compile_exe(folder, resources, version)
    assert normalized_exe(exe) == normalized_exe((folder / EXE).read_bytes())
    print('PASS', version, 'HTML, two ZIP entries, notices, 8 EXE resources, rebuilt host, privacy guards', flush=True)
    return course, version


def wait_for(test, description, timeout=15):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        result = test()
        if result:
            return result
        time.sleep(.1)
    raise AssertionError('Timeout: ' + description)


def windows(pid):
    import win32gui
    import win32process
    found = []
    def visit(hwnd, _):
        if win32process.GetWindowThreadProcessId(hwnd)[1] == pid and win32gui.IsWindowVisible(hwnd):
            found.append((hwnd, win32gui.GetClassName(hwnd), win32gui.GetWindowText(hwnd)))
    win32gui.EnumWindows(visit, None)
    return found


def close_host(pid):
    import win32gui
    import win32con
    for hwnd, kind, title in windows(pid):
        if kind.startswith('WindowsForms10.Window') and 'IBP Atlas' in title:
            # SC_CLOSE follows the same route as the title-bar X. A bare WM_CLOSE
            # is classified by WinForms as a task-manager termination request.
            win32gui.PostMessage(hwnd, win32con.WM_SYSCOMMAND, win32con.SC_CLOSE, 0)


@contextmanager
def host(pw, folder):
    import win32gui
    import win32con
    # Only this temporary copy has a loopback debugging endpoint and a disposable profile.
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    profile = folder.parent / 'WebView2 全新配置'
    address = f'127.0.0.1:{port}'
    env = dict(os.environ, LOCALAPPDATA=str(folder.parent / 'Local App Data'),
               WEBVIEW2_USER_DATA_FOLDER=str(profile),
               WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=(
                   f'--remote-debugging-port={port} --remote-debugging-address=127.0.0.1 '
                   '--mute-audio --no-proxy-server --disable-sync --disable-background-networking '
                   '--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost"'))
    urlopen = build_opener(ProxyHandler({})).open
    proc = subprocess.Popen([str(folder / 'IBP-Atlas.exe')], cwd=folder, env=env)
    try:
        deadline = time.monotonic() + 40
        while time.monotonic() < deadline and proc.poll() is None:
            if any(kind == '#32770' for _, kind, _ in windows(proc.pid)):
                raise RuntimeError('WebView2 host could not start')
            try:
                with urlopen(f'http://{address}/json/list', timeout=1) as res:
                    targets = json.load(res)
                if any(t.get('url','').startswith('https://ibp-atlas.invalid/') for t in targets):
                    break
            except OSError:
                pass
            time.sleep(.2)
        else:
            raise RuntimeError('Timed out waiting for the temporary desktop host')
        with urlopen(f'http://{address}/json/version', timeout=3) as res:
            ws = json.load(res)['webSocketDebuggerUrl']
        assert ws.startswith(f'ws://{address}/')
        browser = pw.chromium.connect_over_cdp(ws, timeout=20000)
        context = browser.contexts[0]
        p = context.pages[0] if context.pages else context.wait_for_event('page', timeout=15000)
        p.set_default_timeout(15000)
        p.wait_for_url(ORIGIN + '**')
        p.wait_for_selector('#portableButton')
        assert p.evaluate('!window.privateLibrary && !window.local && scene.webgl')
        assert profile.is_dir()
        assert (folder.parent / 'Local App Data' / 'IBP Atlas' / 'WebView2Loader').is_dir()
        # Keep native WebView2 download handling, independent of Playwright's CDP defaults.
        cdp = browser.new_browser_cdp_session()
        cdp.send('Browser.setDownloadBehavior', {'behavior': 'default'})
        assert p.is_visible('#world canvas')
        yield p, proc
        close_host(proc.pid)
        proc.wait(timeout=10)
        assert proc.returncode == 0, proc.returncode
    finally:
        if proc.poll() is None:
            close_host(proc.pid)
            for _ in range(12):
                if proc.poll() is not None:
                    break
                for hwnd, kind, _ in windows(proc.pid):
                    if kind == '#32770':
                        win32gui.PostMessage(hwnd, win32con.WM_COMMAND, win32con.IDCANCEL, 0)
                time.sleep(.25)
            if proc.poll() is None:
                proc.terminate()
                proc.wait(timeout=10)
        # Let WebView2 finish flushing the disposable profile.
        time.sleep(.75)


def dialog_for(proc, title):
    return wait_for(lambda: next((h for h, kind, t in windows(proc.pid)
                                if kind == '#32770' and t == title), None),
                    'native dialog ' + title, 25)


def picker(page, proc, selector, title, destination=None):
    """Only address dialogs belonging to the isolated copy. Never type globally."""
    import ctypes
    import win32con
    import win32gui
    page.click(selector, no_wait_after=True)
    dialog = dialog_for(proc, title)
    if destination is None:
        win32gui.PostMessage(dialog, win32con.WM_COMMAND, win32con.IDCANCEL, 0)
    else:
        assert destination.is_absolute() and destination.parent.is_dir() and not destination.exists()
        def filename_box():
            fields = []
            def visit(child, _):
                if (win32gui.GetClassName(child) == 'Edit' and win32gui.IsWindowVisible(child)
                        and win32gui.GetClassName(win32gui.GetParent(child)) == 'ComboBox'):
                    fields.append(child)
            win32gui.EnumChildWindows(dialog, visit, None)
            return fields[0] if len(fields) == 1 else None
        edit = wait_for(filename_box, 'unique filename field')
        name = str(destination)
        win32gui.SendMessage(edit, win32con.WM_SETTEXT, 0, name)
        buf = ctypes.create_unicode_buffer(len(name) + 8)
        win32gui.SendMessage(edit, win32con.WM_GETTEXT, len(buf), ctypes.addressof(buf))
        assert buf.value == name, 'The temporary filename did not reach the save dialog'
        win32gui.PostMessage(dialog, win32con.WM_COMMAND, win32con.IDOK, 0)
    wait_for(lambda: not win32gui.IsWindow(dialog), 'close ' + title)
    if destination is not None:
        wait_for(lambda: destination.is_file() and destination.stat().st_size, 'save ' + destination.name)


def cancel_exit(proc):
    import win32con
    import win32gui
    close_host(proc.pid)
    dialog = dialog_for(proc, 'IBP Atlas')
    assert win32gui.GetDlgItem(dialog, win32con.IDNO)
    win32gui.PostMessage(dialog, win32con.WM_COMMAND, win32con.IDNO, 0)
    wait_for(lambda: not win32gui.IsWindow(dialog), 'cancel exit')


def watch(page, origin):
    errors = []

    def request(r):
        if r.url.split('#')[0] != origin and not r.url.startswith(('data:', 'blob:')):
            errors.append(r.url[:120])

    page.on('request', request)
    page.on('requestfailed', lambda r: errors.append((r.url[:120], r.failure)))
    page.on('pageerror', lambda e: errors.append(str(e)[:250]))
    page.on('console', lambda msg: errors.append(msg.text[:180]) if msg.type == 'error' else None)
    return errors


def ready(p, desktop, fresh):
    p.wait_for_selector('#world canvas')
    if desktop:
        p.wait_for_selector('#portableButton')
    else:
        assert not p.locator('#portableButton').count()
    assert p.evaluate("""!navigator.onLine && !window.privateLibrary && !local && !folder &&
        scene.webgl && !document.querySelector('script[src],img,iframe,object') &&
        lessons.length===14 && comparisons.length===24 && investigations.length===8""")
    assert p.locator('#menu [data-lab]').count() == 14
    assert p.evaluate('!hasPendingPractice() && !records.length && !Object.keys(notes).length')
    if fresh:
        assert p.evaluate("""lesson.id==='chain' && level===0 && !Object.keys(answers).length &&
            surveyed.size===0 && design==='gel' && el('speed').value==='1' &&
            el('labels').getAttribute('aria-pressed')==='true' && !Object.keys(saved).length""")


def check_recovery(p):
    state = p.evaluate("""[lesson.id, level, countRight(), design, el('speed').value,
        el('labels').getAttribute('aria-pressed'), surveyed.has('zout'), result.trial?.key,
        params().operation, params().delay, settings.chain.pressure, settings.accuracy.hi,
        Object.keys(settings.accuracy.rows).length, el('workspace').classList.contains('closed')]""")
    assert state == ['emc', 2, 1, 'split', '2', 'false', True, 'esuLiquid', 1, 12, 147, 400, 0, True], state
    assert '100 W' in p.inner_text('#plotTitle')
    assert not p.evaluate("marker => JSON.stringify(localStorage).includes(marker)", MARKER)


def read_csv(page, selector, path, proc=None):
    if proc:
        picker(page, proc, selector, '导出 CSV', path)
    else:
        with page.expect_download() as result:
            page.click(selector)
        assert result.value.suggested_filename.endswith('.csv')
        result.value.save_as(path)
    data = path.read_bytes()
    assert data.startswith(b'\xef\xbb\xbf')
    return list(csv.reader(io.StringIO(data.decode('utf-8-sig'))))


def open_lab(p, name):
    if not p.is_visible('#menu'):
        p.click('#catalog')
    p.click(f'#menu [data-lab="{name}"]')
    wait_for(lambda: p.evaluate('name => lesson.id===name && currentTab==="lab"', name), name)
    assert p.locator('#depth button').count() == 4
    assert p.locator('#world canvas').count() == 1
    assert p.evaluate("!/(NaN|Infinity|undefined)/.test(el('lab').innerText)")


def change_slider(p, key, value):
    p.locator('#controls input[data-key="' + key + '"]').fill(str(value))
    assert p.evaluate('k => params()[k]', key) == value


def exercise(p, exports, proc=None):
    exports.mkdir()
    def export_csv(selector, filename):
        return read_csv(p, selector, exports / filename, proc)

    p.click('#sensorBar [data-design="split"]')
    assert p.evaluate("design==='split' && scene.mode()==='explode'")
    p.click('#sensorBar [data-study="bridge"]')
    assert '+3.000 mV' in p.inner_text('#probeDisplay')
    p.click('#studyContent [data-pair="Vp"]')
    assert '+3.001500 V' in p.inner_text('#probeDisplay')
    p.click('#close')
    p.click('#sensorBar [data-study="survey"]')
    p.fill('#surveyQuery', 'Zout')
    p.click('#studyContent [data-topic="zout"]')
    p.click('#studyContent [data-survey="read"]')
    survey = export_csv('#surveyExport', '教学清单.csv')
    assert len(survey) == 26 and any('Zout' in row[2] and row[-1] == '已读' for row in survey)
    p.click('#close')
    change_slider(p, 'pressure', 147)
    p.click('#caseBtn')
    p.click('#dialog [data-answer="1"]')
    assert p.evaluate("countRight()===1")
    p.click('#close')
    p.click('[data-tab="search"]')
    p.fill('#query', '除颤试验仪')
    p.locator('.hit').first.wait_for()
    p.click('[data-tab="rules"]')
    p.click('[data-rule="全部"]')
    assert p.locator('.compare').count() == 24
    p.click('[data-tab="quiz"]')
    quiz = export_csv('#quizCSV', '答题结果.csv')
    assert len(quiz) == 15 and quiz[1][3] == '正确'
    p.click('[data-tab="lab"]')
    p.wait_for_selector('#lab')
    for key in p.evaluate("lessons.map(l=>l.id)"):
        open_lab(p, key)
    open_lab(p, 'accuracy')
    p.click('[data-action="table"]')
    p.fill('#hi', '400')
    p.fill('#lo', '-60')
    p.fill('[data-index="8"][data-field="1"]', '1930')
    assert p.evaluate('hasPendingPractice()')
    points = export_csv('#saveTable', '逐点计算.csv')
    assert len(points) == 17 and points[7][2] == '400' and points[10][4] == '1930'
    wait_for(lambda: not p.evaluate('hasPendingPractice()'), 'point CSV receipt')
    p.click('#applyTable')
    assert p.evaluate('params().rows[8][1]===1930')
    open_lab(p, 'safety')
    assert p.evaluate("result.trial.key==='recovery' && scene.parts().includes('defibUnit')")
    p.click('#trialBar [data-station="dielectric"]')
    assert p.evaluate("scene.parts().includes('hipotUnit')")
    p.click('#graph [data-phase="2"]')
    p.click('#controls [data-key="breakdown"][data-opt="1"]')
    assert '中止' in p.inner_text('#trialState')
    open_lab(p, 'emc')
    p.click('#graph [data-phase="1"]')
    assert '3 / 5' in p.inner_text('#trialState')
    p.click('#controls [data-key="operation"][data-opt="1"]')
    p.click('#controls [data-key="isolation"][data-opt="1"]')
    assert p.evaluate("result.trial.key==='esuLiquid' && !scene.parts().includes('signalBox')")
    change_slider(p, 'delay', 12)
    p.click('#depth button:nth-child(3)')
    p.select_option('#speed', value='2')
    p.click('#labels')
    p.click('#catalog')
    p.click('#record')
    p.fill('#referenceVal', '=1+2')
    p.fill('#observed', '100 mmHg')
    p.fill('#memo', MARKER + ', "ABC"\n第二行')
    p.click('#saveRec')
    assert p.evaluate('hasPendingPractice()')
    if proc:
        cancel_exit(proc)
        picker(p, proc, '#exportRec', '导出 CSV')
        assert p.evaluate('hasPendingPractice()')
    records = export_csv('#exportRec', '实验记录.csv')
    assert len(records) == 2 and records[1][4] == "'=1+2" and MARKER in records[1][6]
    wait_for(lambda: not p.evaluate('hasPendingPractice()'), 'record CSV receipt')
    p.click('#close')
    store = p.evaluate('JSON.stringify(localStorage)')
    assert MARKER not in store and '1930' not in store and not '"rows"' in store
    assert len(list(exports.glob('*.csv'))) == 4
    print('PASS 14 lessons, bridge, survey, search, rules, 3D stations, quiz, 4 CSV exports', flush=True)


@contextmanager
def offline_browser(pw, profile, channel, html):
    context = pw.chromium.launch_persistent_context(
        user_data_dir=str(profile), channel=channel, headless=True, offline=True,
        viewport=VIEWPORT, accept_downloads=True, downloads_path=str(profile.parent / 'Downloads'),
        args=['--disable-background-networking', '--disable-sync', '--mute-audio',
              '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'])
    try:
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = watch(page, html.as_uri())
        page.goto(html.as_uri())
        yield page
        assert not errors, errors
    finally:
        context.close()


def verify_browser(pw, folder, channel):
    incoming = folder / '只含课程 #1'
    incoming.mkdir(parents=True)
    html = incoming / PAGE
    if channel == 'msedge':
        with ZipFile(OUTPUT / ARCHIVE) as archive:
            html.write_bytes(archive.read(PAGE))
    else:
        shutil.copyfile(OUTPUT / PAGE, html)
    profile = folder / '浏览器初始配置'
    assert not profile.exists()
    with offline_browser(pw, profile, channel, html) as p:
        ready(p, desktop=False, fresh=True)
        exercise(p, folder / '导出')
    with offline_browser(pw, profile, channel, html) as p:
        ready(p, desktop=False, fresh=False)
        check_recovery(p)
        # Exercise corrupt/obsolete storage without touching the user's browser.
        p.evaluate("""localStorage.setItem(storageKey,JSON.stringify({
            lesson:'accuracy',answers:{chain:99},speed:'bad',level:8,settings:{
            accuracy:{point:1.5,rows:{8:{1:1930}},hi:-1},chain:{steady:90,pressure:-500},
            emc:{event:90,operation:7},safety:{test:-1}}}))""")
        p.reload()
        p.wait_for_selector('#world canvas')
        assert p.evaluate("""lesson.id==='accuracy' && params().point===9 && params().hi===300 &&
            Object.keys(params().rows).length===0 && settings.chain.pressure===100 &&
            settings.emc.event===1 && settings.safety.test===0 && level===0 && !Object.keys(answers).length""")
    assert html.read_bytes() == (OUTPUT / PAGE).read_bytes()
    assert list(incoming.iterdir()) == [html]
    print('PASS', channel, 'offline first open, new process recovery, invalid preferences, zero network', flush=True)


def verify_desktop(pw, folder, course, version):
    incoming = folder / '单文件程序'
    incoming.mkdir(parents=True)
    shutil.copyfile(OUTPUT / EXE, incoming / EXE)
    shared = folder / '收件人' / 'IBP Atlas 分享.html'
    shared.parent.mkdir()
    with host(pw, incoming) as (p, proc):
        errors = watch(p, ORIGIN)
        p.context.set_offline(True)
        ready(p, desktop=True, fresh=True)
        # Interception at the virtual origin must work even after a forced network outage.
        p.reload()
        ready(p, desktop=True, fresh=False)
        p.set_viewport_size(VIEWPORT)
        exercise(p, folder / '本机导出', proc)
        p.click('#portableButton')
        assert version in p.inner_text('#offlineVersion')
        assert '更新说明' in p.inner_text('#portableCard')
        assert 'Microsoft.Web.WebView2' in p.text_content('#portableCard pre')
        for width in (1440, 1191, 1061, 1024, 820, 720, 660):
            p.set_viewport_size({'width': width, 'height': 760})
            assert p.evaluate("""['header','#dialogBody'].every(s=>{
              const node=document.querySelector(s)
              return node.scrollWidth<=node.clientWidth+1
            }) && el('portableButton').getBoundingClientRect().width>0"""), width
        p.set_viewport_size(VIEWPORT)
        picker(p, proc, '#saveOfflineHtml', '另存单文件网页', shared)
        assert shared.read_bytes() == course and MARKER.encode() not in shared.read_bytes()
        p.click('#close')
        assert not errors, errors
    assert list(incoming.iterdir()) == [incoming / EXE]
    # The app's stable origin/profile survives replacing or moving the executable.
    moved = folder / '另一个文件夹'
    moved.mkdir()
    shutil.copyfile(incoming / EXE, moved / EXE)
    with host(pw, moved) as (p, _):
        p.context.set_offline(True)
        ready(p, desktop=True, fresh=False)
        check_recovery(p)
    print('PASS WebView2: offline load, save dialogs, close guard, cancelled CSV, progress after move', flush=True)
    with offline_browser(pw, folder / '收件人全新配置', 'msedge', shared) as recipient:
        ready(recipient, desktop=False, fresh=True)
        assert recipient.evaluate("settings.chain.pressure===100 && settings.accuracy.hi===300")
    print('PASS shared page identical to the build and clean in a fresh offline profile', flush=True)


def verify_fallback(folder):
    """Simulate a missing runtime without uninstalling anything or opening the default browser."""
    import win32con
    import win32gui
    folder.mkdir()
    empty = folder / 'Empty runtime'
    empty.mkdir()
    shutil.copyfile(OUTPUT / EXE, folder / EXE)
    env = dict(os.environ, LOCALAPPDATA=str(folder / 'App Data'),
               WEBVIEW2_USER_DATA_FOLDER=str(folder / 'Unused profile'),
               WEBVIEW2_BROWSER_EXECUTABLE_FOLDER=str(empty),
               WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--disable-background-networking --no-proxy-server '
               '--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost"')
    proc = subprocess.Popen([str(folder / EXE)], cwd=folder, env=env)
    try:
        dialog = dialog_for(proc, 'IBP Atlas')
        assert win32gui.GetDlgItem(dialog, win32con.IDYES)
        assert win32gui.GetDlgItem(dialog, win32con.IDNO)
        win32gui.PostMessage(dialog, win32con.WM_COMMAND, win32con.IDNO, 0)
        assert proc.wait(timeout=10) == 0
        assert not list(empty.iterdir())
        print('PASS missing WebView2 offers the offline browser alternative and respects No', flush=True)
    finally:
        if proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=10)


def main():
    parser = ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--files-only', action='store_true', help='Inspect and recompile without launching apps')
    group.add_argument('--desktop-only', action='store_true', help='Test EXE and sharing after the file checks')
    group.add_argument('--browser-only', action='store_true', help='Test only the HTML/ZIP after the file checks')
    parser.add_argument('--chrome', action='store_true', help='Also run the HTML tests in installed Chrome')
    options = parser.parse_args()
    if not __debug__:
        raise RuntimeError('Run this verifier without Python -O')
    with TemporaryDirectory(prefix='IBP verification ') as tmp:
        folder = Path(tmp)
        compiled = folder / '重建'
        compiled.mkdir()
        course, version = verify_files(compiled)
        if options.files_only:
            return
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            if not options.desktop_only:
                verify_browser(pw, folder / 'Edge', 'msedge')
                if options.chrome:
                    verify_browser(pw, folder / 'Chrome', 'chrome')
            if not options.browser_only:
                verify_desktop(pw, folder / 'WebView', course, version)
                verify_fallback(folder / 'No runtime')
    print('PASS requested checks completed. Temporary profiles removed.', flush=True)


if __name__ == '__main__':
    main()
