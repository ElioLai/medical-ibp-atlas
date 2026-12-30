"""Render one source tree as a public lesson or a local reference viewer."""
from pathlib import Path
import re

from portable_guard import ASSETS, LICENSES, POLICY_TAG, check_course

project = Path(__file__).resolve().parents[1]
root = project.parent
MARKER = '<!-- PRIVATE_INDEX -->'


def read(name):
    path = project / name
    if path.resolve() != path or not path.is_relative_to(project):
        raise ValueError('Unexpected input path: ' + str(name))
    return path.read_text('utf8')


def bundle():
    used = set()

    def inline(match):
        kind, name = ('script', match[1]) if match[1] else ('style', match[2])
        if name not in ASSETS or name in used:
            raise ValueError('Unexpected or duplicate lesson asset: ' + name)
        used.add(name)
        content = read(name)
        if '</' + kind in content.lower():
            raise ValueError('Closing tag in ' + name)
        return f'<{kind}>\n{content}\n</{kind}>'

    html = re.sub(r'<script src="([^"]+)"></script>|<link rel="stylesheet" href="([^"]+)">',
                  inline, read('index.html'))
    if used != ASSETS or html.count(MARKER) != 1 or html.count('</body>') != 1:
        raise ValueError(f'Unexpected lesson layout or missing assets: {ASSETS - used}')
    licenses = '\n\n'.join(read(name) for name in LICENSES)
    return html.replace('</body>', '<!--\n' + licenses.replace('--', '—') + '\n-->\n</body>')


def public_course(html=None):
    """No local viewer or document directory is consulted by this entry point."""
    public = (bundle() if html is None else html).replace(MARKER, '')
    charset = '<meta charset="utf-8">'
    public = public.replace(charset, charset + '\n' + POLICY_TAG)
    check_course(public)
    return public.encode('utf8')


if __name__ == '__main__':
    html = bundle()
    course = public_course(html)
    (project / 'IBP-Atlas.html').write_bytes(course)
    if (root / '有创压 Atlas 本机资料/index.js').is_file():
        private = '<script src="有创压 Atlas 本机资料/index.js" data-pages="有创压 Atlas 本机资料/原页/"></script>'
        (root / '有创压 Atlas.html').write_bytes(html.replace(MARKER, private).encode('utf8'))
    print('Built', len(course), 'bytes')
