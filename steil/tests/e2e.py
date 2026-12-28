#!/usr/bin/env python3
"""Loopt Steil door zoals op een telefoon, met een nepklok.
   python3 steil/tests/e2e.py            alle controles
   SHOTS=<map> SCHEME=dark python3 ...   ook schermafbeeldingen, in de donkere modus
"""
import functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SHOTS, SCHEME = os.environ.get('SHOTS'), os.environ.get('SCHEME', 'light')
IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
goed, fout = 0, []

def waar(naam, v, extra=''):
    global goed
    if v: goed += 1
    else: fout.append(naam); print(f'FOUT {naam} {extra}')
def eq(naam, a, b): waar(naam, a == b, f'{a!r} is geen {b!r}')

class Server(http.server.SimpleHTTPRequestHandler):
    extra = {}  # pad: bytes, om een nieuwe versie na te doen
    def log_message(self, *a): pass
    def do_GET(self):
        pad = self.path.split('?')[0]
        if pad in self.extra:
            self.send_response(200); self.send_header('Content-Type', 'text/javascript' if pad.endswith('.js') else 'text/html; charset=utf-8'); self.end_headers(); self.wfile.write(self.extra[pad]); return
        super().do_GET()
srv = http.server.ThreadingHTTPServer(('localhost', 0), functools.partial(Server, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://localhost:{srv.server_address[1]}/steil/'

class App:
    """Eén telefoon met zijn eigen opslag."""
    def __init__(self, br, dag, staat=None, w=390, h=797, sw=False, ua=None, standalone=False, **kw):
        self.c = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='nl-NL', timezone_id='Europe/Amsterdam', color_scheme=SCHEME, service_workers='allow' if sw else 'block', user_agent=ua, accept_downloads=True, **kw)
        if staat is not None: self.c.add_init_script(f"if(!localStorage.getItem('steil.v1'))localStorage.setItem('steil.v1',{json.dumps(json.dumps(staat))})")
        if standalone: self.c.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
        self.fouten = []; self.open(dag)
    def open(self, dag):
        self.p = self.c.new_page()
        self.p.on('pageerror', lambda e: self.fouten.append(str(e)))
        self.p.on('console', lambda m: self.fouten.append(m.text) if m.type == 'error' else None)
        self.p.clock.install(time=f'{dag}T10:00:00' if len(dag) == 10 else dag)
        self.p.goto(URL); self.p.wait_for_function('document.fonts.status=="loaded"')
        self.p.add_style_tag(content=':root{--onder:34px!important}')  # de streep onderaan een iPhone
    def dag(self, dag):  # een andere dag: de app opnieuw openen
        self.p.close(); self.open(dag)
    def wakker(self): self.p.clock.fast_forward(750)  # na elke wissel is een training even doof
    def tik(self, naam, n=1, exact=True):
        for _ in range(n): self.wakker(); self.p.get_by_role('button', name=naam, exact=exact).last.tap()
    def greep(self, tekst, n=1):  # een grote knop, of een grote knop op de mat
        for _ in range(n): self.wakker(); self.p.locator('.vak, .grijp', has=self.p.locator('b', has_text=re.compile(f'^{re.escape(tekst)}$'))).last.tap()
    def regel(self, tekst): self.wakker(); self.p.locator('.regel, .meting, .blok-in', has=self.p.locator('b', has_text=re.compile(f'^{re.escape(tekst)}'))).last.tap()
    def cijfer(self, n): self.wakker(); self.p.locator('.cijfer', has_text=re.compile(f'^{re.escape(str(n))}$')).last.tap()
    def h1(self): return ' '.join(self.p.locator('#app h1').first.inner_text().replace('\xa0', ' ').split())
    def tekst(self): return ' '.join(self.p.locator('#app').inner_text().replace('\xa0', ' ').split())
    def vel(self): return ' '.join(self.p.locator('dialog').last.inner_text().replace('\xa0', ' ').split())
    def st(self): return json.loads(self.p.evaluate("localStorage.getItem('steil.v1')") or 'null')
    def foto(self, naam, heel=False):
        self.maat(naam)
        if SHOTS: self.p.wait_for_timeout(260); self.p.screenshot(path=os.path.join(SHOTS, f'{naam}.png'), full_page=heel)
    def maat(self, naam):  # past alles, en zijn de knoppen groot genoeg voor een duim?
        r = self.p.evaluate("""() => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }); // alles staat op zijn plek
          const w = innerWidth, uit = [], vel = [...document.querySelectorAll('dialog[open]')].pop(), bron = vel || document;
          if (document.documentElement.scrollWidth > w) uit.push('te breed: ' + document.documentElement.scrollWidth);
          for (const b of bron.querySelectorAll('button:not(.latten button), input:not(.hx input)')) { const r = (b.closest('label.schakel') || b).getBoundingClientRect(); if (!r.width) continue;
            if (r.height < 43.5 || r.width < 40) uit.push(`klein: ${b.textContent.trim().slice(0, 20) || b.getAttribute('aria-label')} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
            if (r.left < -1 || r.right > w + 1) uit.push('valt buiten beeld: ' + b.textContent.trim().slice(0, 20)); }
          for (const e of bron.querySelectorAll('h1,h2,h3,p,b,span,small,li,em')) if (e.scrollWidth > e.clientWidth + 3 && e.clientWidth && getComputedStyle(e).display !== 'inline' && !e.closest('.latten') && !e.querySelector('svg')) uit.push('tekst loopt over: ' + e.textContent.slice(0, 30));
          for (const e of document.querySelectorAll('.held')) { const onder = Math.max(...[...e.querySelectorAll('h1, p, .latten button')].map(x => x.getBoundingClientRect().bottom)); if (onder > e.getBoundingClientRect().bottom + 1) uit.push(`kop afgesneden ${Math.round(onder - e.getBoundingClientRect().bottom)}`); }
          for (const e of document.querySelectorAll('.held h1, .held-sub')) { const f = document.querySelector('.smal .tafereel, .klimt .tafereel'), g = document.createRange(); if (!f) continue; g.selectNodeContents(e); const delen = [...f.querySelectorAll('.dyno path, .dyno circle, .dyno ellipse, .dyno line')].map(x => x.getBoundingClientRect()).filter(r => r.width), rand = delen.length && Math.min(...delen.map(r => r.left)); // per lijfsdeel, want de doos om een gedraaide Dyno is veel groter dan hijzelf
            if (rand && Math.max(...[...g.getClientRects()].map(r => r.right)) > rand + 14) uit.push('tekst loopt door Dyno heen: ' + e.textContent); }
          for (const b of bron.querySelectorAll('button')) { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width || y < 0 || y > innerHeight || b.disabled) continue; // ligt er niets over een knop heen?
            const bak = b.closest('.podium.rolt'), bk = bak && bak.getBoundingClientRect(); if (bk && (y > bk.bottom || y < bk.top)) continue; // hier kun je naartoe scrollen
            const e = document.elementFromPoint(x, y); if (e && !b.contains(e) && !e.closest('.balk, .voet, .vel-kop, .meld')) uit.push(`er ligt iets over: ${b.textContent.trim().slice(0, 20)} (${e.className.baseVal || e.className || e.tagName})`); }
          const ses = document.querySelector('.ses'); // bij een vraag mag er niets half achter de knoppen verdwijnen
          if (ses && !vel && innerHeight > 700) { const p = ses.querySelector('.podium').getBoundingClientRect().bottom, laagst = Math.max(...[...ses.querySelectorAll('.podium *')].filter(e => !e.closest('svg')).map(e => e.getBoundingClientRect().bottom)); if (laagst > p + 4) uit.push(`podium ${Math.round(laagst - p)} te hoog`); }
          return uit; }""")
        waar(f'maat {naam}', not r, r)
    def dicht(self): eq('geen fouten in de console', self.fouten, []); self.c.close()
    def soort(self, naam, cijfer=None):  # het type van een route, eventueel met een ander cijfer dan er al staat
        if cijfer: self.tik(f'Cijfer {cijfer}')
        self.wakker(); self.p.locator('.typekeus button', has_text=naam).last.tap()
    def klaargezet(self): return ''.join(x.split()[-1] for x in self.p.locator('.typekeus small').all_inner_texts())  # de cijfers bij de vier types
    def goed(self): self.wakker(); self.p.locator('.stop.groen').tap()
    def blokken(self): return [x.split('\n')[0] for x in self.p.locator('.plan .blok-kop').all_inner_texts()]
    def vraag(self): return self.p.locator('main').get_attribute('class').split('v-')[1].split()[0] if self.p.locator('.vraag').count() else 'na' if self.p.locator('main.check').count() else None

    # ---- na afloop invullen; geeft de vragen terug
    def invullen(self, techniek='Soms', hard='Bijna', kracht='Ja', na='goed', maat=None, start='Klaar'):
        gezien = []; self.greep(start)
        for _ in range(12):
            v = self.vraag()
            if maat: self.maat(f'{maat} {v} {len(gezien)}')
            if v is None: break
            if not gezien or gezien[-1] != v: gezien.append(v)
            if v == 'techniek': self.p.locator('.vak').nth(['Nog niet', 'Soms', 'Ja'].index(techniek)).tap() if self.wakker() is None else None
            elif v == 'hard': self.soort('Overhang') if self.p.locator('.welke').count() else self.greep(hard)
            elif v == 'kracht': self.greep(kracht)
            elif v == 'pulltest': self.cijfer(4)
            elif v == 'klimtest':
                if self.p.locator('.cijfer').count(): self.cijfer(5)
                else:
                    for w, n in (('Rechte wand', '2'), ('Overhang', '3 of meer'), ('Slab', 'niet gehaald')): self.tik(f'{w}: {n}')
                    self.greep('Verder')
            elif v == 'krachttest':
                h = self.h1()
                if h == 'Wat deed je?': self.greep('Dips')
                elif h.startswith('Hoeveel'): self.cijfer(5)
                else: self.greep('Op de grond')
            elif v == 'na':
                if na == 'goed': self.goed()
                else: kleur, plek = na; self.wakker(); self.p.locator(f'.stop.{kleur}').tap(); self.tik(plek); self.greep('Klaar' if kleur == 'oranje' else 'Even niet klimmen')
        return gezien

def testdag(br, dag='2026-12-27', **kw):
    a = App(br, dag, **kw); a.invullen(); return a

# ---------- de controles ----------
TECHNIEKEN = ['Route lezen', 'Stille voeten', 'Precies op je tenen', 'Gestrekte armen', 'Heup naar de wand', 'Voeten vast op een overhang', 'Been als tegengewicht', 'Hoge voeten', 'Vaart gebruiken', 'Hiel als haak', 'Rustpunten']
LESIDS = ['voeten'] * 2 + ['hangen'] * 2 + ['overhang'] * 2 + ['hoog'] * 2 + ['rust'] + ['vaart'] * 2
LESSEN = ['Voetenwerk'] * 2 + ['Hangen en draaien'] * 2 + ['Vast op een overhang'] * 2 + ['Hoge voeten'] * 2 + ['Rustig klimmen'] + ['Vaart gebruiken'] * 2 + [None, 'Eindproject']  # per week. Week 12 is wat het minst ging
def begin(br):
    a = App(br, '2026-12-25')
    eq('voor de start', a.h1(), 'Zondag begin je'); a.foto('01-voor-de-start', True)
    waar('zegt wat het is en wanneer', all(x in a.tekst() for x in ['Beter boulderen in 13 weken', 'elke dinsdag en zondag', 'testdag', '1 uur 45', 'klimschoenen']), a.tekst())
    dyno = lambda: a.p.locator('.tafereel .dyno').inner_html(); voor = dyno(); a.p.clock.run_for(600); waar('Dyno beweegt', len(voor) > 2000 and dyno() != voor)
    for t, x in (('Opwarmen', 'touwtje of trap'), ('Pull-ups', 'kin boven de stang'), ('Steeds iets moeilijker', 'Onthoud je hoogste cijfer'), ('Dips en benen', 'Zoveel als je netjes kunt')):
        a.regel(t); waar(f'{t} uitgelegd', x in a.vel(), a.vel()); a.foto(f'02-eerst-{t.lower()}'); a.tik('Sluiten')
    a.tik('Schema'); a.foto('03-schema-voor-de-start', True); waar('testdag in het schema', re.search(r'zo 27 Testdag', a.tekst()) and 'di 29 Klimmen en kracht' in a.tekst(), a.tekst()[:400])
    a.regel('Testdag'); waar('testdag open te tikken', 'Steeds iets moeilijker' in a.vel() and 'tien keer vallen' in a.vel(), a.vel()); a.foto('04-testdag-vel'); a.tik('Sluiten')
    a.regel('Alle uitleg'); eq('uitleg', a.h1(), 'Uitleg'); a.foto('05-uitleg', True)
    for t, x in (('Pull-ups', 'kin boven de stang'), ('Dips', 'Pijn voor in je schouder'), ('Push-ups', 'recht als een plank'), ('Split squats', 'Makkelijk: achterste voet op de grond'), ('Vallen', 'gebogen knieën')):
        a.tik(t); waar(f'uitleg {t}', x in a.vel(), a.vel()); a.foto(f'06-uitleg-{t.lower().replace(" ", "-")}'); a.tik('Sluiten')
    for i, t in enumerate(TECHNIEKEN, 1):
        a.tik(t, exact=False); waar(f'tekening bij {t}', a.p.locator('dialog .film svg').count() >= 1); a.p.clock.run_for(300)
        if i in (1, 5, 7): a.foto(f'07-techniek-{i:02d}')
        a.tik('Sluiten')
    a.regel('Eten en slapen'); waar('zonder gewicht geen getal', 'Vul op maandag je gewicht in' in a.vel()); a.foto('08-eten'); a.tik('Sluiten'); a.regel('Cijfers'); a.foto('08-cijfers'); a.tik('Sluiten')
    a.regel('Doet er iets pijn?'); a.foto('09-pijn'); a.tik('Sluiten'); eq('vel weer dicht', a.p.locator('dialog').count(), 0)
    a.tik('Voortgang'); a.foto('10-voortgang-leeg', True)
    a.tik('Vandaag'); a.tik('Instellingen'); a.foto('11-instellingen', True); a.tik('Terug'); eq('terug op Vandaag', a.h1(), 'Zondag begin je')
    a.dag('2026-12-26'); eq('dag ervoor', a.h1(), 'Morgen begin je')
    a.dag('2026-12-28'); eq('testdag gemist', a.h1(), 'Je testdag staat nog open')
    a.dag('2026-12-29'); eq('testdag op dinsdag', a.h1(), 'Testdag')
    a.dicht()

def rustig(br):
    """Wie minder beweging wil, krijgt stilstaande tekeningen."""
    a = App(br, '2026-12-25', reduced_motion='reduce'); voor = a.p.locator('.tafereel .dyno').inner_html(); a.p.clock.run_for(600); waar('Dyno staat stil', len(voor) > 2000 and a.p.locator('.tafereel .dyno').inner_html() == voor); a.tik('Schema'); a.regel('Alle uitleg'); a.tik('Pull-ups'); eq('begin en eind naast elkaar', a.p.locator('dialog .film.stil svg').count(), 2); a.tik('Sluiten')
    for t, n in (('Heup naar de wand', 2), ('Route lezen', 1), ('Been als tegengewicht', 2)): a.tik(t, exact=False); eq(f'{t} stil', a.p.locator('dialog .film svg').count(), n); a.tik('Sluiten')
    a.dicht()

def installeren(br):
    a = App(br, '2026-12-25', ua=IPHONE, h=714)
    eq('iPhone in Safari', a.h1(), 'Beter boulderen in 13 weken'); a.foto('12-installeren', True)
    waar('geen Safari-stap in Safari', 'Open deze pagina in Safari' not in a.tekst())
    a.tik('Toch hier openen'); eq('toch hier', a.h1(), 'Zondag begin je'); a.dicht()
    a = App(br, '2026-12-25', ua=IPHONE.replace('Version/26.0', 'CriOS/140.0')); waar('andere browser: eerst naar Safari', 'Open deze pagina in Safari' in a.tekst()); a.dicht()
    a = App(br, '2026-12-25', ua=IPHONE, standalone=True); eq('vanaf het beginscherm', a.h1(), 'Zondag begin je'); a.dicht()

def eerste_testdag(br):
    a = App(br, '2026-12-27'); eq('testdag', a.h1(), 'Testdag'); eq('vier blokken', a.blokken(), ['Opwarmen', 'Pull-ups', 'Steeds iets moeilijker', 'Dips en benen']); a.foto('13-testdag', True)
    waar('alles in één keer in beeld', a.p.locator('.plan li').last.bounding_box()['y'] + a.p.locator('.plan li').last.bounding_box()['height'] <= a.p.locator('.voet .grijp').first.bounding_box()['y'] + 2)
    a.regel('Opwarmen'); a.wakker(); a.p.locator('.acht button').nth(4).tap(); waar('uitleg bij een plaatje', 'Trek alleen je schouders omlaag' in a.vel()); a.tik('Sluiten'); a.regel('Vallen'); waar('zo val je', 'Zet nooit een hand' in a.vel() or 'zet nooit een hand' in a.vel()); a.tik('Sluiten'); a.tik('Sluiten')
    a.greep('Klaar'); eq('eerst de pull-ups', a.h1(), 'Hoeveel pull-ups haalde je?'); a.foto('20-pullups'); a.cijfer(4); eq('meteen bewaard', a.st()['bezig']['antw'], {'pulltest': 4})
    eq('dan je hoogste cijfer', a.h1(), 'Wat was het hoogste cijfer dat je haalde?'); a.foto('21-cijfer'); a.cijfer(5); eq('dipstation', a.h1(), 'Wat deed je?'); a.foto('25-dipstation'); a.greep('Dips'); a.foto('26-dips'); a.cijfer(5); a.foto('27-benen'); a.greep('Op een bankje')
    eq('tot slot je vingers', a.h1(), 'Hoe voelen je vingers, ellebogen en schouders?'); a.foto('28-vingers'); a.goed()
    eq('klaar', a.h1(), 'Je schema is klaar'); a.foto('29-testdag-klaar', True)
    s = a.st(); eq('week 1 begint maandag', s['basis'], '2026-12-28'); eq('cijfer op de achtergrond', s['klimniveau'], 5); eq('niets open', s['bezig'], None)
    eq('doelen', [[s['kracht'][o]['modus'], s['kracht'][o]['herh']] for o in ('pull', 'dip', 'split')], [['gewoon', 2], ['gewoon', 4], ['stap2', 8]])
    waar('klaar legt uit waar je begint', all(x in a.tekst() for x in ['Dinsdag begin je met', '3 sets van 2', 'na de dips, tot je meer dips haalt', 'De greep met de ster is je testdag']), a.tekst())
    a.greep('Klaar'); eq('daarna', a.h1(), 'Klaar voor vandaag'); a.foto('30-klaar-voor-vandaag', True); waar('dinsdag weer', 'Klimmen en kracht Dinsdag 1 uur 45' in a.tekst(), a.tekst())
    with a.p.expect_download() as d: a.regel('Bewaar een back-up')
    a.p.wait_for_timeout(100); eq('back-up na de testdag', d.value.suggested_filename, 'steil-2026-12-27.json'); waar('daarna is de regel weg', 'Bewaar een back-up' not in a.tekst())
    a.tik('Instellingen'); a.tik('7 jan'); eq('om de week vrij', a.st()['gitaar'], '2027-01-07')
    a.tik('Schema'); a.foto('31-schema-week-1', True); a.tik('Volgende week'); eq('week 2', a.h1(), 'Week 2'); a.tik('Vandaag'); a.tik('Schema'); eq('springt terug naar nu', a.h1(), 'Week 1'); a.wakker(); a.p.locator('.latten button').nth(5).tap(); eq('week 6 via het pad', a.h1(), 'Week 6')
    a.dag('2026-12-28'); eq('maandag rust', a.h1(), 'Rustdag'); a.foto('32-rust-maandag', True)
    a.p.fill('#kg', 'abc'); a.tik('Bewaar'); waar('gewicht controleren', 'Vul je gewicht in kilo in' in a.tekst())
    a.p.fill('#kg', '71,5'); a.tik('Bewaar'); eq('gewicht bewaard', a.st()['gewicht'], [{'datum': '2026-12-28', 'kg': 71.5}]); waar('meteen het antwoord', 'Goed voor 115 tot 135 gram eiwit per dag' in a.tekst(), a.tekst()); a.tik('Hoe haal je dat?'); waar('kleinere porties', 'Jij hebt minder nodig' in a.vel()); a.tik('Sluiten')
    a.tik('Schema'); a.regel('Alle uitleg'); a.regel('Eten en slapen'); waar('eiwit uitgerekend', '115 tot 135 gram per dag, gerekend met 71,5 kilo' in a.vel(), a.vel()); a.tik('Sluiten')
    a.tik('Vandaag'); a.regel('Klimmen en kracht'); waar('morgen open te tikken', 'Iets moeilijks' in a.vel() and 'Dan kan ik niet' in a.vel()); a.tik('Sluiten')
    return a

def gewone_training(br):
    """Lezen, telefoon weg, klimmen, en na afloop vijf keer tikken."""
    a = eerste_testdag(br); a.dag('2026-12-29'); eq('dinsdag', a.h1(), 'Klimmen en kracht'); eq('vier blokken', a.blokken(), ['Opwarmen', 'Voetenwerk', 'Iets moeilijks', 'Kracht']); waar('de route lezen hoort bij elke training', 'Kijk eerst, klim dan.' in a.tekst(), a.tekst()); a.foto('33-training', True)
    laatste = a.p.locator('.plan li').last.bounding_box(); waar('alles in één keer in beeld', laatste['y'] + laatste['height'] <= a.p.locator('.voet .grijp').first.bounding_box()['y'] + 2, laatste)
    t = a.tekst(); waar('geen klok en geen cijfer', not re.search(r'\d:\d\d|\bnog \d+ min|tot \d|niveau|\bvan een \d', t), t); waar('geen startknop', not a.p.locator('.grijp b', has_text='Start').count())
    a.regel('Voetenwerk'); waar('techniek uitgelegd', all(x in a.vel() for x in ['Bij de eerste route let je op stille voeten, bij de tweede op je tenen', 'Goed als', 'Route lezen Doe dit voor elke route', 'meestal een 4']) and 'Film' not in a.vel(), a.vel()); a.foto('34-uitleg-techniek')
    a.tik('Stille voeten'); waar('door naar één techniek', 'Hoor je hem landen?' in a.vel() and 'Aan de beurt in week 1 en 2' in a.vel(), a.vel()); a.foto('34c-stille-voeten'); a.tik('Sluiten'); a.regel('Route lezen'); waar('en naar de route lezen', 'Wijs vanaf de grond aan' in a.vel(), a.vel()); a.tik('Sluiten'); a.tik('Sluiten')
    a.regel('Iets moeilijks'); waar('moeilijk uitgelegd', all(x in a.vel() for x in ['een rechte wand en een overhang', 'Rust een paar minuten', 'twee handen op de bovenste greep', 'meestal een 6']), a.vel()); a.foto('34b-uitleg-moeilijk'); a.tik('Sluiten')
    a.regel('Kracht'); waar('kracht uitgelegd', 'Pull-ups 3 sets van 2' in a.vel(), a.vel()); a.regel('Dips'); waar('sets uitgelegd', 'Doe er 4, rust even, en dat drie keer' in a.vel(), a.vel()); a.tik('Sluiten'); a.tik('Sluiten'); eq('nog niets bewaard', a.st()['bezig'], None)
    # halverwege weg: wat je invulde blijft staan
    a.greep('Klaar'); eq('eerste vraag', a.h1(), 'Zette je je voeten stil en precies neer?'); a.foto('41-vraag-techniek'); a.tik('Terug'); eq('zonder antwoord is er niets gebeurd', a.st()['bezig'], None)
    a.greep('Klaar'); a.greep('Soms'); eq('tweede vraag', a.h1(), 'Haalde je iets wat eerst niet lukte?'); a.foto('42-vraag-moeilijk'); a.tik('Terug'); waar('staat op de kaart', 'Voetenwerk soms' in a.tekst(), a.tekst()); a.p.reload(); a.p.wait_for_selector('.plan'); waar('ook na herladen', 'Voetenwerk soms' in a.tekst()); a.foto('43-half-ingevuld', True)
    a.regel('Voetenwerk'); a.greep('Ja'); eq('antwoord veranderd en verder waar je was', [a.st()['bezig']['antw'], a.h1()], [{'techniek': 2}, 'Haalde je iets wat eerst niet lukte?']); a.greep('Bijna')
    eq('derde vraag', a.h1(), 'Haalde je al je sets?'); waar('met wat je zou doen', 'Pull-ups 3 sets van 2' in a.tekst()); a.foto('44-vraag-kracht'); a.greep('Niet alles'); eq('wat niet', a.h1(), 'Wat lukte niet?'); a.foto('45-wat-niet')
    rij = lambda n, k: (a.wakker(), a.p.locator('.perstuk .kaart', has_text=n).get_by_role('button', name=k, exact=True).tap()); rij('Dips', 'Niet alles'); rij('Split squats', 'Niet gedaan'); a.greep('Verder'); a.goed()
    eq('klaar', a.h1(), 'Training 2 zit erop'); a.foto('51-training-klaar', True); waar('greep op je wand', a.p.locator('.nieuwgreep').count() == 1 and 'Voetenwerk: gelukt.' in a.tekst(), a.tekst())
    s = a.st(); eq('pull-ups 1 erbij, dips gelijk, split squats gelijk', [s['kracht'][o]['herh'] for o in ('pull', 'dip', 'split')], [3, 4, 8]); t = s['sessies'][-1]
    eq('bewaard', [t['techniek'], t['moeilijk'], {k: v['uitkomst'] for k, v in t['kracht'].items()}, t['over'], t['na']], [{'week': 1, 'les': 'voeten', 'hoe': 2}, 1, {'pull': 'ja', 'dip': 'minder', 'pushextra': 'ja'}, ['split'], {'kleur': 'groen'}]); waar('minder sets uitgelegd', 'Een set minder, maar per set één meer' in a.tekst() and 'Nog een keer hetzelfde' in a.tekst(), a.tekst())
    a.tik('Er klopt iets niet'); eq('weer open', [len(a.st()['sessies']), a.h1()], [1, 'Klimmen en kracht']); a.regel('Kracht'); a.greep('Makkelijk'); eq('je vingers komen opnieuw', a.vraag(), 'na'); a.goed(); eq('opnieuw klaar', [len(a.st()['sessies']), a.st()['kracht']['dip']['herh']], [2, 6])
    a.greep('Klaar'); a.tik('Voortgang'); a.foto('52-voortgang', True); waar('voortgang begint met techniek', a.tekst().index('Voetenwerk') < a.tekst().index('Pull-ups') < a.tekst().index('Je niveau'), a.tekst()); waar('per training hoe het ging', 'Dinsdag gelukt' in a.tekst(), a.tekst())
    a.regel('Je niveau'); a.foto('52b-niveau'); a.tik('Een 6'); eq('cijfer zelf aangepast', a.st()['klimniveau'], 6)
    a.wakker(); a.p.locator('.logwand button').first.tap(); a.foto('53-logboek'); waar('logboek', all(x in a.vel() for x in ['Voetenwerk gelukt', 'Iets moeilijks bijna gehaald', '3 sets van 4 makkelijk']), a.vel()); a.tik('Sluiten')
    a.dag('2026-12-31'); eq('donderdag rust', a.h1(), 'Rustdag'); waar('volgende is zondag', 'Klimmen en kracht Zondag' in a.tekst(), a.tekst()); a.dag('2027-01-03'); waar('zondag een slab', 'een slab en een overhang' in a.tekst()); eq('vijf tikken', a.invullen(), ['techniek', 'hard', 'kracht', 'na']); a.dicht()

def vragen(br):
    """De grote knoppen: dubbel tikken, nagestuurde klikken, schuiven en de rand."""
    s = testdag(br); st = s.st(); s.dicht(); a = App(br, '2026-12-29', st); a.greep('Klaar')
    b = a.p.locator('.vak').nth(1).bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    a.wakker(); a.p.touchscreen.tap(x, y); a.p.touchscreen.tap(x, y); a.p.touchscreen.tap(x, y); waar('drie keer snel tikken is één antwoord', a.st()['bezig']['antw'] == {'techniek': 1} and a.vraag() == 'hard', a.st()['bezig']['antw'])
    # een vinger die schuift telt, een vinger die eraf glijdt niet, en de rand waar je de telefoon vasthoudt reageert niet
    c = a.c.new_cdp_session(a.p); raak = lambda soort, *p: c.send('Input.dispatchTouchEvent', {'type': soort, 'touchPoints': [{'x': p[0], 'y': p[1]}] if p else []})
    b = a.p.locator('.vak').nth(1).bounding_box(); x, y = b['x'] + 50, b['y'] + 50
    a.wakker(); raak('touchStart', x, y); raak('touchMove', x, y - 320); raak('touchEnd'); a.p.wait_for_timeout(120); eq('van de knop geschoven telt niet', a.vraag(), 'hard')
    a.wakker(); a.p.touchscreen.tap(4, y); a.p.wait_for_timeout(120); eq('de rand reageert niet', a.vraag(), 'hard')
    a.wakker(); raak('touchStart', x, y); raak('touchMove', x + 30, y + 20); raak('touchEnd'); a.p.wait_for_timeout(120); eq('schuivende vinger telt', a.st()['bezig']['antw'], {'techniek': 1, 'hard': 1})
    a.p.keyboard.press('Escape'); a.p.locator('.vak').nth(1).focus(); a.wakker(); a.p.keyboard.press('Enter'); eq('toetsenbord werkt ook', a.vraag(), 'na'); a.goed(); a.dicht()
    # meer dan elf pull-ups
    a = App(br, '2026-12-27'); a.greep('Klaar'); a.cijfer('11+'); a.p.wait_for_timeout(350); eq('vel met grote getallen blijft open', a.p.locator('dialog').count(), 1); a.cijfer(14); a.p.wait_for_timeout(350); eq('veertien', a.st()['bezig']['antw'], {'pulltest': 14}); eq('en niet door naar de volgende', a.vraag(), 'klimtest'); a.dicht()

def noteren(br):
    """Tijdens het klimmen: een route die lukte meteen noteren, met het type en het cijfer erbij."""
    a = testdag(br); s0 = a.st(); a.dicht(); nieuw = lambda dag='2026-12-29', s=s0: App(br, dag, s); noot = lambda: (a.st()['bezig'] or {}).get('noot')
    a = nieuw(); a.greep('Route gelukt'); eq('het vel', a.vel(), 'Wat lukte er? Voetenwerk Goed als je een hele route klimt zonder je voeten te horen. Iets moeilijks Cijfer 4 5 6 7 8 Rechte wand een 6 Overhang een 6 Slab een 6 Dynamisch een 6 Twijfel je? Kies wat hem moeilijk maakte.'); a.foto('90-noteer')
    a.tik('Cijfer 7'); eq('een ander cijfer geldt voor alle vier', [a.klaargezet(), a.p.locator('.cijferrij [aria-pressed=true]').inner_text()], ['7777', '7']); a.tik('Cijfer 7'); eq('nog een keer tikken zet het terug', [a.klaargezet(), a.p.locator('.cijferrij [aria-pressed=true]').count()], ['6666', 0])
    b = a.p.locator('.typekeus button', has_text='Overhang').bounding_box(); x, y = b['x'] + 40, b['y'] + 30; a.wakker(); a.p.touchscreen.tap(x, y); a.p.touchscreen.tap(x, y); a.p.touchscreen.tap(x, y)
    eq('drie keer snel tikken is één route', [noot(), a.p.locator('dialog').count()], [{'routes': [{'t': 'steil', 'c': 6}]}, 0]); eq('Dyno juicht', a.h1(), 'Lekker, gehaald!'); waar('je ziet wat er staat', 'Overhang, een 6.' in a.tekst() and 'Iets moeilijks 1 gehaald' in a.tekst(), a.tekst()); a.foto('91-gehaald', True)
    a.p.clock.run_for(4000); eq('daarna weer je training', a.h1(), 'Klimmen en kracht'); a.dag('2026-12-29'); waar('ook na opnieuw openen', 'Iets moeilijks 1 gehaald' in a.tekst(), a.tekst())
    a.greep('Route gelukt'); a.soort('Overhang', 7); waar('hoger dan je ooit noteerde', 'Overhang, een 7: record!' in a.tekst(), a.tekst()); a.greep('Route gelukt'); eq('je vorige cijfer van dat type staat klaar', a.klaargezet(), '6766'); a.soort('Slab', 5); waar('lager is geen record', 'Slab, een 5.' in a.tekst(), a.tekst())
    a.greep('Route gelukt'); a.regel('Voetenwerk'); eq('techniek gelukt', a.h1(), 'Lekker, gelukt!'); waar('op je kaart', 'Voetenwerk gelukt' in a.tekst() and 'Iets moeilijks 3 gehaald' in a.tekst(), a.tekst())
    a.greep('Route gelukt'); a.foto('92-genoteerd'); a.tik('Haal weg: Overhang 7'); eq('verkeerd getikt haal je weg', noot(), {'routes': [{'t': 'steil', 'c': 6}, {'t': 'slab', 'c': 5}], 'techniek': 1}); waar('de kaart erachter ook', 'Iets moeilijks 2 gehaald' in a.tekst()); a.tik('Sluiten')
    eq('na afloop alleen wat je niet noteerde', a.invullen(), ['kracht', 'na']); s = a.st()['sessies'][-1]; eq('in je training', [s['techniek'], s['moeilijk'], s['gehaald']], [{'week': 1, 'les': 'voeten', 'hoe': 2}, 2, [{'t': 'steil', 'c': 6}, {'t': 'slab', 'c': 5}]]); waar('op het eindscherm', 'Voetenwerk: gelukt. Je haalde 2 moeilijke routes. Overhang een 6 Slab een 5' in a.tekst(), a.tekst()); a.foto('93-klaar', True)
    a.tik('Er klopt iets niet'); waar('wat je noteerde telt als ingevuld', 'Voetenwerk gelukt Iets moeilijks gehaald' in a.tekst(), a.tekst()); a.regel('Iets moeilijks'); a.tik('Haal weg: Overhang 6'); a.tik('Haal weg: Slab 5'); a.tik('Sluiten'); eq('weggehaald, dan vraagt hij het weer', a.invullen(hard='Bijna'), ['hard', 'na']); a.greep('Klaar'); a.dicht()
    # per ongeluk getikt, en verder niets gedaan
    a = nieuw(); a.greep('Route gelukt'); a.soort('Slab'); a.greep('Route gelukt'); a.tik('Haal weg: Slab 6'); a.tik('Sluiten'); eq('niets over', a.st()['bezig'], None); waar('je kunt weer kiezen', 'Lukt het niet helemaal?' in a.tekst())
    # wel genoteerd, niet afgemaakt
    a.greep('Route gelukt'); a.soort('Rechte wand'); a.dag('2026-12-30'); eq('de dag erna', a.h1(), 'Hoe ging het dinsdag?'); eq('de rest invullen', a.invullen(start='Vul in'), ['techniek', 'kracht', 'na']); eq('de route telt', a.st()['sessies'][-1]['gehaald'], [{'t': 'recht', 'c': 6}]); a.greep('Klaar'); a.dicht()
    # niets genoteerd, maar er lukte wel iets
    a = nieuw(); a.greep('Klaar'); a.greep('Soms'); a.greep('Ja'); eq('welke dan', a.h1(), 'Wat voor route was het?'); a.foto('94-welke'); a.tik('Terug'); eq('terug naar de vraag', a.h1(), 'Haalde je iets wat eerst niet lukte?'); a.greep('Ja'); a.soort('Dynamisch', 5); eq('door naar kracht', a.vraag(), 'kracht'); a.greep('Ja'); a.goed(); eq('bewaard', [a.st()['sessies'][-1]['gehaald'], a.st()['sessies'][-1]['moeilijk']], [[{'t': 'dyn', 'c': 5}], 2]); waar('in een zin', 'Je haalde een 5 met een sprong.' in a.tekst(), a.tekst()); a.dicht()
    a = nieuw(); a.greep('Klaar'); a.greep('Soms'); a.greep('Ja'); a.tik('Weet ik niet meer'); a.greep('Ja'); a.goed(); eq('zonder type telt hij ook', [a.st()['sessies'][-1].get('gehaald'), a.st()['sessies'][-1]['moeilijk']], [None, 2]); a.dicht()
    # een extra training op de dag na je testdag, als week 1 nog niet begonnen is
    s = json.loads(json.dumps(s0)); s['sessies'][0]['datum'] = s['start'] = '2026-12-26'; a = nieuw('2026-12-27', s); a.regel('Toch trainen'); a.p.locator('dialog .regel', has_text='Klimmen en kracht').tap(); a.greep('Route gelukt'); a.foto('95a-voor-week-1'); a.regel('Voetenwerk'); a.greep('Route gelukt'); a.soort('Overhang'); waar('noteren voor week 1', 'Voetenwerk gelukt' in a.tekst() and 'Iets moeilijks 1 gehaald' in a.tekst(), a.tekst()); eq('en afronden', a.invullen(), ['kracht', 'na']); eq('bewaard', a.st()['sessies'][-1]['gehaald'], [{'t': 'steil', 'c': 6}]); a.dicht()
    # testdag: de eerste keer je hoogste cijfer, daarna je pogingen
    a = App(br, '2026-12-27'); a.greep('Route gelukt'); a.tik('Een 4'); waar('een 4', 'Steeds iets moeilijker een 4' in a.tekst(), a.tekst()); a.greep('Route gelukt'); a.foto('95-cijfer'); a.tik('Een 5'); eq('niet nog eens gevraagd', a.invullen(), ['pulltest', 'krachttest', 'na']); eq('hoogste cijfer', a.st()['klimniveau'], 5); a.dicht()
    a = App(br, '2027-01-24', TESTDAG2); a.greep('Route gelukt'); a.foto('96-pogingen'); a.tik('Overhang: 2'); eq('gehaald', a.h1(), 'Gehaald!'); waar('in 2', 'Overhang in 2.' in a.tekst() and 'Drie routes van een 5 1 van 3' in a.tekst(), a.tekst()); a.foto('97-testdag', True)
    a.greep('Route gelukt'); a.tik('Overhang: 2'); eq('nog een keer tikken haalt hem weg', a.st()['bezig'], None); a.greep('Route gelukt'); a.tik('Rechte wand: 1'); a.greep('Klaar'); a.cijfer(5); eq('de rest vul je aan', [a.vraag(), a.p.locator('.keus [aria-pressed=true]').count()], ['klimtest', 1]); a.tik('Overhang: 3 of meer'); a.tik('Slab: niet gehaald'); a.greep('Verder'); eq('pogingen', a.st()['bezig']['antw']['klimtest']['wanden'], {'recht': 1, 'steil': 3, 'slab': 0}); a.dicht()
    a = App(br, '2027-01-24', TESTDAG2)
    for w in ('Rechte wand', 'Overhang', 'Slab'): a.greep('Route gelukt'); a.tik(f'{w}: 1')
    eq('alle drie genoteerd', a.invullen(), ['pulltest', 'krachttest', 'na']); eq('alles in één keer: een cijfer hoger', a.st()['klimniveau'], 6); a.greep('Klaar'); a.tik('Voortgang'); waar('de testdag telt per type mee', 'Rechte wand een 5 1 route gehaald' in a.tekst(), a.tekst()); a.dicht()
    # andere trainingen
    a = nieuw(); a.tik('Lukt het niet helemaal?'); a.regel('Kort klimmen'); a.greep('Route gelukt'); waar('zonder techniek van de week', 'Voetenwerk' not in a.vel() and a.klaargezet() == '5555', a.vel()); a.soort('Slab'); eq('korte training', a.invullen(), ['kracht', 'na']); waar('gewone route', 'Je haalde een 5 op een slab.' in a.tekst() and 'moeilijk' not in a.st()['sessies'][-1], a.tekst()); a.dicht()
    a = nieuw(); a.tik('Lukt het niet helemaal?'); a.regel('Kracht thuis'); eq('thuis valt er niets te noteren', a.p.locator('.grijp').count(), 1); a.dicht()
    a = nieuw(); a.regel('Doet er iets pijn?'); a.p.locator('.stop.oranje').tap(); a.tik('Vingers'); a.greep('Rustig aan'); a.greep('Route gelukt'); eq('gevoelig: alleen je techniek', a.vel(), 'Wat lukte er? Voetenwerk Goed als je een hele route klimt zonder je voeten te horen.'); a.dicht()
    vol = lambda d, w, l: {'id': d, 'datum': d, 'soort': 'vol', 'week': w, 'over': [], 'kracht': {}, 'routes': [], 'techniek': {'week': w, 'hoe': 2}, 'moeilijk': 2, 'gehaald': [{'t': x, 'c': c} for x, c in l]}
    toets = {'id': 't8', 'datum': '2027-02-21', 'soort': 'test', 'week': 8, 'over': [], 'kracht': {}, 'routes': [], 'test': {'pull': 6, 'dip': 7, 'split': 'stap2', 'cijfer': 5, 'wanden': {'recht': 1, 'steil': 2, 'slab': 0}}}
    s = json.loads(json.dumps(s0)); s['sessies'] += [toets]; a = nieuw('2027-02-23', s); eq('rustweek: niets te noteren', a.p.locator('.grijp').count(), 1); a.dicht()
    s = json.loads(json.dumps(s0)); s['sessies'] += [toets, vol('2027-03-21', 12, [])]; a = nieuw('2027-03-23', s); a.greep('Route gelukt'); waar('eindproject', a.vel().startswith('Wat lukte er? Eindproject Je haalde hem helemaal. Een andere route'), a.vel()); a.regel('Eindproject'); waar('gehaald', a.h1() == 'Lekker, gehaald!' and 'Eindproject gehaald' in a.tekst(), a.tekst()); a.invullen(); waar('op het eindscherm', 'Je haalde je eindproject!' in a.tekst(), a.tekst()); a.dicht()
    # waar je goed in bent
    a = nieuw(); a.tik('Voortgang'); waar('nog niets', 'Waar je goed in bent Rechte wand Nog niets genoteerd' in a.tekst() and 'Tik tijdens je training op Route gelukt.' in a.tekst(), a.tekst()); a.dicht()
    s = json.loads(json.dumps(s0)); s['sessies'] += [vol('2026-12-29', 1, [('steil', 6), ('recht', 5)]), vol('2027-01-03', 1, [('slab', 4), ('steil', 6)]), vol('2027-01-05', 2, [('recht', 5), ('dyn', 3)]), vol('2027-01-10', 2, [('slab', 4), ('steil', 7), ('slab', 3)])]
    a = nieuw('2027-01-11', s); a.tik('Voortgang'); a.foto('98-types', True); waar('sterk en zwak', 'Waar je goed in bent Overhang een 7 Je sterkste, 3 routes Rechte wand een 5 Nog maar 2 routes Slab een 4 Hier valt het meest te winnen Dynamisch een 3 Nog maar 1 route Je techniek' in a.tekst(), a.tekst())
    a.wakker(); a.p.locator('.types button', has_text='Slab').tap(); a.foto('99-slab'); waar('wat helpt bij een slab', 'Wat je haalde' in a.vel() and 'Een 4 2 keer Een 3 1 keer Deze technieken helpen hier Stille voeten' in a.vel() and 'Hoge voeten' in a.vel(), a.vel()); a.regel('Hoge voeten'); waar('door naar de uitleg', 'Zet elke voet één tree hoger' in a.vel(), a.vel()); a.tik('Sluiten'); a.tik('Sluiten')
    a.p.locator('.logwand .regel').first.tap(); waar('in je logboek', 'Iets moeilijks slab een 4, overhang een 7, slab een 3 3 gehaald' in a.vel(), a.vel()); a.dicht()
    # je zwakste type staat elke training voorop
    a = nieuw('2027-01-12', s); waar('op je blad', 'Twee routes die net niet lukken: eerst een slab, dan een overhang.' in a.tekst(), a.tekst()); a.foto('9a-zwakste', True)
    a.regel('Iets moeilijks'); waar('met de reden erbij', 'Eerst een slab Daar valt het meest te winnen' in a.vel() and a.vel().endswith('Houvast: op een slab haalde je tot nu toe een 4, op een overhang een 7.'), a.vel()); a.foto('9b-uitleg'); a.regel('Eerst een slab'); waar('door naar de slab', 'Daarom begin je bij Iets moeilijks met een slab.' in a.vel(), a.vel()); a.tik('Sluiten'); a.tik('Sluiten')
    a.greep('Route gelukt'); eq('elk type zijn eigen cijfer', [a.klaargezet(), a.p.locator('.cijferrij button').all_inner_texts()], ['5733', list('345678')]); a.foto('9c-cijfers'); a.soort('Slab'); a.greep('Route gelukt'); a.tik('Haal weg: Slab 3'); a.tik('Sluiten'); a.dicht()
    def na(noten, type, cijfer, voel='goed'):  # doe een training na deze drie, noteer één route en lees het eindscherm
        t = json.loads(json.dumps(s0)); t['sessies'] += [vol(d, w, l) for (d, w), l in zip((('2026-12-29', 1), ('2027-01-03', 1), ('2027-01-05', 2)), noten)]; a = nieuw('2027-01-10', t); a.greep('Route gelukt'); a.soort(type, cijfer); a.invullen(na=voel); return a
    a = na([[('steil', 6), ('recht', 5)], [('steil', 6), ('slab', 4)], [('steil', 6), ('slab', 4)]], 'Slab', 4); waar('nu is je zwakste type bekend', 'Volgende keer Eerst een slab Daar valt nu het meest te winnen. Pull-ups' in a.tekst(), a.tekst()); a.foto('9d-bekend', True); a.regel('Eerst een slab'); waar('meer erover', a.vel().startswith('Slab De wand helt van je af.'), a.vel()); a.tik('Sluiten'); a.tik('Er klopt iets niet'); a.greep('Klaar'); a.goed(); waar('ook na verbeteren', 'Eerst een slab' in a.tekst(), a.tekst()); a.dicht()
    a = na([[('steil', 6), ('recht', 4), ('slab', 3)], [('steil', 6), ('recht', 4), ('slab', 3)], [('steil', 6), ('recht', 4), ('slab', 4)]], 'Slab', 5); waar('ingehaald, dus een ander type', 'Volgende keer Eerst een rechte wand Op een slab ben je vooruitgegaan.' in a.tekst(), a.tekst()); a.dicht()
    a = na([[('steil', 5), ('slab', 4)], [('steil', 5), ('slab', 4)], [('steil', 5), ('slab', 4)]], 'Slab', 5); waar('alles gelijk', 'Volgende keer Weer je gewone schema Op een slab ben je vooruitgegaan.' in a.tekst(), a.tekst()); a.foto('9e-gelijk', True); a.dicht()
    a = na([[('steil', 6), ('recht', 4)], [('steil', 6), ('recht', 4), ('slab', 3)], [('steil', 6), ('recht', 4), ('slab', 3)]], 'Slab', 3); waar('een nieuw type is geen vooruitgang op het oude', 'Eerst een slab Daar valt nu het meest te winnen.' in a.tekst(), a.tekst()); a.dicht()
    a = na([[('steil', 6), ('slab', 4)], [('steil', 6), ('slab', 4)], [('steil', 6)]], 'Slab', 4, ('rood', 'Vingers')); waar('bij pijn geen plannen', 'Volgende keer' not in a.tekst() and 'Eerst een slab' not in a.tekst(), a.tekst()); a.dicht()
    # komt er eerst een testdag, dan staat de dag erbij waarop je dit weer doet, met de sets van die week
    def straks(dag, weken, *meer):
        t = json.loads(json.dumps(s0)); t['sessies'] += [*meer, *(vol(d, w, l) for (d, w), l in zip(weken, ([('steil', 6), ('recht', 5)], [('steil', 6), ('slab', 4)], [('steil', 6), ('slab', 4)])))]; a = nieuw(dag, t); a.greep('Route gelukt'); a.soort('Slab', 4); a.invullen(); return a
    a = straks('2027-01-19', (('2027-01-10', 2), ('2027-01-12', 3), ('2027-01-17', 3))); waar('na de testdag', 'Zondag weer.' in a.tekst() and 'Dinsdag 26 januari doe je Eerst een slab Daar valt nu het meest te winnen. Pull-ups' in a.tekst() and re.search(r'Pull-ups 3 sets van', a.tekst()), a.tekst()); a.foto('9f-na-de-testdag', True); a.dicht()
    a = straks('2027-02-09', (('2027-01-31', 5), ('2027-02-02', 6), ('2027-02-07', 6)), dict(toets, id='t4', datum='2027-01-24', week=4)); waar('eerst een donderdag voor de lol', 'Donderdag weer.' in a.tekst() and 'Zondag doe je Eerst een slab' in a.tekst(), a.tekst()); a.dicht()
    a = straks('2027-02-16', (('2027-02-07', 6), ('2027-02-09', 7), ('2027-02-14', 7)), dict(toets, id='t4', datum='2027-01-24', week=4)); waar('in de rustweek niets moeilijks, dus ook geen type', 'Dinsdag 23 februari doe je Pull-ups' in a.tekst() and 'Eerst een slab' not in a.tekst(), a.tekst()); a.dicht()

def techniek(br):
    """Twee weken per techniek: eerst makkelijk, dan iets moeilijker, en wat je al kunt komt terug."""
    basis = json.loads(json.dumps(TESTDAG2)); basis['sessies'] = basis['sessies'][:1]
    vol = lambda d, w, hoe, les=None: {'id': d, 'datum': d, 'soort': 'vol', 'week': w, 'over': [], 'kracht': {}, 'routes': [], 'techniek': dict({'week': w, 'hoe': hoe}, **({'les': les} if les else {})), 'moeilijk': 1}
    def met(dag, *l, **extra): return App(br, dag, dict(basis, sessies=basis['sessies'] + list(l), **extra))
    v1, v2 = vol('2026-12-29', 1, 1, 'voeten'), vol('2027-01-03', 1, 2, 'voeten')
    a = met('2027-01-05', v1, v2); waar('week 2: iets moeilijker, en ook bij je moeilijke routes', all(x in a.tekst() for x in ['Twee iets moeilijkere routes, weer een paar keer.', 'Denk ook nu aan stille voeten.']) and 'Film' not in a.tekst(), a.tekst()); a.foto('110-tweede-week', True)
    a.regel('Voetenwerk'); waar('allebei tegelijk', all(x in a.vel() for x in ['Nu allebei tegelijk.', 'Neem dan een makkelijkere route.', 'meestal een 5']), a.vel()); a.tik('Sluiten'); a.regel('Iets moeilijks'); waar('ook in de uitleg', 'Denk ook nu aan stille voeten.' in a.vel(), a.vel()); a.dicht()
    a = met('2027-01-05', v1, vol('2027-01-03', 1, 0, 'voeten')); waar('lukte het nog niet: nog een keer makkelijk', 'Klim twee makkelijke routes een paar keer, steeds iets netter.' in a.tekst() and 'Denk ook nu' not in a.tekst(), a.tekst()); a.dicht()
    a = met('2027-01-10', v1, v2); waar('de laatste keer film je', 'Twee iets moeilijkere routes, weer een paar keer. Film één poging.' in a.tekst(), a.tekst()); a.regel('Voetenwerk'); waar('uitleg bij het filmen', 'Film één poging en kijk hem meteen terug.' in a.vel(), a.vel()); a.maat('filmen'); a.foto('111-filmen'); a.dicht()
    a = met('2027-01-12', v1, v2); eq('week 3: iets nieuws', a.blokken()[1], 'Hangen en draaien'); waar('en je voeten komen terug', 'En vier heel makkelijke routes. Herhaal: stille voeten.' in a.tekst(), a.tekst()); a.foto('112-week-3', True)
    a.regel('Opwarmen'); a.regel('Herhaal: stille voeten'); waar('met uitleg', 'Hoor je hem landen?' in a.vel(), a.vel()); a.tik('Sluiten'); a.tik('Sluiten'); a.greep('Klaar'); eq('de vraag erbij', a.h1(), 'Klom je met gestrekte armen en je heup naar de wand?'); a.maat('vraag met twee films'); a.foto('113-vraag'); a.dicht()
    a = met('2027-01-12', v1, v2); a.tik('Lukt het niet helemaal?'); a.regel('Kort klimmen'); waar('een korte training houdt je techniek erin', 'Denk aan gestrekte armen.' in a.tekst(), a.tekst()); a.dicht()
    # rustig aan: dan blijft het makkelijk, zonder filmen
    a = met('2027-01-10', v1, v2, klacht={'waar': ['vingers'], 'sinds': '2027-01-09'}); waar('gevoelig: geen moeilijkere routes', 'Klim rustig. Alleen grote grepen, op een rechte wand.' in a.tekst() and 'Film' not in a.tekst(), a.tekst()); a.regel('Voetenwerk'); waar('ook in de uitleg', 'Film' not in a.vel() and 'Bij de eerste route' in a.vel(), a.vel()); a.dicht()
    # week 12 hangt af van hoe het ging
    ging = {1: 2, 2: 2, 3: 0, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2, 10: 2, 11: 2}; toets = lambda d, w: {'id': d, 'datum': d, 'soort': 'test', 'week': w, 'over': [], 'kracht': {}, 'routes': [], 'test': {'pull': 6, 'dip': 7, 'split': 'stap2', 'cijfer': 5, 'wanden': {'recht': 1, 'steil': 2, 'slab': 0}}}
    import datetime; di = lambda w: (datetime.date(2026, 12, 29) + datetime.timedelta(days=7 * (w - 1))).isoformat(); lang = sorted([vol(di(w), w, h, LESIDS[w - 1]) for w, h in ging.items()] + [toets('2027-01-24', 4), toets('2027-02-21', 8)], key=lambda s: s['datum'])
    a = met(di(12), *lang); eq('week 12: wat het minst ging', a.blokken()[1], 'Hangen en draaien'); a.regel('Hangen en draaien'); waar('met waarom', 'Dit ging tot nu toe het minst, dus je doet het nog een keer.' in a.vel(), a.vel()); a.maat('week 12'); a.tik('Sluiten'); a.tik('Voortgang'); a.foto('114-voortgang', True); waar('alles bij elkaar per onderwerp', 'Hangen en draaien 2 keer geoefend, laatst: soms' in a.tekst(), a.tekst()); a.dicht()
    # het schema laat zien wat er komt
    a = met('2026-12-29'); a.tik('Schema'); waar('twee weken', 'Techniek van week 1 en 2 Voetenwerk Stille voeten, precies op je tenen.' in a.tekst(), a.tekst()); a.wakker(); a.p.locator('.latten button').nth(11).tap(); waar('week 12 staat nog open', 'Techniek van week 12 Nog een keer' in a.tekst(), a.tekst()); a.p.locator('.themakaart').tap(); waar('Steil kiest', 'Steil kiest hem voor je' in a.vel(), a.vel()); a.maat('nog een keer'); a.dicht()
    # vooruit kijken: een training die nog moet komen, zoals het schema hem bedoelt
    a = met('2026-12-29'); a.tik('Schema'); komt = lambda week, dag: (a.wakker(), a.p.locator('.latten button').nth(week - 1).tap(), a.wakker(), a.p.locator('.regel', has_text=dag).first.tap(), a.vel(), a.tik('Sluiten'))[4]
    v = komt(2, 'zo 10'); waar('week 2 is al iets moeilijker', all(x in v for x in ['Twee iets moeilijkere routes, weer een paar keer. Film één poging.', 'Denk ook nu aan stille voeten.']), v); v = komt(3, 'di 12'); waar('en in week 3 komen je voeten terug', 'Herhaal: stille voeten.' in v and 'Klim twee makkelijke routes een paar keer' in v, v)
    v = komt(8, 'di 16'); waar('week 8', 'Herhaal: gestrekte armen.' in v and 'Denk ook nu aan hoge voeten.' in v, v); v = komt(12, 'zo 21'); waar('week 12 weet je nog niet', 'Nog een keer half uur De techniek die tot dan toe het minst goed ging.' in v and 'Film' not in v, v); a.wakker(); a.p.locator('.regel', has_text='di 16').first.tap(); a.regel('Nog een keer'); waar('ook in de uitleg', 'De techniek die tot dan toe het minst goed ging.' in a.vel(), a.vel()); a.dicht()
    # donderdag: iets extra's
    a = met('2027-02-04', v1, v2, vol('2027-02-02', 6, 1, 'overhang')); eq('donderdag', a.blokken(), ['Opwarmen', 'Klimmen']); waar('niets te herhalen', 'Herhaal' not in a.tekst(), a.tekst()); a.regel('Klimmen'); a.regel('Hiel als haak'); waar('let op je knie', 'Haal je hiel eraf' in a.vel(), a.vel()); a.dicht()
    # een telefoon met trainingen uit de tijd van één techniek per week
    a = met('2027-02-23', vol(di(1), 1, 1), vol(di(2), 2, 2), vol(di(7), 7, 2), toets('2027-02-21', 8)); a.tik('Voortgang'); waar('oude trainingen houden hun naam', 'Route lezen Dinsdag gelukt' in a.tekst() and 'Voetenwerk 2 keer geoefend, laatst: gelukt' in a.tekst(), a.tekst()); a.regel('Route lezen'); waar('en hun uitleg', 'Wijs vanaf de grond aan' in a.vel(), a.vel()); a.tik('Sluiten'); a.wakker(); a.p.locator('.logwand .regel').last.tap(); a.dicht()

def muscle(br):
    """Op weg naar een muscle-up, en dips als opdrukken pijn doet."""
    a = testdag(br); s0 = a.st(); a.dicht(); s0['kracht']['dip'] = {'modus': 'zakken', 'herh': 4, 'kg': 0}; s0['sessies'][0]['test'].update(pull=7, dip=1); s0['dipstation'] = True
    for w, h in ((390, 797), (320, 548)):
        a = App(br, '2026-12-29', s0, w=w, h=h); a.tik('Voortgang'); waar('stand', 'Op weg naar een muscle-up Pull-ups 7 van 10 Nog 3 erbij Dips 1 van 8 Nog 7 erbij De beweging Leer je na week 13' in a.tekst(), a.tekst()); a.foto(f'a1-{w}-voortgang', True)
        a.wakker(); a.p.locator('.types button', has_text='De beweging').tap(); waar('nog geen knop', 'De stappen, na week 13' in a.vel() and not a.p.locator('dialog .grijp').count(), a.vel()); a.foto(f'a2-{w}-stappen')
        for t in ('1. Hoge', '2. Dips', '3. Rustig', '4. Met'): a.regel(t); a.foto(f'a3-{w}-{t[0]}'); a.tik('Sluiten')
        a.tik('Sluiten'); a.wakker(); a.p.locator('.types button', has_text='1 van 8').tap(); a.regel('Doet opdrukken pijn?'); a.foto(f'a4-{w}-pijn'); a.greep('Alleen omlaag'); eq('alle vellen dicht', a.p.locator('dialog').count(), 0); eq('bewaard', [a.st()['dipPijn'], a.st()['kracht']['dip']['modus']], [True, 'zakken']); waar('op de kaart', 'Eerst opdrukken zonder pijn' in a.tekst(), a.tekst()); a.foto(f'a5-{w}', True)
        a.tik('Vandaag'); waar('op je blad', 'Dips alleen omlaag 3 sets van 4' in a.tekst(), a.tekst()); a.tik('Instellingen'); a.maat(f'{w} instellingen'); a.regel('Je gaat bij dips'); a.foto(f'a6-{w}-terug'); a.greep('Opdrukken gaat weer'); eq('twee per set', a.st()['kracht']['dip'], {'modus': 'gewoon', 'herh': 2, 'kg': 0}); a.regel('Doet opdrukken pijn?'); a.tik('Omlaag doet ook pijn'); eq('push-ups', a.st()['dipstation'], False); a.dicht()
    s = json.loads(json.dumps(TESTDAG2)) | {'dipPijn': True}; s['kracht']['dip'] = {'modus': 'zakken', 'herh': 6, 'kg': 0}; a = App(br, '2027-01-24', s); waar('testdag zonder dips', 'Push-ups en benen' in a.tekst() and 'Dips' not in a.tekst(), a.tekst()); a.invullen(); eq('push-ups getest', ['push' in a.st()['sessies'][-1]['test'], 'dip' in a.st()['sessies'][-1]['test'], a.st()['kracht']['dip']['modus']], [True, False, 'zakken']); a.foto('a7-testdag', True); a.dicht()
    s = json.loads(json.dumps(TESTDAG2)); s['sessies'] += [{'id': f't{w}', 'datum': d, 'soort': 'test', 'week': w, 'over': [], 'kracht': {}, 'routes': [], 'test': {'pull': 11, 'dip': 9, 'split': 'stap2', 'cijfer': 5}} for d, w in (('2027-01-24', 4), ('2027-02-21', 8), ('2027-03-28', 13))]
    a = App(br, '2027-03-30', s); a.regel('Muscle-up'); a.greep('Begin met stap 1'); waar('stap 1', 'Stap 1 van 4: hoge pull-ups' in a.tekst(), a.tekst())
    for n in range(2, 5): a.regel('Muscle-up'); a.greep('Deze stap lukt'); eq(f'stap {n}', a.st()['muscle'], n)
    a.regel('Muscle-up'); a.foto('a8-stap-4'); a.tik('Een stap terug'); eq('terug', a.st()['muscle'], 3); a.regel('Muscle-up'); a.greep('Deze stap lukt'); a.regel('Muscle-up'); a.greep('Deze stap lukt'); waar('gehaald', 'Muscle-up Gehaald!' in a.tekst(), a.tekst()); a.regel('Muscle-up'); a.foto('a9-gehaald'); a.dicht()

def anders(br):
    """Vandaag niet, thuis, korter, gevoelig, pijn, vergeten, en een training die open bleef staan."""
    a = testdag(br); s0 = a.st(); a.dicht(); nieuw = lambda dag='2026-12-29', s=s0: App(br, dag, s)
    a = nieuw(); a.tik('Lukt het niet helemaal?'); a.foto('54-lukt-niet'); a.regel('Vandaag niet'); eq('vandaag niet', a.h1(), 'Rustdag'); waar('donderdag als inhaaldag', 'Klimmen en kracht Donderdag' in a.tekst(), a.tekst())
    a.tik('Schema'); a.foto('55-schema-kan-niet', True); waar('schema toont de inhaaldag', 'do 31 Klimmen en kracht' in a.tekst(), a.tekst()[:500])
    a.regel('Kan niet'); a.tik('Vandaag'); eq('kan toch', a.h1(), 'Klimmen en kracht')
    a.dag('2026-12-31'); eq('dinsdag gemist', a.h1(), 'Klimmen en kracht'); waar('reden erbij', 'Vandaag in plaats van dinsdag' in a.tekst()); a.dicht()
    a = nieuw(); a.tik('Schema'); a.p.locator('.regel', has_text='zo 3').tap(); a.foto('56-dag-vel'); a.tik('Dan kan ik niet'); eq('zondag staat uit', a.st()['dagen'], {'2027-01-03': {'keuze': 'niet'}}); a.foto('57-zondag-uit', True); a.dicht()
    a = nieuw(); a.tik('Lukt het niet helemaal?'); a.regel('Kracht thuis'); eq('thuis', [a.h1(), a.blokken()], ['Kracht thuis', ['Opwarmen', 'Kracht']]); a.foto('58-thuis', True); a.tik('Toch niet'); eq('toch niet thuis', a.h1(), 'Klimmen en kracht')
    a.tik('Lukt het niet helemaal?'); a.regel('Kracht thuis'); eq('thuis ingevuld', a.invullen(), ['kracht', 'na']); eq('thuisversie', sorted(a.st()['sessies'][-1]['kracht']), ['pull', 'push', 'split']); a.greep('Klaar'); a.dag('2026-12-31'); eq('na thuis geen inhaaltraining', a.h1(), 'Rustdag'); a.dicht()
    a = nieuw(); a.tik('Lukt het niet helemaal?'); a.regel('Kort klimmen'); eq('korter', [a.h1(), a.blokken()], ['Korte training', ['Opwarmen', 'Klimmen', 'Kracht']]); eq('ingevuld', a.invullen(), ['kracht', 'na']); waar('korte training houdt het doel vast', 'dit was een korte training' in a.tekst(), a.tekst()); a.foto('59-na-kort', True); a.dicht()
    # toch trainen op een rustdag, ook voordat week 1 begint
    a = nieuw('2026-12-28'); a.regel('Toch trainen'); a.foto('59b-toch-trainen'); a.p.locator('dialog .regel', has_text='Klimmen voor de lol').tap(); eq('voor de lol', [a.h1(), a.blokken()], ['Klimmen voor de lol', ['Opwarmen', 'Klimmen']]); eq('alleen je vingers', a.invullen(), ['na']); eq('bewaard', a.st()['sessies'][-1]['soort'], 'lol'); a.dicht()
    a = nieuw('2026-12-28', dict(s0, basis='2027-01-04')); a.regel('Toch trainen'); a.p.locator('dialog .regel', has_text='Klimmen en kracht').tap(); a.invullen(); a.greep('Klaar'); a.tik('Voortgang'); waar('een extra training voor week 1 telt bij de eerste techniek', 'Voetenwerk Maandag soms' in a.tekst(), a.tekst()); a.dicht()
    # kracht niet gedaan: woensdag thuis
    a = nieuw(); a.greep('Klaar'); a.greep('Ja'); a.greep('Ja'); eq('je zei net dat het lukte', a.p.get_by_role('button', name='Niet gedaan').count(), 0); a.tik('Weet ik niet meer'); a.tik('Niet gedaan'); a.goed(); eq('gestopt', a.p.locator('.klaar').count(), 1); eq('kracht overgeslagen', a.st()['sessies'][-1]['over'], ['pull', 'dip', 'pushextra', 'split']); a.greep('Klaar')
    a.dag('2026-12-30'); waar('kracht staat open', 'push-ups en split squats nog open' in a.tekst(), a.tekst()); a.foto('60-kracht-open', True); a.tik('Nu doen'); eq('kracht thuis', a.h1(), 'Kracht thuis'); a.invullen(); eq('ingehaald', sorted(a.st()['sessies'][-1]['kracht']), ['push', 'split']); a.dicht()
    a = nieuw(); a.greep('Klaar'); [a.tik('Niet gedaan') for _ in range(3)]; eq('niets gedaan is niets bewaard', [len(a.st()['sessies']), a.st()['bezig'], a.h1()], [1, None, 'Klimmen en kracht']); a.dicht()
    # niets ingevuld: de dagen erna vraagt Steil ernaar
    a = nieuw('2026-12-30'); waar('vraagt naar dinsdag', 'Heb je dinsdag getraind?' in a.tekst(), a.tekst()); a.foto('61-vergeten', True); a.tik('Ja, vul in'); eq('meteen de vragen', a.vraag(), 'techniek'); a.greep('Ja'); a.greep('Nog niet'); a.greep('Ja'); a.goed(); eq('op de goede dag', a.st()['sessies'][-1]['datum'], '2026-12-29'); a.greep('Klaar'); waar('en dan niet meer', 'Heb je' not in a.tekst()); a.dicht()
    a = nieuw('2026-12-30'); a.tik('Nee'); waar('niet getraind', 'Heb je' not in a.tekst() and a.st()['dagen'] == {'2026-12-29': {'keuze': 'niet'}}); a.tik('Schema'); a.regel('Klimmen en kracht') if a.p.locator('.gemist').count() and False else None; a.p.locator('.gemist').first.tap(); a.foto('62-toch-gedaan'); a.tik('Ja, vul in'); eq('via het schema alsnog', a.vraag(), 'techniek'); a.dicht()
    # half ingevuld en de volgende dag verder
    a = nieuw(); a.greep('Klaar'); a.greep('Soms'); a.dag('2026-12-30'); eq('open gebleven', a.h1(), 'Hoe ging het dinsdag?'); a.foto('63-open-gebleven', True); eq('de rest', a.invullen(start='Vul in'), ['hard', 'kracht', 'na']); eq('bewaard op de goede dag', a.st()['sessies'][-1]['datum'], '2026-12-29'); a.dicht()
    a = nieuw(); a.greep('Klaar'); a.greep('Soms'); a.dag('2026-12-30'); a.tik('Toch niet getraind'); a.foto('64-weggooien'); a.p.locator('dialog .gevaar').tap(); eq('weggegooid', [a.st()['bezig'], len(a.st()['sessies']), a.h1()], [None, 1, 'Rustdag']); a.dicht()
    # morgen afzeggen vanaf Vandaag
    a = nieuw('2026-12-28'); a.regel('Klimmen en kracht'); a.tik('Dan kan ik niet'); waar('zegt wat er dan gebeurt', 'Morgen staat uit. Je kunt donderdag klimmen.' in a.p.locator('.meld').inner_text(), a.p.locator('.meld').inner_text()); a.dicht()
    # iets gevoelig: het plan past zich aan tot je zegt dat het weer goed is
    a = nieuw(); a.regel('Doet er iets pijn?'); a.foto('65-vingers', True); a.p.locator('.stop.oranje').tap(); a.foto('65b-gevoelig', True); a.greep('Rustig aan'); waar('eerst een plek kiezen', 'Kies eerst' in a.tekst()); a.tik('Vingers'); a.greep('Rustig aan'); eq('niets moeilijks', a.blokken(), ['Opwarmen', 'Voetenwerk', 'Kracht']); waar('zonder pull-ups, met grote grepen', 'Pull-ups' not in a.tekst() and 'Alleen grote grepen' in a.tekst(), a.tekst()); a.foto('66-rustig', True)
    eq('invullen', a.invullen(na=('oranje', 'Vingers')), ['techniek', 'kracht', 'na']); waar('ook op het eindscherm', 'je volgende training is rustig' in a.tekst(), a.tekst()); a.greep('Klaar'); a.dag('2027-01-03'); waar('zondag nog steeds', 'Je vingers waren gevoelig' in a.tekst()); a.dag('2027-01-12'); waar('na twee weken een fysiotherapeut', 'Ga er een keer mee naar een fysiotherapeut' in a.tekst(), a.tekst()); a.tik('Het is weer goed'); waar('weer gewoon', 'Iets moeilijks' in a.tekst() or 'rustig' in a.tekst()); eq('klacht weg', a.st()['klacht'], None); a.dicht()
    # niet goed
    a = nieuw(); eq('na afloop pijn', a.invullen(na=('rood', 'Vingers'))[-1], 'na'); waar('geen feest, wel wat je doet', 'Stop met klimmen. Laat een fysiotherapeut of huisarts' in a.tekst() and not a.p.locator('.confetti').count(), a.tekst()); a.foto('66b-pijn-klaar', True); a.greep('Klaar'); eq('rood', a.h1(), 'Even niet klimmen'); a.foto('67-even-niet', True); a.dag('2027-01-05'); eq('blijft staan', a.h1(), 'Even niet klimmen'); a.tik('Het is weer goed'); eq('terug: kort', a.h1(), 'Korte training'); waar('uitleg bij terug', 'net terug' in a.tekst()); a.dicht()

def bewaren(br):
    a = testdag(br); a.greep('Klaar'); a.tik('Instellingen')
    with a.p.expect_download() as d: a.regel('Bewaar een back-up')
    pad = d.value.path(); eq('naam van de back-up', d.value.suggested_filename, 'steil-2026-12-27.json'); j = json.load(open(pad)); eq('inhoud', len(j['staat']['sessies']), 1)
    a.regel('Alles wissen'); a.foto('66-wissen'); a.tik('Wis alles'); eq('gewist', a.st()['sessies'], [])
    b = App(br, '2026-12-28'); b.tik('Instellingen')
    with b.p.expect_file_chooser() as k: b.regel('Zet een back-up terug')
    k.value.set_files({'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"app":"fretjacht"}'}); b.p.wait_for_selector('.meld'); waar('verkeerd bestand', 'geen back-up van Steil' in b.p.locator('.meld').inner_text())
    with b.p.expect_file_chooser() as k: b.regel('Zet een back-up terug')
    k.value.set_files(pad); b.p.wait_for_selector('dialog'); b.foto('67-terugzetten'); b.tik('Zet terug'); eq('teruggezet', b.st()['basis'], '2026-12-28'); eq('rust', b.h1(), 'Rustdag'); b.dicht()
    a.dicht()
    a = testdag(br); a.c.grant_permissions(['clipboard-read', 'clipboard-write'], origin=URL[:-7]); a.greep('Klaar'); a.tik('Instellingen'); a.regel('Kopieer als tekst'); a.p.wait_for_selector('.meld'); t = a.p.evaluate('navigator.clipboard.readText()'); waar('kopie', 'Klimniveau: 5' in t and 'Pull-ups: 3 sets van 2' in t, t); print('--- kopie als tekst ---\n' + t + '\n---'); a.dicht()
    # kapotte opslag en een kapotte training geven nooit een leeg scherm
    a = App(br, '2026-12-25', staat={'v': 1, 'sessies': 'kapot'}); eq('kapotte opslag', a.h1(), 'Zondag begin je'); a.dicht()
    s = testdag(br); st = s.st(); s.dicht(); a = App(br, '2026-12-29', dict(st, bezig={'datum': '2026-12-29', 'soort': 'bestaatniet', 'antw': {}, 'week': 1}))
    waar('vangnet', 'Dit scherm lukt niet' in a.tekst(), a.tekst()); a.foto('68-vangnet'); a.tik('Gooi de open training weg'); eq('na vangnet', a.h1(), 'Klimmen en kracht'); a.fouten.clear(); a.dicht()
    # een telefoon met de vorige versie erop: een open training, en iets gevoelig
    oud = lambda **b: dict(st, bezig=dict({'id': 'o', 'datum': '2026-12-29', 'soort': 'vol', 'week': 1, 'half': False, 'check': {'kleur': 'groen'}, 'delen': ['warm', 'pull', 'techniek', 'hard', 'dip', 'split'], 'stap': 3, 'test': {}, 'kracht': {}, 'routes': [], 'route': None, 'over': [], 'tel': {}, 'rust': None}, **b), inst={'geluid': True, 'trillen': False, 'rust': 90, 'rustRoute': 150})
    a = App(br, '2026-12-29', oud(routes=[{'niveau': 6, 'gehaald': True}])); eq('open training van de vorige versie', [a.h1(), a.st()['bezig'].get('delen') is not None], ['Klimmen en kracht', True]); waar('gehaalde route telt mee', 'Iets moeilijks gehaald' in a.tekst(), a.tekst()); eq('afmaken', a.invullen(), ['techniek', 'kracht', 'na']); eq('trillen bleef uit', a.st()['inst'], {'trillen': False}); a.dicht()
    a = App(br, '2027-01-03', dict(st, oranjeSinds='2026-12-29', sessies=st['sessies'] + [{'id': 'o', 'datum': '2026-12-29', 'soort': 'vol', 'week': 1, 'check': {'kleur': 'oranje', 'waar': ['ellebogen']}, 'over': [], 'kracht': {'dip': {'sets': [4, 4, 3], 'aantal': 3, 'doel': {'modus': 'gewoon', 'herh': 4, 'kg': 0}}}, 'routes': [{'niveau': 5, 'gehaald': True}]}])); waar('gevoelig van de vorige versie', 'Je ellebogen waren gevoelig' in a.tekst(), a.tekst()); a.tik('Voortgang'); a.wakker(); a.p.locator('.logwand button').first.tap(); waar('oude training in het logboek', 'Dips 4, 4, 3' in a.vel() and 'Routes van een 5 1 van 1 gehaald' in a.vel(), a.vel()); a.dicht()

def offline(br):
    a = App(br, '2026-12-25', sw=True); a.p.wait_for_function('navigator.serviceWorker.controller', timeout=8000)
    a.c.set_offline(True); a.p.reload(); eq('zonder internet', a.h1(), 'Zondag begin je'); eq('letter zonder internet', a.p.evaluate("document.fonts.check('500 20px Gabarito')"), True); a.c.set_offline(False)
    sw, html = (open(os.path.join(ROOT, 'steil', n), encoding='utf-8').read() for n in ('sw.js', 'index.html')); v = re.search(r'steil-(\w{8})', sw)[1]
    Server.extra = {'/steil/sw.js': sw.replace(v, 'nieuwe00').encode(), **{p: html.replace(v, 'nieuwe00').encode() for p in ('/steil/', '/steil/index.html')}}
    a.p.evaluate("caches.open('andere-app').then(c => c.put('/x', new Response('x')))"); a.p.reload(); a.p.wait_for_selector('.meld.nieuw', timeout=8000); a.foto('69-nieuwe-versie'); a.tik('Vernieuw'); a.p.wait_for_function("document.documentElement.dataset.versie === 'nieuwe00'", timeout=8000)
    eq('oude cache weg, andere app blijft', sorted(a.p.evaluate('caches.keys()')), ['andere-app', 'steil-nieuwe00']); Server.extra = {}; a.fouten = [f for f in a.fouten if 'ERR_INTERNET_DISCONNECTED' not in f and 'Failed to update a ServiceWorker' not in f]; a.dicht()

def hele_schema(br):
    """Alle dertien weken door de schermen, met af en toe een gemiste dag."""
    import datetime
    a = App(br, '2026-12-27', reduced_motion='reduce'); d = datetime.date(2026, 12, 27); n = 0; soorten = {}
    while d <= datetime.date(2027, 3, 30):
        dag = d.isoformat(); a.dag(dag); kop = a.h1(); training = a.p.locator('.voet .grijp b', has_text='Klaar').count() and a.p.locator('.plan').count()
        if a.p.locator('.melding', has_text='getraind?').count(): a.maat(f'vergeten {dag}'); a.tik('Nee'); training = a.p.locator('.voet .grijp b', has_text='Klaar').count()
        if d.weekday() == 0 and a.p.locator('#kg').count():
            a.p.fill('#kg', f'{83 + (d - datetime.date(2026, 12, 27)).days / 30:.1f}'.replace('.', ',')); a.p.locator('.gewicht .klein').tap()
            if a.p.locator('dialog').count(): a.tik('Sluiten')
            if dag == '2027-02-22': a.tik('Schema'); a.foto('70-schema-week-9', True); waar('rustweek', 'rustweek' in a.tekst()); a.tik('Vandaag')
        if training and n % 7 != 5:
            a.maat(f'vandaag {dag}'); t = a.tekst(); bl = a.blokken(); half = 'Rustweek: je doet minder' in t
            onder = a.p.locator('.plan li').last.bounding_box(); waar(f'{dag} alles in één keer in beeld', onder['y'] + onder['height'] <= a.p.locator('.voet .grijp').first.bounding_box()['y'] + 2, onder)
            if dag in ('2027-02-07', '2027-03-23', '2027-01-24'): a.foto(f'71-vandaag-{dag}', True)
            if 'Iets moeilijks' in bl: waar(f'{dag} wanden', ('een rechte wand en een overhang' in t or 'een slab en een overhang' in t) if dag <= '2027-01-24' or d.weekday() == 6 else 'niet lukken, op een overhang' in t, t)
            week = (d - datetime.date(2026, 12, 28)).days // 7 + 1
            if d.weekday() in (1, 6) and week > 0 and 'Klimmen en kracht' in kop: waar(f'{dag} techniek van week {week}', (LESSEN[week - 1] or bl[1]) == bl[1] and bl[1] in LESSEN, bl); waar(f'{dag} filmen', ('Film één poging.' in t) == ((d.weekday(), week) in ((6, 2), (1, 4), (6, 6), (1, 8), (6, 11), (6, 12))), t)
            if week > 3 and kop in ('Klimmen en kracht', 'Testdag'): waar(f'{dag} iets komt terug', 'Herhaal: ' in t, t)
            if half: waar(f'{dag} rustweek: niets moeilijks', 'Iets moeilijks' not in bl, bl)
            v = a.invullen(techniek=['Nog niet', 'Soms', 'Ja'][n % 3], hard=['Nog niet', 'Bijna', 'Ja'][n % 3], kracht=['Ja', 'Makkelijk'][n % 2], maat=dag); s = a.st(); soort = s['sessies'][-1]['soort']; soorten[soort] = soorten.get(soort, 0) + 1
            waar(f'{dag} hooguit vier vragen', 1 <= len(v) <= 4, v); waar(f'{dag} afgerond', s['bezig'] is None and s['sessies'][-1]['datum'] == dag, kop)
            if dag in ('2027-01-24', '2027-03-28'): a.foto(f'72-klaar-{dag}', True)
        if training or kop != 'Rustdag': n += 1
        d += datetime.timedelta(days=1)
    s = a.st(); print('hele schema:', soorten, 'cijfer', s['klimniveau'], {k: v and [v['modus'], v['herh'], v['kg']] for k, v in s['kracht'].items()})
    eq('dertien weken klaar', a.h1(), '13 weken klaar'); a.foto('73-klaar', True); a.greep('Je voortgang'); a.foto('74-voortgang-na-13-weken', True); a.tik('Laat alles zien'); waar('alle trainingen in de lijst', a.p.locator('.logwand button').count() == len(s['sessies'])); a.tik('Alle technieken'); waar('alle geoefende technieken', a.p.locator('.techprent').count() >= 6, a.p.locator('.techprent').count()); a.tik('Schema'); a.foto('75-schema-week-13', True)
    waar('vier testdagen', soorten.get('test') == 4, soorten); a.dicht()

def aapje(br):
    """Tikt duizenden keren op een willekeurige knop. Er mag nooit iets stukgaan."""
    import datetime, random
    VAAK = ('Klaar', 'Vul in', 'Verder', 'Nog niet', 'Soms', 'Bijna', 'Ja', 'Makkelijk', 'Goed', 'Dips', 'Op de grond', 'Ja, vul in')
    for zaad in (1, 2, 3):
        r = random.Random(zaad); d = datetime.date(2026, 12, 25); a = App(br, d.isoformat(), reduced_motion='reduce'); laatst = []; n = 0
        for stap in range(1500):
            knoppen = a.p.evaluate("""() => { const l = document.querySelector('dialog[open]:last-of-type') || document.getElementById('app'); document.querySelectorAll('[data-aap]').forEach(e => delete e.dataset.aap);
              return [...l.querySelectorAll('button:not(:disabled)')].map((b, i) => { b.dataset.aap = i; return b.getAttribute('aria-label') || (b.querySelector('b') || b).textContent.trim(); }); }""")
            kan = [(i, t) for i, t in enumerate(knoppen) if not any(x in t for x in ('Wis alles', 'Vraag iemand', 'back-up', 'Kopieer'))]
            if not kan: a.p.clock.run_for(3000); continue
            gew = [30 if t in VAAK else 1 for _, t in kan]  # grote knoppen vaker, anders komt hij nooit een training door
            i, t = r.choices(kan, gew)[0]; laatst = (laatst + [t[:24]])[-12:]
            if r.random() < .9: a.wakker()
            a.p.evaluate(f"document.querySelector('[data-aap=\"{i}\"]').click()"); n += 1
            if a.fouten or 'Dit scherm lukt niet' in a.tekst(): break
            if stap % 45 == 44:
                d += datetime.timedelta(days=r.choice((1, 1, 1, 2, 5) if r.random() < .97 else (20,))); a.dag(d.isoformat())
        s = a.st() or {'sessies': [], 'kracht': {}}
        waar(f'aapje {zaad}: niets stuk na {n} tikken', not a.fouten and a.p.locator('main').count() == 1 and 'Dit scherm lukt niet' not in a.tekst(), f'{a.fouten} na {laatst} op {d}')
        waar(f'aapje {zaad}: dagen op volgorde', [x['datum'] for x in s['sessies']] == sorted(x['datum'] for x in s['sessies']))
        waar(f'aapje {zaad}: doelen kloppen', all(v is None or (1 <= v['herh'] <= 15 and 0 <= v['kg'] <= 60) for v in s['kracht'].values()), s['kracht'])
        print(f'  aapje {zaad}: {n} tikken, {len(s["sessies"])} trainingen, tot {d}'); a.fouten.clear(); a.c.close()

def klein(br):
    """Een kleine telefoon en een grote: past alles nog?"""
    for w, h in ((320, 548), (375, 553), (390, 664), (430, 873)):
        a = App(br, '2026-12-25', w=w, h=h); a.maat(f'{w} voor de start'); a.dag('2026-12-27'); a.foto(f'76-{w}-testdag', True); a.invullen(maat=f'{w} testdag'); eq(f'{w} klaar', a.h1(), 'Je schema is klaar'); a.foto(f'77-{w}-klaar'); a.greep('Klaar'); a.maat(f'{w} klaar voor vandaag'); a.tik('Schema'); a.maat(f'{w} schema'); a.tik('Voortgang'); a.maat(f'{w} voortgang')
        a.dag('2026-12-29'); a.foto(f'78-{w}-training', True)
        if h > 800: waar(f'{w} alles in één keer in beeld', a.p.locator('.plan li').last.bounding_box()['y'] + a.p.locator('.plan li').last.bounding_box()['height'] < a.p.locator('.voet .grijp').first.bounding_box()['y'])
        for b in ('Opwarmen', 'Voetenwerk', 'Iets moeilijks', 'Kracht'): a.regel(b); a.maat(f'{w} uitleg {b}'); a.tik('Sluiten')
        a.greep('Route gelukt'); a.foto(f'79-{w}-noteer'); a.soort('Dynamisch'); a.foto(f'79-{w}-gehaald', True); a.greep('Route gelukt'); a.soort('Rechte wand', 7); a.greep('Route gelukt'); a.maat(f'{w} genoteerd'); a.tik('Haal weg: Dynamisch 6'); a.tik('Haal weg: Rechte wand 7'); a.tik('Sluiten')
        a.greep('Klaar'); a.foto(f'79-{w}-vraag'); a.greep('Soms'); a.greep('Bijna'); a.foto(f'79-{w}-kracht'); a.greep('Niet alles'); a.foto(f'79-{w}-wat-niet'); a.greep('Verder'); a.goed(); a.foto(f'80-{w}-klaar', True); a.greep('Klaar'); a.dicht()
        s = json.loads(json.dumps(TESTDAG2)); s['sessies'][1]['gehaald'] = [{'t': t, 'c': c} for t, c in (('steil', 6), ('steil', 7), ('steil', 7), ('slab', 4), ('slab', 4), ('slab', 4), ('recht', 7), ('recht', 6))]; a = App(br, '2027-01-26', s | {'sessies': s['sessies'] + [{'id': 't2', 'datum': '2027-01-24', 'soort': 'test', 'week': 4, 'over': [], 'kracht': {}, 'routes': [], 'test': {'pull': 5}}]}, w=w, h=h)
        a.foto(f'83-{w}-zwakste', True); a.regel('Iets moeilijks'); a.maat(f'{w} uitleg zwakste'); a.tik('Sluiten'); a.greep('Route gelukt'); eq(f'{w} zes cijfers', a.p.locator('.cijferrij button').count(), 6); a.foto(f'83-{w}-cijfers'); a.soort('Rechte wand', 6); a.invullen(maat=f'{w} zwakste'); a.foto(f'84-{w}-volgende-keer', True); a.dicht()
        s = json.loads(json.dumps(TESTDAG2)); a = App(br, '2027-01-24', s, w=w, h=h); a.foto(f'81-{w}-testdag-2', True); a.invullen(maat=f'{w} testdag 2'); a.foto(f'82-{w}-klaar', True); a.dicht()

# een telefoon in week 4, vlak voor de tweede testdag
TESTDAG2 = {'v': 1, 'gemaakt': '2026-12-25', 'start': '2026-12-27', 'basis': '2026-12-28', 'gitaar': None, 'dipstation': True, 'klimniveau': 5, 'kracht': {'pull': {'modus': 'gewoon', 'herh': 4, 'kg': 0, 'mis': 0}, 'dip': {'modus': 'gewoon', 'herh': 7, 'kg': 0, 'mis': 0}, 'push': {'modus': 'gewoon', 'herh': 10, 'kg': 0}, 'split': {'modus': 'stap2', 'herh': 9, 'kg': 0, 'mis': 0}},
  'sessies': [{'id': 't', 'datum': '2026-12-27', 'soort': 'test', 'week': 0, 'over': [], 'kracht': {}, 'routes': [], 'test': {'pull': 4, 'dip': 5, 'split': 'stap1', 'cijfer': 5}}, {'id': 'v', 'datum': '2027-01-19', 'soort': 'vol', 'week': 4, 'over': [], 'kracht': {}, 'routes': [], 'techniek': {'week': 4, 'hoe': 1}, 'moeilijk': 2}], 'bezig': None, 'gewicht': [{'datum': '2026-12-28', 'kg': 83.2}, {'datum': '2027-01-18', 'kg': 84.4}], 'dagen': {}, 'blok': None, 'klacht': None, 'terug': False, 'inst': {'trillen': True}}

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
    kies = sys.argv[1:]
    for f in (begin, rustig, installeren, gewone_training, techniek, vragen, noteren, muscle, anders, bewaren, offline, klein, aapje, hele_schema):
        if kies and f.__name__ not in kies: continue
        v = goed; 
        try: f(br)
        except Exception as e: fout.append(f.__name__); print(f'FOUT {f.__name__} gestopt: {str(e)[:700]}')
        print(f'{f.__name__}: {goed - v} goed')
    br.close()
print(f'{goed} goed, {len(fout)} fout' + (': ' + ', '.join(fout) if fout else ''))
sys.exit(1 if fout else 0)
