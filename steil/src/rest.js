// ---------- Schema ----------
let weekKijk = null;
const FASEZIN = { start: 'Het begint na je testdag', wennen: 'Nu wennen, tot en met week 4', opbouwen: 'Nu opbouwen, tot en met week 8', rust: 'Nu een rustweek', doorpakken: 'Nu doorpakken, tot en met week 13', klaar: 'Dertien weken gedaan' };
function vrijVraag() { // om de week een vaste avond weg
  const d = []; for (let i = 0; d.length < 2; i++) { const x = R.plus(vandaag(), i); if (R.weekdag(x) === R.DO) d.push(x); }
  const chip = (x, t, aan) => h('button', { type: 'button', class: 'chip', 'aria-pressed': aan ? 'true' : 'false', onclick: () => { st.gitaar = x; bewaar(); teken(); } }, t);
  return h('div', { class: 'vraagje' }, h('p', { text: 'Vanaf week 6 mag je ook op donderdag klimmen, voor de lol. Op welke donderdag kun je niet? Daarna houdt Steil hem om de week vrij.' }), h('div', { class: 'chips' }, d.map(x => chip(x, datumKort(x), R.gitaarles(st, x) === true)), chip('nooit', 'Ik kan altijd', st.gitaar === 'nooit')));
}
function vSchema() {
  const dag = vandaag(), testdag = st.basis ? null : Object.entries(R.vooruit(st, dag, R.plus(dag, 40))).find(([, p]) => p.soort === 'test'), basis = st.basis || R.basisNa(testdag ? testdag[0] : st.start);
  const nu = Math.max(1, Math.min(13, st.basis ? R.weekNr(st, dag) : 1)), w = weekKijk == null ? nu : weekKijk, ma = R.plus(basis, (w - 1) * 7), dagen = Array.from({ length: 7 }, (_, i) => R.plus(ma, i));
  const straksPlan = dagen[6] >= dag ? R.vooruit(st, dag, dagen[6]) : {}, naar = n => { weekKijk = n; teken(); };
  const wd = d => h('span', { class: 'wd' }, DAGEN[R.weekdag(d)].slice(0, 2), h('b', { text: +d.slice(8, 10) }));
  const rij = d => {
    const s = R.opDag(st, d), keuze = (st.dagen[d] || {}).keuze, p = d < dag ? { soort: R.rooster(st, d), week: w } : straksPlan[d], kl = d === dag ? 'nu ' : '';
    if (s.length) { const l = s[s.length - 1]; return regel(SOORTEN[l.soort].naam, 'gedaan', () => logVel(l), { klas: `${kl}gedaan`, voor: wd(d) }); }
    if (keuze === 'niet' && d >= dag) return regel('Kan niet', 'Tik als je toch kunt', () => { delete st.dagen[d]; bewaar(); teken(); }, { klas: kl, voor: wd(d), kaal: true });
    if (!SOORTEN[p.soort]) return null;
    if (d < dag) return regel(SOORTEN[p.soort].naam, 'niet gedaan', null, { klas: kl, voor: wd(d) });
    return regel(SOORTEN[p.soort].naam, p.soort === 'lol' ? 'mag, hoeft niet' : null, () => dagVel(d, p, dagKnoppen(d, p)), { klas: `${kl}${p.soort === 'test' ? 'test' : ''}`, voor: wd(d), na: duurVan(p.soort, { open: p.open, half: p.half }) });
  };
  // rustdagen die op elkaar volgen staan samen in één regel
  const lijst = [], vrij = []; const leeg = () => { if (!vrij.length) return; const a = vrij[0], z = vrij[vrij.length - 1], n = d => `${DAGEN[R.weekdag(d)].slice(0, 2)} ${+d.slice(8, 10)}`; lijst.push(h('p', { class: 'vrij', text: `${a === z ? n(a) : `${n(a)} tot ${n(z)}`}: rust` })); vrij.length = 0; };
  if (testdag && w === 1 && testdag[0] < ma) { const [d, p] = testdag; lijst.push(regel('Testdag', 'vooraf', () => dagVel(d, p, dagKnoppen(d, p)), { klas: 'test', voor: wd(d), na: duurVan('test') })); }
  for (const d of dagen) { const e = rij(d); if (e) { leeg(); lijst.push(e); } else vrij.push(d); } leeg();
  const th = thema(w), vraagVrij = st.gitaar == null && st.basis && (R.weekNr(st, dag) >= 5 || ([R.WO, R.DO].includes(R.weekdag(dag)) && R.gemistDinsdag(st, dag)));
  return h('main', { class: 'vol schema' }, h('header', { class: 'held op-blauw kaal' }, h('div', { class: 'held-kop' }, h('b', { text: 'Dertien weken, elke dinsdag en zondag' }), h('span', { text: w >= 6 && w !== 9 ? 'Vanaf week 6 mag je ook op donderdag' : st.basis ? FASEZIN[R.fase(R.weekNr(st, dag))] : FASEZIN.start })),
    h('div', { class: 'weekrij' }, h('h1', { text: `Week ${w}` }), h('p', { text: ma.slice(5, 7) === dagen[6].slice(5, 7) ? `${+ma.slice(8)} tot ${datumKort(dagen[6])}` : `${datumKort(ma)} tot ${datumKort(dagen[6])}` }), h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Vorige week', disabled: w <= 1, onclick: () => naar(w - 1) }, icoon('terug')), h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Volgende week', disabled: w >= 13, onclick: () => naar(w + 1) }, icoon('verder'))),
    h('div', { class: 'planken' }, Array.from({ length: 13 }, (_, i) => i + 1).map(n => h('button', { type: 'button', class: st.basis && n < nu ? 'af' : n === nu && st.basis ? 'nu' : '', 'aria-current': n === w ? 'true' : null, 'aria-label': `Week ${n}${Plaat.BIJZONDER[n] ? `, ${Plaat.BIJZONDER[n] === 'test' ? 'testdag' : 'rustweek'}` : ''}`, onclick: () => naar(n) }, h('span', { 'aria-hidden': 'true', html: Plaat.plank(n) }), String(n), h('small', { text: Plaat.BIJZONDER[n] || '' }))))),
  h('div', { class: 'blad' }, h('div', { class: 'weekdagen' }, lijst), vraagVrij ? vrijVraag() : null,
    h('button', { class: 'houtkaart op-hout', type: 'button', onclick: () => themaVel(w) }, h('span', {}, h('small', { text: `techniek van week ${w}` }), h('b', { text: th.titel }), h('p', { text: th.doe })), Tekening.film(w === 6 ? 'met' : `t${w}`, '')),
    regel('Alle uitleg', 'Oefeningen, techniek, eten en slapen', () => ga('uitleg'))));
}

// ---------- Voortgang ----------
// één lijn, begin- en eindwaarde erbij; tik op een punt voor datum en waarde
function lijn(punten, o = {}) {
  const B = 320, H = 116, li = 14, re = 44, bo = 22, on = 24, ys = punten.map(p => p.y), x0 = R.datum(punten[0].x).getTime(), x1 = R.datum(punten[punten.length - 1].x).getTime();
  let lo = Math.min(...ys), hi = Math.max(...ys); if (o.vanaf0) lo = 0; if (hi - lo < (o.minBereik || 1)) { const m = (hi + lo) / 2, r = (o.minBereik || 1) / 2; lo = o.vanaf0 ? 0 : m - r; hi = Math.max(hi, m + r); }
  const X = p => li + (x1 === x0 ? (B - li - re) / 2 : (R.datum(p.x).getTime() - x0) / (x1 - x0) * (B - li - re)), Y = p => bo + (1 - (p.y - lo) / (hi - lo)) * (H - bo - on);
  const eind = punten[punten.length - 1], fmt = v => getal(v) + (o.eenheid ? ' ' + o.eenheid : ''), uit = h('p', { class: 'lijn-uit', 'aria-live': 'polite', text: punten.length > 1 ? `${datumKort(punten[0].x)} tot ${datumKort(eind.x)}` : datumKort(eind.x) });
  const svg = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${o.naam}: van ${fmt(punten[0].y)} naar ${fmt(eind.y)}"><path class="basis" d="M${li} ${H - on + 6}H${B - re}"/>${punten.length > 1 ? `<path class="lijntje" d="M${punten.map((p, i) => (o.trap && i ? `H${X(p).toFixed(1)}V${Y(p).toFixed(1)}` : `${i ? 'L' : ''}${X(p).toFixed(1)} ${Y(p).toFixed(1)}`)).join('')}"/>` : ''}${punten.map((p, i) => `<circle class="punt${i === punten.length - 1 ? ' laatst' : ''}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${i === punten.length - 1 ? 5 : 4}"/>`).join('')}${punten.length > 1 ? `<text x="${X(punten[0]).toFixed(1)}" y="${(Y(punten[0]) - 10).toFixed(1)}" class="waarde begin">${getal(punten[0].y)}</text>` : ''}<text x="${(X(eind) + 11).toFixed(1)}" y="${(Y(eind) + 6).toFixed(1)}" class="waarde eind">${getal(eind.y)}</text>${punten.map((p, i) => `<circle class="raak" data-i="${i}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="16"/>`).join('')}</svg>`;
  const e = h('div', { class: 'lijn', html: svg });
  e.addEventListener('click', ev => { const c = ev.target.closest('.raak'); if (!c) return; const p = punten[+c.dataset.i]; uit.textContent = `${datumKort(p.x)}: ${fmt(p.y)}`; });
  return [e, uit];
}
const datumMetMaand = d => datumLang(d).split(' ').slice(1).join(' ');
function vVoortgang() {
  const dag = vandaag(), n = st.sessies.length, tests = st.sessies.filter(s => s.soort === 'test'), w = R.weekNr(st, dag), k = st.kracht, week = Math.max(1, Math.min(13, w));
  const gehaaldN = st.sessies.flatMap(s => s.routes || []).filter(r => r.gehaald).length, top = l => Math.max(0, ...l.flatMap(s => s.routes || []).filter(r => r.gehaald).map(r => r.niveau));
  const boven = held({ kop: w >= 1 && w <= 13 ? `Week ${w} van 13` : hoofd(datumLang(dag)), sub: n ? `${n} ${n === 1 ? 'training' : 'trainingen'}, ${gehaaldN} ${gehaaldN === 1 ? 'route' : 'routes'} gehaald` : null, titel: 'Voortgang', beeld: Plaat.klim({ week, gedaan: gedaan() }), tand: false, klas: 'voort' });
  if (!n) return h('main', { class: 'vol' }, boven, h('div', { class: 'blad' }, h('div', { class: 'kopje' }, h('h2', { text: 'Hier zie je straks wat er verandert' })), h('p', { text: 'Na je testdag staat hier waar je begint. Op elke volgende testdag zie je wat erbij is gekomen.' }), h('ul', { class: 'lijstje' }, ['De moeilijkste route die je haalt', 'Hoeveel pull-ups en dips je achter elkaar doet', 'Je gewicht, als je dat invult'].map(x => h('li', { text: x })))));
  const begin = tests[0] || st.sessies[0], was = top([begin]), nu = Math.max(top(st.sessies), st.klimniveau ? 1 : 0), meer = tests.length > 1;
  const hoog = st.klimniveau >= 10, vg = R.niveauVoortgang(st), nog = Math.max(0, 3 - vg.hoger), metSplit = [...st.sessies].reverse().find(s => s.kracht && s.kracht.split && s.kracht.split.sets.length), spl = metSplit && metSplit.kracht.split;
  const reeks = veld => tests.filter(s => s.test && s.test[veld] != null).map(s => ({ x: s.datum, y: s.test[veld] }));
  const meting = (mini, naam, sub, punten, o = {}) => {
    const a = punten[0], z = punten[punten.length - 1];
    return h('button', { class: 'meting', type: 'button', onclick: () => vel(naam, punten.length > 1 ? lijn(punten, Object.assign({ naam }, o)) : h('p', { class: 'groot', text: a ? `${getal(a.y)}${o.eenheid ? ' ' + o.eenheid : ''} op ${datumMetMaand(a.x)}` : o.leeg }), h('p', { class: 'sub', style: 'margin-top:8px', text: o.uitleg })) }, h('span', { 'aria-hidden': 'true', html: mini ? Plaat.mini(mini) : '' }), h('span', {}, h('b', { text: naam }), sub ? h('small', { text: sub }) : null), h('em', { text: punten.length > 1 ? getal(a.y) : '' }), h('em', { class: 'nu', text: z ? getal(z.y) : '' }));
  };
  const duw = st.dipstation === false ? 'push' : 'dip', uitlegTest = 'Hoeveel je er haalt op een testdag.', kg = st.gewicht.map(g => ({ x: g.datum, y: g.kg }));
  const log = [...st.sessies].reverse(), wand = h('div', { class: 'logwand op-hout' });
  const vulLog = alles => wand.replaceChildren(...(alles ? log : log.slice(0, 10)).map(s => h('button', { type: 'button', 'aria-label': `${datumLang(s.datum)}, ${SOORTEN[s.soort].naam}`, onclick: () => logVel(s) }, h('span', { 'aria-hidden': 'true', html: Plaat.greep(s.soort, st.sessies.indexOf(s)) }), datumKort(s.datum))));
  vulLog(false);
  return h('main', { class: 'vol' }, boven, h('div', { class: 'blad' },
    h('div', { class: 'kopje' }, h('h2', { text: nu ? `Moeilijkste route: niveau ${nu}` : 'Moeilijkste route' })), h('div', { class: 'schaal', role: 'img', 'aria-label': `Niveau ${nu} van 10` }, Array.from({ length: 10 }, (_, i) => h('i', { class: i + 1 === nu ? 'top' : i + 1 < nu ? 'af' : '', text: i + 1 }))),
    nu > was && was ? h('p', { class: 'noot', text: `Op ${datumMetMaand(begin.datum)} was dat ${was}.` }) : null,
    st.klimniveau ? regel(`Je niveau is ${st.klimniveau}`, `Je oefent op ${R.zwaarNiveau(st)}`, () => vel(hoog ? 'Je niveau' : `Wanneer word ik een ${st.klimniveau + 1}?`, hoog ? null : [h('p', { class: 'groot', text: `Als je in je laatste vier trainingen drie routes van ${st.klimniveau + 1} haalt.` }), h('div', { class: 'teller3', role: 'img', 'aria-label': `${Math.min(3, vg.hoger)} van 3` }, [0, 1, 2].map(i => h('span', { html: Plaat.greep(i < vg.hoger ? 'vol' : 'leeg', i) }))), h('p', { class: 'noot', text: `${nog ? `Je hebt er nu ${inWoord(Math.min(3, vg.hoger))}, dus nog ${inWoord(nog)}.` : `Die drie heb je. Nu nog ${3 - vg.trainingen === 1 ? 'één training' : `${inWoord(3 - vg.trainingen)} trainingen`}.`} Je testdag telt niet mee.` }), h('p', { class: 'sub', text: 'Het duurt minstens drie trainingen, want je vingers moeten wennen.' })], h('h3', { text: 'Wat is een niveau?' }), NIVEAU_UITLEG.map(x => h('p', { class: 'sub', text: x })))) : null,
    h('div', { class: 'metingen', style: 'margin-top:22px' }, h('p', { class: 'koprij' }, h('span', { style: 'text-align:left;color:var(--tekst);font-size:17px', text: 'Achter elkaar' }), h('span', { text: meer ? datumKort(tests[0].datum) : '' }), h('span', { text: meer ? datumKort(tests[tests.length - 1].datum) : tests[0] ? datumKort(tests[0].datum) : '' })),
      meting('pull', 'Pull-ups', null, reeks('pull'), { leeg: uitlegTest, uitleg: uitlegTest, vanaf0: true, minBereik: 5 }), meting(duw, kortNaam(duw), null, reeks(duw), { leeg: uitlegTest, uitleg: uitlegTest, vanaf0: true, minBereik: 5 }),
      h('button', { class: 'meting', type: 'button', onclick: () => uitlegVel('split', k.split, k.split && R.aantalSets('split', k.split, week)) }, h('span', { 'aria-hidden': 'true', html: Plaat.mini('split') }), h('span', { style: 'grid-column:2 / 4' }, h('b', { text: 'Split squats' }), h('small', { text: `${metSplit ? `${datumKort(metSplit.datum)}, per been, ` : ''}${OEFENINGEN.split.stappen[spl ? spl.doel.modus : k.split ? k.split.modus : 'stap1'].kort}${spl && spl.doel.kg ? `, ${getal(spl.doel.kg)} kilo` : ''}` })), h('em', { class: 'nu', text: spl ? Math.max(...spl.sets) : '' })),
      h('button', { class: 'meting', style: kg.length ? 'grid-template-columns:1fr 58px 86px' : 'grid-template-columns:1fr', type: 'button', onclick: () => vel('Je gewicht', kg.length > 1 ? lijn(kg, { naam: 'Gewicht', eenheid: 'kilo', minBereik: 3 }) : null, h('p', { class: 'sub', style: 'margin-top:8px', text: 'Op maandag kun je je gewicht invullen. Zo zie je of je genoeg eet.' })) }, h('span', {}, h('b', { text: 'Je gewicht' }), h('small', { text: kg.length ? 'kilo' : 'Vul je in op maandag, als je wilt' })), kg.length ? [h('em', { text: kg.length > 1 ? getal(kg[0].y) : '' }), h('em', { class: 'nu', style: 'font-size:34px', text: getal(kg[kg.length - 1].y) })] : null)),
    h('div', { class: 'kopje' }, h('h2', { text: 'Je wand' }), h('span', { class: 'sub', text: 'Elke greep is een training' })), wand, log.length > 10 ? kleintjes(klein('Laat alles zien', e => { vulLog(true); e.currentTarget.parentNode.remove(); })) : null));
}
function logRegels(s) {
  const l = [];
  if (s.check && s.check.kleur !== 'groen') l.push(['Pijn', `${STOPLICHT[s.check.kleur].naam.toLowerCase()}: ${opsom((s.check.waar || []).map(x => PLEKKEN[x].toLowerCase()))}`]);
  if (s.test) { const t = s.test; if (t.pull != null) l.push(['Pull-ups', `${t.pull} achter elkaar`]); if (t.dip != null) l.push(['Dips', `${t.dip} achter elkaar`]); if (t.push != null) l.push(['Push-ups', `${t.push} achter elkaar`]); if (t.split) l.push(['Split squats', OEFENINGEN.split.stappen[t.split].kort]); }
  for (const [oef, u] of Object.entries(s.kracht || {})) l.push([oef === 'pushextra' ? 'Push-ups na de dips' : kortNaam(oef), u.sets.join(', ') + (u.doel && setsBij(oef === 'pushextra' ? 'push' : oef, u.doel) ? `, ${setsBij(oef === 'pushextra' ? 'push' : oef, u.doel)}` : '')]);
  const r = s.routes || [];
  if (r.length) { const per = {}; r.forEach(x => { const o = per[x.niveau] = per[x.niveau] || [0, 0]; o[1]++; if (x.gehaald) o[0]++; }); for (const [n, [a, b]] of Object.entries(per)) l.push([`Routes van niveau ${n}`, `${a} van ${b} gehaald`]); }
  if (s.over && s.over.length) l.push(['Overgeslagen', opsom([...new Set(s.over.map(d => deelNaam(d, s.week).toLowerCase()))])]);
  return l;
}
const logVel = s => vel(SOORTEN[s.soort].naam, h('p', { class: 'duurtje', text: hoofd(datumLang(s.datum)) }), h('ul', { class: 'delen' }, logRegels(s).map(([a, b]) => h('li', {}, h('span', { text: a }), h('b', { text: b })))), dicht => kleintjes(klein('Verwijder deze training', () => { dicht(); vel('Training verwijderen?', h('p', { text: 'Je doelen en je niveau blijven zoals ze nu zijn.' }), d2 => kleintjes(klein('Verwijder', () => { st.sessies = st.sessies.filter(x => x.id !== s.id); bewaar(); d2(); teken(); }, 'gevaar'), klein('Toch niet', d2))); })));

// ---------- Uitleg ----------
const terugKop = (titel, naar) => h('header', { class: 'held op-blauw kaal' }, h('div', { class: 'terugkop' }, h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Terug', onclick: () => ga(naar) }, icoon('terug')), h('h1', { text: titel })));
function etenVel() {
  const g = [...st.gewicht].sort((a, b) => (a.datum < b.datum ? 1 : -1))[0], [a, b] = g ? eiwit(g.kg) : [];
  vel('Eten en slapen', h('p', { class: 'groot', text: 'Spier opbouwen gaat beter als je iets meer eet dan je gewend bent.' }), h('ul', { class: 'delen hoog', style: 'margin-top:14px' }, [['Eiwit', g ? `${a} tot ${b} gram per dag, gerekend met ${getal(g.kg)} kilo.` : 'Vul op maandag je gewicht in. Dan rekent Steil het voor je uit.'], ['Meer eten', 'Elke dag iets extra’s, bijvoorbeeld een bak kwark met muesli.'], ['Tempo', 'Ongeveer 1 kilo per maand erbij.'], ['Slaap', 'Rond de acht uur.']].map(([x, y]) => h('li', {}, h('b', { text: x }), y))),
    h('h3', { text: 'Voorbeeld: een dag met ongeveer 150 gram eiwit' }), g && (b < 150 || a > 150) ? h('p', { class: 'sub', text: b < 150 ? 'Jij hebt minder nodig, dus kleinere porties zijn genoeg.' : 'Jij hebt meer nodig, dus neem grotere porties.' }) : null, h('ul', { class: 'delen hoog', style: 'margin-top:8px' }, ETEN_DAG.map(([x, y]) => h('li', {}, h('b', { text: x }), y))));
}
function vUitleg() {
  const w = Math.max(1, Math.min(13, R.weekNr(st, vandaag()) || 1)), vak = (html, t, f, klas = '') => h('li', {}, h('button', { type: 'button', style: 'width:100%', onclick: f }, h('span', { class: `plaatje ${klas}`, 'aria-hidden': 'true', html }), t));
  return h('main', { class: 'vol' }, terugKop('Uitleg', 'schema'), h('div', { class: 'blad' }, pijnRegel(),
    h('div', { class: 'kopje' }, h('h2', { text: 'Oefeningen' })), h('ul', { class: 'zes' }, vak(Tekening.stil('touw'), 'Opwarmen', () => deelVel('warm', { week: w }, 'vol')), vak(Tekening.stil('val'), 'Vallen', valVel), vak(Plaat.mini('pull'), 'Pull-ups', () => uitlegVel('pull', st.kracht.pull)), vak(Plaat.mini('dip'), 'Dips', () => uitlegVel('dip', st.kracht.dip)), vak(Plaat.mini('push'), 'Push-ups', () => uitlegVel('push')), vak(Plaat.mini('split'), 'Split squats', () => uitlegVel('split'))),
    h('div', { class: 'kopje' }, h('h2', { text: 'Klimtechniek' })), h('ul', { class: 'zes' }, THEMAS.map((t, i) => (i === 8 ? null : vak(Tekening.stil(i === 5 ? 'met' : `t${i + 1}`), [t.titel, i + 1 === w ? h('small', { text: 'deze week' }) : null], () => themaVel(i + 1), 'op-hout')))),
    h('div', { class: 'regels', style: 'margin-top:26px' }, regel('Eten en slapen', 'Voor wie spier wil opbouwen', etenVel), regel('Niveaus', 'Wat het cijfer bij een route betekent', () => vel('Niveaus', hout('makkelijk', 'Een route met een cijfer erbij'), NIVEAU_UITLEG.map(x => h('p', { text: x })), h('p', { class: 'sub', text: 'Klim je ergens met andere cijfers? Zo reken je om:' }), h('ul', { class: 'delen', style: 'margin-top:8px' }, Object.entries(R.NIVEAUS).map(([n, g]) => h('li', {}, h('span', { text: `Niveau ${n}` }), h('b', { text: g })))))))));
}

// ---------- Instellingen en kopieën ----------
function vInstellingen() {
  const schakel = (naam, veld) => h('label', { class: 'schakel' }, h('span', { text: naam }), h('input', { type: 'checkbox', role: 'switch', checked: st.inst[veld], onchange: e => { st.inst[veld] = e.target.checked; bewaar(); if (e.target.checked && veld === 'geluid') { Geluid.wek(); Geluid.piep(); } } }));
  const rust = (naam, veld, stap) => { const u = h('output', { text: mmss(st.inst[veld]) }), zet = d => () => { st.inst[veld] = Math.max(30, Math.min(300, st.inst[veld] + d)); u.textContent = mmss(st.inst[veld]); bewaar(); }; return h('div', { class: 'schakel' }, h('span', { text: naam }), h('span', { class: 'mini-keus' }, h('button', { type: 'button', 'aria-label': 'Korter', onclick: zet(-stap) }, '−'), u, h('button', { type: 'button', 'aria-label': 'Langer', onclick: zet(stap) }, '+'))); };
  const dip = (v, t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': st.dipstation === v ? 'true' : 'false', onclick: () => { st.dipstation = v; bewaar(); teken(); } }, t);
  const kopje = t => h('div', { class: 'kopje' }, h('h2', { text: t }));
  return h('main', { class: 'vol' }, terugKop('Instellingen', 'vandaag'), h('div', { class: 'blad' },
    kopje('Rust'), h('div', { class: 'regels' }, rust('Tussen sets', 'rust', 15), rust('Tussen pogingen', 'rustRoute', 30), schakel('Geluid als je weer kunt', 'geluid'), schakel('Trillen', 'trillen')),
    kopje('Donderdag'), vrijVraag(), kopje('Dipstation in de hal'), h('p', { class: 'sub', text: 'Twee vaste stangen naast elkaar, om dips aan te doen.' }), h('div', { class: 'chips' }, dip(true, 'Ja'), dip(false, 'Nee, push-ups')),
    kopje('Je gegevens'), h('p', { class: 'sub', text: `Alles staat alleen op deze telefoon.${st.backupOp ? ` Laatste back-up: ${datumLang(st.backupOp)}.` : ' Bewaar af en toe een back-up.'}` }),
    h('div', { class: 'regels', style: 'margin-top:10px' }, regel('Bewaar een back-up', null, () => Kopie.bewaar()), regel('Zet een back-up terug', null, () => Kopie.kies()), regel('Kopieer als tekst', 'Je doelen en laatste trainingen, om te delen', () => Kopie.tekstKopie()), regel('Alles wissen', null, () => vel('Alles wissen?', h('p', { text: 'Je trainingen, je doelen en je gewicht gaan weg. Zonder back-up krijg je ze niet terug.' }), dicht => kleintjes(klein('Wis alles', () => { dicht(); Opslag.st = st = R.nieuw(vandaag()); bewaar(); ga('vandaag'); }, 'gevaar'), klein('Toch niet', dicht))))),
    h('p', { class: 'versie', text: `Steil, versie ${document.documentElement.dataset.versie || 'test'}` })));
}
const Kopie = {
  async bewaar() {
    const naam = `steil-${vandaag()}.json`, tekst = JSON.stringify({ app: 'steil', v: 1, bewaard: new Date().toISOString(), staat: Object.assign({}, st, { bezig: null }) });
    let gedeeld = false; // op de telefoon via het deelmenu, anders als download
    try {
      const f = new File([tekst], naam, { type: 'application/json' });
      if (navigator.canShare && matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Back-up van Steil' }); gedeeld = true; }
    } catch (e) { if (e && e.name === 'AbortError') return; } // deelmenu dichtgedaan: niets bewaard
    if (!gedeeld) { const u = URL.createObjectURL(new Blob([tekst], { type: 'application/json' })), a = h('a', { href: u, download: naam }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); }
    st.backupOp = vandaag(); bewaar(); meld(gedeeld ? 'Back-up gemaakt.' : `Back-up gemaakt: ${naam}`); if (['instellingen', 'vandaag'].includes(scherm.naam)) teken();
  },
  kies() { const i = h('input', { type: 'file', accept: '.json,application/json', class: 'weg' }); i.addEventListener('change', async () => { const f = i.files[0]; i.remove(); if (f) { let j = null; try { j = JSON.parse(await f.text()); } catch (e) {} this.terug(j); } }); document.body.append(i); i.click(); },
  terug(j) {
    if (!j || j.app !== 'steil' || !Opslag.geldig(j.staat)) { meld('Dit is geen back-up van Steil. Kies een bestand dat begint met steil-.'); return; }
    const d = j.bewaard ? datumLang(R.iso(new Date(j.bewaard))) : 'onbekende datum', a = st.sessies.length, b = j.staat.sessies.length;
    vel('Back-up terugzetten?', h('p', { text: `De back-up is van ${d} en heeft ${b} ${b === 1 ? 'training' : 'trainingen'}. Op deze telefoon staan er nu ${a}. Die worden vervangen.` }), dicht => kleintjes(klein('Zet terug', () => { Opslag.st = st = Opslag.vul(j.staat); bewaar(); dicht(); ga('vandaag'); meld('Back-up teruggezet.'); }), klein('Toch niet', dicht)));
  },
  tekst() {
    const d = vandaag(), w = R.weekNr(st, d), k = st.kracht, r = [`Stand van Steil op ${datumLang(d)} ${d.slice(0, 4)}${w >= 1 ? `, week ${w} van 13 (${R.FASEN[R.fase(w)].toLowerCase()})` : ', nog voor de start'}.`];
    if (st.klimniveau) r.push(`Klimniveau: ${st.klimniveau} (${R.NIVEAUS[st.klimniveau]}).`);
    for (const o of ['pull', 'dip', 'push', 'split']) if (k[o]) { const bij = setsBij(o, k[o]); r.push(`${OEFENINGEN[o].naam}: ${setsKort(k[o], R.aantalSets(o, k[o], Math.max(1, w)))}${bij ? `, ${bij}` : ''}${o === 'split' ? `, ${OEFENINGEN.split.stappen[k[o].modus].kort}` : ''}.`); }
    if (st.blok) r.push(`Klimt niet sinds ${st.blok.sinds} door ${opsom(st.blok.waar || [])}.`); else if (st.oranjeSinds) r.push(`Gevoelig sinds ${st.oranjeSinds}.`);
    if (st.gewicht.length) r.push(`Gewicht: ${st.gewicht.slice(-10).map(g => `${datumKort(g.datum)} ${getal(g.kg)}`).join('; ')}.`);
    if (st.sessies.length) r.push('', 'Laatste trainingen:', ...st.sessies.slice(-10).map(s => `- ${datumLang(s.datum)}, ${SOORTEN[s.soort].kort}: ${logRegels(s).map(([a, b]) => `${a.toLowerCase()} ${b}`).join('; ') || 'niets ingevuld'}`));
    return r.join('\n');
  },
  tekstKopie() {
    const t = this.tekst(), toon = () => vel('Kopieer als tekst', h('p', { text: 'Kopieer deze tekst en plak hem in een chat.' }), h('textarea', { readonly: true, rows: 10, class: 'kopietekst', onfocus: e => e.target.select() }, t));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => meld('Gekopieerd. Plak het in een chat.'), toon); else toon();
  },
};

// ---------- Eerst op je beginscherm (iPhone) ----------
// Het icoon en Safari delen hun gegevens niet, dus op een iPhone begin je pas als hij op je beginscherm staat.
const alsApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const moetInstalleren = () => Tril.ios && !alsApp() && !st.sessies.length && !st.bezig && !tochHier();
const tochHier = () => { try { return !!sessionStorage.getItem('steil.toch'); } catch (e) { return false; } };
function vInstalleer() {
  const safari = /Safari\//.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  const stap = (plaat, t, s) => h('li', {}, h('span', { 'aria-hidden': 'true', html: plaat }), h('span', {}, h('b', { text: t }), s ? h('small', { text: s }) : null));
  const plus = '<svg class="dingetje" viewBox="0 0 44 44"><rect x="7" y="7" width="30" height="30" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 15V29M15 22H29" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  return h('main', { class: 'dag beginscherm' }, held({ titel: ['Beter', 'boulderen', 'in 13 weken'], beeld: Plaat.kijk(), tand: false }), h('div', { class: 'blad' }, h('p', { class: 'noot', text: 'Voor als je net begint. Steil zegt elke dinsdag en zondag wat je doet, en telt mee. Zet hem eerst op je beginscherm: dan werkt hij zonder internet en blijven je trainingen bewaard.' }),
    h('ol', { class: 'stappen' }, safari ? null : stap(Plaat.ding('telefoon'), 'Open deze pagina in Safari'), stap(Plaat.ding('deel'), 'Tik op het deelknopje', 'Niet te zien? Tik eerst op de drie puntjes.'), stap(plus, 'Kies “Zet op beginscherm”', 'Scrol iets naar beneden.'), stap(Plaat.ding('icoon'), 'Open Steil altijd met het icoon', 'In Safari zie je je trainingen niet.')),
    kleintjes(klein('Toch hier openen', () => { try { sessionStorage.setItem('steil.toch', '1'); } catch (e) {} ga('vandaag'); }))));
}

// ---------- Start ----------
const SCHERMEN = { vandaag: vVandaag, check: vCheck, sessie: vSessie, klaar: vKlaar, schema: vSchema, voortgang: vVoortgang, uitleg: vUitleg, instellingen: vInstellingen, installeer: vInstalleer };
function start() {
  Opslag.laad(); st = Opslag.st;
  let dagNu = vandaag();
  if (moetInstalleren()) scherm = { naam: 'installeer' };
  else if (st.bezig && st.bezig.datum === dagNu && !st.bezig.pauze) { scherm = { naam: 'sessie' }; Scherm.aan(); }
  teken();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', kleurBoven);
  let breedte = innerWidth; addEventListener('resize', () => { if (innerWidth !== breedte && innerWidth > 200) { breedte = innerWidth; teken(); } }); // gedraaid
  document.addEventListener('pointerdown', () => { if (st.bezig) Geluid.wek(); }, { passive: true });
  addEventListener('error', e => meld(`Er ging iets mis: ${e.message}`));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (st.bezig && scherm.naam === 'sessie') { Scherm.aan(); if (st.bezig.rust && Rust.over() <= 0) Rust.klaar(false); }
    if (vandaag() !== dagNu) { dagNu = vandaag(); weekKijk = null; if (scherm.naam !== 'sessie') teken(); }
  });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update().catch(() => {})).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !st.bezig) { const e = h('div', { class: 'meld nieuw', role: 'status' }, 'Er is een nieuwe versie.', h('button', { type: 'button', text: 'Vernieuw', onclick: () => location.reload() })); document.body.append(e); } });
  }
}
start();
