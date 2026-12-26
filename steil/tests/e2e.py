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
    def regel(self, tekst): self.wakker(); self.p.locator('.regel, .meting, .halte', has=self.p.locator('b', has_text=re.compile(f'^{re.escape(tekst)}'))).last.tap()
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
          const w = innerWidth, uit = [], vel = document.querySelector('dialog[open]'), bron = vel || document;
          if (document.documentElement.scrollWidth > w) uit.push('te breed: ' + document.documentElement.scrollWidth);
          for (const b of bron.querySelectorAll('button:not(.latten button), input:not(.hx input)')) { const r = (b.closest('label.schakel') || b).getBoundingClientRect(); if (!r.width) continue;
            if (r.height < 43.5 || r.width < 40) uit.push(`klein: ${b.textContent.trim().slice(0, 20) || b.getAttribute('aria-label')} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
            if (r.left < -1 || r.right > w + 1) uit.push('valt buiten beeld: ' + b.textContent.trim().slice(0, 20)); }
          for (const e of bron.querySelectorAll('h1,h2,h3,p,b,span,small,li,em')) if (e.scrollWidth > e.clientWidth + 3 && e.clientWidth && getComputedStyle(e).display !== 'inline' && !e.closest('.latten, .raam, .bordje') && !e.querySelector('svg')) uit.push('tekst loopt over: ' + e.textContent.slice(0, 30));
          for (const e of document.querySelectorAll('.held')) { const onder = Math.max(...[...e.querySelectorAll('h1, p, .latten button')].map(x => x.getBoundingClientRect().bottom)); if (onder > e.getBoundingClientRect().bottom + 1) uit.push(`kop afgesneden ${Math.round(onder - e.getBoundingClientRect().bottom)}`); }
          for (const e of document.querySelectorAll('.held h1, .held-sub')) { const f = document.querySelector('.smal .tafereel, .klimt .tafereel'), g = document.createRange(); if (!f) continue; g.selectNodeContents(e); const d = f.querySelector('.dyno'), rand = d && d.getBoundingClientRect().left; if (rand && Math.max(...[...g.getClientRects()].map(r => r.right)) > rand + 14) uit.push('tekst loopt door Dyno heen: ' + e.textContent); }
          for (const b of bron.querySelectorAll('button')) { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width || y < 0 || y > innerHeight || b.disabled) continue; // ligt er niets over een knop heen?
            const e = document.elementFromPoint(x, y); if (e && !b.contains(e) && !e.closest('.balk, .voet, .vel-kop, .rust, .netgetikt, .meld')) uit.push(`er ligt iets over: ${b.textContent.trim().slice(0, 20)} (${e.className.baseVal || e.className || e.tagName})`); }
          const klok = document.querySelector('.ringklok'); if (klok && klok.getBoundingClientRect().bottom > document.querySelector('.rust-in').getBoundingClientRect().top + 1) uit.push('de rustklok valt over de knoppen'); if (klok && klok.getBoundingClientRect().top < document.querySelector('.rust .naam').getBoundingClientRect().bottom - 4) uit.push('de rustklok valt over de titel');
          for (const m of document.querySelectorAll('.naam')) for (const b of m.querySelectorAll('.merken, .gasticker')) { if (getComputedStyle(b).display === 'none') continue; const g = document.createRange(), r = b.getBoundingClientRect(); for (const e of m.querySelectorAll('h1, .hoever')) { g.selectNodeContents(e); for (const q of g.getClientRects()) if (q.right > r.left && q.bottom > r.top + 3 && q.top < r.bottom - 3) uit.push(`${e.textContent} botst met ${b.className}`); } }
          const ses = document.querySelector('.ses'); // in een training mag er niets half achter de mat verdwijnen
          if (ses && !vel && !document.querySelector('.rust') && innerHeight > 700) { const p = ses.querySelector('.podium').getBoundingClientRect().bottom, laagst = Math.max(...[...ses.querySelectorAll('.podium *')].filter(e => !e.closest('svg')).map(e => e.getBoundingClientRect().bottom)); if (laagst > p + 4) uit.push(`podium ${Math.round(laagst - p)} te hoog`); }
          return uit; }""")
        waar(f'maat {naam}', not r, r)
    def dicht(self): eq('geen fouten in de console', self.fouten, []); self.c.close()
    def rust(self):  # wacht de rusttimer uit
        if self.p.locator('.rust').count(): self.tik('Sla rust over')
    def goed(self): self.wakker(); self.p.locator('.stop.groen').tap()
    def deel(self): return self.p.locator('main').get_attribute('class').split('deel-')[1].split()[0]
    def naar(self, deel):  # sla over tot dit onderdeel
        for _ in range(12):
            if self.deel() == deel: return
            self.rust(); self.p.clock.fast_forward(9000); self.tik('Overzicht', exact=False); self.p.locator('dialog .verloop .nu .link').tap()
        raise Exception('niet gevonden: ' + deel)

    # ---- een training van begin tot eind; geeft de onderdelen terug
    def tot_ga(self):  # laat de klok lopen tot de rust voorbij is
        m, s = re.search(r'(\d):(\d\d)', self.p.locator('.raam').inner_text()).groups(); self.p.clock.fast_forward((int(m) * 60 + int(s)) * 1000 - 300); self.p.clock.run_for(600)
    def sets(self, reserve='Nog 1–2', herh=None):
        deel = self.deel()
        for _ in range(9):
            if self.st()['bezig'] is None or self.p.locator(f'.deel-{deel}').count() == 0: return
            if herh is not None: self.p.clock.fast_forward(9000); self.tik('Ander aantal'); self.cijfer(herh)
            elif self.p.locator('.n3').count(): self.greep(reserve)
            else: self.greep('Klaar')
            self.rust()
    def training(self, reserve='Nog 1–2', gehaald=(True, False, True, True), herh=None):
        gezien = []
        for _ in range(40):
            if not self.st()['bezig']: break
            deel = self.deel(); gezien.append(deel)
            if deel in ('warm', 'warmthuis'): self.greep('Warm, verder')
            elif deel in ('pull', 'dip', 'push', 'split', 'pushextra'): self.sets(reserve, herh)
            elif deel in ('techniek', 'vrij'):
                if deel == 'vrij': self.tik('Niveau 1 gehaald'); self.p.locator('.tien button').nth(1).tap()
                self.greep('Klaar')
            elif deel == 'hard':
                for i in range(12):
                    if self.deel() != 'hard': break
                    for _ in range(1 if gehaald[i % len(gehaald)] else 5):
                        if self.p.locator('.deel-hard').count(): self.greep('Gehaald' if gehaald[i % len(gehaald)] else 'Nog niet'); self.rust()
            elif deel == 'vallen': self.greep('3 keer gedaan'); self.greep('4 keer gedaan'); self.greep('3 keer gedaan')
            elif deel in ('pullmax', 'dipmax'):
                if self.h1() == 'Is er een dipstation?': self.greep('Ja')
                self.cijfer(3)
            elif deel == 'klimtest':
                self.greep('Begin')
                for x in ('Gehaald', 'Gehaald', 'Gehaald', 'Nog niet', 'Nog niet'):
                    if self.p.locator('.deel-klimtest').count(): self.greep(x); self.rust()
            elif deel == 'splittest': self.greep('Ja'); self.greep('Nog niet')
            else: raise Exception(deel)
        return gezien

def testdag(br, dag='2026-12-27', **kw):
    a = App(br, dag, **kw); a.greep('Start'); a.goed(); a.training(); return a

# ---------- de controles ----------
THEMAS = ['Stille voeten', 'Precies op je tenen', 'Gestrekte armen', 'Heup naar de wand', 'Voeten vast op een overhang', 'Been als tegengewicht', 'Route lezen', 'Hoge voeten', 'Hiel als haak', 'Vaart gebruiken', 'Rustpunten', 'Eindproject']
def begin(br):
    a = App(br, '2026-12-25')
    eq('voor de start', a.h1(), 'Zondag begin je'); a.foto('01-voor-de-start', True)
    waar('zegt wat het is en wanneer', all(x in a.tekst() for x in ['Beter boulderen in 13 weken', 'elke dinsdag en zondag', 'testdag', '1 uur 45', 'klimschoenen']), a.tekst())
    waar('past zonder scrollen', a.p.evaluate('document.documentElement.scrollHeight <= innerHeight')); dyno = lambda: a.p.locator('.tafereel .dyno').inner_html(); voor = dyno(); a.p.clock.run_for(600); waar('Dyno beweegt', len(voor) > 2000 and dyno() != voor)
    for t, x in (('Opwarmen', 'touwtje of trap'), ('Vallen', 'zet nooit een hand achter je neer'), ('Klimmen', 'steeds een niveau hoger'), ('Kracht', 'Nul mag ook')):
        a.regel(t); waar(f'{t} uitgelegd', x in a.vel(), a.vel()); a.foto(f'02-eerst-{t.lower()}'); a.tik('Sluiten')
    a.tik('Schema'); a.foto('03-schema-voor-de-start', True); waar('testdag in het schema', re.search(r'zo 27 Testdag', a.tekst()) and 'di 29 Klimmen en kracht' in a.tekst(), a.tekst()[:400])
    a.regel('Testdag'); waar('testdag open te tikken', 'Je niveau bepalen' in a.vel(), a.vel()); a.foto('04-testdag-vel'); a.tik('Sluiten')
    a.regel('Alle uitleg'); eq('uitleg', a.h1(), 'Uitleg'); a.foto('05-uitleg', True)
    for t, x in (('Pull-ups', 'kin boven de stang'), ('Dips', 'Pijn voor in je schouder'), ('Push-ups', 'recht als een plank'), ('Split squats', 'Makkelijk: achterste voet op de grond'), ('Vallen', 'gebogen knieën')):
        a.tik(t); waar(f'uitleg {t}', x in a.vel(), a.vel()); a.foto(f'06-uitleg-{t.lower().replace(" ", "-")}'); a.tik('Sluiten')
    for i, t in enumerate(THEMAS, 1):
        a.tik(t, exact=False); waar(f'tekening bij {t}', a.p.locator('dialog .film svg').count() >= 1); a.p.clock.run_for(300)
        if i in (4, 6, 9): a.foto(f'07-techniek-{i:02d}')
        a.tik('Sluiten')
    a.regel('Eten en slapen'); waar('zonder gewicht geen getal', 'Vul op maandag je gewicht in' in a.vel()); a.foto('08-eten'); a.tik('Sluiten'); a.regel('Niveaus'); a.foto('08-niveaus'); a.tik('Sluiten')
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
    for t, n in (('Heup naar de wand', 2), ('Route lezen', 1), ('Been als tegengewicht', 2)): a.tik(t); eq(f'{t} stil', a.p.locator('dialog .film svg').count(), n); a.tik('Sluiten')
    a.dicht()

def installeren(br):
    a = App(br, '2026-12-25', ua=IPHONE, h=714)
    eq('iPhone in Safari', a.h1(), 'Beter boulderen in 13 weken'); a.foto('12-installeren', True)
    waar('geen Safari-stap in Safari', 'Open deze pagina in Safari' not in a.tekst())
    a.tik('Toch hier openen'); eq('toch hier', a.h1(), 'Zondag begin je'); a.dicht()
    a = App(br, '2026-12-25', ua=IPHONE.replace('Version/26.0', 'CriOS/140.0')); waar('andere browser: eerst naar Safari', 'Open deze pagina in Safari' in a.tekst()); a.dicht()
    a = App(br, '2026-12-25', ua=IPHONE, standalone=True); eq('vanaf het beginscherm', a.h1(), 'Zondag begin je'); a.dicht()

def eerste_testdag(br):
    a = App(br, '2026-12-27'); eq('testdag', a.h1(), 'Testdag'); a.foto('13-testdag', True)
    a.greep('Start'); a.foto('14-stoplicht')
    a.p.locator('.stop.oranje').tap(); a.foto('15-stoplicht-oranje', True); a.greep('Rustig beginnen'); waar('eerst een plek kiezen', 'Kies eerst' in a.tekst())
    a.p.locator('.stop.oranje').tap(); a.goed(); eq('begint met opwarmen', a.h1(), 'Opwarmen'); a.foto('16-opwarmen')
    a.wakker(); a.p.locator('.acht button').nth(4).tap(); waar('uitleg bij een plaatje', 'Trek alleen je schouders omlaag' in a.vel()); a.foto('16b-schouders'); a.tik('Sluiten'); a.greep('Warm, verder')
    waar('vallen, ronde 1', 'Ronde 1 van 3' in a.tekst() and 'vanuit stand' in a.tekst()); a.foto('17-vallen-1'); a.greep('3 keer gedaan'); waar('ronde 2', 'van een meter hoog' in a.tekst()); a.foto('18-vallen-2'); a.greep('4 keer gedaan'); a.foto('19-vallen-3')
    a.tik('Weer van een meter'); waar('weer een meter', 'Ronde 2 van 3' in a.tekst()); a.greep('4 keer gedaan'); a.greep('3 keer gedaan')
    eq('pull-ups testen', a.h1(), 'Pull-ups'); a.foto('20-pullups-testen'); a.cijfer(3); eq('bewaard', a.st()['bezig']['test']['pull'], 3); waar('wat je tikte staat er', 'Pull-ups: 3' in a.tekst()); a.tik('Klopt niet'); eq('teruggedraaid', a.h1(), 'Pull-ups'); a.cijfer(4)
    eq('je niveau', a.h1(), 'Je niveau'); a.p.clock.fast_forward(9000); a.foto('21-niveau-uitleg'); a.greep('Begin'); waar('begint bij 2', a.p.locator('.bordje b').inner_text() == '2'); a.foto('22-niveau')
    a.greep('Gehaald'); a.foto('23-rust-niveau'); a.rust(); waar('nog een 2', a.p.locator('.bordje b').inner_text() == '2'); a.greep('Gehaald'); waar('dan een 3', 'niveau 3' in a.p.locator('.rust').inner_text()); a.rust()
    a.greep('Nog niet'); a.tik('Klopt niet'); eq('route teruggedraaid', a.st()['bezig']['niv']['t'].get('3'), None); a.greep('Gehaald'); a.rust(); a.greep('Nog niet'); a.rust(); a.foto('24-niveau-3'); a.greep('Nog niet')
    eq('dipstation', a.h1(), 'Is er een dipstation?'); a.p.clock.fast_forward(9000); a.foto('25-dipstation'); a.greep('Ja'); a.foto('26-dips-testen'); a.cijfer(5); a.p.clock.fast_forward(9000); a.foto('27-benen'); a.greep('Ja'); a.foto('28-benen-bankje'); a.greep('Ja')
    eq('klaar', a.h1(), 'Je schema is klaar'); a.foto('29-testdag-klaar', True)
    s = a.st(); eq('week 1 begint maandag', s['basis'], '2026-12-28'); eq('niveau', s['klimniveau'], 2)
    eq('doelen', [[s['kracht'][o]['modus'], s['kracht'][o]['herh']] for o in ('pull', 'dip', 'split')], [['gewoon', 2], ['gewoon', 4], ['stap2', 8]])
    waar('klaar legt uit waar je begint', all(x in a.tekst() for x in ['Je haalt niveau 2 en gaat 3 oefenen', 'Dinsdag begin je met', 'na de dips, tot je meer dips haalt', '3 sets van 2: doe er 2, rust even, en dat drie keer']), a.tekst())
    a.greep('Klaar'); eq('daarna', a.h1(), 'Klaar voor vandaag'); a.foto('30-klaar-voor-vandaag', True); waar('dinsdag weer', 'Klimmen en kracht Dinsdag 1 uur 45' in a.tekst(), a.tekst())
    with a.p.expect_download() as d: a.regel('Bewaar een back-up')
    a.p.wait_for_timeout(100); eq('back-up na de testdag', d.value.suggested_filename, 'steil-2026-12-27.json'); waar('daarna is de regel weg', 'Bewaar een back-up' not in a.tekst())
    a.tik('Instellingen'); a.tik('7 jan'); eq('om de week vrij', a.st()['gitaar'], '2027-01-07')
    a.tik('Schema'); a.foto('31-schema-week-1', True); a.tik('Volgende week'); eq('week 2', a.h1(), 'Week 2'); a.tik('Vandaag'); a.tik('Schema'); eq('springt terug naar nu', a.h1(), 'Week 1'); a.wakker(); a.p.locator('.latten button').nth(5).tap(); eq('week 6 via de lijnen', a.h1(), 'Week 6')
    a.dag('2026-12-28'); eq('maandag rust', a.h1(), 'Rustdag'); a.foto('32-rust-maandag', True)
    a.p.fill('#kg', 'abc'); a.tik('Bewaar'); waar('gewicht controleren', 'Vul je gewicht in kilo in' in a.tekst())
    a.p.fill('#kg', '71,5'); a.tik('Bewaar'); eq('gewicht bewaard', a.st()['gewicht'], [{'datum': '2026-12-28', 'kg': 71.5}]); waar('meteen het antwoord', 'Goed voor 115 tot 135 gram eiwit per dag' in a.tekst(), a.tekst()); a.tik('Hoe haal je dat?'); waar('kleinere porties', 'Jij hebt minder nodig' in a.vel()); a.tik('Sluiten')
    a.tik('Schema'); a.regel('Alle uitleg'); a.regel('Eten en slapen'); waar('eiwit uitgerekend', '115 tot 135 gram per dag, gerekend met 71,5 kilo' in a.vel(), a.vel()); a.tik('Sluiten')
    a.tik('Vandaag'); a.regel('Klimmen en kracht'); waar('morgen open te tikken', '4 moeilijke routes' in a.vel() and 'Dan kan ik niet' in a.vel()); a.tik('Sluiten')
    return a

def gewone_training(br):
    a = eerste_testdag(br); a.dag('2026-12-29'); eq('dinsdag', a.h1(), 'Klimmen en kracht'); a.foto('33-training', True); waar('past zonder scrollen', a.p.evaluate('document.documentElement.scrollHeight <= innerHeight'))
    a.regel('4 moeilijke routes'); waar('onderdeel uitgelegd', 'twee handen op de bovenste greep' in a.vel()); waar('welke wanden', 'Twee op een overhang met grote grepen, twee op een rechte wand of slab. Let daar vooral op je voeten.' in a.vel(), a.vel()); a.foto('34-uitleg-routes'); a.tik('Sluiten'); a.regel('Dips'); waar('sets uitgelegd', 'Doe er 4, rust even, en dat drie keer' in a.vel(), a.vel()); a.tik('Sluiten')
    a.greep('Start'); a.goed(); a.greep('Warm, verder')
    eq('pull-ups', a.h1(), 'Pull-ups'); a.foto('35-pullups'); a.tik('Uitleg bij Pull-ups'); a.foto('36-uitleg-in-training'); a.tik('Sluiten')
    a.greep('Klaar'); klok = lambda: re.search(r'\d:\d\d', a.p.locator('.raam').inner_text())[0]
    waar('rusttimer', re.match(r'1:(30|29)', klok()), klok()); waar('zegt wat erna komt', 'dan set 2 van 3' in a.p.locator('.rust').inner_text()); a.p.clock.run_for(35000); a.foto('37-rust')
    a.tik('30 tellen erbij'); waar('dertig tellen erbij', klok() in ('1:26', '1:25', '1:24', '1:23'), klok())
    a.p.reload(); a.p.wait_for_selector('.rust'); waar('rust loopt door na herladen', re.match(r'1:[0-2]\d', klok()), klok())
    a.tik('Klopt niet'); a.foto('38-klopt-niet'); a.cijfer(1); eq('set verbeterd', a.st()['bezig']['kracht']['pull']['sets'], [1]); waar('rust loopt nog', a.p.locator('.rust').count() == 1); a.tik('Klopt niet'); a.cijfer(2)
    a.tot_ga(); eq('rust gaat vanzelf weg', a.p.locator('.rust').count(), 0); eq('dan staat er Ga', a.p.locator('.ga .gasticker').inner_text(), 'Ga!'); a.foto('39-ga'); eq('set 2', a.p.locator('.merken li').evaluate_all('l => l.map(e => e.className)'), ['af', 'nu', ''])
    a.greep('Klaar'); a.rust(); waar('laatste set: hoeveel had je nog gekund', 'Hoeveel had je er nog gekund?' in a.tekst()); a.foto('40-laatste-set'); a.greep('Nog 3+')
    eq('techniek', a.h1(), 'Stille voeten'); a.tik('Klopt niet'); waar('laatste tik terug', a.st()['bezig']['kracht']['pull']['sets'] == [2, 2]); a.greep('Nog 3+'); a.p.clock.fast_forward(9000); a.foto('41-techniek')
    a.tik('Overzicht', exact=False); a.foto('42-overzicht'); waar('overzicht', 'Klaar' in a.vel() and '2, 2, 2' in a.vel(), a.vel()); a.tik('Pauze of stoppen'); a.foto('43-stoppen'); a.p.locator('dialog .regel', has_text='Pauzeer').tap(); eq('pauze', a.h1(), 'Pauze'); waar('de klok staat stil', 'De klok staat stil' in a.tekst()); a.foto('44-pauze')
    t0 = a.st()['bezig']['tel']['techniek']; a.p.clock.fast_forward(600000); a.greep('Ga verder'); waar('tijdens de pauze staat de klok stil', a.st()['bezig']['tel']['techniek'] - t0 >= 600000); waar('nog een kwartier', re.search('nog 1[45] min', a.tekst()), a.tekst())
    a.greep('Klaar'); waar('moeilijke route', a.h1() == 'Route 1 van 4' and a.p.locator('.bordje b').inner_text() == '3' and ' recht ' in a.tekst(), a.tekst()); a.foto('45-route')
    a.greep('Nog niet'); waar('rust 2:30', re.match(r'2:(30|29)', klok()), klok()); a.foto('46-rust-na-poging'); a.tik('Klopt niet'); waar('poging teruggedraaid', 'Poging 1 van 5' in a.tekst()); a.greep('Nog niet'); a.rust(); eq('poging 2', a.p.locator('.merken li').evaluate_all('l => l.map(e => e.className)'), ['mis', 'nu', '', '', '']); a.greep('Gehaald'); waar('volgende route: overhang', 'Overhang, met grote grepen. Zoek hem alvast.' in ' '.join(a.p.locator('.rust').inner_text().split())); a.foto('47-rust-na-route')
    a.tik('Klopt niet'); waar('route weer open', 'Poging 2 van 5' in a.tekst() and not a.st()['bezig']['routes']); a.greep('Gehaald'); a.rust()
    a.tik('Andere route'); a.foto('48-andere-route'); a.tik('Niveau 4'); a.tik('Slab'); a.greep('Deze route'); waar('ander niveau en andere wand', a.p.locator('.bordje b').inner_text() == '4' and 'slab' in a.tekst(), a.tekst()); a.foto('49-slab'); a.greep('Gehaald'); a.rust(); waar('daarna weer volgens je schema', a.p.locator('.bordje b').inner_text() == '3' and 'overhang' in a.tekst())
    for _ in range(5): a.greep('Nog niet'); a.rust()
    waar('laatste route', a.h1() == 'Route 4 van 4'); a.greep('Gehaald')
    eq('meteen door naar dips', a.h1(), 'Dips'); waar('route 4 terug te draaien', 'Route 4: gehaald' in a.tekst()); a.sets('Nog 1–2'); eq('dan push-ups', a.h1(), 'Push-ups'); a.sets(); a.p.clock.fast_forward(9000); a.foto('50-split-squats'); a.sets('Geen')
    eq('klaar', a.h1(), '3 van 4 routes gehaald'); a.foto('51-training-klaar', True)
    s = a.st(); eq('pull-ups met 3 over: 2 erbij', s['kracht']['pull']['herh'], 4); eq('dips: 1 erbij', s['kracht']['dip']['herh'], 5); eq('split: gelijk', s['kracht']['split']['herh'], 8)
    t = s['sessies'][-1]; eq('vier routes bewaard', [[r['gehaald'], r['pogingen'], r['niveau'], r['wand']] for r in t['routes']], [[True, 2, 3, 'recht'], [True, 1, 4, 'slab'], [False, 5, 3, 'steil'], [True, 1, 3, 'steil']])
    eq('extra push-ups bewaard', t['kracht']['pushextra']['sets'], [s['kracht']['push']['herh']]); eq('niets open', s['bezig'], None); waar('minder sets uitgelegd', 'Een set minder, maar per set twee meer' in a.tekst(), a.tekst())
    a.tik('Laatste tik klopt niet'); eq('terug naar de laatste set', a.h1(), 'Split squats'); eq('training weer open', len(a.st()['sessies']), 1); a.greep('Geen'); eq('weer klaar', len(a.st()['sessies']), 2)
    a.greep('Klaar'); a.tik('Voortgang'); a.foto('52-voortgang', True); waar('split squats: wat hij deed, niet het doel', 'Split squats per been, op een bankje, 29 dec 8' in a.tekst(), a.tekst()); waar('alleen routes die hij zelf aantikte', '2 trainingen, 6 routes gehaald' in a.tekst(), a.tekst()); a.tik('Wanneer word ik een 3?'); waar('hoever tot niveau 3', 'Je hebt er nu drie' in a.vel() or 'Die drie heb je' in a.vel(), a.vel()); a.foto('52b-wanneer-hoger'); a.tik('Sluiten'); a.wakker(); a.p.locator('.logwand button').first.tap(); a.foto('53-logboek'); waar('logboek', 'Routes van niveau 3' in a.vel(), a.vel()); a.tik('Sluiten')
    a.dag('2026-12-31'); eq('donderdag rust', a.h1(), 'Rustdag'); waar('volgende is zondag', 'Klimmen en kracht Zondag' in a.tekst(), a.tekst()); a.dicht()

def mat(br):
    """De grote knoppen: dubbel tikken, nagestuurde klikken, schuiven en de rand."""
    a = App(br, '2026-12-27'); a.greep('Start'); a.goed()
    b = a.p.locator('.vak').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    a.wakker(); a.p.touchscreen.tap(x, y); a.p.touchscreen.tap(x, y); a.p.touchscreen.tap(x, y); waar('drie keer snel tikken is een keer verder', a.deel() == 'vallen' and not a.st()['bezig'].get('valronde'), a.tekst()[:80])
    a.naar('pullmax'); a.cijfer('11+'); a.p.wait_for_timeout(350); eq('vel met grote getallen blijft open', a.p.locator('dialog').count(), 1); waar('nog niets gekozen', 'pull' not in a.st()['bezig']['test']); a.cijfer(14); a.p.wait_for_timeout(350); eq('veertien', a.st()['bezig']['test']['pull'], 14); eq('en niet door naar de volgende', a.deel(), 'klimtest')
    # een vinger die schuift telt, een vinger die eraf glijdt niet, en de rand waar je de telefoon vasthoudt reageert niet
    c = a.c.new_cdp_session(a.p); raak = lambda soort, *p: c.send('Input.dispatchTouchEvent', {'type': soort, 'touchPoints': [{'x': p[0], 'y': p[1]}] if p else []})
    b = a.p.locator('.vak').bounding_box(); x, y = b['x'] + 90, b['y'] + 90
    a.wakker(); raak('touchStart', x, y); raak('touchMove', x + 60, y + 30); raak('touchEnd'); a.p.wait_for_timeout(120); waar('schuivende vinger telt', a.p.locator('.bordje').count() == 1)
    a.wakker(); raak('touchStart', x, y); raak('touchMove', x, y - 320); raak('touchEnd'); a.p.wait_for_timeout(120); eq('van de knop geschoven telt niet', a.p.locator('.rust').count(), 0)
    a.wakker(); a.p.touchscreen.tap(4, y); a.p.wait_for_timeout(120); eq('de rand reageert niet', a.p.locator('.rust').count(), 0)
    a.p.keyboard.press('Escape'); a.p.locator('.vak').last.focus(); a.wakker(); a.p.keyboard.press('Enter'); eq('toetsenbord werkt ook', a.p.locator('.rust').count(), 1); a.dicht()

def anders(br):
    """Vandaag niet, thuis, korter, oranje, rood, en een training die open bleef staan."""
    a = testdag(br); s0 = a.st(); a.dicht()
    def begin(): a = App(br, '2026-12-29', s0); a.greep('Start'); a.goed(); a.greep('Warm, verder'); return a
    a = App(br, '2026-12-29', s0); a.tik('Lukt het niet helemaal?'); a.foto('54-lukt-niet'); a.regel('Vandaag niet'); eq('vandaag niet', a.h1(), 'Rustdag'); waar('donderdag als inhaaldag', 'Klimmen en kracht Donderdag' in a.tekst(), a.tekst())
    a.tik('Schema'); a.foto('55-schema-kan-niet', True); waar('schema toont de inhaaldag', 'do 31 Klimmen en kracht' in a.tekst(), a.tekst()[:500])
    a.regel('Kan niet'); a.tik('Vandaag'); eq('kan toch', a.h1(), 'Klimmen en kracht')
    a.dag('2026-12-31'); eq('dinsdag gemist', a.h1(), 'Klimmen en kracht'); waar('reden erbij', 'Vandaag in plaats van dinsdag' in a.tekst()); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Schema'); a.p.locator('.regel', has_text='zo 3').tap(); a.foto('56-dag-vel'); a.tik('Dan kan ik niet'); eq('zondag staat uit', a.st()['dagen'], {'2027-01-03': {'keuze': 'niet'}}); a.foto('57-zondag-uit', True); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Lukt het niet helemaal?'); a.regel('Kracht thuis'); eq('thuis', a.h1(), 'Kracht thuis'); a.foto('58-thuis', True); a.greep('Start'); a.goed(); eq('thuisversie', a.training(), ['warmthuis', 'pull', 'push', 'split']); a.greep('Klaar')
    a.dag('2026-12-31'); eq('na thuis geen inhaaltraining', a.h1(), 'Rustdag'); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Lukt het niet helemaal?'); a.regel('Kort klimmen'); a.goed(); eq('korter', a.training(), ['warm', 'vrij', 'dip', 'split']); waar('korte training houdt het doel vast', 'dit was een korte training' in a.tekst(), a.tekst()); a.foto('59-na-kort', True); a.dicht()
    # kracht overgeslagen: woensdag thuis
    a = begin(); a.sets(); a.greep('Klaar'); a.naar('dip'); a.tik('Pauze of stoppen'); a.p.locator('dialog .regel', has_text='Stop en bewaar').tap(); eq('gestopt', a.p.locator('.klaar').count(), 1); a.greep('Klaar')
    a.dag('2026-12-30'); waar('kracht staat open', 'push-ups en split squats nog open' in a.tekst(), a.tekst()); a.foto('60-kracht-open', True); a.tik('Nu doen'); a.goed(); eq('kracht thuis', a.training(), ['warmthuis', 'push', 'split']); a.dicht()
    # overslaan, terug, en het dan toch doen
    a = begin(); a.naar('techniek'); eq('over genoteerd', a.st()['bezig']['over'], ['pull']); a.tik('Overzicht', exact=False); a.p.locator('dialog .verloop li', has_text='Pull-ups').locator('.link').tap(); eq('terug bij pull-ups', a.h1(), 'Pull-ups'); a.sets('Nog 3+'); eq('toch gedaan', a.st()['bezig']['over'], [])
    # stoppen met een oefening, teruggaan en afmaken: dan telt je antwoord weer
    a.dicht(); a = begin(); a.greep('Klaar'); a.rust(); a.tik('Overzicht', exact=False); a.tik('Stop hiermee'); eq('door naar techniek', a.h1(), 'Stille voeten'); eq('niet overgeslagen', a.st()['bezig']['over'], []); a.tik('Overzicht', exact=False); a.p.locator('dialog .verloop li', has_text='Pull-ups').locator('.link').tap(); a.sets('Nog 3+'); eq('antwoord bewaard', a.st()['bezig']['kracht']['pull']['reserve'], 'veel'); a.dicht()
    # nog een route, nadat je al door was
    a = begin(); a.naar('hard'); [(a.greep('Gehaald'), a.rust()) for _ in range(4)]; eq('door', a.h1(), 'Dips'); a.p.clock.fast_forward(9000); a.tik('Overzicht', exact=False); a.tik('Nog een route'); eq('vijfde route', a.h1(), 'Route 5'); a.greep('Gehaald'); eq('weer door', a.h1(), 'Dips'); eq('vijf routes', len(a.st()['bezig']['routes']), 5); a.dicht()
    # een route laten zitten
    a = begin(); a.naar('hard'); a.greep('Nog niet'); a.rust(); a.foto('60b-laat-deze-route'); a.tik('Laat deze route'); eq('route 2', a.h1(), 'Route 2 van 4'); eq('route 1 telt als nog niet', [[r['gehaald'], r['pogingen']] for r in a.st()['bezig']['routes']], [[False, 1]]); a.tik('Klopt niet'); eq('toch nog route 1', a.h1(), 'Route 1 van 4'); a.dicht()
    # de tijd is om
    a = begin(); a.naar('hard'); a.p.clock.fast_forward(41 * 60000); a.p.clock.run_for(5200); waar('tijd om', '40 minuten zijn om' in a.tekst(), a.tekst()); a.greep('Gehaald'); eq('na de route door', a.h1(), 'Dips'); a.dicht()
    # een kwartier techniek is om: dat zie je
    a = begin(); a.sets(); a.p.clock.fast_forward(15 * 60000); a.p.clock.run_for(6000); eq('tijd om', a.p.locator('.ga .hoever').inner_text(), 'Tijd om. Ga door als je zover bent.'); a.foto('60c-tijd-om'); a.dicht()
    # morgen afzeggen vanaf Vandaag
    a = App(br, '2026-12-28', s0); a.regel('Klimmen en kracht'); a.tik('Dan kan ik niet'); waar('zegt wat er dan gebeurt', 'Morgen staat uit. Je kunt donderdag klimmen.' in a.p.locator('.meld').inner_text(), a.p.locator('.meld').inner_text()); a.dag('2026-12-31'); a.dicht()
    # oranje
    a = App(br, '2026-12-29', s0); a.greep('Start'); a.p.locator('.stop.oranje').tap(); a.tik('Vingers'); a.greep('Rustig beginnen'); d = a.training(); eq('oranje vingers', d, ['warm', 'techniek', 'hard', 'dip', 'pushextra', 'split']); eq('oranje klimt op niveau', a.st()['sessies'][-1]['routes'][0]['niveau'], 2); eq('oranje op een rechte wand', a.st()['sessies'][-1]['routes'][0]['wand'], 'recht'); a.dicht()
    # rood
    a = App(br, '2026-12-29', s0); a.greep('Start'); a.p.locator('.stop.rood').tap(); a.tik('Vingers'); a.foto('61-rood', True); a.greep('Niet klimmen'); eq('rood', a.h1(), 'Even niet klimmen'); a.foto('62-even-niet', True)
    a.dag('2027-01-05'); eq('blijft staan', a.h1(), 'Even niet klimmen'); a.tik('Het is weer goed'); eq('terug: kort', a.h1(), 'Korte training'); waar('uitleg bij terug', 'net terug' in a.tekst()); a.dicht()
    # open gebleven training
    a = begin(); a.sets(); a.dag('2026-12-30'); eq('open gebleven', a.h1(), 'Er staat nog een training open'); a.foto('63-open-gebleven', True)
    a.tik('Stop en bewaar'); s = a.st(); eq('bewaard op de goede dag', s['sessies'][-1]['datum'], '2026-12-29'); a.dicht()
    a = App(br, '2026-12-29', s0); a.greep('Start'); a.goed(); a.tik('Pauze of stoppen'); a.p.locator('dialog .regel', has_text='Gooi weg').tap(); a.foto('64-weggooien'); a.p.locator('dialog .gevaar').tap(); eq('weggegooid', [a.st()['bezig'], len(a.st()['sessies'])], [None, 1]); eq('weer op vandaag', a.h1(), 'Klimmen en kracht'); a.dicht()
    # pijn tijdens de training
    a = begin(); a.tik('Pauze of stoppen'); a.p.locator('dialog .regel', has_text='Er doet iets pijn').tap(); waar('eerst wat je doet', a.vel().index('Stop met klimmen') < a.vel().index('Train gewoon door')); a.tik('Stop en bewaar'); eq('gestopt met pijn', a.st()['bezig'], None); a.dicht()
    # een keer minder dan gevraagd: geen vraag, wel nog een keer
    a = begin(); a.naar('dip'); a.sets(herh=1); eq('niet gehaald: geen vraag', a.h1(), 'Push-ups'); a.tik('Klopt niet'); eq('laatste set terug', len(a.st()['bezig']['kracht']['dip']['sets']), 2); a.tik('Ander aantal'); a.cijfer(1); a.p.clock.fast_forward(9000); a.tik('Pauze of stoppen'); a.p.locator('dialog .regel', has_text='Stop en bewaar').tap(); waar('nog een keer', 'Nog een keer hetzelfde' in a.tekst(), a.tekst()); a.foto('65-nieuws', True); a.dicht()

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
    a = testdag(br); a.c.grant_permissions(['clipboard-read', 'clipboard-write'], origin=URL[:-7]); a.greep('Klaar'); a.tik('Instellingen'); a.regel('Kopieer als tekst'); a.p.wait_for_selector('.meld'); t = a.p.evaluate('navigator.clipboard.readText()'); waar('kopie', 'Klimniveau: 2' in t and 'Pull-ups: 3 sets van 2' in t, t); print('--- kopie als tekst ---\n' + t + '\n---'); a.dicht()
    # kapotte opslag en een kapotte training geven nooit een leeg scherm
    a = App(br, '2026-12-25', staat={'v': 1, 'sessies': 'kapot'}); eq('kapotte opslag', a.h1(), 'Zondag begin je'); a.dicht()
    s = testdag(br); st = s.st(); s.dicht(); st['bezig'] = {'datum': '2026-12-29', 'delen': ['bestaatniet'], 'stap': 0, 'soort': 'vol', 'tel': {}, 'test': {}, 'kracht': {}}
    a = App(br, '2026-12-29', st); waar('vangnet', 'Dit scherm lukt niet' in a.tekst(), a.tekst()); a.foto('68-vangnet'); a.tik('Gooi de open training weg'); eq('na vangnet', a.h1(), 'Klimmen en kracht'); a.fouten.clear(); a.dicht()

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
        dag = d.isoformat(); a.dag(dag); kop = a.h1(); start = a.p.locator('.grijp b', has_text='Start').count()
        if d.weekday() == 0 and a.p.locator('#kg').count():
            a.p.fill('#kg', f'{70 + (d - datetime.date(2026, 12, 27)).days / 30:.1f}'.replace('.', ',')); a.p.locator('.gewicht .klein').tap()
            if a.p.locator('dialog').count(): a.tik('Sluiten')
            if dag == '2027-02-22': a.tik('Schema'); a.foto('70-schema-week-9', True); waar('rustweek', 'rustweek' in a.tekst()); a.tik('Vandaag')
        if start and n % 7 != 5:
            a.maat(f'vandaag {dag}')
            if dag in ('2027-02-07', '2027-03-23'): a.foto(f'71-vandaag-{dag}', True)
            vier = '4 moeilijke routes' in a.tekst(); voeten = dag <= '2027-01-24'  # week 1 tot en met 4
            if vier: a.regel('4 moeilijke routes'); waar(f'{dag} uitleg over de wanden', ('Twee op een overhang met grote grepen, twee op een rechte wand of slab.' if voeten else 'Drie op een overhang met grote grepen, één op een rechte wand.') in a.vel(), a.vel()); a.tik('Sluiten')
            half = 'Rustweek' in a.tekst(); a.greep('Start'); a.goed(); soort = a.st()['bezig']['soort']; delen = a.training(reserve=['Nog 1–2', 'Nog 3+', 'Geen'][n % 3]); soorten[soort] = soorten.get(soort, 0) + 1
            waar(f'{dag} afgerond', a.st()['bezig'] is None and a.st()['sessies'][-1]['datum'] == dag, kop); a.maat(f'klaar {dag}')
            if a.st()['sessies'][-1].get('niveauOp'): waar(f'{dag} een niveau hoger is een feestje', 'Een niveau hoger!' in a.tekst(), a.tekst()); a.foto('71b-niveau-hoger', True)
            if vier: eq(f'{dag} wanden', [r['wand'] for r in a.st()['sessies'][-1]['routes']], ['recht', 'steil', 'slab', 'steil'] if voeten else ['steil', 'steil', 'steil', 'recht'])
            if half: waar(f'{dag} rustweek: twee routes', len(a.st()['sessies'][-1]['routes']) == 2)
        if start or kop != 'Rustdag': n += 1
        if d == datetime.date(2027, 1, 24): a.foto('72-na-testdag-2', True)
        d += datetime.timedelta(days=1)
    s = a.st(); print('hele schema:', soorten, 'niveau', s['klimniveau'], {k: v and [v['modus'], v['herh'], v['kg']] for k, v in s['kracht'].items()})
    eq('dertien weken klaar', a.h1(), '13 weken klaar'); a.foto('73-klaar', True); a.greep('Je voortgang'); a.foto('74-voortgang-na-13-weken', True); a.tik('Laat alles zien'); waar('alle trainingen in de lijst', a.p.locator('.logwand button').count() == len(s['sessies'])); a.tik('Schema'); a.foto('75-schema-week-13', True)
    waar('vier testdagen', soorten.get('test') == 4, soorten); a.dicht()

def aapje(br):
    """Tikt duizenden keren op een willekeurige knop. Er mag nooit iets stukgaan."""
    import datetime, random
    VAAK = ('Start', 'Ga verder', 'Afmaken', 'Verder', 'Nog niet', 'Gehaald', 'Klaar', 'Begin', 'Ja', 'Warm, verder', 'Geen', 'Nog 1–2', 'Nog 3+', 'Sla rust over', 'Goed', '3 keer gedaan', '4 keer gedaan')
    for zaad in (1, 2, 3):
        r = random.Random(zaad); d = datetime.date(2026, 12, 25); a = App(br, d.isoformat(), reduced_motion='reduce'); laatst = []; n = 0
        for stap in range(1500):
            knoppen = a.p.evaluate("""() => { const l = document.querySelector('dialog[open]:last-of-type') || document.querySelector('.rust') || document.getElementById('app'); document.querySelectorAll('[data-aap]').forEach(e => delete e.dataset.aap);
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
        a = App(br, '2026-12-25', w=w, h=h); a.maat(f'{w} voor de start'); a.dag('2026-12-27'); a.maat(f'{w} testdag'); a.greep('Start'); a.maat(f'{w} stoplicht'); a.goed()
        for _ in range(9):
            if not a.st()['bezig']: break
            d = a.deel(); a.p.clock.fast_forward(9000); a.foto(f'76-{w}-{d}')
            if d == 'warm': a.greep('Warm, verder')
            elif d == 'vallen': a.greep('3 keer gedaan'); a.tik('Genoeg geoefend')
            elif d == 'pullmax': a.cijfer(3)
            elif d == 'klimtest': a.greep('Begin'); a.maat(f'{w} niveau'); a.greep('Nog niet'); a.maat(f'{w} rust'); a.rust(); a.greep('Nog niet')
            elif d == 'dipmax': a.greep('Nee'); a.maat(f'{w} push-ups'); a.cijfer(10)
            elif d == 'splittest': a.greep('Nog niet')
        eq(f'{w} klaar', a.h1(), 'Je schema is klaar'); a.foto(f'77-{w}-klaar'); a.greep('Klaar'); a.maat(f'{w} klaar voor vandaag'); a.tik('Schema'); a.maat(f'{w} schema'); a.tik('Voortgang'); a.maat(f'{w} voortgang')
        a.dag('2026-12-29'); a.maat(f'{w} training'); a.greep('Start'); a.goed(); a.greep('Warm, verder'); a.foto(f'78-{w}-set'); a.sets(); a.maat(f'{w} techniek'); a.greep('Klaar'); a.foto(f'79-{w}-route'); a.tik('Andere route'); a.maat(f'{w} andere route'); a.dicht()

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
    kies = sys.argv[1:]
    for f in (begin, rustig, installeren, gewone_training, mat, anders, bewaren, offline, klein, aapje, hele_schema):
        if kies and f.__name__ not in kies: continue
        v = goed; 
        try: f(br)
        except Exception as e: fout.append(f.__name__); print(f'FOUT {f.__name__} gestopt: {str(e)[:700]}')
        print(f'{f.__name__}: {goed - v} goed')
    br.close()
print(f'{goed} goed, {len(fout)} fout' + (': ' + ', '.join(fout) if fout else ''))
sys.exit(1 if fout else 0)
