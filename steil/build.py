#!/usr/bin/env python3
"""Bouwt steil/index.html en steil/sw.js uit steil/src/. Draai dit na elke wijziging."""
import hashlib, json, os
HIER = os.path.dirname(os.path.abspath(__file__))
lees = lambda n: open(os.path.join(HIER, 'src', n), encoding='utf-8').read()
JS = ['regels.js', 'inhoud.js', 'dyno.js', 'decor.js', 'leven.js', 'tekening.js', 'techniek.js', 'opwarm.js', 'plaatje.js', 'feest.js', 'app.js', 'training.js', 'rest.js']
LOS = ['gabarito.woff2', 'manifest.webmanifest', 'icoon-180.png', 'icoon-192.png', 'icoon-512.png']

css, js, basis, sw = lees('stijl.css'), '\n'.join(lees(n) for n in JS), lees('basis.html'), lees('sw.js')
som = hashlib.sha256((css + js + basis + sw).encode())
for n in LOS:
    som.update(open(os.path.join(HIER, n), 'rb').read())
versie = som.hexdigest()[:8]  # verandert zodra er iets verandert, dan haalt de telefoon de nieuwe versie op
html = basis.replace('{{css}}', css).replace('{{js}}', js).replace('{{versie}}', versie)
sw = sw.replace('{{versie}}', versie).replace('{{bestanden}}', json.dumps(['./', 'index.html', *LOS]))
assert '{{' not in sw and '</script' not in js
open(os.path.join(HIER, 'index.html'), 'w', encoding='utf-8').write(html)
open(os.path.join(HIER, 'sw.js'), 'w', encoding='utf-8').write(sw)
print(f'Steil {versie}: index.html is {len(html.encode()) // 1024} KB')
