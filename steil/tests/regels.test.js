// node steil/tests/regels.test.js
// Losse controles plus vier nagebootste klimmers die de dertien weken doorlopen.
const R = require('../src/regels.js');
let ok = 0, fout = 0;
const eq = (naam, a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x === y) ok++; else { fout++; console.log(`FOUT ${naam}: ${x} is geen ${y}`); } };
const waar = (naam, v, extra = '') => { if (v) ok++; else { fout++; console.log(`FOUT ${naam} ${extra}`); } };

// ---- datums
eq('zomertijd', R.plus('2027-03-27', 1), '2027-03-28');
eq('jaarwissel', R.plus('2026-12-31', 1), '2027-01-01');
eq('zondag', R.weekdag('2026-12-27'), 6);
eq('maandag', R.maandag('2027-01-03'), '2026-12-28');
eq('verschil over zomertijd', R.verschil('2027-03-22', '2027-03-29'), 7);

// ---- doelen uit de test
eq('pull 0', R.vanMax.pull(0), { modus: 'zakken', herh: 3, kg: 0 });
eq('pull 4', R.vanMax.pull(4), { modus: 'gewoon', herh: 2, kg: 0 });
eq('pull 7', R.vanMax.pull(7), { modus: 'gewoon', herh: 5, kg: 0 });
eq('pull 12', R.vanMax.pull(12), { modus: 'gewicht', herh: 6, kg: 2.5 });
eq('dip 1', R.vanMax.dip(1), { modus: 'zakken', herh: 4, kg: 0 });
eq('dip 5', R.vanMax.dip(5), { modus: 'gewoon', herh: 4, kg: 0 });
eq('dip 14', R.vanMax.dip(14), { modus: 'gewoon', herh: 10, kg: 0 });

// hoever ben je van een niveau hoger?
const metRoutes = l => ({ klimniveau: 2, sessies: [{ soort: 'test', datum: '2026-12-27', routes: [{ niveau: 3, gehaald: true }] }, ...l.map((n, i) => ({ soort: 'vol', datum: R.plus('2026-12-29', i * 5), routes: Array(n).fill({ niveau: 3, gehaald: true }) }))] });
eq('testdag telt niet mee', R.niveauVoortgang(metRoutes([])), { trainingen: 0, hoger: 0 });
eq('drie routes in een training is nog niet genoeg', [R.niveauVoortgang(metRoutes([3])), R.nieuwNiveau(metRoutes([3]))], [{ trainingen: 1, hoger: 3 }, 2]);
eq('drie trainingen, drie routes: omhoog', [R.niveauVoortgang(metRoutes([1, 1, 1])), R.nieuwNiveau(metRoutes([1, 1, 1]))], [{ trainingen: 3, hoger: 3 }, 3]);

// op welke wand klim je de moeilijke routes?
const wand = (week, half) => R.routes({}, { week, half }).wanden.join(' ');
eq('week 1 en 4: twee keer overhang, twee keer rechte wand of slab', [wand(1), wand(4)], ['recht steil slab steil', 'recht steil slab steil']);
eq('vanaf week 5 vooral overhang', [wand(5), wand(12)], ['steil steil steil recht', 'steil steil steil recht']);
eq('een halve training: van elk een', [wand(2, true), wand(9, true)], ['recht steil', 'steil recht']);
const rij = R.routes({}, { week: 1 }).wanden, beurt = l => { const uit = l.slice(); while (uit.length < 5) uit.push(R.volgendeWand(rij, uit)); return uit.join(' '); };
eq('de rij af, en een extra route op een rechte wand', beurt([]), 'recht steil slab steil recht');
eq('zelf een slab gekozen: de rest blijft staan', beurt(['recht', 'slab']), 'recht slab steil steil recht');
eq('zelf een overhang gekozen: de rechte wand komt nog', beurt(['steil']), 'steil recht slab steil recht');

// ---- teksten
const T = new Function(require('fs').readFileSync(require('path').join(__dirname, '../src/inhoud.js'), 'utf8') + ';return { THEMAS, OPWARMEN, setsKort, setsBij, setsUitleg, setMinder, niveauKop, niveauWaarom, eindKop, eiwit };')();
eq('dertien technieken', T.THEMAS.length, 13);
waar('goed-zinnen sluiten aan op "Goed als"', T.THEMAS.every(t => /^(je|de|jij) /.test(t.goed) && t.goed.endsWith('.')));
eq('sets', [T.setsKort({ herh: 2 }, 3), T.setsKort({ herh: 10 }, 1)], ['3 sets van 2', '10 keer']);
eq('erbij', [T.setsBij('pull', { modus: 'zakken', kg: 0 }), T.setsBij('pull', { modus: 'gewicht', kg: 2.5 }), T.setsBij('split', { modus: 'stap3', kg: 5 }), T.setsBij('dip', { modus: 'gewoon', kg: 0 })], ['alleen omlaag', 'met 2,5 kilo extra', '5 kilo per hand', '']);
eq('uitleg bij sets', T.setsUitleg({ herh: 8 }, 3, 'split'), 'Doe er 8 per been, rust even, en dat drie keer.');
eq('een set minder', [T.setMinder({ herh: 2 }, 3, { herh: 3 }, 2), T.setMinder({ herh: 3 }, 2, { herh: 4 }, 2)], ['Een set minder, maar per set één meer.', '']);
eq('eiwit bij 71,5 kilo', T.eiwit(71.5), [115, 135]);
eq('einde van een training', [T.eindKop(0, 0)[0], T.eindKop(0, 4)[0], T.eindKop(1, 4)[0], T.eindKop(4, 4)[0], T.eindKop(1, 1)[0]], ['Kracht gedaan', '4 routes geprobeerd', '1 van 4 routes gehaald', '4 routes gehaald', '1 route gehaald']);
eq('waarom dit niveau', T.niveauWaarom({ 2: { ja: 2, nee: 0 }, 3: { ja: 1, nee: 2 } }, 2), 'Je niveau is het hoogste cijfer waarvan je er twee haalt. Van 3 lukte er al één.');

// ---- opbouw
const k = { modus: 'gewoon', herh: 7, kg: 0 };
eq('gehaald met een paar over', R.naOefening('dip', k, [7, 7, 7], 3, 'paar').k.herh, 8);
eq('gehaald met veel over', R.naOefening('dip', k, [7, 7, 7], 3, 'veel').k.herh, 9);
eq('gehaald maar op', R.naOefening('dip', k, [7, 7, 7], 3, 'geen').k.herh, 7);
eq('een keer niet gehaald', R.naOefening('dip', k, [7, 6, 5], 3, 'geen').k.herh, 7);
eq('twee keer niet gehaald', R.naOefening('dip', { ...k, mis: 1 }, [7, 6, 5], 3, 'geen').k.herh, 6);
eq('te weinig sets', R.naOefening('dip', k, [7, 7], 3, 'veel').gehaald, false);
eq('bovengrens dips', R.naOefening('dip', { modus: 'gewoon', herh: 12, kg: 0 }, [12, 12, 12], 3, 'paar').k, { mis: 0, modus: 'gewicht', herh: 6, kg: 2.5 });
eq('split naar bankje', R.naOefening('split', { modus: 'stap1', herh: 12, kg: 0 }, [12, 12, 12], 3, 'paar').k, { mis: 0, modus: 'stap2', herh: 8, kg: 0 });
eq('split naar dumbbells', R.naOefening('split', { modus: 'stap2', herh: 12, kg: 0 }, [12, 12, 12], 3, 'paar').k, { mis: 0, modus: 'stap3', herh: 8, kg: 5 });
eq('split zwaarder', R.naOefening('split', { modus: 'stap3', herh: 12, kg: 5 }, [12, 12, 12], 3, 'paar').k, { mis: 0, modus: 'stap3', herh: 8, kg: 7.5 });
eq('zakken wacht op testdag', R.naOefening('pull', { modus: 'zakken', herh: 5, kg: 0 }, [5, 5], 2, 'veel').reden, 'testdag');
eq('rustweek houdt vast', R.naOefening('dip', k, [7, 7], 2, 'veel', 'rustweek').k.herh, 7);
eq('beste kiest de zwaarste', R.beste({ modus: 'gewicht', herh: 6, kg: 2.5 }, { modus: 'gewoon', herh: 10, kg: 0 }).modus, 'gewicht');

// ---- sets
eq('pull week 1', R.aantalSets('pull', { modus: 'gewoon', herh: 4 }, 1), 2);
eq('pull week 1 met 2 herhalingen', R.aantalSets('pull', { modus: 'gewoon', herh: 2 }, 1), 3);
eq('pull week 5', R.aantalSets('pull', { modus: 'gewoon', herh: 4 }, 5), 3);
eq('dip week 9', R.aantalSets('dip', k, 9), 2);
eq('dip week 10', R.aantalSets('dip', k, 10), 4);
eq('kort', R.aantalSets('dip', k, 10, { soort: 'kort' }), 2);

// ---- klimniveau
eq('niveau uit test', R.niveauUitTest({ 1: { ja: 2, nee: 0 }, 2: { ja: 3, nee: 0 }, 3: { ja: 1, nee: 2 }, 4: { ja: 0, nee: 2 } }), 2);
eq('niveau met een enkele', R.niveauUitTest({ 1: { ja: 1, nee: 0 } }), 1);
// je niveau bepalen, route voor route
const stap = (...l) => l.reduce((k, w) => R.niveauStap(k, w), R.niveauBegin()), kort = k => [k.n, k.klaar, R.niveauUitTest(k.t)];
eq('begint bij 2, 1 telt al mee', kort(R.niveauBegin()), [2, false, 1]);
eq('twee gehaald: een niveau hoger', kort(stap('ja', 'ja')), [3, false, 2]);
eq('een van twee: nog een route', kort(stap('ja', 'nee')), [2, false, 1]);
eq('twee gemist: klaar', kort(stap('ja', 'ja', 'nee', 'ja', 'nee')), [3, true, 2]);
eq('niveau 2 lukt niet: niveau 1', kort(stap('nee', 'ja', 'nee')), [2, true, 1]);
eq('te makkelijk slaat over', kort(stap('sprong')), [3, false, 1]);
eq('daarna gemist: het overgeslagen niveau alsnog', kort(stap('sprong', 'nee', 'nee')), [2, false, 1]);
eq('dat haal je: niveau 2 en klaar', kort(stap('sprong', 'nee', 'nee', 'ja', 'ja')), [2, true, 2]);
eq('dat haal je niet: niveau 1 en klaar', kort(stap('sprong', 'nee', 'nee', 'nee', 'nee')), [2, true, 1]);
eq('twee keer overgeslagen en gehaald', kort(stap('sprong', 'sprong', 'ja', 'ja', 'nee', 'nee')), [5, true, 4]);
eq('niveau 10 is het einde', kort(stap(...Array(8).fill('sprong'), 'ja', 'ja')), [10, true, 10]);

// ---- rooster en plan
const begin = () => R.nieuw('2026-12-25');
const test = (dag, o = {}) => ({ id: 't' + dag, datum: dag, soort: 'test', check: { kleur: 'groen' }, test: Object.assign({ pull: 4, dip: 5, split: 'stap2', klim: { 1: { ja: 2, nee: 0 }, 2: { ja: 2, nee: 1 }, 3: { ja: 1, nee: 2 } } }, o) });
let s = begin();
eq('voor de start', R.plan(s, '2026-12-25').soort, 'wacht');
eq('testdag', R.plan(s, '2026-12-27').soort, 'test');
eq('testdag gemist, maandag', R.plan(s, '2026-12-28').soort, 'wacht');
eq('testdag gemist, dinsdag', R.plan(s, '2026-12-29').soort, 'test');
eq('eerste test met vallen', R.onderdelen(s, 'test'), ['warm', 'vallen', 'pullmax', 'klimtest', 'dipmax', 'splittest']);
let r = R.rondAf(s, test('2026-12-27'), '2026-12-27'); s = r.st;
eq('week 1 begint 28 december', s.basis, '2026-12-28');
eq('later getest begint week 1 in dezelfde week', R.rondAf(begin(), test('2026-12-29')).st.basis, '2026-12-28');
eq('week later getest schuift op', R.rondAf(begin(), test('2027-01-03')).st.basis, '2027-01-04');
const vroeg = R.rondAf(begin(), test('2026-12-26')).st;
eq('een dag eerder getest: week 1 begint gewoon maandag', vroeg.basis, '2026-12-28');
eq('een dag eerder getest: zondag rust', R.plan(vroeg, '2026-12-27').soort, 'rust');
eq('een dag eerder getest: dinsdag begint het', R.volgende(vroeg, '2026-12-26').dag, '2026-12-29');
eq('op donderdag getest: zondag is de tweede training', R.plan(R.rondAf(begin(), test('2026-12-31')).st, '2027-01-03').soort, 'vol');
eq('niveau', s.klimniveau, 2);
eq('maandag rust', R.plan(s, '2026-12-28').soort, 'rust');
eq('dinsdag vol', R.plan(s, '2026-12-29').soort, 'vol');
eq('donderdag in week 1: dinsdag gemist', R.plan(s, '2026-12-31'), { soort: 'vol', week: 1, fase: 'wennen', half: false, reden: 'dinsdag-gemist', open: [] });
const bezig = { ...s, sessies: [...s.sessies, { id: 'b', datum: '2027-01-19', soort: 'vol', routes: [] }] };
eq('zondag 24 januari testdag', R.plan(bezig, '2027-01-24').soort, 'test');
eq('latere test zonder vallen', R.onderdelen(s, 'test')[1], 'pullmax');
eq('week 5 donderdag nog niet', R.rooster(s, '2027-01-28'), 'rust');
eq('week 6 donderdag wel', R.rooster(s, '2027-02-04'), 'lol');
eq('rustweek donderdag niet', R.rooster(s, '2027-02-25'), 'rust');
eq('gitaarles', R.rooster({ ...s, gitaar: '2027-01-07' }, '2027-02-04'), 'rust');
eq('week na gitaarles', R.rooster({ ...s, gitaar: '2027-01-07' }, '2027-02-11'), 'lol');
eq('laatste testdag', R.rooster(s, '2027-03-28'), 'test');
eq('na afloop', R.rooster(s, '2027-03-30'), 'rust');

eq('nooit gitaarles', R.rooster({ ...s, gitaar: 'nooit' }, '2027-02-04'), 'lol');
eq('nooit gitaarles, plan', R.gitaarles({ ...s, gitaar: 'nooit' }, '2027-02-04'), false);

// ---- vooruitkijken
const soorten = (st, van, tot) => Object.entries(R.vooruit(st, van, tot)).filter(x => !['rust', 'wacht'].includes(x[1].soort)).map(x => `${x[0].slice(5)} ${x[1].soort}`);
eq('eerste week vooruit', soorten(begin(), '2026-12-25', '2027-01-03'), ['12-27 test', '12-29 vol', '01-03 vol']);
eq('dinsdag kan niet, dan donderdag', soorten({ ...s, dagen: { '2026-12-29': { keuze: 'niet' } } }, '2026-12-28', '2027-01-03'), ['12-31 vol', '01-03 vol']);
eq('testdag gemist, dan dinsdag', soorten(begin(), '2026-12-28', '2027-01-03'), ['12-29 test', '01-03 vol']);
const heel = R.vooruit({ ...s, gitaar: '2027-01-07' }, '2026-12-28', '2027-03-28');
eq('hele schema vooruit', Object.values(heel).reduce((o, p) => { o[p.soort] = (o[p.soort] || 0) + 1; return o; }, {}), { rust: 62, vol: 23, test: 3, lol: 3 });
eq('vooruit is gelijk aan het rooster', Object.keys(heel).every(d => heel[d].soort === R.rooster({ ...s, gitaar: '2027-01-07' }, d)), true);
eq('vooruit verandert de staat niet', s.sessies.length, 1);

// ---- halverwege gestopt
const stop = (sets, doel) => { const a = { ...s, kracht: { ...s.kracht, dip: { modus: 'gewoon', herh: doel, kg: 0, mis: 1 } } }; return R.rondAf(a, { id: 'x', datum: '2026-12-29', soort: 'vol', routes: [], over: [], kracht: { dip: { sets, aantal: 3, reserve: 'geen' } } }).nieuws[0]; };
eq('gestopt terwijl het goed ging', stop([4], 4).reden, 'gestopt');
eq('gestopt laat het doel staan', stop([4], 4).wordt, { mis: 1, modus: 'gewoon', herh: 4, kg: 0 });
eq('gestopt omdat het niet lukte telt wel', stop([4, 2], 4).reden, 'terug');

// ---- klachten
const oranje = w => ({ check: { kleur: 'oranje', waar: w } });
eq('vingers: geen pull-ups', R.onderdelen(s, 'vol', oranje(['vingers'])).includes('pull'), false);
eq('schouders: geen dips', R.onderdelen(s, 'vol', oranje(['schouders'])), ['warm', 'techniek', 'hard', 'split']);
eq('benen: geen split squats', R.onderdelen(s, 'vol', oranje(['benen'])).includes('split'), false);
eq('oranje klimt niet boven niveau', R.zwaarNiveau(s, { kleur: 'oranje', waar: ['vingers'] }), 2);
eq('groen klimt een niveau hoger', R.zwaarNiveau(s, { kleur: 'groen' }), 3);
eq('geen dipstation', R.onderdelen({ ...s, dipstation: false }, 'vol').includes('push'), true);
eq('blok', R.plan({ ...s, blok: { sinds: '2027-01-05' } }, '2027-01-05').soort, 'blok');
eq('terug na blok', R.plan({ ...s, terug: true }, '2027-01-05').soort, 'kort');

// ---- kan niet, thuis, open kracht
eq('kan niet', R.plan({ ...s, dagen: { '2026-12-29': { keuze: 'niet' } } }, '2026-12-29').soort, 'rust');
const zonderKracht = R.rondAf(s, { id: 'a', datum: '2026-12-29', soort: 'vol', over: ['dip', 'split'], kracht: {}, routes: [] }).st;
eq('woensdag: kracht staat open', R.plan(zonderKracht, '2026-12-30').open, ['dip', 'split']);
eq('donderdag: geen inhaalklim', R.plan(zonderKracht, '2026-12-31').soort, 'rust');
eq('vrijdag: niets meer open', R.plan(zonderKracht, '2027-01-01').open, []);

// ---- gewicht
const g = { ...s, gewicht: [{ datum: '2026-12-28', kg: 75 }, { datum: '2027-01-04', kg: 75.1 }, { datum: '2027-01-18', kg: 75 }] };
eq('tip na drie weken stilstand', R.gewichtTip(g, '2027-01-18'), true);
eq('geen tip bij groei', R.gewichtTip({ ...g, gewicht: [{ datum: '2026-12-28', kg: 75 }, { datum: '2027-01-18', kg: 75.8 }] }, '2027-01-18'), false);
eq('geen tip in week 1', R.gewichtTip({ ...g, gewicht: [{ datum: '2026-12-28', kg: 75 }] }, '2026-12-29'), false);

// ---- te snel zwaarder
const snel = Array.from({ length: 2 }, (_, i) => ({ id: 'n' + i, datum: R.plus('2026-12-29', i * 5), soort: 'vol', routes: Array.from({ length: 4 }, () => ({ niveau: 3, gehaald: true })) }));
eq('niveau niet na twee trainingen', R.nieuwNiveau({ ...s, sessies: [...s.sessies, ...snel] }), 2);
eq('niveau wel na drie trainingen', R.nieuwNiveau({ ...s, sessies: [...s.sessies, ...snel, { ...snel[0], datum: '2027-01-05' }] }), 3);
eq('na een pauze eerst geen testdag', R.plan({ ...s, sessies: s.sessies }, '2027-01-24').soort, 'vol');

// ---- vier nagebootste klimmers
function loop(naam, klimmer, zaad) {
  let x = zaad; const kans = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; };
  let st = begin(); st.gitaar = klimmer.gitaar || '2027-01-07';
  const log = []; let sterk = { pull: 4, dip: 5, push: 14, split: 9 }; const laatste = {};
  for (let dag = '2026-12-27'; dag <= '2027-04-06'; dag = R.plus(dag, 1)) {
    const p = R.plan(st, dag);
    waar(`${naam} ${dag}: plan is geldig`, ['wacht', 'rust', 'test', 'vol', 'lol', 'kort', 'thuis', 'blok', 'klaar'].includes(p.soort), p.soort);
    if (p.soort === 'blok') { if (R.verschil(st.blok.sinds, dag) >= 9) { st.blok = null; st.terug = true; } log.push([dag, 'blok']); continue; }
    let soort = p.soort;
    if (soort === 'rust' && p.open && p.open.length && klimmer.thuis && kans() < klimmer.thuis) soort = 'krachtthuis';
    if (!['test', 'vol', 'lol', 'kort', 'thuis', 'krachtthuis'].includes(soort)) continue;
    if (kans() < klimmer.mist(dag)) { log.push([dag, 'gemist ' + soort]); continue; }
    const check = klimmer.check(dag, kans);
    if (check.kleur === 'rood') { st.blok = { sinds: dag, waar: check.waar }; log.push([dag, 'rood']); continue; }
    const delen = R.onderdelen(st, soort, { check, open: p.open });
    const ses = { id: dag, datum: dag, soort, check, half: p.half, kracht: {}, routes: [], over: [], week: p.week };
    if (soort === 'test') {
      ses.test = { pull: Math.floor(sterk.pull), dip: Math.floor(sterk.dip), split: sterk.split > 14 ? 'stap2' : 'stap1', klim: { 1: { ja: 2, nee: 0 }, 2: { ja: 2, nee: 0 }, 3: { ja: sterk.pull > 6 ? 2 : 0, nee: 2 } } };
      if (!delen.includes('pullmax')) delete ses.test.pull;
    } else {
      for (const oef of ['pull', 'dip', 'push', 'split']) {
        if (!delen.includes(oef)) continue;
        if (kans() < klimmer.slaatOver) { ses.over.push(oef); continue; }
        const doel = st.kracht[oef], n = R.aantalSets(oef, doel, p.week, { soort, half: p.half });
        const last = doel.herh + doel.kg * 0.6 + (doel.modus === 'stap2' ? 4 : doel.modus === 'stap3' ? 6 : 0), kan = doel.modus === 'zakken' ? 6 : sterk[oef];
        const sets = Array.from({ length: n }, (_, i) => Math.max(0, Math.min(doel.herh, Math.round(kan - (last - doel.herh) - i * 0.5))));
        const over = kan - last;
        ses.kracht[oef] = { sets, aantal: n, doel, reserve: over >= 3 ? 'veel' : over >= 1 ? 'paar' : 'geen' };
        if (p.fase === 'rust') waar(`${naam} ${dag}: rustweek is lichter`, n <= 2, n);
        waar(`${naam} ${dag}: doel is een getal`, Number.isFinite(doel.herh) && doel.herh >= 1 && doel.herh <= 15 && doel.kg >= 0 && doel.kg <= 60, JSON.stringify(doel));
      }
      const rt = R.routes(st, { half: p.half, week: p.week });
      if (delen.includes('hard')) for (let i = 0; i < rt.aantal; i++) ses.routes.push({ niveau: R.zwaarNiveau(st, check), wand: rt.wanden[i], pogingen: 1 + Math.floor(kans() * 4), gehaald: kans() < klimmer.haalt });
      if (check.kleur === 'oranje' && (check.waar || []).includes('vingers')) waar(`${naam} ${dag}: oranje zonder pull-ups`, !ses.kracht.pull);
    }
    for (const [groep, l] of Object.entries({ duwen: ['dip', 'push'], benen: ['split'] })) if (l.some(o => ses.kracht[o])) {
      waar(`${naam} ${dag}: ${groep} nooit twee dagen achter elkaar`, !laatste[groep] || R.verschil(laatste[groep], dag) >= 2, laatste[groep]); laatste[groep] = dag;
    }
    if (soort === 'lol') waar(`${naam} ${dag}: donderdag pas vanaf week 6`, p.week >= 6 && p.week !== 9);
    if (soort === 'lol') waar(`${naam} ${dag}: niet op gitaarles`, R.gitaarles(st, dag) === false);
    const voor = JSON.parse(JSON.stringify(st.kracht));
    const uit = R.rondAf(st, ses, dag); st = uit.st;
    for (const n of uit.nieuws) if (n.oef) {
      const a = n.was, b = n.wordt;
      waar(`${naam} ${dag}: ${n.oef} nooit herhalingen en gewicht samen omhoog`, !(b.herh > a.herh && (b.kg > a.kg || (b.modus !== a.modus && n.reden === 'zwaarder'))), JSON.stringify([a, b]));
      waar(`${naam} ${dag}: ${n.oef} hooguit 2 herhalingen erbij`, b.modus !== a.modus || b.kg !== a.kg || b.herh - a.herh <= 2, JSON.stringify([a, b]));
    }
    if (soort !== 'test') for (const oef of Object.keys(sterk)) if (ses.kracht[oef]) sterk[oef] += klimmer.groei;
    log.push([dag, soort + (p.half ? ' (half)' : '') + (check.kleur !== 'groen' ? ' ' + check.kleur : '')]);
    void voor;
  }
  return { st, log, sterk };
}
const groen = () => ({ kleur: 'groen' });
const trouw = loop('trouw', { mist: () => 0, slaatOver: 0, haalt: 0.55, groei: 0.28, check: groen }, 11);
const half = loop('helft', { mist: () => 0.5, slaatOver: 0.25, haalt: 0.3, groei: 0.22, check: groen, thuis: 0.5 }, 22);
const vinger = loop('vinger', { mist: () => 0.08, slaatOver: 0.05, haalt: 0.4, groei: 0.24, thuis: 1, check: dag => (dag >= '2027-01-12' && dag <= '2027-01-31' ? { kleur: 'oranje', waar: ['vingers'] } : dag === '2027-02-02' ? { kleur: 'rood', waar: ['vingers'] } : { kleur: 'groen' }) }, 33);
const lang = loop('vakantie', { mist: dag => (dag > '2027-01-26' && dag < '2027-02-15' ? 1 : 0), slaatOver: 0, haalt: 0.4, groei: 0.25, check: groen }, 44);

const tests = l => l.log.filter(x => x[1].startsWith('test')).map(x => x[0]);
eq('trouw: vier testdagen', tests(trouw), ['2026-12-27', '2027-01-24', '2027-02-21', '2027-03-28']);
waar('trouw: na afloop klaar', R.plan(trouw.st, '2027-04-06').soort === 'klaar');
waar('helft: toch een eindtest', R.plan(half.st, '2027-04-06').soort === 'klaar' || R.testNodig(half.st, '2027-04-06'));
waar('vinger: na rood negen dagen niet geklommen', !vinger.log.some(x => x[0] > '2027-02-02' && x[0] < '2027-02-11' && !['blok', 'rood'].includes(x[1])), JSON.stringify(vinger.log.filter(x => x[0] > '2027-02-01' && x[0] < '2027-02-14')));
const terug = vinger.log.filter(x => x[0] > '2027-02-02' && x[1] !== 'blok');
waar('vinger: eerste training terug is kort', terug[0][1].startsWith('kort'), JSON.stringify(terug.slice(0, 3)));
waar('vinger: oranje te lang na twee weken', R.oranjeTeLang({ oranjeSinds: '2027-01-12' }, '2027-01-26'));
waar('vakantie: eerste week terug is half', lang.log.filter(x => x[0] >= '2027-02-15' && x[0] < '2027-02-21').every(x => x[1].includes('half')), JSON.stringify(lang.log.filter(x => x[0] >= '2027-02-15').slice(0, 5)));

if (process.argv.includes('--toon')) for (const [n, l] of Object.entries({ trouw, half, vinger, lang })) {
  console.log(`\n== ${n}: niveau ${l.st.klimniveau}, ${l.st.sessies.length} trainingen`);
  for (const oef of ['pull', 'dip', 'split']) console.log('  ', oef, JSON.stringify(l.st.kracht[oef]), 'kan', l.sterk[oef].toFixed(1));
  console.log('  ', l.log.map(x => x.join(' ')).join(' | '));
}
console.log(`${ok} goed, ${fout} fout`);
process.exit(fout ? 1 : 0);
