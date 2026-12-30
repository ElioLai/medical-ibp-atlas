"""Safety checks for public lessons. There is no recursive asset discovery."""
from html.parser import HTMLParser
import re
from urllib.parse import unquote
from xml.etree import ElementTree

ASSETS = frozenset("""
    style.css library.css transducers.css stations.css vendor/three.min.js vendor/emc-atlas.js
    models/kit.js models/instruments.js models/transducer.js models/chip.js models/gel.js
    models/bench.js models/station-kit.js models/defib.js models/safety-meters.js
    models/safety-apparatus.js models/electrosurgery.js models/emc-surfaces.js
    models/port-immunity.js models/safety.js
    station-ui.js scene.js courses.js math.js safety-labs.js experiments.js charts.js
    rules.js library.js practice.js cases.js bridge.js compare.js circuit.js wiring-draw.js
    wiring.js survey-data.js survey.js transducers.js app.js
""".split())
LICENSES = ('LICENSE', 'vendor/alarm-atlas.LICENSE.txt', 'vendor/defib-atlas.LICENSE.txt',
            'vendor/emc-atlas.LICENSE.txt', 'vendor/three.LICENSE.txt')

# Applied to the public single file before any script or style, including when
# opened directly from disk. User-initiated navigation to references still works.
POLICY = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
          "img-src data: blob:; media-src blob:; connect-src 'none'; "
          "object-src 'none'; base-uri 'none'; form-action 'none'")
POLICY_TAG = f'<meta http-equiv="Content-Security-Policy" content="{POLICY}">'

# The course links to two manufacturers' public manuals. Neither file is embedded.
PUBLIC_MANUALS = (
    'https://www.digitimer.com/wp-content/uploads/2019/10/NL108A-Pressure-Amplifier.pdf#page=1',
    'https://www.documents.philips.com/assets/Instruction%20for%20Use/20210714/'
    '80d8544b18344c1da98fad6500f4166e.pdf#page=388',
)
BLOCKED = {
    'local reference library': r'PRIVATE_INDEX|privateLibrary[\'"\]]*\s*=(?!=)|有创压 Atlas 本机资料|'
                               r'\b(?:index|search)\.js\b|data-pages\s*=|[/\\]原页[/\\]',
    'local path or network': r'file:/{2}|(?<![a-z\d+.-])[a-z]:[\\/]|'
                             r'(?<![\w.])(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))'
                             r'(?:\.\d{1,3}){2,3}(?![\w.])|https?://localhost\b',
    'private identifier': r'wxid_|[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|IMG_\d{6}|data-photo=|openPhotos\b|'
                          r'(?<!\d)1[3-9]\d{9}(?!\d)',
    'secret': r'-----BEGIN [\w ]*PRIVATE KEY|github_pat_|gh[pousr]_\w{20,}|sk-[\w-]{24,}|'
              r'(?:api[_-]?key|secret|password|access_token)\s*[:=]\s*["\'][^"\']{5,}',
    'document or archive': r'%PDF-|JVBERi0|UEsDBB|0M8R4KGx|PK\x03\x04|'
                           r'\.(?:pdf|pptx?|docx|xlsx?|xlsm|rar|7z|zip|sqlite|pfx|pem)\b|'
                           r'\.doc(?=["\'?#])',
    'embedded file': r'data:(?:application|audio|video|font)/|data:image/(?!svg\+xml,)|'
                     r';base64\s*,|[a-zA-Z0-9+/]{512,}',
}
PATTERNS = {name: re.compile(pattern, re.I) for name, pattern in BLOCKED.items()}


def check_text(text, name):
    for link in PUBLIC_MANUALS:
        text = text.replace(link, '')
    for reason, pattern in PATTERNS.items():
        if pattern.search(text):
            raise ValueError(f'Blocked {reason} in {name}')


def icon_svg(url):
    prefix = 'data:image/svg+xml,'
    if not url.startswith(prefix):
        raise ValueError('The only allowed icon is the inline course SVG')
    svg = unquote(url[len(prefix):])
    if '<!' in svg or 'url(' in svg.lower():
        raise ValueError('Unexpected SVG content')
    for element in ElementTree.fromstring(svg).iter():
        if element.tag.rsplit('}', 1)[-1] not in {'svg', 'rect', 'path'} or set(element.attrib) - {
            'width', 'height', 'rx', 'viewBox', 'fill', 'stroke', 'stroke-width', 'd'
        }:
            raise ValueError('The icon must contain only the course artwork')
    return svg.encode('utf8')


class SinglePage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.icons = []
        self.inline = 0

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'meta' and values == {'http-equiv': 'Content-Security-Policy', 'content': POLICY}:
            return
        if tag in {'script', 'style'}:
            if attrs:
                raise ValueError('Only inline styles and scripts are supported')
            self.inline += 1
        if tag == 'link' and values.get('rel') == 'icon':
            self.icons.append(icon_svg(values.get('href', '')))
            return
        if tag in {'base', 'link', 'object', 'embed', 'iframe', 'frame', 'image', 'img',
                   'audio', 'video', 'source', 'form'} or any(
                key in values for key in ('src', 'srcset', 'poster', 'http-equiv', 'href')):
            raise ValueError('Unexpected external resource or navigation in <' + tag + '>')

    def handle_data(self, data):
        if self.lasttag == 'style' and re.search(r'@import\b|url\s*\(', data, re.I):
            raise ValueError('External style dependency')


def check_course(text):
    check_text(text, 'IBP-Atlas.html')
    if text.count(POLICY_TAG) != 1 or '<meta charset="utf-8">\n' + POLICY_TAG not in text:
        raise ValueError('Missing or misplaced offline resource policy')
    parser = SinglePage()
    parser.feed(text)
    parser.close()
    if len(parser.icons) != 1 or parser.inline != len(ASSETS) or text.count('window.privateLibrary') != 1:
        raise ValueError('Unexpected course scripts, library or icon')
    return parser.icons[0]
