"""Check public HTML assets, links, accessible names, and JSON-LD without a build step."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json

ROOT = Path(__file__).resolve().parent.parent
ALIASES = {'404.html', 'account.html', 'ludhiana-developer.html', 'blog.html', 'gurdwaras.html',
           'blog-planning-sukhna-from-abroad.html', 'blog-premium-live-call-preferred-date.html',
           'blog-rumala-deg-langar-additions.html'}
PAGES = [p for p in ROOT.glob('*.html') if p.name not in ALIASES]
PAGES += list((ROOT / 'blog').glob('*.html'))


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.duplicates = []
        self.links = []
        self.external_tabs = []
        self.images = []
        self.controls = []
        self.labels = set()
        self.in_label = False
        self.jsonld = []
        self.in_jsonld = False
        self.title = False
        self.description = False
        self.canonical = False
        self.h1 = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            if a['id'] in self.ids:
                self.duplicates.append(a['id'])
            self.ids.add(a['id'])
        if tag in {'a', 'link', 'script', 'img', 'source'}:
            url = a.get({'a':'href','link':'href','script':'src','img':'src','source':'src'}[tag])
            if url: self.links.append(url)
        if tag == 'a' and a.get('target') == '_blank' and not {'noopener','noreferrer'} & set(a.get('rel','').split()):
            self.external_tabs.append(a.get('href'))
        if tag == 'img': self.images.append(a)
        if tag in {'input','select','textarea'} and a.get('type') not in {'hidden','submit','button'}:
            self.controls.append(a)
        if tag == 'label':
            self.in_label = True
            if a.get('for'): self.labels.add(a['for'])
        if tag in {'input','select','textarea'} and self.in_label and a.get('id'): self.labels.add(a['id'])
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self.title = True
        if tag == 'meta' and a.get('name') == 'description' and a.get('content'): self.description = True
        if tag == 'link' and a.get('rel') == 'canonical': self.canonical = True
        if tag == 'script' and a.get('type') == 'application/ld+json': self.in_jsonld = True; self.jsonld.append('')

    def handle_data(self, data):
        if self.in_jsonld: self.jsonld[-1] += data

    def handle_endtag(self, tag):
        if tag == 'script': self.in_jsonld = False
        if tag == 'label': self.in_label = False


def local_target(page, url):
    parsed = urlsplit(url)
    if parsed.scheme or parsed.netloc or url.startswith(('mailto:', 'tel:', 'data:', '//')): return None
    path = unquote(parsed.path)
    target = ((ROOT / path.lstrip('/')) if path.startswith('/') else (page.parent / path)).resolve() if path else page
    if target.is_dir(): target /= 'index.html'
    elif not target.exists() and not target.suffix: target = target.with_suffix('.html')
    return target, parsed.fragment


errors = []
parsed = {}
for page in PAGES:
    doc = Page(); doc.feed(page.read_text(encoding='utf-8')); parsed[page.resolve()] = doc
for page, doc in parsed.items():
    label = str(page.relative_to(ROOT))
    if doc.duplicates: errors.append(f'{label}: duplicate IDs {doc.duplicates}')
    if doc.external_tabs: errors.append(f'{label}: external tab without noopener {doc.external_tabs}')
    if doc.h1 != 1: errors.append(f'{label}: {doc.h1} H1 headings')
    if not (doc.title and doc.description and doc.canonical): errors.append(f'{label}: missing title, description or canonical')
    for image in doc.images:
        if 'alt' not in image: errors.append(f'{label}: image without alt {image.get("src")}')
    for control in doc.controls:
        if control.get('id') and control['id'] not in doc.labels and not control.get('aria-label'):
            errors.append(f'{label}: control without explicit label {control["id"]}')
    for index, script in enumerate(doc.jsonld):
        try: json.loads(script)
        except json.JSONDecodeError as ex: errors.append(f'{label}: JSON-LD #{index+1}: {ex}')
    for url in doc.links:
        result = local_target(page, url)
        if not result: continue
        target, fragment = result
        if not target.is_file(): errors.append(f'{label}: missing {url}')
        elif fragment and target in parsed and fragment not in parsed[target].ids:
            errors.append(f'{label}: missing fragment {url}')
print(f'Checked {len(PAGES)} pages; {len(errors)} issues')
for error in errors: print(error)
raise SystemExit(bool(errors))
