#!/usr/bin/env python3
"""Tekent de iconen (icoon-180/192/512.png). Alleen nodig als het icoon verandert; heeft Playwright en Chrome nodig."""
import math, os
from playwright.sync_api import sync_playwright
HIER = os.path.dirname(os.path.abspath(__file__))
G = 31  # graden overhang
a = math.radians(G)
bx, by, L = 398, 548, 660  # voet van de wand
op = lambda x, y: (bx + x * math.cos(a) - y * math.sin(a), by - x * math.sin(a) - y * math.cos(a))
lagen = ''.join(f'<rect x="{i * 27}" y="{-L}" width="27.6" height="{L + 260}" fill="{"#E9C48C" if i % 2 == 0 else "#CF9F5E"}"/>' for i in range(24))
grepen = ''.join(f'<ellipse cx="-20" cy="{-y}" rx="{rx}" ry="{ry}" fill="{k}"/>' for y, rx, ry, k in [(150, 60, 45, '#FFC21A'), (318, 72, 54, '#FF5A36'), (490, 58, 43, '#FFFFFF')])
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><rect width="512" height="512" fill="#1F43E0"/><g transform="translate({bx} {by}) rotate({-G})">{grepen}{lagen}</g></svg>'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for n in (180, 192, 512):
        pg = b.new_page(viewport={'width': n, 'height': n})
        pg.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style>{svg}')
        pg.screenshot(path=os.path.join(HIER, '..', f'icoon-{n}.png'))
    b.close()
print('iconen getekend')
