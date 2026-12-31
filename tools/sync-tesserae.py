#!/usr/bin/env python3
"""Copies the Tesserae Trails site into tesserae-trails/. Needs cwebp.

    python3 tools/sync-tesserae.py [path to tesserae-site]

Edit the Tesserae site in its own project, then run this. Never edit the copy.
The copy gets smaller images, a link back to Captain Smart Games, and a
canonical tag naming tesseraetrails.com as the original for search engines."""
import os, re, shutil, subprocess, sys
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(here), 'tesserae-site')
out = os.path.join(here, 'tesserae-trails')
PAGES = {'index.html': '', 'support.html': 'support.html', 'privacy.html': 'privacy.html'}
BAR = '<div style="background:#4bb7f0;text-align:center;padding:9px 16px;font:700 15px/1.4 Nunito,system-ui,sans-serif"><a href="../" style="color:#1d1b2a">More from Captain Smart Games</a></div>'

def insert(text, marker, extra, before):
    assert text.count(marker) == 1, f'expected one {marker!r}; the Tesserae site changed, so update this script'
    return text.replace(marker, extra + marker if before else marker + extra)

assert os.path.exists(os.path.join(src, 'index.html')), f'no site at {src}'
shutil.rmtree(out, ignore_errors=True)
for folder, width in (('tiles', 320), ('screens', 720)):
    os.makedirs(os.path.join(out, 'assets', folder))
    for f in sorted(os.listdir(os.path.join(src, 'assets', folder))):
        if f.endswith('.png'):
            subprocess.run(['cwebp', '-quiet', '-q', '86', '-resize', str(width), '0', os.path.join(src, 'assets', folder, f), '-o', os.path.join(out, 'assets', folder, f[:-4] + '.webp')], check=True)
shutil.copy(os.path.join(src, 'support.js'), out)
for page, path in PAGES.items():
    s = open(os.path.join(src, page), encoding='utf-8').read()
    s = re.sub(r'(assets/[\w./-]+)\.png', r'\1.webp', s)
    s = insert(s, '</head>', f'<link rel="canonical" href="https://tesseraetrails.com/{path}">\n', True)
    s = insert(s, '<!-- NAV -->', BAR + '\n', True) if page == 'index.html' else insert(s, '<body>', '\n' + BAR, False)
    open(os.path.join(out, page), 'w', encoding='utf-8').write(s)
print('Copied to', out)
