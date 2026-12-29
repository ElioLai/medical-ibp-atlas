"""Bundle the public teaching file separately from the private document viewer."""
from pathlib import Path
import re

project = Path(__file__).resolve().parents[1]
root = project.parent

def read(name):
    path = (project / name).resolve()
    if not path.is_relative_to(project):
        raise ValueError(path)
    return path.read_text('utf8')

def script(match):
    content = read(match[1])
    if '</script' in content.lower():
        raise ValueError('Closing script in ' + match[1])
    return '<script>\n' + content + '\n</script>'

def style(match):
    return '<style>\n' + read(match[1]) + '\n</style>'

html = re.sub(r'<script src="([^"]+)"></script>', script, read('index.html'))
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', style, html)
licenses = read('LICENSE') + '\n\n' + '\n\n'.join(
    read(p.relative_to(project)) for p in sorted((project/'vendor').glob('*.LICENSE.txt'))
)
html = html.replace('</body>', '<!--\n' + licenses.replace('--','—') + '\n-->\n</body>')
private = '<script src="有创压 Atlas 本机资料/index.js"></script>'
assert html.count('<!-- PRIVATE_INDEX -->') == 1
portable = html.replace('<!-- PRIVATE_INDEX -->','')
assert not re.search(r'window\.privateLibrary\s*=(?!=)',portable)
assert 'file:///' not in portable
assert not re.search(r'<script\s+src=', portable)
(project / 'IBP-Atlas.html').write_bytes(portable.encode('utf8'))
if (root / '有创压 Atlas 本机资料/index.js').is_file():
    (root / '有创压 Atlas.html').write_bytes(html.replace('<!-- PRIVATE_INDEX -->',private).encode('utf8'))
print('Built',len(portable),'characters')
