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

// ---- op welke wanden probeer je iets moeilijks?
const di = w => R.plus('2026-12-29', (w - 1) * 7), zo = w => R.plus('2027-01-03', (w - 1) * 7), paar = (w, d) => R.wanden(w, d).join(' ');
eq('week 1 tot en met 4: een overhang en een rechte wand of slab', [1, 4].flatMap(w => [paar(w, di(w)), paar(w, zo(w))]), ['recht steil', 'slab steil', 'recht steil', 'slab steil']);
eq('daarna drie van de vier op een overhang', [paar(5, di(5)), paar(5, zo(5)), paar(6, zo(6))], ['steil steil', 'recht steil', 'slab steil']);
{ // pijn bij het opdrukken, en op weg naar een muscle-up
  const t = (d, pull, dip) => ({ id: d, datum: d, soort: 'test', kracht: {}, test: { pull, dip, split: 'stap1', cijfer: 5 } });
  let st = R.rondAf(R.nieuw('2026-12-26'), t('2026-12-26', 7, 1)).st;
  eq('stand', R.muscle(st), { pull: 7, dip: 1, sterk: false });
  st.kracht.dip = { modus: 'gewoon', herh: 6, kg: 0 }; R.zetDipPijn(st, true); eq('alleen omlaag', [st.kracht.dip, R.testDuw(st)], [{ modus: 'zakken', herh: 4, kg: 0 }, 'push']);
  st = R.rondAf(st, { id: 'x', datum: '2027-01-24', soort: 'test', kracht: {}, test: { pull: 11, push: 25, split: 'stap1', cijfer: 5 } }).st;
  eq('een testdag verandert dat niet', [st.kracht.dip.modus, st.kracht.push.herh, R.muscle(st)], ['zakken', 12, { pull: 11, dip: 1, sterk: false }]);
  R.zetDipPijn(st, false); eq('daarna rustig opbouwen', [st.kracht.dip, R.testDuw(st)], [{ modus: 'gewoon', herh: 2, kg: 0 }, 'dip']);
  eq('sterk genoeg', [R.muscle(R.rondAf(st, t('2027-02-21', 10, 8)).st).sterk, R.muscle(R.rondAf(st, t('2027-02-21', 10, 7)).st).sterk, R.muscle(R.zetDipPijn(R.rondAf(st, t('2027-02-21', 10, 8)).st, true)).sterk], [true, false, false]);
}
const zwak = (w, d, z) => R.wanden(w, d, z).join(' ');
eq('je zwakste type staat elke training voorop, met een overhang erbij', [zwak(2, di(2), 'slab'), zwak(2, zo(2), 'slab'), zwak(6, di(6), 'dyn'), zwak(6, zo(6), 'recht')], ['slab steil', 'slab steil', 'dyn steil', 'recht steil']);
eq('ook als dat de overhang is', [zwak(2, di(2), 'steil'), zwak(2, zo(2), 'steil'), zwak(6, di(6), 'steil'), zwak(7, zo(7), 'steil')], ['steil recht', 'steil slab', 'steil steil', 'steil recht']);
for (const z of [null, ...R.TYPES]) for (let w = 1; w <= 13; w++) for (const d of [di(w), R.plus(di(w), 2), zo(w)]) { const l = R.wanden(w, d, z); eq(`week ${w} ${z}: twee routes`, l.length === 2 && l.every(x => R.TYPES.includes(x)) && l.includes('steil') && (!z || l[0] === z), true); }

// ---- techniek: twee weken per onderwerp, en wat je al kunt komt terug
{
  const leeg = () => ({ basis: '2026-12-28', sessies: [] }), les = (st, w, d) => R.les(st, w, d);
  const doe = (st, w, d, hoe) => { const l = les(st, w, d); st.sessies.push({ id: d, datum: d, soort: 'vol', week: w, kracht: {}, over: [], techniek: { week: w, les: l.id, hoe } }); return l; };
  const alles = (hoe = () => 1, mist = () => false) => { const st = leeg(), uit = []; for (let w = 1; w <= 13; w++) for (const d of [di(w), zo(w)]) { const test = d === zo(w) && R.TESTWEKEN.includes(w); if (!mist(w, d)) uit.push(Object.assign({ w, d, test }, test ? les(st, w, d) : doe(st, w, d, hoe(w, d)))); } return { st, uit }; };
  const { uit } = alles(), gewoon = uit.filter(x => !x.test), tel = l => l.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {});
  eq('het schema', R.LESSEN, ['voeten', 'voeten', 'hangen', 'hangen', 'overhang', 'overhang', 'hoog', 'hoog', 'rust', 'vaart', 'vaart', 'minst', 'project']);
  eq('elk onderwerp minstens drie trainingen', Object.entries(tel(gewoon.map(x => x.id))).filter(([id, n]) => R.LESTECH[id] && n < 3), []);
  eq('alle vijf komen aan bod', Object.keys(R.LESTECH).filter(id => !gewoon.some(x => x.id === id)), []);
  const terug = tel(uit.map(x => x.terug).filter(Boolean)); waar('elke techniek komt minstens twee keer terug in je opwarming', Object.values(R.LESTECH).flat().every(n => terug[n] >= 2), JSON.stringify(terug));
  waar('nooit wat je die week al oefent, en alleen wat je al deed', uit.every(x => !x.terug || !(R.LESTECH[x.id] || []).includes(x.terug) && uit.some(y => y.d < x.d && !y.test && (R.LESTECH[y.id] || []).includes(x.terug))));
  eq('de eerste twee weken is er nog niets om te herhalen, daarna altijd', uit.filter(x => !x.terug).map(x => x.w), [1, 1, 2, 2]);
  for (const [a, b] of [[1, 2], [3, 4], [5, 6], [7, 8], [10, 11]]) eq(`week ${a} en ${b}: een tussenstap`, [a, b].map(w => [...new Set(gewoon.filter(x => x.w === w).map(x => x.stap))]), [[1], [2]]);
  eq('filmen: de laatste training van elk onderwerp', gewoon.filter(x => x.film).map(x => x.d), [zo(2), di(4), zo(6), di(8), zo(11), zo(12)]);
  { const s = leeg(); doe(s, 1, di(1), 1); doe(s, 1, zo(1), 0); eq('lukt het nog niet, dan blijf je op makkelijke routes', les(s, 2, di(2)).stap, 1); doe(s, 2, di(2), 1); eq('en daarna alsnog iets moeilijker', les(s, 2, zo(2)).stap, 2); }
  eq('de eerste week gemist: dan begin je makkelijk', les(leeg(), 4, di(4)).stap, 1);
  eq('niets geoefend: niets om te herhalen', les(leeg(), 8, zo(8)).terug, null);
  { const s = leeg(); doe(s, 3, di(3), 2); eq('je herhaalt alleen wat je deed', [les(s, 5, di(5)).terug, les(s, 6, di(6)).terug, les(s, 4, di(4)).terug], [3, 3, null]); }
  // week 12: wat het minst goed ging
  const minst = hoe => { const x = alles((w, d) => (w >= 12 ? 1 : hoe(R.LESSEN[w - 1], w, d))); return x.uit.filter(y => y.w === 12).map(y => y.id); };
  eq('week 12 is wat het minst ging', ['voeten', 'hangen', 'overhang', 'hoog', 'vaart'].map(z => minst(id => (id === z ? 1 : 2))), ['voeten', 'hangen', 'overhang', 'hoog', 'vaart'].map(z => [z, z]));
  eq('ging alles even goed, dan wat het langst geleden is', minst(() => 2), ['voeten', 'voeten']);
  const waarom = (hoe, mist) => { const x = alles(hoe, mist).uit.find(y => y.w === 12); return [x.id, x.om]; };
  eq('nooit gedaan gaat voor', waarom(() => 0, w => w === 10 || w === 11), ['vaart', 'nieuw']);
  eq('en Steil zegt erbij waarom', [waarom(() => 2), waarom(w => (w === 7 ? 0 : 2)), waarom(() => 1)], [['voeten', 'lang'], ['hoog', 'minst'], ['voeten', 'lang']]);
  waar('in andere weken staat er niets bij', uit.every(x => (x.w === 12) === !!x.om));
  eq('de laatste drie keren tellen', minst((id, w, d) => (id === 'voeten' ? (d === di(1) ? 0 : 2) : id === 'hoog' ? 1 : 2)), ['hoog', 'hoog']);
  // na week 13 gaat het door, steeds met iets anders
  { const s = alles(() => 2).st, na = []; for (let w = 14; w <= 23; w++) for (const d of [di(w), zo(w)]) na.push(doe(s, w, d, 2)); eq('na week 13 wisselen ze elkaar af', Object.keys(tel(na.map(x => x.id))).length, 5); waar('en komt er altijd iets terug', na.every(x => x.terug && !R.LESTECH[x.id].includes(x.terug) && x.stap === 2 && !x.film)); }
  // trainingen uit de tijd dat er elke week een andere techniek was
  eq('oude trainingen houden hun techniek', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(week => R.lesVan({ week, hoe: 2 })), ['voeten', 'voeten', 'hangen', 'hangen', 'overhang', 'overhang', 'lezen', 'hoog', 'rust', 'hiel', 'vaart', 'rustpunt', 'project']);
  waar('en alles daarvan heeft een naam', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 0, undefined, 40].every(week => typeof R.lesVan({ week }) === 'string'));
  // vooruit kijken in het schema: zo loopt het als je alles volgt
  eq('het schema laat zien wat er komt', uit.filter(x => x.w !== 12).map(x => { const l = R.les(leeg(), x.w, x.d, true); return [x.d, l.id, l.stap, l.film, l.terug]; }), uit.filter(x => x.w !== 12).map(x => [x.d, x.id, x.stap, x.film, x.terug]));
  { const s = leeg(); doe(s, 1, di(1), 0); eq('maar ging het nog niet, dan zie je dat meteen', [R.les(s, 2, di(2), true).stap, R.les(s, 4, di(4), true).stap], [1, 2]); }
  for (const w of [undefined, -3, 0]) eq(`week ${w}: je begint met je voeten`, les(leeg(), w, '2026-12-20'), { id: 'voeten', om: undefined, stap: 1, film: false, terug: null });
}

// ---- teksten
const T = new Function(require('fs').readFileSync(require('path').join(__dirname, '../src/inhoud.js'), 'utf8') + ';return { TECHNIEK, LES, EXTRA, TYPE, OPWARMEN, OEFEN, blokTekst, VRAAG, setsKort, setsBij, setsKlein, setsUitleg, setMinder, eiwit };')();
const elk = Object.entries(T.TECHNIEK), LESSEN = [...new Set(R.LESSEN)].filter(x => x !== 'minst');
eq('elf losse technieken', elk.length, 11);
eq('elke techniek zit in het schema, geldt voor elke route of is een extraatje', elk.map(([n]) => +n).filter(n => !Object.values(R.LESTECH).flat().includes(n) && n !== 7 && !T.EXTRA.includes(n)), []);
waar('elke les heeft tekst, een vraag en één ding om op te letten', LESSEN.every(id => { const L = T.LES[id]; return L && L.titel && L.let && L.goed && L.vraag.endsWith('?') && JSON.stringify(L.tech || []) === JSON.stringify(R.LESTECH[id] || []); }));
const goed = elk.map(([, t]) => t).concat(LESSEN.map(id => T.LES[id]));
waar('goed-zinnen sluiten aan op "Goed als"', goed.every(t => /^(je|de|jij) /.test(t.goed) && t.goed.endsWith('.')));
waar('waar je op let past op één regel', goed.every(t => t.let.length <= 36 && t.let.endsWith('.')), goed.filter(t => t.let.length > 36).map(t => t.let));
waar('bij elk type boulder staan technieken die bestaan', Object.values(T.TYPE).every(x => x.tech.length && x.tech.every(n => T.TECHNIEK[n])));
for (const id of LESSEN) for (const stap of [1, 2]) for (const film of [false, true]) { const b = T.blokTekst('techniek', { week: 1, soort: 'vol', les: { id, stap, film } }); waar(`${id} ${stap} ${film}: kort genoeg`, b.zin.length <= 74, `${b.zin.length} ${b.zin}`); eq(`${id}: filmen staat erbij`, [/Film één poging/.test(b.zin), /Film/.test(b.kaal)], [film, false]); eq(`${id}: drie antwoorden`, T.VRAAG.techniek(id).kies.length, 3); }
waar('nergens een cijfer in een gewone training', ['warm', 'techniek', 'hard', 'vrij', 'kracht'].every(id => !/niveau|cijfer|van een \d/.test(JSON.stringify(T.blokTekst(id, { week: 1, soort: 'vol', les: { id: 'voeten', stap: 1 }, cijfer: 5 })))));
eq('testdag: drie routes met hetzelfde cijfer', T.blokTekst('klimtest', { cijfer: 5 }).titel, 'Drie routes van een 5');
eq('sets', [T.setsKort({ herh: 2 }, 3), T.setsKort({ herh: 10 }, 1)], ['3 sets van 2', '10 keer']);
eq('erbij', [T.setsBij('pull', { modus: 'zakken', kg: 0 }), T.setsBij('pull', { modus: 'gewicht', kg: 2.5 }), T.setsBij('split', { modus: 'stap3', kg: 5 }), T.setsBij('dip', { modus: 'gewoon', kg: 0 })], ['alleen omlaag', 'met 2,5 kilo extra', '5 kilo per hand', '']);
eq('erbij, kort', [T.setsKlein('split', { modus: 'stap3', kg: 5 }), T.setsKlein('split', { modus: 'stap1', kg: 0 }), T.setsKlein('pull', { modus: 'gewicht', kg: 2.5 })], ['2 × 5 kilo', 'per been', '+2,5 kilo']);
eq('uitleg bij sets', T.setsUitleg({ herh: 8 }, 3, 'split'), 'Doe er 8 per been, rust even, en dat drie keer.');
eq('een set minder', [T.setMinder({ herh: 2 }, 3, { herh: 3 }, 2), T.setMinder({ herh: 3 }, 2, { herh: 4 }, 2)], ['Een set minder, maar per set één meer.', '']);
eq('eiwit bij 71,5 kilo', T.eiwit(71.5), [115, 135]);

// ---- opbouw
const k = { modus: 'gewoon', herh: 7, kg: 0 };
eq('gehaald met een paar over', R.naOefening('dip', k, [7, 7, 7], 3, 'paar').k.herh, 8);
eq('gehaald met veel over', R.naOefening('dip', k, [7, 7, 7], 3, 'veel').k.herh, 9);
eq('gehaald maar op', R.naOefening('dip', k, [7, 7, 7], 3, 'geen').k.herh, 7);
eq('een keer niet gehaald', R.naOefening('dip', k, [7, 6, 5], 3, 'geen').k.herh, 7);
eq('twee keer niet gehaald', R.naOefening('dip', { ...k, mis: 1 }, [7, 6, 5], 3, 'geen').k.herh, 6);
eq('te weinig sets', R.naOefening('dip', k, [7, 7], 3, 'veel').gehaald, false);
const uitk = (uitkomst, extra = {}, vast) => R.naUitkomst('dip', { ...k, ...extra }, { uitkomst, aantal: 3 }, vast);
// per type boulder: het hoogste cijfer telt, en pas bij drie routes per type komt er een oordeel
{
  const rt = (...l) => ({ sessies: [{ datum: '2026-12-29', soort: 'vol', gehaald: l.map(([t, c]) => ({ t, c })) }] }), kort = st => R.types(st).map(x => `${x.t} ${x.top} ${x.aantal}`).join(', ');
  eq('nog niets genoteerd', kort({ sessies: [{ datum: '2026-12-26', soort: 'test', test: { cijfer: 5 } }] }), 'recht 0 0, steil 0 0, slab 0 0, dyn 0 0');
  eq('hoogste cijfer bovenaan', kort(rt(['slab', 4], ['steil', 6], ['steil', 5], ['recht', 5])), 'steil 6 2, recht 5 1, slab 4 1, dyn 0 0');
  eq('bij hetzelfde cijfer wat je vaker haalde', kort(rt(['recht', 5], ['slab', 5], ['slab', 5])), 'slab 5 2, recht 5 1, steil 0 0, dyn 0 0');
  eq('een testdag telt mee, wat niet lukte niet', kort({ sessies: [{ datum: '2027-01-24', soort: 'test', test: { cijfer: 5, wanden: { recht: 1, steil: 3, slab: 0 } } }] }), 'recht 5 1, steil 5 1, slab 0 0, dyn 0 0');
  eq('nog te weinig om te vergelijken', R.vergelijk(R.types(rt(['steil', 6], ['steil', 6], ['steil', 6], ['slab', 4], ['slab', 4]))), null);
  eq('sterk en zwak', R.vergelijk(R.types(rt(['steil', 6], ['steil', 6], ['steil', 5], ['slab', 4], ['slab', 4], ['slab', 3], ['dyn', 2]))), { sterk: 'steil', zwak: 'slab' });
  eq('even goed is geen verschil', R.vergelijk(R.types(rt(['steil', 5], ['steil', 5], ['steil', 5], ['slab', 5], ['slab', 4], ['slab', 4]))), null);
  eq('je zwakste type, of nog geen', [R.zwakste(rt(['steil', 6], ['steil', 6], ['steil', 5], ['slab', 4], ['slab', 4], ['slab', 3])), R.zwakste(rt(['steil', 6], ['slab', 4])), R.zwakste(R.nieuw())], ['slab', null, null]);
  eq('cijfers om uit te kiezen: rond wat je haalt', [[6, 6, 6, 6], [5, 6, 4, 6], [1, 1, 1, 1], [10, 10, 10, 10], [3, 5, 8, 6]].map(R.cijferrij), [[4, 8], [3, 7], [1, 5], [6, 10], [4, 9]]);
  for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) { const [x, y] = R.cijferrij([a, b]); eq(`cijfers bij ${a} en ${b}`, x >= 1 && y <= 10 && y - x >= 4 && y - x <= 5 && y >= Math.min(10, b + 1), true); }
}
eq('na afloop gehaald: een erbij', uitk('ja').k.herh, 8);
eq('na afloop makkelijk: twee erbij', uitk('makkelijk').k.herh, 9);
eq('na afloop niet alles: nog een keer', [uitk('minder').k.herh, uitk('minder').reden], [7, 'nogeens']);
eq('twee keer niet alles: een stap terug', [uitk('minder', { mis: 1 }).k.herh, uitk('minder', { mis: 1 }).reden], [6, 'terug']);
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

// ---- het cijfer: een houvast, geen doel
eq('cijfer uit een oude testdag', R.niveauUitTest({ 1: { ja: 2, nee: 0 }, 2: { ja: 3, nee: 0 }, 3: { ja: 1, nee: 2 }, 4: { ja: 0, nee: 2 } }), 2);
eq('cijfer met een enkele', R.niveauUitTest({ 1: { ja: 1, nee: 0 } }), 1);
eq('drie routes in één keer: een cijfer hoger', R.cijferNaTest(5, { recht: 1, steil: 1, slab: 1 }), 6);
eq('anders blijft het gelijk', [R.cijferNaTest(5, { recht: 1, steil: 2, slab: 1 }), R.cijferNaTest(5, { recht: 0, steil: 0, slab: 0 }), R.cijferNaTest(10, { recht: 1, steil: 1, slab: 1 })], [5, 5, 10]);

// ---- rooster en plan
const begin = () => R.nieuw('2026-12-25');
const test = (dag, o = {}) => ({ id: 't' + dag, datum: dag, soort: 'test', check: { kleur: 'groen' }, test: Object.assign({ pull: 4, dip: 5, split: 'stap2', cijfer: 2 }, o) });
let s = begin();
eq('voor de start', R.plan(s, '2026-12-25').soort, 'wacht');
eq('testdag', R.plan(s, '2026-12-27').soort, 'test');
eq('testdag gemist, maandag', R.plan(s, '2026-12-28').soort, 'wacht');
eq('testdag gemist, dinsdag', R.plan(s, '2026-12-29').soort, 'test');
const ids = (...a) => R.blokken(...a).map(b => b.id), delen = (...a) => R.blokken(...a).flatMap(b => b.delen);
eq('eerste test met vallen', delen(s, 'test'), ['warm', 'vallen', 'pullmax', 'klimtest', 'dipmax', 'splittest']);
let r = R.rondAf(s, test('2026-12-27'), '2026-12-27'); s = r.st;
eq('week 1 begint 28 december', s.basis, '2026-12-28');
eq('later getest begint week 1 in dezelfde week', R.rondAf(begin(), test('2026-12-29')).st.basis, '2026-12-28');
eq('week later getest schuift op', R.rondAf(begin(), test('2027-01-03')).st.basis, '2027-01-04');
const vroeg = R.rondAf(begin(), test('2026-12-26')).st;
eq('een dag eerder getest: week 1 begint gewoon maandag', vroeg.basis, '2026-12-28');
eq('een dag eerder getest: zondag rust', R.plan(vroeg, '2026-12-27').soort, 'rust');
eq('een dag eerder getest: dinsdag begint het', R.volgende(vroeg, '2026-12-26').dag, '2026-12-29');
eq('op donderdag getest: zondag is de tweede training', R.plan(R.rondAf(begin(), test('2026-12-31')).st, '2027-01-03').soort, 'vol');
eq('cijfer', s.klimniveau, 2);
eq('oude testdag, per route geteld', R.rondAf(begin(), test('2026-12-27', { cijfer: undefined, klim: { 1: { ja: 2, nee: 0 }, 5: { ja: 2, nee: 0 }, 6: { ja: 1, nee: 2 } } })).st.klimniveau, 5);
eq('een training is vier blokken: eerst klimmen, dan kracht', ids(s, 'vol', { week: 1 }), ['warm', 'techniek', 'hard', 'kracht']);
eq('pull-ups horen bij de kracht', delen(s, 'vol', { week: 1 }), ['warm', 'techniek', 'hard', 'pull', 'dip', 'pushextra', 'split']);
eq('rustweek en net terug: niets moeilijks', [ids(s, 'vol', { week: 9, half: 'rustweek' }), ids(s, 'vol', { week: 6, half: 'pauze' })], Array(2).fill(['warm', 'techniek', 'kracht']));
eq('week 13: je eindproject is het moeilijke werk', ids(s, 'vol', { week: 13 }), ['warm', 'techniek', 'kracht']);
eq('maandag rust', R.plan(s, '2026-12-28').soort, 'rust');
eq('dinsdag vol', R.plan(s, '2026-12-29').soort, 'vol');
eq('donderdag in week 1: dinsdag gemist', R.plan(s, '2026-12-31'), { soort: 'vol', week: 1, fase: 'wennen', half: false, reden: 'dinsdag-gemist', open: [] });
const bezig = { ...s, sessies: [...s.sessies, { id: 'b', datum: '2027-01-19', soort: 'vol', routes: [] }] };
eq('zondag 24 januari testdag', R.plan(bezig, '2027-01-24').soort, 'test');
eq('latere test zonder vallen', delen(s, 'test')[1], 'pullmax');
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

// ---- vergeten in te vullen
const verg = (st, d) => { const v = R.vergeten(st, d); return v && v.dag; };
eq('woensdag: dinsdag niet ingevuld', verg(s, '2026-12-30'), '2026-12-29');
eq('maandag na de testdag: niets vergeten', verg(s, '2026-12-28'), null);
eq('zei je nee, dan niet nog eens', verg({ ...s, dagen: { '2026-12-29': { keuze: 'niet' } } }, '2026-12-30'), null);
eq('zaterdag: na drie dagen niet meer', verg(s, '2027-01-02'), '2026-12-31');
eq('maandag: zondag', verg(s, '2027-01-04'), '2027-01-03');
eq('testdag gemist: maandag', verg(begin(), '2026-12-28'), '2026-12-27');
eq('voor de start', verg(begin(), '2026-12-26'), null);
eq('de vrije donderdag hoeft niet', verg({ ...s, sessies: [...s.sessies, { id: 'b', datum: '2027-02-02', soort: 'vol', routes: [] }] }, '2027-02-05'), null);

// ---- klachten
const oranje = (...waar) => R.meldKlacht({ ...s }, { kleur: 'oranje', waar }, '2026-12-29');
eq('vingers: geen pull-ups en niets moeilijks', delen(oranje('vingers'), 'vol', { week: 1 }), ['warm', 'techniek', 'dip', 'pushextra', 'split']);
eq('schouders: geen dips en push-ups', delen(oranje('schouders'), 'vol', { week: 1 }), ['warm', 'techniek', 'split']);
eq('benen: geen split squats', delen(oranje('benen'), 'vol', { week: 1 }).includes('split'), false);
eq('gevoelig: geen testdag, wel een rustige training', R.plan({ ...oranje('vingers'), sessies: bezig.sessies }, '2027-01-24').reden, 'test-later');
eq('gevoelig begint maar één keer', R.meldKlacht(oranje('vingers'), { kleur: 'oranje', waar: ['ellebogen'] }, '2027-01-03').klacht, { waar: ['ellebogen'], sinds: '2026-12-29' });
eq('weer goed', R.meldKlacht(oranje('vingers'), { kleur: 'groen' }, '2027-01-03').klacht, null);
eq('niet goed: even niet klimmen', [R.meldKlacht(oranje('vingers'), { kleur: 'rood', waar: ['vingers'] }, '2027-01-03')].map(x => [x.klacht, x.blok.sinds]), [[null, '2027-01-03']]);
eq('na afloop gevoelig: de volgende keer rustig', ids(R.rondAf(s, { id: 'x', datum: '2026-12-29', soort: 'vol', week: 1, routes: [], over: [], kracht: {}, na: { kleur: 'oranje', waar: ['vingers'] } }).st, 'vol', { week: 1 }), ['warm', 'techniek', 'kracht']);
eq('geen dipstation', delen({ ...s, dipstation: false }, 'vol', { week: 1 }).includes('push'), true);
eq('blok', R.plan({ ...s, blok: { sinds: '2027-01-05' } }, '2027-01-05').soort, 'blok');
eq('terug na blok', R.plan({ ...s, terug: true }, '2027-01-05').soort, 'kort');

// ---- zelf kiezen
const kies = (dag, keuze) => R.plan({ ...s, dagen: { [dag]: { keuze } } }, dag);
eq('toch trainen op een rustdag', [kies('2026-12-30', 'lol').soort, kies('2026-12-30', 'lol').reden], ['lol', 'zelf']);
eq('ook voor week 1 begint', kies('2026-12-27', 'kort').soort, 'kort');
eq('korter op een gewone dag', kies('2026-12-29', 'kort').soort, 'kort');
eq('een testdag blijft een testdag', R.plan({ ...bezig, dagen: { '2027-01-24': { keuze: 'thuis' } } }, '2027-01-24').soort, 'test');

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
    if (check.kleur !== 'groen' || st.klacht) R.meldKlacht(st, check, dag);
    if (check.kleur === 'rood') { log.push([dag, 'rood']); continue; }
    const bl = R.blokken(st, soort, p), delen = bl.flatMap(b => b.delen);
    waar(`${naam} ${dag}: hooguit vier blokken`, bl.length >= 2 && bl.length <= 4, JSON.stringify(bl));
    const ses = { id: dag, datum: dag, soort, check: R.check(st), half: p.half, kracht: {}, routes: [], over: [], week: p.week };
    if (soort === 'test') {
      ses.test = { pull: Math.floor(sterk.pull), dip: Math.floor(sterk.dip), split: sterk.split > 14 ? 'stap2' : 'stap1', cijfer: st.klimniveau || 5, ...(st.basis ? { wanden: { recht: kans() < klimmer.haalt ? 1 : 2, steil: kans() < klimmer.haalt ? 1 : 3, slab: kans() < klimmer.haalt ? 1 : 0 } } : {}) };
      if (!delen.includes('pullmax')) delete ses.test.pull;
    } else {
      for (const oef of ['pull', 'dip', 'push', 'split']) {
        if (!delen.includes(oef)) continue;
        if (kans() < klimmer.slaatOver) { ses.over.push(oef); continue; }
        const doel = st.kracht[oef], n = R.aantalSets(oef, doel, p.week, { soort, half: p.half });
        const last = doel.herh + doel.kg * 0.6 + (doel.modus === 'stap2' ? 4 : doel.modus === 'stap3' ? 6 : 0), kan = doel.modus === 'zakken' ? 6 : sterk[oef];
        const over = kan - last - (n - 1) * 0.5;
        ses.kracht[oef] = { uitkomst: over >= 3 ? 'makkelijk' : over >= 0 ? 'ja' : 'minder', aantal: n, doel };
        if (p.fase === 'rust') waar(`${naam} ${dag}: rustweek is lichter`, n <= 2, n);
        waar(`${naam} ${dag}: doel is een getal`, Number.isFinite(doel.herh) && doel.herh >= 1 && doel.herh <= 15 && doel.kg >= 0 && doel.kg <= 60, JSON.stringify(doel));
      }
      if (delen.includes('techniek')) { const l = R.les(st, p.week, dag); ses.techniek = { week: p.week, les: l.id, hoe: Math.floor(kans() * 3) }; const tech = R.LESTECH[l.id] || []; waar(`${naam} ${dag}: je oefent iets, en herhaalt iets anders`, l.id !== 'minst' && [1, 2].includes(l.stap) && !tech.includes(l.terug), JSON.stringify(l)); if (l.stap === 2) waar(`${naam} ${dag}: moeilijker pas als het eerder lukte`, st.sessies.some(s => s.techniek && s.techniek.les === l.id && s.techniek.hoe > 0)); }
      if (delen.includes('hard')) ses.moeilijk = kans() < klimmer.haalt ? 2 : 1;
      if (delen.includes('hard')) waar(`${naam} ${dag}: niets moeilijks als er iets gevoelig is of in een rustige week`, check.kleur === 'groen' && !p.half);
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
waar('vinger: oranje te lang na twee weken', R.oranjeTeLang({ klacht: { waar: ['vingers'], sinds: '2027-01-12' } }, '2027-01-26') && !R.oranjeTeLang({ klacht: null }, '2027-01-26'));
waar('vakantie: eerste week terug is half', lang.log.filter(x => x[0] >= '2027-02-15' && x[0] < '2027-02-21').every(x => x[1].includes('half')), JSON.stringify(lang.log.filter(x => x[0] >= '2027-02-15').slice(0, 5)));

if (process.argv.includes('--toon')) for (const [n, l] of Object.entries({ trouw, half, vinger, lang })) {
  console.log(`\n== ${n}: cijfer ${l.st.klimniveau}, ${l.st.sessies.length} trainingen`);
  for (const oef of ['pull', 'dip', 'split']) console.log('  ', oef, JSON.stringify(l.st.kracht[oef]), 'kan', l.sterk[oef].toFixed(1));
  console.log('  ', l.log.map(x => x.join(' ')).join(' | '));
}
console.log(`${ok} goed, ${fout} fout`);
process.exit(fout ? 1 : 0);
