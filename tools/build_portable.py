"""Build a public, portable Windows app and a browser-only distribution.

Requires Windows with the .NET Framework C# compiler. The pinned Microsoft
WebView2 SDK is downloaded once on the build machine. No runtime is downloaded
by the resulting application. The private library is never an input.
"""
from argparse import ArgumentParser
from datetime import date
from hashlib import sha256
from io import BytesIO
import gzip
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile
from urllib.request import urlopen
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

from build import public_course, read
from portable_guard import LICENSES, check_course, check_text

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / 'tools' / 'desktop'
OUTPUT = ROOT / '离线分发'
CACHE = ROOT / '检查' / '便携版' / 'sdk'
SDK = '1.0.4402.50'
PACKAGE = 'microsoft.web.webview2'
URL = f'https://api.nuget.org/v3-flatcontainer/{PACKAGE}/{SDK}/{PACKAGE}.{SDK}.nupkg'
PACKAGE_SHA256 = 'ce932a5fc2e49a050839434eec3d31f8ff0b7cb8e2ffcc79cb541b256f4b1f2b'
COMPILER = Path(os.environ.get('WINDIR', r'C:\Windows')) / 'Microsoft.NET/Framework/v4.0.30319/csc.exe'
MANAGED = ('Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll')
EXE = 'IBP-Atlas.exe'
PAGE = 'IBP-Atlas.html'
ARCHIVE = 'IBP-Atlas-HTML.zip'
FILES = {EXE, PAGE, ARCHIVE}


def get_package(offline):
    cache = CACHE / f'Microsoft.Web.WebView2.{SDK}.nupkg'
    if CACHE.resolve() != CACHE or cache.is_symlink():
        raise ValueError('Unexpected SDK cache location')
    if cache.exists():
        contents = cache.read_bytes()
    else:
        if offline:
            raise FileNotFoundError('Missing offline SDK cache in ' + str(CACHE))
        with urlopen(URL, timeout=90) as response:
            contents = response.read()
    if sha256(contents).hexdigest() != PACKAGE_SHA256:
        raise ValueError('WebView2 SDK does not match the pinned NuGet package')
    if not cache.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(contents)
    return ZipFile(BytesIO(contents))


def app_icon(course):
    # Rasterize the actual favicon for Explorer. PyMuPDF is used at build time only.
    import fitz
    icons = []
    with fitz.open(stream=check_course(course.decode('utf8')), filetype='svg') as doc:
        page = doc[0]
        for size in (16, 32, 48, 64, 128, 256):
            matrix = fitz.Matrix(size / page.rect.width, size / page.rect.height)
            pixmap = page.get_pixmap(matrix=matrix, alpha=True)
            if (pixmap.width, pixmap.height) != (size, size):
                raise ValueError('Unexpected application icon dimensions')
            icons.append((size, pixmap.tobytes('png')))
    offset = 6 + 16 * len(icons)
    ico = bytearray(struct.pack('<HHH', 0, 1, len(icons)))
    for size, png in icons:
        ico.extend(struct.pack('<BBBBHHII', size % 256, size % 256, 0, 0, 1, 32, len(png), offset))
        offset += len(png)
    return bytes(ico) + b''.join(png for _, png in icons)


def make_resources(package, course, version):
    # Embed only named resources. Do not scan a working directory for files.
    licences = [read(name) for name in LICENSES]
    licences.append('Microsoft.Web.WebView2 ' + SDK)
    licences.extend(package.read(name).decode('utf-8-sig') for name in ('LICENSE.txt', 'NOTICE.txt'))
    panel = read('tools/desktop/desktop.js').replace('__VERSION__', version)
    panel = panel.replace('__NOTICES__', json.dumps('\n\n'.join(licences)))
    resources = {
        'sdk-version': SDK.encode('ascii'),
        PAGE: course,
        'desktop.js': panel.encode('utf8'),
    }
    for name in MANAGED:
        resources[name] = package.read('lib/net462/' + name)
    for arch in ('x64', 'x86', 'arm64'):
        resources[arch + '.loader'] = package.read(f'runtimes/win-{arch}/native/WebView2Loader.dll')
    return resources


def compile_exe(folder, resources, version):
    flags = [
        str(COMPILER), '/nologo', '/target:winexe', '/platform:anycpu', '/optimize+',
        '/codepage:65001', '/warnaserror+', '/utf8output', '/out:IBP-Atlas.exe',
        '/win32icon:ibp.ico', '/win32manifest:' + str(TOOLS / 'app.manifest'),
        '/reference:System.Windows.Forms.dll', '/reference:System.Drawing.dll',
    ]
    (folder / 'ibp.ico').write_bytes(app_icon(resources[PAGE]))
    for name, contents in resources.items():
        if name in MANAGED:
            (folder / name).write_bytes(contents)
            flags.append('/reference:' + name)
        compressed = gzip.compress(contents, compresslevel=9, mtime=0)
        (folder / (name + '.gz')).write_bytes(compressed)
        flags.append('/resource:' + name + '.gz,' + name)
    dt = date.fromisoformat(version[:10])
    (folder / 'Version.cs').write_text(
        f'[assembly: System.Reflection.AssemblyFileVersion("{dt.year}.{dt.month}.{dt.day}.0")]\n'
        f'[assembly: System.Reflection.AssemblyInformationalVersion("{version}")]\n', encoding='utf8')
    subprocess.run(flags + [str(TOOLS / 'IBPAtlas.cs'), 'Version.cs'], cwd=folder, check=True)


def version_for(course, day):
    digest = sha256(course + SDK.encode('ascii'))
    for name in ('desktop.js', 'app.manifest', 'IBPAtlas.cs', 'readme.txt'):
        source = read('tools/desktop/' + name)
        check_text(source, name)
        digest.update(source.encode('utf8'))
    return day.isoformat() + '-' + digest.hexdigest()[:8]


def browser_zip(course, version):
    notes = read('tools/desktop/readme.txt').replace('__VERSION__', version)
    output = BytesIO()
    day = date.fromisoformat(version[:10])
    with ZipFile(output, 'w') as web:
        for name, data in ((PAGE, course), ('README.txt', notes.replace('\n', '\r\n').encode('utf-8-sig'))):
            info = ZipInfo(name, (day.year, day.month, day.day, 0, 0, 0))
            web.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    return output.getvalue()


def check_locations():
    for path in (OUTPUT, TOOLS, CACHE, ROOT / PAGE):
        if path.resolve() != path:
            raise ValueError('Unexpected release path: ' + str(path))
    if OUTPUT.exists():
        for p in OUTPUT.iterdir():
            if p.is_symlink() or not p.is_file() or p.name not in FILES:
                raise ValueError('Move unrelated content out of the distribution folder: ' + p.name)


def check_payloads(exe, resources):
    if not exe.startswith(b'MZ'):
        raise ValueError('Not a Windows executable')
    for name, content in resources.items():
        compressed = gzip.compress(content, compresslevel=9, mtime=0)
        if exe.count(compressed) != 1:
            raise ValueError('Missing or duplicate resource: ' + name)


def publish(stage):
    """No partial copies on a failed compile or an EXE that is still open."""
    check_locations()
    OUTPUT.mkdir(exist_ok=True)
    (stage / 'public.html').write_bytes((stage / PAGE).read_bytes())
    files = [(stage / name, OUTPUT / name) for name in (EXE, ARCHIVE, PAGE)]
    files.append((stage / 'public.html', ROOT / PAGE))
    changed = []
    try:
        for source, dest in files:
            backup = stage / ('previous-' + source.name)
            if dest.exists():
                if dest.read_bytes() == source.read_bytes():
                    continue
                shutil.copyfile(dest, backup)
            source.replace(dest)
            changed.append((dest, backup))
    except OSError:
        for dest, backup in reversed(changed):
            if backup.exists():
                backup.replace(dest)
            else:
                dest.unlink()
        raise


def build(offline=False):
    check_locations()
    if not COMPILER.is_file():
        raise FileNotFoundError('Use a Windows build machine with .NET Framework 4.6.2 or later')
    course = public_course()
    version = version_for(course, date.today())
    with get_package(offline) as package:
        resources = make_resources(package, course, version)
    with tempfile.TemporaryDirectory(prefix='ibp-build-', dir=CACHE.parent) as tmp:
        stage = Path(tmp)
        compile_exe(stage, resources, version)
        check_payloads((stage / EXE).read_bytes(), resources)
        (stage / PAGE).write_bytes(course)
        (stage / ARCHIVE).write_bytes(browser_zip(course, version))
        with ZipFile(stage / ARCHIVE) as web:
            if web.namelist() != [PAGE, 'README.txt'] or web.testzip() or web.read(PAGE) != course:
                raise ValueError('Bad portable ZIP')
        publish(stage)
    print('IBP Atlas', version, OUTPUT)
    for name in sorted(FILES):
        print(f'{name}  {(OUTPUT / name).stat().st_size:,} bytes')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='Use the previously downloaded SDK only')
    build(**vars(parser.parse_args()))
