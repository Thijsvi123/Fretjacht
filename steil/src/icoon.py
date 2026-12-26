#!/usr/bin/env python3
"""Tekent de iconen (icoon-180/192/512.png). Alleen nodig als het icoon verandert; heeft Playwright en Chrome nodig."""
import os
from playwright.sync_api import sync_playwright
HIER = os.path.dirname(os.path.abspath(__file__))
G, L, ORANJE = 27, 760, '#D63F10'  # graden overhang, lengte van de wand
B, H = 104, 54  # een greep steekt zo ver uit en is half zo hoog
greep = lambda y, kleur: f'<path d="M0 {-y - H}C{-B * .7} {-y - H} {-B} {-y - H * .55} {-B} {-y}S{-B * .7} {-y + H} 0 {-y + H}Z" fill="{kleur}" stroke="#fff" stroke-width="26" stroke-linejoin="round"/>'
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><rect width="512" height="512" fill="{ORANJE}"/><g transform="translate(414 560) rotate({-G})">{greep(205, ORANJE)}{greep(395, "#fff")}<rect x="-15" y="{-L}" width="30" height="{L + 300}" fill="#fff"/></g></svg>'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for n in (180, 192, 512):
        pg = b.new_page(viewport={'width': n, 'height': n})
        pg.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style>{svg}')
        pg.screenshot(path=os.path.join(HIER, '..', f'icoon-{n}.png'))
    b.close()
print('iconen getekend')
