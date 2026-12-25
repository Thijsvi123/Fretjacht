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
    def __init__(self, br, dag, staat=None, w=390, h=844, sw=False, ua=None, standalone=False, **kw):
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
    def dag(self, dag):  # een andere dag: de app opnieuw openen
        self.p.close(); self.open(dag)
    def tik(self, naam, n=1, exact=True):
        for _ in range(n): self.p.get_by_role('button', name=naam, exact=exact).last.click()
    def h1(self): return self.p.locator('#app h1').first.inner_text().replace('\xa0', ' ')
    def tekst(self): return self.p.locator('#app').inner_text().replace('\xa0', ' ')
    def st(self): return json.loads(self.p.evaluate("localStorage.getItem('steil.v1')") or 'null')
    def foto(self, naam, heel=False):
        self.maat(naam)
        if SHOTS: self.p.wait_for_timeout(260); self.p.screenshot(path=os.path.join(SHOTS, f'{naam}.png'), full_page=heel)
    def maat(self, naam):  # past alles, en zijn de knoppen groot genoeg voor een duim?
        r = self.p.evaluate("""() => { const w = innerWidth, uit = [];
          if (document.documentElement.scrollWidth > w) uit.push('te breed: ' + document.documentElement.scrollWidth);
          for (const b of document.querySelectorAll('button, input:not(.hx input)')) { const r = (b.closest('label.schakel') || b).getBoundingClientRect(); if (!r.width) continue;
            if (r.height < 44 || r.width < 40) uit.push(`klein: ${b.textContent.trim().slice(0, 20) || b.getAttribute('aria-label')} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
            if (r.left < -1 || r.right > w + 1) uit.push('valt buiten beeld: ' + b.textContent.trim().slice(0, 20)); }
          for (const e of document.querySelectorAll('h1,h2,h3,p,b,span,small,li')) if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== 'inline' && !e.matches('.dagen li')) uit.push('tekst loopt over: ' + e.textContent.slice(0, 30));
          return uit; }""")
        waar(f'maat {naam}', not r, r)
    def dicht(self): eq('geen fouten in de console', self.fouten, []); self.c.close()
    def rust(self):  # wacht de rusttimer uit
        if self.p.locator('.rust').count(): self.p.get_by_role('button', name='Sla over').last.click()

    # ---- een training van begin tot eind; geeft de titels van de schermen terug
    def warm(self):
        for b in self.p.locator('.vinklijst button').all(): b.click()
        self.tik('Warm, verder')
    def tot_ga(self):  # laat de klok lopen tot de rust voorbij is
        m, s = self.p.locator('.rust-tijd').inner_text().split(':'); self.p.clock.run_for((int(m) * 60 + int(s)) * 1000 + 400)
    def sets(self, reserve='1 of 2', herh=None):
        oef = self.h1()
        while self.p.locator('.setnr').count() and self.h1() == oef:
            if herh is not None:
                nu = int(self.p.locator('.getal').inner_text())
                self.tik('Meer' if herh > nu else 'Minder', abs(herh - nu))
            self.p.locator('.voet .knop').click(); self.rust()
            if self.h1().startswith('Hoeveel had je'):
                self.tik(reserve); return
            if not self.p.locator('.setnr').count(): return
    def training(self, reserve='1 of 2', gehaald=(True, False, True, True), herh=None):
        gezien = []
        for _ in range(40):
            if not self.st()['bezig']: break
            deel = self.p.locator('main').get_attribute('class').split('deel-')[1]; gezien.append(deel)
            if deel in ('warm', 'warmthuis'): self.warm()
            elif deel in ('pull', 'dip', 'push', 'split', 'pushextra'):
                n = self.p.locator('.setnr b').inner_text().split(' van ')[1]
                for _ in range(int(n)):
                    if self.p.locator(f'.deel-{deel} .setnr').count():
                        if herh is not None:
                            nu = int(self.p.locator('.getal').inner_text()); self.tik('Meer' if herh > nu else 'Minder', abs(herh - nu))
                        self.p.locator('.voet .knop').click(); self.rust()
                if self.p.locator('.vraag').count() and self.h1().startswith('Hoeveel had je'): self.tik(reserve)
            elif deel == 'techniek':
                for i in range(1, 6): self.p.locator('.rondje').nth(i - 1).click(); self.p.locator('.rondje').nth(i - 1).click()
                self.p.locator('.voet .knop').click()
            elif deel == 'hard':
                for i in range(12):
                    if not self.p.locator('.voet .knop', has_text='Begin').count(): break
                    self.tik('Begin')
                    while self.p.locator('.routekop').count():
                        self.tik('Gehaald' if gehaald[i % len(gehaald)] else 'Niet gehaald'); self.rust()
                self.tik('Verder')
            elif deel == 'vrij':
                self.p.locator('.tel.ja').nth(0).click(); self.p.locator('.tel.ja').nth(1).click(); self.p.locator('.tel.nee').nth(2).click()
                self.tik('Klaar met klimmen')
            elif deel == 'vallen': self.tik('Gevallen', 10); self.tik('Verder')
            elif deel in ('pullmax', 'dipmax'):
                if self.p.get_by_role('button', name='Nee, dan push-ups').count(): self.tik('Ja')
                self.tik('Bewaar')
            elif deel == 'klimtest':
                for i, (ja, nee) in enumerate([(2, 0), (2, 1), (1, 2), (0, 2)]):
                    for _ in range(ja): self.p.locator('.tel.ja').nth(i).click()
                    for _ in range(nee): self.p.locator('.tel.nee').nth(i).click()
                self.tik('Klaar met klimmen')
            elif deel == 'splittest': self.tik('Ja, netjes'); self.tik('Nog niet')
            else: raise Exception(deel)
        return gezien

def testdag(br, dag='2026-12-27'):
    a = App(br, dag); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.training(); return a

# ---------- de controles ----------
def begin(br):
    a = App(br, '2026-12-25')
    eq('voor de start', a.h1(), 'Zondag begin je'); a.foto('01-voor-de-start', True)
    waar('testdag staat er helemaal', all(x in a.tekst() for x in ['Vallen oefenen', 'Je niveau bepalen', 'klimschoenen']))
    a.tik('Bekijk de oefeningen'); eq('uitleg', a.h1(), 'Uitleg'); a.foto('02-uitleg', True)
    a.tik('Pull-ups Rug en armen'); a.foto('03-uitleg-pullups'); a.tik('Sluiten')
    a.tik('Split squats Benen en billen'); a.foto('04-uitleg-split'); a.tik('Sluiten')
    a.tik('Klachten', exact=False); a.foto('05-uitleg-klachten'); a.tik('Sluiten')
    a.tik('Eten en slapen', exact=False); a.foto('06-uitleg-eten'); a.tik('Sluiten')
    a.tik('Vallen Zo land je'); a.foto('07-uitleg-vallen'); a.tik('Sluiten')
    for i, t in enumerate(['Stille voeten', 'Precies op je tenen', 'Gestrekte armen', 'Heup naar de wand', 'Voeten vasthouden op steil', 'Vrij been als tegengewicht', 'Route lezen', 'Hoge voeten', 'Rustweek', 'Hiel en teen', 'Vaart gebruiken', 'Rustpunten', 'Eindproject'], 1):
        a.tik(f'{i}. {t}'); waar(f'tekening bij {t}', a.p.locator('dialog .film svg').count() == 1); a.p.clock.run_for(900)
        if i in (4, 6, 10): a.foto(f'07-thema-{i:02d}')
        a.tik('Sluiten')
    eq('vel weer dicht', a.p.locator('dialog').count(), 0)
    a.tik('Week'); a.foto('08-week-voor-de-start', True)
    waar('testdag in de week', re.search(r'zo\s+27\s+Testdag', a.tekst()), a.tekst()[:300])
    a.tik('Voortgang'); a.foto('09-voortgang-leeg', True)
    a.tik('Vandaag'); a.tik('Instellingen'); a.foto('10-instellingen', True); a.tik('Terug'); eq('terug op Vandaag', a.h1(), 'Zondag begin je')
    a.dag('2026-12-26'); eq('dag ervoor', a.h1(), 'Morgen begin je')
    a.dag('2026-12-28'); eq('testdag gemist', a.h1(), 'Je testdag staat nog open')
    a.dag('2026-12-29'); eq('testdag op dinsdag', a.h1(), 'Testdag')
    a.dicht()

def rustig(br):
    """Wie minder beweging wil, krijgt stilstaande tekeningen."""
    a = App(br, '2026-12-25', reduced_motion='reduce'); a.tik('Bekijk de oefeningen'); a.tik('Pull-ups Rug en armen'); eq('begin en eind naast elkaar', a.p.locator('dialog .film.stil svg').count(), 2); a.tik('Sluiten')
    for i, n in ((4, 2), (7, 1), (13, 1)):
        a.p.locator('.lijst button').nth(7 + i - 1).click(); waar(f'thema {i} stil', a.p.locator('dialog .film svg').count() == n, a.p.locator('dialog h2').inner_text()); a.foto(f'08-stil-{i:02d}'); a.tik('Sluiten')
    a.dicht()

def installeren(br):
    a = App(br, '2026-12-25', ua=IPHONE)
    eq('iPhone in Safari', a.h1(), 'Zet Steil eerst op je beginscherm'); a.foto('11-installeren', True)
    waar('geen Safari-stap in Safari', 'Open deze pagina in Safari' not in a.tekst())
    a.tik('Toch hier openen'); eq('toch hier', a.h1(), 'Zondag begin je'); a.dicht()
    a = App(br, '2026-12-25', ua=IPHONE.replace('Version/26.0', 'CriOS/140.0')); waar('andere browser: eerst naar Safari', 'Open deze pagina in Safari' in a.tekst()); a.dicht()
    a = App(br, '2026-12-25', ua=IPHONE, standalone=True); eq('vanaf het beginscherm', a.h1(), 'Zondag begin je'); a.dicht()

def eerste_testdag(br):
    a = App(br, '2026-12-27'); eq('testdag', a.h1(), 'Testdag'); a.foto('12-testdag', True)
    a.tik('Start'); a.foto('13-stoplicht')
    a.tik('Gevoelig', exact=False); a.foto('14-stoplicht-oranje', True); a.tik('Start rustig'); waar('eerst een plek kiezen', 'Kies eerst' in a.tekst())
    a.tik('Goed Niets, of wat stijf'); eq('begint met opwarmen', a.h1(), 'Opwarmen')
    a.p.locator('.vinklijst button').first.click(); a.foto('15-opwarmen'); a.p.locator('.vinklijst button').first.click(); a.warm()
    eq('vallen', a.h1(), 'Vanuit stand'); a.tik('Gevallen', 3); eq('vallen hoger', a.h1(), 'Van een meter hoog'); a.foto('16-vallen'); a.tik('Uitleg bij vallen'); a.foto('16b-valregels'); a.tik('Sluiten'); a.tik('Gevallen', 7); a.tik('Verder')
    a.tik('Meer'); eq('vier pull-ups', a.p.locator('.getal').inner_text(), '4'); a.foto('17-pullups-testen'); a.tik('Bewaar')
    ja, nee = a.p.locator('.tel.ja'), a.p.locator('.tel.nee')
    for i, j, n in [(0, 2, 0), (1, 2, 0), (2, 1, 2), (3, 0, 2)]:
        for _ in range(j): ja.nth(i).click()
        for _ in range(n): nee.nth(i).click()
    waar('tussenstand', 'Je niveau tot nu toe: 2' in a.tekst()); a.foto('18-niveau-bepalen')
    nee.nth(4).click(); a.tik('Laatste tik ongedaan maken'); eq('ongedaan', nee.nth(4).inner_text().strip(), '')
    a.tik('Klaar met klimmen'); eq('dipstation', a.h1(), 'Is er een dipstation?'); a.foto('19-dipstation'); a.tik('Ja')
    a.tik('Meer', 2); a.foto('20-dips-testen'); a.tik('Bewaar'); a.foto('21-benen-testen'); a.tik('Ja, netjes'); a.foto('21b-benen-bankje'); a.tik('Ja, netjes')
    eq('klaar', a.h1(), 'Je schema is klaar'); a.foto('22-testdag-klaar', True)
    s = a.st(); eq('week 1 begint maandag', s['basis'], '2026-12-28'); eq('niveau', s['klimniveau'], 2)
    eq('doelen', [[s['kracht'][o]['modus'], s['kracht'][o]['herh']] for o in ('pull', 'dip', 'split')], [['gewoon', 2], ['gewoon', 4], ['stap2', 8]])
    waar('klaar noemt de volgende training', 'dinsdag: klimmen en kracht' in a.tekst(), a.tekst())
    a.tik('Klaar'); eq('daarna', a.h1(), 'Dat was het voor vandaag'); a.foto('23-klaar-voor-vandaag', True)
    a.tik('Week'); a.foto('24-week-1', True); a.tik('7 jan'); eq('gitaarles', a.st()['gitaar'], '2027-01-07'); waar('vraag is weg', 'Op welke donderdag' not in a.tekst())
    a.tik('Volgende week'); eq('week 2', a.h1(), 'Week 2'); a.tik('Vandaag'); a.tik('Week'); eq('week springt terug naar nu', a.h1(), 'Week 1'); a.tik('Volgende week'); waar('gitaarles in week 2', re.search(r'do\s+7\s+Gitaarles', a.tekst()), a.tekst()[:400])
    a.dag('2026-12-28'); eq('maandag rust', a.h1(), 'Rust'); a.foto('25-rust-maandag', True)
    a.p.fill('#kg', 'abc'); a.tik('Bewaar'); waar('gewicht controleren', 'Vul je gewicht in kilo in' in a.tekst())
    a.p.fill('#kg', '75,4'); a.tik('Bewaar'); eq('gewicht bewaard', a.st()['gewicht'], [{'datum': '2026-12-28', 'kg': 75.4}])
    return a

def gewone_training(br):
    a = eerste_testdag(br); a.dag('2026-12-29'); eq('dinsdag', a.h1(), 'Klimmen en kracht'); a.foto('26-training', True)
    a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.warm()
    eq('pull-ups', a.h1(), 'Pull-ups'); a.foto('27-pullups'); a.p.locator('.filmknop').click(); a.foto('28-uitleg-in-training'); a.tik('Sluiten')
    a.tik('Klaar, rust 1:30'); waar('rusttimer', re.match(r'1:(30|29)', a.p.locator('.rust-tijd').inner_text())); a.p.clock.run_for(35000); a.foto('29-rust')
    a.tik('+30 s'); waar('dertig seconden erbij', a.p.locator('.rust-tijd').inner_text() in ('1:25', '1:24', '1:26'), a.p.locator('.rust-tijd').inner_text())
    a.p.reload(); a.p.wait_for_selector('.rust'); waar('rust loopt door na herladen', re.match(r'1:[0-2]\d', a.p.locator('.rust-tijd').inner_text()), a.p.locator('.rust-tijd').inner_text())
    a.tot_ga(); eq('rust voorbij', a.p.locator('.rust-tijd').inner_text(), 'Ga'); eq('daarna set 2', a.p.locator('.rust-wat').inner_text(), 'Set 2 van 3'); a.foto('30-ga'); a.p.clock.run_for(3000); eq('rust gaat vanzelf weg', a.p.locator('.rust').count(), 0)
    waar('set 2', 'Set 2 van 3' in a.tekst()); a.tik('Vorige set aanpassen'); waar('terug naar set 1', 'Set 1 van 3' in a.tekst()); a.tik('Klaar, rust 1:30'); a.rust(); a.tik('Klaar, rust 1:30'); a.rust(); a.tik('Klaar')
    a.foto('31-hoeveel-over'); a.tik('3 of meer')
    eq('techniek', a.h1(), 'Stille voeten'); a.p.locator('.rondje').nth(0).click(); a.p.locator('.rondje').nth(0).click(); a.p.locator('.rondje').nth(1).click(); a.foto('32-techniek')
    a.tik('Stoppen'); a.foto('33-stoppen'); a.tik('Pauzeer', exact=False); eq('pauze', a.h1(), 'Je bent bezig'); a.foto('34-bezig'); a.tik('Ga verder'); eq('weer verder', a.h1(), 'Stille voeten'); waar('teller bewaard', a.p.locator('.rondje.n2').count() == 1)
    a.tik('Klaar met techniek'); a.foto('35-route-kiezen'); eq('niveau een hoger', a.p.locator('.getal').inner_text(), '3')
    a.tik('Begin'); a.foto('36-route'); a.tik('Niet gehaald'); waar('rust 2:30', re.match(r'2:(30|29)', a.p.locator('.rust-tijd').inner_text())); a.rust(); waar('poging 2', 'Poging 2 van 5' in a.tekst()); a.tik('Laatste tik ongedaan maken'); waar('weer poging 1', 'Poging 1 van 5' in a.tekst()); a.tik('Niet gehaald'); a.rust(); a.tik('Gehaald'); a.rust()
    a.tik('Laatste tik ongedaan maken'); waar('route weer open', 'Poging 2 van 5' in a.tekst() and not a.st()['bezig']['routes']); a.tik('Gehaald'); a.rust()
    for i in range(3):
        a.tik('Begin')
        for _ in range(5 if i == 1 else 1): a.tik('Niet gehaald' if i == 1 else 'Gehaald'); a.rust()
        if i == 1: a.foto('37-routes-gedaan')
    a.foto('38-routes-klaar'); a.tik('Verder')
    eq('dips', a.h1(), 'Dips'); a.sets('1 of 2'); eq('push-ups erna', a.h1(), 'Push-ups met je voeten omhoog'); a.sets(); a.foto('39-split-squats'); a.sets('Geen, ik was op')
    eq('klaar', a.h1(), 'Goed gedaan'); a.foto('40-training-klaar', True)
    s = a.st(); eq('pull-ups met 3 over: 2 erbij', s['kracht']['pull']['herh'], 4); eq('dips: 1 erbij', s['kracht']['dip']['herh'], 5); eq('split: gelijk', s['kracht']['split']['herh'], 8)
    t = s['sessies'][-1]; eq('vier routes bewaard', [[r['gehaald'], r['pogingen']] for r in t['routes']], [[True, 2], [True, 1], [False, 5], [True, 1]])
    eq('extra push-ups bewaard', t['kracht']['pushextra']['sets'], [2] if s['kracht']['push']['herh'] == 2 else [s['kracht']['push']['herh']]); eq('niets open', s['bezig'], None)
    a.tik('Klaar'); a.tik('Voortgang'); a.foto('41-voortgang', True); a.tik('29 dec Klimmen en kracht'); a.foto('42-logboek'); a.tik('Sluiten')
    a.p.locator('.raak').first.click(); waar('punt aantikken', re.search(r'\d+ \w+: \d', a.p.locator('.lijn-uit').first.inner_text()))
    a.dag('2026-12-31'); eq('donderdag rust', a.h1(), 'Rust'); waar('volgende is zondag', 'zondag: klimmen en kracht' in a.tekst(), a.tekst())
    a.dicht()

def anders(br):
    """Kan niet, thuis, korter, oranje, rood, en een training die open bleef staan."""
    a = testdag(br); s0 = a.st(); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Kan niet'); a.foto('43-kan-niet'); a.tik('Vandaag niets doen', exact=False); eq('kan niet', a.h1(), 'Rust'); waar('donderdag als inhaaldag', 'donderdag: klimmen en kracht' in a.tekst(), a.tekst())
    a.tik('Week'); a.foto('44-week-kan-niet', True); waar('week toont de inhaaldag', re.search(r'do\s+31\s+Klimmen en kracht', a.tekst()), a.tekst()[:500])
    a.tik('Kan niet', exact=False); a.tik('Vandaag'); eq('kan toch', a.h1(), 'Klimmen en kracht')
    a.dag('2026-12-31'); eq('dinsdag gemist', a.h1(), 'Klimmen en kracht'); waar('reden erbij', 'Je miste dinsdag' in a.tekst()); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Kan niet'); a.tik('Kracht thuis doen', exact=False); eq('thuis', a.h1(), 'Kracht thuis'); a.foto('45-thuis', True); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); eq('thuisversie', a.training(), ['warmthuis', 'pull', 'push', 'split']); a.tik('Klaar')
    a.dag('2026-12-31'); eq('na thuis geen inhaaltraining', a.h1(), 'Rust'); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Korter'); a.tik('Goed Niets, of wat stijf'); eq('korter', a.training(), ['warm', 'vrij', 'dip', 'split']); waar('korte training houdt het doel vast', 'na een korte training' in a.tekst(), a.tekst()); a.dicht()
    # kracht overgeslagen: woensdag thuis
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.warm(); a.sets(); a.tik('Klaar met techniek'); a.tik('Sla over'); a.tik('Stoppen'); a.tik('Stop en bewaar', exact=False); eq('gestopt', a.h1(), 'Goed gedaan'); a.tik('Klaar')
    a.dag('2026-12-30'); waar('kracht staat open', 'push-ups en split squats nog open' in a.tekst(), a.tekst()); a.foto('46-kracht-open', True); a.tik('Nu doen'); a.tik('Goed Niets, of wat stijf'); eq('kracht thuis', a.training(), ['warmthuis', 'push', 'split']); a.dicht()
    # overslaan, terug, en het dan toch doen
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.warm(); a.tik('Sla over'); eq('over genoteerd', a.st()['bezig']['over'], ['pull']); a.tik('Vorig onderdeel'); a.sets(); eq('toch gedaan', a.st()['bezig']['over'], []); a.dicht()
    # oranje
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Gevoelig', exact=False); a.tik('Vingers'); a.tik('Start rustig'); d = a.training(); eq('oranje vingers', d, ['warm', 'techniek', 'hard', 'dip', 'pushextra', 'split']); eq('oranje klimt op niveau', a.st()['sessies'][-1]['routes'][0]['niveau'], 2); eq('oranje op een rechte wand', a.st()['sessies'][-1]['routes'][0]['wand'], 'recht'); a.dicht()
    # rood
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Niet goed', exact=False); a.tik('Vingers'); a.foto('47-rood', True); a.tik('Vandaag niet klimmen'); eq('rood', a.h1(), 'Even niet klimmen'); a.foto('48-even-niet', True)
    a.dag('2027-01-05'); eq('blijft staan', a.h1(), 'Even niet klimmen'); a.tik('Het is weer goed'); eq('terug: kort', a.h1(), 'Korte training'); waar('uitleg bij terug', 'net terug' in a.tekst()); a.dicht()
    # open gebleven training
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.warm(); a.sets(); a.dag('2026-12-30'); eq('open gebleven', a.h1(), 'Er staat nog een training open'); a.foto('49-open-gebleven', True)
    a.tik('Stop en bewaar wat ik deed'); s = a.st(); eq('bewaard op de goede dag', s['sessies'][-1]['datum'], '2026-12-29'); a.dicht()
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.tik('Stoppen'); a.tik('Gooi weg', exact=False); a.foto('50-weggooien'); a.p.locator('dialog .gevaar').click(); eq('weggegooid', [a.st()['bezig'], len(a.st()['sessies'])], [None, 1]); eq('weer op vandaag', a.h1(), 'Klimmen en kracht'); a.dicht()
    # set stoppen terwijl het goed ging, en een keer niet gehaald
    a = App(br, '2026-12-29', s0); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.warm(); a.p.locator('.voet .knop').click(); a.rust(); a.tik('Stop deze oefening'); eq('door naar techniek', a.h1(), 'Stille voeten'); a.tik('Klaar met techniek'); a.tik('Sla over'); a.sets(herh=1)
    eq('niet gehaald: geen vraag', a.h1(), 'Push-ups met je voeten omhoog'); a.tik('Stoppen'); a.tik('Stop en bewaar', exact=False); waar('gestopt', 'want je deed niet alle sets' in a.tekst(), a.tekst()); waar('nog een keer', 'Nog een keer' in a.tekst()); a.foto('51-nieuws', True); a.dicht()

def bewaren(br):
    a = testdag(br); a.tik('Klaar'); a.tik('Instellingen')
    with a.p.expect_download() as d: a.tik('Bewaar een back-up')
    pad = d.value.path(); eq('naam van de back-up', d.value.suggested_filename, 'steil-2026-12-27.json'); j = json.load(open(pad)); eq('inhoud', len(j['staat']['sessies']), 1)
    a.tik('Alles wissen'); a.foto('52-wissen'); a.tik('Wis alles'); eq('gewist', a.st()['sessies'], [])
    b = App(br, '2026-12-28'); b.tik('Instellingen')
    with b.p.expect_file_chooser() as k: b.tik('Zet een back-up terug')
    k.value.set_files({'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"app":"fretjacht"}'}); b.p.wait_for_selector('.meld'); waar('verkeerd bestand', 'geen back-up van Steil' in b.p.locator('.meld').inner_text())
    with b.p.expect_file_chooser() as k: b.tik('Zet een back-up terug')
    k.value.set_files(pad); b.p.wait_for_selector('dialog'); b.foto('53-terugzetten'); b.tik('Zet terug'); eq('teruggezet', b.st()['basis'], '2026-12-28'); eq('rust', b.h1(), 'Rust'); b.dicht()
    a.dicht()
    a = testdag(br); a.c.grant_permissions(['clipboard-read', 'clipboard-write'], origin=URL[:-7]); a.tik('Klaar'); a.tik('Voortgang'); a.tik('Kopieer voor Claude'); a.p.wait_for_selector('.meld'); t = a.p.evaluate('navigator.clipboard.readText()'); waar('kopie', 'Klimniveau: 2' in t and 'Pull-ups: doel' in t, t); print('--- kopie voor Claude ---\n' + t + '\n---'); a.dicht()
    # kapotte opslag en een kapotte training geven nooit een leeg scherm
    a = App(br, '2026-12-25', staat={'v': 1, 'sessies': 'kapot'}); eq('kapotte opslag', a.h1(), 'Zondag begin je'); a.dicht()
    s = testdag(br); st = s.st(); s.dicht(); st['bezig'] = {'datum': '2026-12-29', 'delen': ['bestaatniet'], 'stap': 0, 'soort': 'vol', 'tel': {}, 'test': {}, 'kracht': {}}
    a = App(br, '2026-12-29', st); eq('vangnet', a.h1(), 'Dit scherm lukt niet'); a.foto('54-vangnet'); a.tik('Gooi de open training weg'); eq('na vangnet', a.h1(), 'Klimmen en kracht'); a.fouten.clear(); a.dicht()

def offline(br):
    a = App(br, '2026-12-25', sw=True); a.p.wait_for_function('navigator.serviceWorker.controller', timeout=8000)
    a.c.set_offline(True); a.p.reload(); eq('zonder internet', a.h1(), 'Zondag begin je'); eq('letter zonder internet', a.p.evaluate("document.fonts.check('800 20px Archivo')"), True); a.c.set_offline(False)
    sw, html = (open(os.path.join(ROOT, 'steil', n), encoding='utf-8').read() for n in ('sw.js', 'index.html')); v = re.search(r'steil-(\w{8})', sw)[1]
    Server.extra = {'/steil/sw.js': sw.replace(v, 'nieuwe00').encode(), **{p: html.replace(v, 'nieuwe00').encode() for p in ('/steil/', '/steil/index.html')}}
    a.p.evaluate("caches.open('andere-app').then(c => c.put('/x', new Response('x')))"); a.p.reload(); a.p.wait_for_selector('.meld.nieuw', timeout=8000); a.foto('55-nieuwe-versie'); a.tik('Vernieuw'); a.p.wait_for_function("document.documentElement.dataset.versie === 'nieuwe00'", timeout=8000)
    eq('oude cache weg, andere app blijft', sorted(a.p.evaluate('caches.keys()')), ['andere-app', 'steil-nieuwe00']); Server.extra = {}; a.fouten = [f for f in a.fouten if 'ERR_INTERNET_DISCONNECTED' not in f and 'Failed to update a ServiceWorker' not in f]; a.dicht()

def hele_schema(br):
    """Alle dertien weken door de schermen, met af en toe een gemiste dag."""
    import datetime
    a = App(br, '2026-12-27'); d = datetime.date(2026, 12, 27); n = 0; soorten = {}
    while d <= datetime.date(2027, 3, 30):
        dag = d.isoformat(); a.dag(dag); kop = a.h1()
        if d.weekday() == 0 and a.p.locator('#kg').count():
            a.p.fill('#kg', f'{75 + (d - datetime.date(2026, 12, 27)).days / 30:.1f}'.replace('.', ',')); a.p.locator('.gewicht .knop').click()
            if dag == '2027-02-22': a.tik('Week'); a.foto('60-week-9', True); waar('rustweek', 'Rustweek' in a.tekst()); a.tik('Vandaag')
        if a.p.get_by_role('button', name='Start', exact=True).count() and n % 7 != 5:
            if dag in ('2027-02-07', '2027-03-23'): a.foto(f'61-vandaag-{dag}', True)
            half = 'Rustweek' in a.tekst(); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); soort = a.st()['bezig']['soort']; delen = a.training(reserve=['1 of 2', '3 of meer', 'Geen, ik was op'][n % 3]); soorten[soort] = soorten.get(soort, 0) + 1
            waar(f'{dag} afgerond', a.st()['bezig'] is None and a.st()['sessies'][-1]['datum'] == dag, kop)
            if half: waar(f'{dag} rustweek: twee routes', len(a.st()['sessies'][-1]['routes']) == 2)
        if a.p.get_by_role('button', name='Start', exact=True).count() or kop != 'Rust': n += 1
        if d == datetime.date(2027, 1, 24): a.foto('62-na-testdag-2', True)
        d += datetime.timedelta(days=1)
    s = a.st(); print('hele schema:', soorten, 'niveau', s['klimniveau'], {k: v and [v['modus'], v['herh'], v['kg']] for k, v in s['kracht'].items()})
    eq('route is af', a.h1(), 'Je route is af'); a.foto('63-route-is-af', True); a.tik('Bekijk je voortgang'); a.foto('64-voortgang-na-13-weken', True); a.tik('Week'); a.foto('65-week-13', True)
    waar('vier testdagen', soorten.get('test') == 4, soorten); a.dicht()

def aapje(br):
    """Tikt duizenden keren op een willekeurige knop. Er mag nooit iets stukgaan."""
    import datetime, random
    for zaad in (1, 2, 3):
        r = random.Random(zaad); d = datetime.date(2026, 12, 25); a = App(br, d.isoformat()); laatst = []; n = 0
        for stap in range(1500):
            knoppen = a.p.evaluate("""() => { const l = document.querySelector('dialog[open]') || document.querySelector('.rust') || document.getElementById('app'); document.querySelectorAll('[data-aap]').forEach(e => delete e.dataset.aap);
              return [...l.querySelectorAll('button:not(:disabled), .rust')].map((b, i) => { b.dataset.aap = i; return b.getAttribute('aria-label') || b.textContent.trim(); }); }""")
            kan = [(i, t) for i, t in enumerate(knoppen) if not any(x in t for x in ('Wis alles', 'Vraag iemand', 'back-up', 'Kopieer'))]
            if not kan: a.p.clock.run_for(3000); continue
            # grote knoppen vaker, anders komt hij nooit een training door
            gew = [30 if t in ('Start', 'Ga verder', 'Afmaken', 'Verder', 'Gevallen', 'Ja, netjes', '1 of 2', '3 of meer', 'Begin', 'Klaar', 'Gehaald', 'Niet gehaald', 'Sla over', 'Bewaar', 'Klaar met klimmen', 'Klaar met techniek', 'Warm, verder') or t.startswith('Klaar, rust') or t.startswith('Goed') else 1 for _, t in kan]
            i, t = r.choices(kan, gew)[0]; laatst = (laatst + [t[:24]])[-12:]
            a.p.evaluate(f"document.querySelector('[data-aap=\"{i}\"]').click()"); n += 1
            if a.fouten or a.p.locator('h1', has_text='Dit scherm lukt niet').count(): break
            if stap % 45 == 44:
                d += datetime.timedelta(days=r.choice((1, 1, 1, 2, 5) if r.random() < .97 else (20,))); a.dag(d.isoformat())
        s = a.st() or {'sessies': [], 'kracht': {}}
        waar(f'aapje {zaad}: niets stuk na {n} tikken', not a.fouten and a.p.locator('main').count() == 1 and not a.p.locator('h1', has_text='Dit scherm lukt niet').count(), f'{a.fouten} na {laatst} op {d}')
        waar(f'aapje {zaad}: dagen op volgorde', [x['datum'] for x in s['sessies']] == sorted(x['datum'] for x in s['sessies']))
        waar(f'aapje {zaad}: doelen kloppen', all(v is None or (1 <= v['herh'] <= 15 and 0 <= v['kg'] <= 60) for v in s['kracht'].values()), s['kracht'])
        print(f'  aapje {zaad}: {n} tikken, {len(s["sessies"])} trainingen, tot {d}'); a.fouten.clear(); a.c.close()

def klein(br):
    """Een kleine telefoon en een grote: past alles nog?"""
    for w, h in ((320, 568), (375, 667), (430, 932)):
        a = App(br, '2026-12-27', w=w, h=h); a.maat(f'{w} testdag'); a.tik('Start'); a.maat(f'{w} stoplicht'); a.tik('Goed Niets, of wat stijf')
        for _ in range(6):
            a.foto(f'70-{w}-{a.p.locator("main").get_attribute("class").split("deel-")[1]}'); b = a.st()['bezig']['stap']
            if a.p.get_by_role('button', name='Nee, dan push-ups').count(): a.tik('Nee, dan push-ups'); a.maat(f'{w} push-ups')
            v = a.p.locator('.voet .knop')
            if v.count() and 'Gevallen' in v.inner_text(): a.tik('Genoeg geoefend')
            elif v.count(): v.click()
            else: a.tik('Nog niet')
        eq(f'{w} klaar', a.h1(), 'Je schema is klaar'); a.foto(f'71-{w}-klaar'); a.tik('Klaar'); a.tik('Week'); a.maat(f'{w} week'); a.tik('Voortgang'); a.maat(f'{w} voortgang')
        a.dag('2026-12-29'); a.tik('Start'); a.tik('Goed Niets, of wat stijf'); a.warm(); a.foto(f'72-{w}-set'); a.sets(); a.maat(f'{w} techniek'); a.tik('Klaar met techniek'); a.foto(f'73-{w}-route'); a.tik('Begin'); a.maat(f'{w} poging'); a.dicht()

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
    kies = sys.argv[1:]
    for f in (begin, rustig, installeren, gewone_training, anders, bewaren, offline, klein, aapje, hele_schema):
        if kies and f.__name__ not in kies: continue
        v = goed; 
        try: f(br)
        except Exception as e: fout.append(f.__name__); print(f'FOUT {f.__name__} gestopt: {str(e)[:700]}')
        print(f'{f.__name__}: {goed - v} goed')
    br.close()
print(f'{goed} goed, {len(fout)} fout' + (': ' + ', '.join(fout) if fout else ''))
sys.exit(1 if fout else 0)
