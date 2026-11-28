"""Regenerate the single-file offline edition after editing index.html or fonts."""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'fonts/fonts.css').read_text(encoding='utf-8')
for font in set(re.findall(r'url\(([^)]+)\)', css)):
    data = base64.b64encode((root / 'fonts' / font).read_bytes()).decode('ascii')
    css = css.replace(font, 'data:font/ttf;base64,' + data)
html = re.sub(r'<link[^>]*>', '', html)
html = html.replace('<script src="./pwa.js" defer></script>', '')
html = re.sub(r'<section class="app-tools".*?</section>', '', html, flags=re.S)
html = html.replace('</head>', '<style>\n' + css + '\n</style></head>')
icon = base64.b64encode((root / 'icons/sabeeli.svg').read_bytes()).decode('ascii')
html = html.replace('src="./icons/sabeeli.svg"', 'src="data:image/svg+xml;base64,' + icon + '"')
html = html.replace('<title>مراجعة دليل سبيلي للتجويد</title>', '<title>سبيلي - نسخة أوفلاين</title>')
(root / 'sabeeli-offline.html').write_text(html, encoding='utf-8')
print('Standalone offline HTML generated with embedded fonts and logo.')
