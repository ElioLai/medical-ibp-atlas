"""Check the two public entry points without the optional local reference library."""
import argparse
import csv
import io
from pathlib import Path
import re
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SINGLE = ROOT / "IBP-Atlas.html"


def wait_until(page, expression, arg=None):
    # Poll from the test driver. Playwright's in-page wait_for_function
    # re-evaluates the predicate on later frames, which requires unsafe-eval.
    deadline = time.monotonic() + 10
    while time.monotonic() < deadline:
        if page.evaluate(expression, arg):
            return
        page.wait_for_timeout(40)
    raise AssertionError(f"Timed out waiting for {expression} ({arg!r})")


def inspect_bundle():
    bundle = SINGLE.read_text(encoding="utf-8")
    for pattern in (
        r"window\.privateLibrary\s*=(?!=)",
        r"file:///",
        r"<script\s+src=",
        r"data:(application/pdf|image/(png|jpeg|webp))",
        r"data-photo=|openPhotos\b|IMG_\d{6}",
    ):
        assert not re.search(pattern, bundle, re.I), f"Unexpected resource: {pattern}"
    for notice in [ROOT / "LICENSE", *sorted((ROOT / "vendor").glob("*.LICENSE.txt"))]:
        assert notice.read_text(encoding="utf-8").replace("--", "—") in bundle, notice


def study_checks(page, paint):
    def press(selector):
        page.click('#studyContent ' + selector)

    def tab(name):
        page.click(f'#studyNav [data-study="{name}"]')
        paint()
        assert not re.search(r"NaN|Infinity|undefined", page.inner_text("#studyContent"))

    def reading(value):
        assert value in page.inner_text('#probeDisplay'), page.inner_text('#probeDisplay')

    def choose(name, value):
        press(f'[data-opt="{name}"][data-val="{value}"]')

    def pair(key):
        press(f'[data-pair="{key}"]')

    def record():
        press('[data-command="capture"]')

    def result(text):
        assert text in page.inner_text('#captureResult'), page.inner_text('#captureResult')

    reading('+3.000 mV')
    choose('shape',1)
    pair('Vp')
    reading('+3.001500 V')
    pair('Vn')
    reading('+2.998500 V')
    press('[data-terminal="sp"]')
    press('[data-terminal="sn"]')
    reading('+3.000 mV')
    press('[data-command="swap"]')
    reading('-3.000 mV')
    choose('pressure',0)
    reading('0.000 mV')
    press('[data-command="reset"]')
    tab('wiring')
    choose('fault',1)
    reading('-3.000 mV')
    for wire in [2,3]:
        choose('fault',wire)
        reading('无有效读数')
    choose('fault',0)
    press('[data-command="pinout"]')
    for key,txt in [('npc','同号'),('mr','屏蔽'),('pad','+E'),('amp','定位标记')]:
        choose('connector',key)
        assert txt in page.inner_text('.connectorExample')
    tab('meters')
    press('button[data-contact="s1"]')
    record()
    assert '先断开' in page.inner_text('#probeRecord')
    press('button[data-contact="s1"]')
    reading('+9.000000 V')
    record()
    pair('V2')
    record()
    result('2000 Ω')
    press('.studySources [data-doc="s"][data-page="17"]')
    page.click('#resumeStudy')
    result('2000 Ω')
    choose('task',1)
    reading('+3.0000 mV')
    record()
    press('button[data-contact="s2"]')
    reading('+2.3077 mV')
    record()
    result('300 Ω')
    choose('task',2)
    assert not page.locator('#studyContent [data-terminal="sn"]').count()
    record()
    pair('Vy')
    record()
    result('1.020')
    choose('task',3)
    press('[data-command="swap"]')
    record()
    assert '极性相反' in page.inner_text('#probeRecord')
    pair('V3')
    record()
    result('+10.00 mmHg')
    tab('survey')
    assert page.locator('#surveyList [data-topic]').count()==25
    page.select_option('#surveyFilter','old')
    assert page.locator('#surveyList [data-topic]').count()==2
    page.select_option('#surveyFilter','current')
    assert page.locator('#surveyList [data-topic]').count()==23
    page.fill('#surveyQuery','Zout')
    press('[data-topic="zout"]')
    press('[data-survey="read"]')
    with page.expect_download() as d:
        press('#surveyExport')
    rows=list(csv.reader(io.StringIO(d.value.path().read_text('utf-8-sig'))))
    assert len(rows)==26 and len({len(row) for row in rows})==1
    assert any('Zout' in row[2] and 'Vo' in row[8] and row[-1]=='已读' for row in rows)
    press('[data-survey="exercise"]')
    assert page.evaluate("benchState.test.task")==1
    tab('survey')
    assert 'Zout' in page.inner_text('#surveyDetail h3')
    for width in (1024,820,390,360,320):
        page.set_viewport_size({'width':width,'height':810})
        for name in ('specs','principle','wiring','meters','survey'):
            tab(name)
            over=page.evaluate("el('dialogBody').scrollWidth-el('dialogBody').clientWidth")
            assert over<=1,(width,name,over)
        if width<700:
            page.select_option('#surveyMobile','phase')
            assert '相位偏移' in page.inner_text('#surveyDetail h3')
    page.set_viewport_size({'width':1440,'height':900})
    print('Verified probes, connections, recording practice, export and five viewport widths.', flush=True)


def station_checks(page, entry, paint, snap):
    def jump(path, key):
        page.goto(entry.as_uri() + "#lab/" + path)
        wait_until(page, "key=>result?.trial?.key===key", arg=key)
        paint()
        assert page.locator("#world canvas").count()==1
        assert page.locator("#trialBar [aria-pressed=true]").count()==1
        assert page.locator("#graph [data-phase]").count()==4
        assert page.evaluate("result.trial.parts.every(k=>scene.parts().includes(k)&&stationParts[k])")
        assert page.evaluate("!el('trialBar').hidden && el('sensorBar').hidden")
        assert not re.search(r"NaN|Infinity|undefined",page.inner_text("#lab"))

    def stage(i):
        page.click(f'#graph [data-phase="{i}"]')
        paint()
        assert page.evaluate("stationFrame(result.trial,playProgress).stage")==i
        assert not page.evaluate("playing")

    def choose(key, value):
        page.click(f'#controls [data-key="{key}"][data-opt="{value}"]')
        paint()

    def pixels():
        # Compare the renderer alone. DOM labels, buttons and captions must not produce a false positive.
        return page.locator("#world canvas").screenshot(
            style="#pins,#trialLive,#sceneNote,#viewTools,#zoomTools{visibility:hidden!important}"
        )

    scenarios=[
        ("safety/defib/monitor","recovery","eventScope",1),
        ("safety/defib/cable","leadTest","foilLead",1),
        ("safety/defib/sensor","sensorTest","defibUnit",1),
        ("safety/leakage/single","liquid","analyzer",2),
        ("safety/leakage/dome","domeLeak","ibpTest",2),
        ("safety/leakage/whole","wholeLeak","testMonitor",2),
        ("safety/dielectric","hipot","rainHead",1),
        ("safety/overpressure","hydraulic","hydraulicSource",1),
        ("safety/membrane","bubble","bath",2),
        ("emc/esu/box","esuBox","signalBox",1),
        ("emc/esu/saline","esuLiquid","pencil",1),
        ("emc/esd","static","esdGun",1),
        ("emc/rf","field","antenna",1),
        ("emc/eft/power","eftPower","burstGen",1),
        ("emc/eft/long","eftClamp","burstClamp",1),
        ("emc/cs/power","csPower","cdn",1)
    ]
    captures={'recovery':'defib','hipot':'dielectric','esuBox':'electrosurgery'}
    for path,key,part,step in scenarios:
        jump(path,key)
        assert page.locator(f'#partList [data-part="{part}"]').count()==1
        if key=='bubble':
            choose('bubbles',1)
        before=pixels()
        stage(step)
        exposed=pixels()
        assert before!=exposed, (key,"unchanged WebGL canvas")
        if key in captures:
            snap(captures[key])
        if key=='esuBox':
            assert "3 / 5" in page.inner_text('#trialState')
            choose("operation",1)
            assert '100 W' in page.inner_text('#plotTitle')
            assert exposed!=pixels()
            choose("isolation",1)
            assert page.evaluate("result.trial.key==='esuLiquid' && !scene.parts().includes('signalBox')")
            assert page.evaluate("stationFrame(result.trial,playProgress).stage===1")
            choose("isolation",0)
            choose("operation",0)
        if key=='hipot':
            stage(2)
            assert exposed!=pixels()
            choose('breakdown',1)
            assert page.locator('#controls [data-key="drift"]').count()==0
            assert '中止' in page.inner_text('#trialState')
            choose('breakdown',0)
        stage(3)
        assert exposed!=pixels(),(key,'result not visible')
        page.click(f'#partList [data-part="{part}"]')
        paint()
        assert page.evaluate("selectedPart")==part
        assert page.evaluate("playProgress===1")
        assert page.locator("#partCard [data-view]").count()==0
        page.click('#unfocus')
        assert page.evaluate("!selectedPart && playProgress===1")
    choose("port",1)
    assert page.evaluate("result.trial.key==='csExempt'&&!scene.parts().includes('cdn')")
    jump('safety/defib/sensor','sensorTest')
    choose('warning',1)
    assert page.evaluate("result.trial.key==='exception'&&!scene.parts().includes('defibUnit')")
    choose('target',1)
    assert page.evaluate("result.trial.key==='leadTest'&&scene.parts().includes('defibUnit')")
    page.click('[data-station="dielectric"]')
    assert page.evaluate("result.trial.key==='hipot'")
    page.click('#reset')
    assert page.evaluate("result.trial.key==='hipot'")
    jump('emc/esu/box','esuBox')
    page.click('#trialToggle')
    wait_until(page, "playing && playProgress > .025")
    page.click('#trialToggle')
    paused=page.evaluate("playProgress")
    assert not page.evaluate("playing")
    page.click('#play')
    wait_until(page, "n=>playProgress>n", arg=paused)
    page.locator("#stationScrub").evaluate(
        "e=>{e.value=990;e.dispatchEvent(new Event('input',{bubbles:true}))}"
    )
    assert page.evaluate("!playing && playProgress===.99")
    page.click('#play')
    wait_until(page, "!playing&&playProgress===1")
    assert '重播' in page.inner_text('#play')
    page.click('#play')
    wait_until(page, "playing&&playProgress<.25")
    stage(2)
    page.click('#record')
    page.click('#saveRec')
    assert '切割' in page.inner_text('#dialog')
    page.click('#close')
    for width in (1280,1024,820,390,360,320):
        page.set_viewport_size({'width':width,'height':720})
        for path,key in [('safety/dielectric','hipot'),('emc/esu/saline','esuLiquid')]:
            jump(path,key)
            stage(1)
            assert page.evaluate("""['trialBar','worktop','guide','graph'].every(k=>
                el(k).scrollWidth<=el(k).clientWidth+1)"""),(width,key)
            assert page.evaluate("""el('stationDetail').getBoundingClientRect().bottom<=
                el('chartBox').getBoundingClientRect().bottom+2"""),(width,key,'clipped caption')
    page.set_viewport_size({'width':1440,'height':900})
    page.goto(entry.as_uri()+'#lab/chain')
    wait_until(page, "lesson.id==='chain'")
    page.click('#modelGuide')
    assert page.evaluate("selectedPart==='source' && !result.trial")
    print('Verified 18 configurations, changed WebGL frames on 16 active setups, playback, replays and sizing.',flush=True)


def check(browser, entry, screenshots):
    context = browser.new_context(offline=True, viewport={"width": 1440, "height": 900})
    errors = []
    page = context.new_page()
    page.set_default_timeout(10000)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("requestfailed", lambda req: errors.append(req.url))
    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
    page.on("console", lambda msg: errors.append(msg.text[:160]) if msg.type == "error" else None)

    def paint():
        page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not errors, errors

    def snap(name):
        if screenshots:
            (ROOT / "docs").mkdir(exist_ok=True)
            page.screenshot(path=ROOT / "docs" / (name + ".png"))

    def search_model(term, key, group='三维模型'):
        page.click('[data-tab="search"]')
        page.select_option("#sourceGroup", label=group)
        page.fill("#query", term)
        best = page.locator(".hit button").first
        assert best.get_attribute("data-lab").endswith("/" + key)
        best.click()
        wait_until(page, "k => currentTab === 'lab' && selectedPart === k", arg=key)
        assert page.locator("#sceneNote [data-angle]").count() == 3
        assert page.locator("#partCard img, [data-photo]").count() == 0
        paint()

    try:
        page.goto(entry.as_uri() + "#lab/chain")
        page.wait_for_selector("#world canvas")
        assert page.evaluate("!window.privateLibrary && scene.webgl && lessons.length===14")
        assert page.evaluate("comparisons.length===24 && investigations.length===8")
        paint()
        snap("lab")
        page.click('[data-view="explode"]')
        paint()
        assert page.evaluate("design==='gel' && scene.mode()==='explode'")
        snap("section")
        page.click('#chipZoom')
        paint()
        assert page.evaluate("scene.mode()==='chip' && selectedPart==='die'")
        snap('chip')
        for pressure, output in [('-30','-0.900 mV'),('0','0.000 mV'),('100','3.000 mV')]:
            page.click(f'#sceneNote [data-press="{pressure}"]')
            assert output in page.inner_text('#readout')
            assert page.evaluate("params().steady===1")
            page.click('#sceneNote [data-study="principle"]')
            assert output in page.inner_text('#probeDisplay')
            page.click('#close')
        page.click('#controls [data-key="steady"][data-opt="0"]')
        page.click('#viewSwitch [data-view="explode"]')
        for part in ["channel","gel","die","vent","cable"]:
            page.click(f'#partList [data-part="{part}"]')
            assert page.evaluate("selectedPart")==part
            assert page.locator("#partCard img").count()==0
        page.click('#sensorBar [data-design="split"]')
        paint()
        snap("model")
        page.click('#sensorBar [data-study="specs"]')
        assert '10 000 V DC' in page.inner_text('.specTable')
        assert 'CPJ840J6' in page.inner_text('.specTable')
        page.click('#studyContent [data-design="gel"]')
        assert page.evaluate("design==='gel' && !el('dialog').open")
        page.click('#sensorBar [data-study="bridge"]')
        paint()
        snap('bridge')
        study_checks(page, paint)
        page.click('#close')
        search_model("绝缘凝胶", "gel")
        page.click('[data-tab="search"]')
        page.select_option('#sourceGroup',label="记录清单")
        page.fill('#query','5.3.3.2')
        best=page.locator('.hit').first
        assert '第 0 页' not in best.inner_text()
        best.locator('button').click()
        page.wait_for_selector('#surveyDetail h3')
        assert "Zout" in page.inner_text('#surveyDetail h3')
        page.click('#close')
        for key in page.evaluate("lessons.map(lesson => lesson.id)"):
            page.goto(entry.as_uri() + "#lab/" + key)
            wait_until(page, "k => lesson.id === k", arg=key)
            assert page.locator("#depth button").count() == 4
            assert page.locator("#world canvas").count() == 1
            assert page.locator("#lab img").count() == 0
            assert not re.search(r"NaN|Infinity", page.inner_text("#lab"))
            paint()
        station_checks(page, entry, paint, snap)
        for term,key in [('高频电刀','esuUnit'),('电气耐压仪','hipotUnit'),('除颤试验仪','defibUnit'),('电容耦合夹','burstClamp')]:
            search_model(term,key,'三维试验台')
        search_model("感压组件", "pad")
        for angle in ("front", "side", "back"):
            page.click(f'[data-angle="{angle}"]')
            paint()
        page.click('#sceneNote [data-part]')
        assert page.evaluate("selectedPart === 'cable'")
        search_model("oscilloscope", "scope")
        search_model("电桥测试工装", "jig")
        page.click('[data-tab="rules"]')
        page.click('[data-rule="全部"]')
        assert page.locator(".compare").count() == 24
        page.click('[data-tab="quiz"]')
        page.click('[data-qa="chain"] [data-answer="1"]')
        page.reload()
        page.wait_for_selector(".quizGrid")
        assert page.evaluate("countRight()===1")
        for width in (1024, 820, 390, 360):
            page.set_viewport_size({"width": width, "height": 800})
            page.goto(entry.as_uri() + "#lab/chain/pad")
            page.wait_for_selector('#sceneNote [data-angle="back"]')
            page.click('#sceneNote [data-angle="back"]')
            assert page.evaluate("el('sceneNote').getBoundingClientRect().right < el('zoomTools').getBoundingClientRect().left")
            paint()
        print(entry.name, "passed offline", flush=True)
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--screenshots", action="store_true", help="Update model-only README previews")
    parser.add_argument("--channel", help="Use an installed browser, for example msedge")
    args = parser.parse_args()
    inspect_bundle()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, channel=args.channel)
        try:
            check(browser, SINGLE, args.screenshots)
            check(browser, ROOT / "index.html", False)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
