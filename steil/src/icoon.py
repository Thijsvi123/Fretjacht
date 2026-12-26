#!/usr/bin/env python3
"""Tekent de iconen voor het beginscherm: Dyno kijkt over de rand van een greep. Draai dit alleen als het icoon verandert."""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright
HIER = os.path.dirname(os.path.abspath(__file__))
lees = lambda n: open(os.path.join(HIER, n), encoding='utf-8').read()
JS = '\n'.join(lees(n) for n in ('dyno.js', 'decor.js', 'leven.js'))
# de kleuren komen uit het stijlblad, zodat het icoon bij de app past
HTML = '''<!doctype html><style>%s body{margin:0;max-width:none}svg{width:1024px;height:1024px;overflow:hidden}</style><div id="i"></div><script>%s
const f = Leven.figuur({ zicht: 'voor', kant: { aL: 1, aR: -1 }, staar: true }), d = f.stap({ n: [100, 92], hp: [100, 138], hL: [80, 118], hR: [120, 118], vL: [89, 190], vR: [111, 190], mond: 'open' }, 0, { blik: [0, -0.1] }).filter(x => !/^(arm|hand|staart|streep|vlek)/.test(x[0]));
// een hand die over de rand van de greep ligt
const hand = (x, k) => `<g transform="translate(${x} 92.6) scale(${k} 1)">${[Dyno.ovaal([0, 0], 7.6, 4.2), ...[-5.4, 0, 5.4].map(q => Dyno.lid([q * 0.82, 0.5], [q, 4.6], 2.6, 2.5) + Dyno.cirkel([q, 5], 2.85))].map(d => `<path d="${d}"/>`).join('')}</g>`;
document.getElementById('i').innerHTML = `<svg viewBox="66 34.5 68 68"><rect width="200" height="200" fill="#2765F4"/><circle cx="128" cy="44" r="42" fill="#3E78FA"/>${Leven.alsTekst(d)}<path d="M60 95.5C70 89.5 130 89.5 140 95.5V130H60Z" fill="#FF5F92"/><path d="M84 94.6C94 93.6 106 93.6 116 94.6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/><g fill="#FF9A3D">${hand(77.5, 1)}${hand(122.5, -1)}</g></svg>`;
</script>'''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or None); p = b.new_page(viewport={'width': 1024, 'height': 1024})
    p.set_content(HTML % (lees('stijl.css'), JS)); groot = Image.open(io.BytesIO(p.locator('svg').screenshot())).convert('RGB'); b.close()
for m in (180, 192, 512): groot.resize((m, m), Image.LANCZOS).save(os.path.join(HIER, '..', f'icoon-{m}.png'))
