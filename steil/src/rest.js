// ---------- Schema ----------
let weekKijk = null;
const FASEZIN = { start: 'Het begint na je testdag', wennen: 'Nu wennen, tot en met week 4', opbouwen: 'Nu opbouwen, tot en met week 8', rust: 'Nu een rustweek', doorpakken: 'Nu doorpakken, tot en met week 13', klaar: 'Dertien weken gedaan' };
function vrijVraag() { // om de week een vaste avond weg
  const d = []; for (let i = 0; d.length < 2; i++) { const x = R.plus(vandaag(), i); if (R.weekdag(x) === R.DO) d.push(x); }
  const chip = (x, t, aan) => h('button', { type: 'button', class: 'chip', 'aria-pressed': aan ? 'true' : 'false', onclick: () => { st.gitaar = x; bewaar(); teken(); } }, t);
  return h('div', { class: 'vraagje kaart' }, h('p', { text: 'Vanaf week 6 mag je ook op donderdag klimmen, voor de lol. Op welke donderdag kun je niet? Daarna houdt Steil hem om de week vrij.' }), h('div', { class: 'chips' }, d.map(x => chip(x, datumKort(x), R.gitaarles(st, x) === true)), chip('nooit', 'Ik kan altijd', st.gitaar === 'nooit')));
}
function vSchema() {
  const dag = vandaag(), testdag = st.basis ? null : Object.entries(R.vooruit(st, dag, R.plus(dag, 40))).find(([, p]) => p.soort === 'test'), basis = st.basis || R.basisNa(testdag ? testdag[0] : st.start);
  const nu = Math.max(1, Math.min(13, st.basis ? R.weekNr(st, dag) : 1)), w = weekKijk == null ? nu : weekKijk, ma = R.plus(basis, (w - 1) * 7), dagen = Array.from({ length: 7 }, (_, i) => R.plus(ma, i));
  const straksPlan = dagen[6] >= dag ? R.vooruit(st, dag, dagen[6]) : {}, naar = n => { weekKijk = n; teken(); };
  const wd = (d, kl = '') => h('span', { class: `wd ${kl}` }, h('span', { text: DAGEN[R.weekdag(d)].slice(0, 2) }), ' ', h('b', { text: +d.slice(8, 10) }));
  const rij = d => {
    const s = R.opDag(st, d), keuze = (st.dagen[d] || {}).keuze, p = d < dag ? { soort: R.rooster(st, d), week: w } : straksPlan[d], kl = `dagrij ${d === dag ? 'nu ' : ''}`;
    if (s.length) { const l = s[s.length - 1]; return regel(SOORTEN[l.soort].naam, null, () => logVel(l), { klas: `${kl}gedaan`, voor: wd(d), na: h('em', {}, icoon('vink'), 'gedaan') }); }
    if (keuze === 'niet' && d >= dag) return regel('Kan niet', 'Tik als je toch kunt', () => { delete st.dagen[d]; bewaar(); teken(); }, { klas: `${kl}niet`, voor: wd(d), kaal: true });
    if (!SOORTEN[p.soort]) return h('div', { class: `dagrust ${d === dag ? 'nu' : ''}` }, wd(d), h('span', { text: 'Rust' }));
    if (d < dag) return regel(SOORTEN[p.soort].naam, null, null, { klas: `${kl}gemist`, voor: wd(d), na: 'niet gedaan' });
    return regel(SOORTEN[p.soort].naam, p.soort === 'lol' ? 'mag, hoeft niet' : null, () => dagVel(d, p, dagKnoppen(d, p)), { klas: kl, voor: wd(d), na: duurVan(p.soort, { open: p.open, half: p.half }) });
  };
  const lijst = dagen.map(rij);
  if (testdag && w === 1 && testdag[0] < ma) { const [d, p] = testdag; lijst.unshift(regel('Testdag', 'vooraf', () => dagVel(d, p, dagKnoppen(d, p)), { klas: `dagrij ${d === dag ? 'nu' : ''}`, voor: wd(d), na: duurVan('test') })); }
  const th = thema(w), vraagVrij = st.gitaar == null && st.basis && R.weekNr(st, dag) <= 13 && (R.weekNr(st, dag) >= 5 || ([R.WO, R.DO].includes(R.weekdag(dag)) && R.gemistDinsdag(st, dag)));
  const naarWeek = st.basis ? Math.max(1, R.weekNr(st, dag)) : 0, periode = ma.slice(5, 7) === dagen[6].slice(5, 7) ? `${+ma.slice(8)} tot ${datumKort(dagen[6])}` : `${datumKort(ma)} tot ${datumKort(dagen[6])}`;
  // de weg: elke week een greep, en het pad wordt steeds steiler
  const pad = h('div', { class: 'latten' }, h('span', { class: 'spoorlijn', 'aria-hidden': 'true', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${Plaat.WEG.map(q => q.map(x => x.toFixed(1)).join(' ')).join('L')}"/><path class="gehad" d="M${Plaat.WEG.slice(0, Math.max(1, Math.min(13, naarWeek))).map(q => q.map(x => x.toFixed(1)).join(' ')).join('L')}"/></svg>` }),
    Plaat.WEG.map(([x, y], i) => { const n = i + 1, soort = Plaat.BIJZONDER[n], af = st.basis && n < naarWeek, hier = st.basis && n === naarWeek; return h('button', { type: 'button', class: `${af ? 'af' : hier ? 'nu' : ''}`, style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`, 'aria-current': n === w ? 'true' : null, 'aria-label': `Week ${n}${soort ? `, ${soort === 'test' ? 'testdag' : 'rustweek'}` : ''}`, onclick: () => naar(n) }, h('i', {}, af ? icoon('vink') : String(n)), soort ? h('small', { text: soort }) : null); }));
  return h('main', { class: 'vol schema' }, h('header', { class: 'held' },
    h('div', { class: 'weekrij' }, knopje('terug', 'Vorige week', () => naar(w - 1), { disabled: w <= 1 }), h('div', {}, h('h1', { text: `Week ${w}` }), h('p', { text: periode })), knopje('verder', 'Volgende week', () => naar(w + 1), { disabled: w >= 13 })), pad,
    h('p', { class: 'held-sub', text: w >= 6 && w !== 9 && !vraagVrij ? 'Vanaf week 6 mag je ook op donderdag.' : st.basis ? `${FASEZIN[R.fase(Math.max(1, R.weekNr(st, dag)))]}.` : `${FASEZIN.start}.` })),
  h('div', { class: 'blad' }, h('div', { class: 'regels dagen' }, lijst), vraagVrij ? vrijVraag() : null,
    h('button', { class: 'themakaart pop', type: 'button', onclick: () => themaVel(w) }, h('span', {}, h('small', { text: `Techniek van week ${w}` }), h('b', { text: th.titel }), h('p', { text: th.doe })), hout(w === 6 ? 'met' : `t${w}`, '')),
    h('div', { class: 'regels' }, regel('Alle uitleg', 'Oefeningen, techniek, eten en slapen', () => ga('uitleg'), { voor: vakje('boek', 'blauw') }))));
}

// ---------- Voortgang ----------
// één lijn, begin- en eindwaarde erbij; tik op een punt voor datum en waarde
function lijn(punten, o = {}) {
  const B = 320, H = 116, li = 14, re = 44, bo = 22, on = 24, ys = punten.map(p => p.y), x0 = R.datum(punten[0].x).getTime(), x1 = R.datum(punten[punten.length - 1].x).getTime();
  let lo = Math.min(...ys), hi = Math.max(...ys); if (o.vanaf0) lo = 0; if (hi - lo < (o.minBereik || 1)) { const m = (hi + lo) / 2, r = (o.minBereik || 1) / 2; lo = o.vanaf0 ? 0 : m - r; hi = Math.max(hi, m + r); }
  const X = p => li + (x1 === x0 ? (B - li - re) / 2 : (R.datum(p.x).getTime() - x0) / (x1 - x0) * (B - li - re)), Y = p => bo + (1 - (p.y - lo) / (hi - lo)) * (H - bo - on);
  const eind = punten[punten.length - 1], fmt = v => getal(v) + (o.eenheid ? ' ' + o.eenheid : ''), uit = h('p', { class: 'lijn-uit', 'aria-live': 'polite', text: punten.length > 1 ? `${datumKort(punten[0].x)} tot ${datumKort(eind.x)}` : datumKort(eind.x) });
  const svg = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${o.naam}: van ${fmt(punten[0].y)} naar ${fmt(eind.y)}"><path class="basis" d="M${li} ${H - on + 6}H${B - re}"/>${punten.length > 1 ? `<path class="verloopje" d="M${punten.map((p, i) => (o.trap && i ? `H${X(p).toFixed(1)}V${Y(p).toFixed(1)}` : `${i ? 'L' : ''}${X(p).toFixed(1)} ${Y(p).toFixed(1)}`)).join('')}"/>` : ''}${punten.map((p, i) => `<circle class="stip${i === punten.length - 1 ? ' laatst' : ''}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${i === punten.length - 1 ? 5 : 4}"/>`).join('')}${punten.length > 1 ? `<text x="${X(punten[0]).toFixed(1)}" y="${(Y(punten[0]) - 10).toFixed(1)}" class="waarde begin">${getal(punten[0].y)}</text>` : ''}<text x="${(X(eind) + 11).toFixed(1)}" y="${(Y(eind) + 6).toFixed(1)}" class="waarde eind">${getal(eind.y)}</text>${punten.map((p, i) => `<circle class="raak" data-i="${i}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="16"/>`).join('')}</svg>`;
  const e = h('div', { class: 'lijn', html: svg });
  e.addEventListener('click', ev => { const c = ev.target.closest('.raak'); if (!c) return; const p = punten[+c.dataset.i]; uit.textContent = `${datumKort(p.x)}: ${fmt(p.y)}`; });
  return [e, uit];
}
function vVoortgang() {
  const dag = vandaag(), n = st.sessies.length, tests = st.sessies.filter(s => s.soort === 'test'), w = R.weekNr(st, dag), k = st.kracht, week = Math.max(1, Math.min(13, w));
  const gehaaldN = st.sessies.flatMap(s => s.routes || []).filter(r => r.gehaald).length, top = l => Math.max(0, ...l.flatMap(s => s.routes || []).filter(r => r.gehaald).map(r => r.niveau));
  const boven = held({ klas: 'smal', beeld: Tekening.film(n ? 'trots' : 'welkom', ''), kop: w >= 1 && w <= 13 ? `Week ${w} van 13` : hoofd(datumLang(dag)), sub: n ? `${n} ${n === 1 ? 'training' : 'trainingen'}, ${gehaaldN} ${gehaaldN === 1 ? 'route' : 'routes'} gehaald` : 'Hier zie je straks wat er verandert.', titel: 'Voortgang' });
  if (!n) return h('main', { class: 'vol' }, boven, h('div', { class: 'blad' }, h('p', { text: 'Na je testdag staat hier waar je begint. Op elke volgende testdag zie je wat erbij is gekomen:' }), h('ul', { class: 'lijstje' }, ['De moeilijkste route die je haalt', 'Hoeveel pull-ups en dips je achter elkaar doet', 'Je gewicht, als je dat invult'].map(x => h('li', { text: x })))));
  const begin = tests[0] || st.sessies[0], was = top([begin]), hoogst = top(st.sessies), nu = st.klimniveau || 0, meer = tests.length > 1;
  const hoog = nu >= 10, vg = R.niveauVoortgang(st), nog = Math.max(0, 3 - vg.hoger), metSplit = [...st.sessies].reverse().find(s => s.kracht && s.kracht.split && s.kracht.split.sets.length), spl = metSplit && metSplit.kracht.split;
  const reeks = veld => tests.filter(s => s.test && s.test[veld] != null).map(s => ({ x: s.datum, y: s.test[veld] }));
  const naam2 = (naam, sub, klas) => h('span', { class: klas || '' }, h('b', { text: naam }), sub ? h('small', { text: sub }) : null);
  const meting = (naam, sub, punten, o = {}) => {
    const a = punten[0], z = punten[punten.length - 1];
    return h('button', { class: 'meting', type: 'button', onclick: () => vel(naam, punten.length > 1 ? lijn(punten, Object.assign({ naam }, o)) : h('p', { class: 'groot', text: a ? `${getal(a.y)}${o.eenheid ? ' ' + o.eenheid : ''} op ${datumMetMaand(a.x)}` : o.leeg }), h('p', { class: 'sub', style: 'margin-top:8px', text: o.uitleg })) },
      naam2(naam, sub), h('span', { html: Plaat.lijntje(punten.map(x => x.y)) }), h('em', { text: punten.length > 1 ? getal(a.y) : '' }), h('em', { class: 'nu', text: z ? getal(z.y) : '' }));
  };
  const duw = st.dipstation === false ? 'push' : 'dip', uitlegTest = 'Hoeveel je er haalt op een testdag.', kg = st.gewicht.map(g => ({ x: g.datum, y: g.kg }));
  const log = [...st.sessies].reverse(), wand = h('div', { class: 'logwand regels' }), beeldje = s => plaatje(s.soort === 'test' ? 'klimtest' : R.klimt(s) ? 'hard' : 'push');
  const uitslag = s => { const r = s.routes || [], g = r.filter(x => x.gehaald).length; return r.length ? `${g} van ${r.length}` : ''; };
  const vulLog = alles => wand.replaceChildren(...(alles ? log : log.slice(0, 6)).map(s => regel(SOORTEN[s.soort].naam, hoofd(datumMetMaand(s.datum)), () => logVel(s), { voor: beeldje(s), na: uitslag(s) })));
  vulLog(false);
  return h('main', { class: 'vol' }, boven, h('div', { class: 'blad' },
    nu ? h('div', { class: 'niveau kaart pop' }, h('div', { class: 'niveau-kop' }, bordje(nu), h('div', {}, h('b', { text: 'Je klimniveau' }), h('p', { class: 'sub', text: hoog ? 'Hoger gaat niet.' : `Je oefent op ${R.zwaarNiveau(st)}. ${hoogst > nu ? `Je moeilijkste route was een ${hoogst}.` : ''}` }))),
      h('div', { class: 'schaal', role: 'img', 'aria-label': `Niveau ${nu} van 10` }, Array.from({ length: 10 }, (_, i) => h('i', { class: i + 1 <= nu ? 'af' : i === nu && nu ? 'doel' : '', text: i + 1 }))),
      hoog ? null : h('div', { class: 'opweg' }, h('div', { class: 'drie', role: 'img', 'aria-label': `${Math.min(3, vg.hoger)} van 3` }, [0, 1, 2].map(i => h('i', { class: i < vg.hoger ? 'af' : '' }, icoon('vink')))), h('p', { text: `${Math.min(3, vg.hoger)} van 3 routes van niveau ${nu + 1}` }))) : null,
    nu && !hoog ? link(`Wanneer word ik een ${nu + 1}?`, () => vel(`Wanneer word ik een ${nu + 1}?`, h('p', { class: 'groot', text: `Als je in je laatste vier trainingen drie routes van ${nu + 1} haalt.` }), h('div', { class: 'drie', role: 'img', 'aria-label': `${Math.min(3, vg.hoger)} van 3` }, [0, 1, 2].map(i => h('i', { class: i < vg.hoger ? 'af' : '' }, icoon('vink')))), h('p', { class: 'noot', text: `${nog ? `Je hebt er nu ${inWoord(Math.min(3, vg.hoger))}, dus nog ${inWoord(nog)}.` : `Die drie heb je. Nu nog ${3 - vg.trainingen === 1 ? 'één training' : `${inWoord(3 - vg.trainingen)} trainingen`}.`} Je testdag telt niet mee.` }), h('p', { class: 'sub', text: 'Het duurt minstens drie trainingen, want je vingers moeten wennen.' }), h('h3', { text: 'Wat is een niveau?' }), NIVEAU_UITLEG.map(x => h('p', { class: 'sub', text: x })))) : null,
    h('div', { class: 'metingen kaart pop' }, h('p', { class: 'koprij' }, h('span', { style: 'text-align:left', text: 'Achter elkaar' }), h('span', { text: meer ? datumKort(tests[0].datum) : '' }), h('span', { text: meer ? datumKort(tests[tests.length - 1].datum) : tests[0] ? datumKort(tests[0].datum) : '' })),
      meting('Pull-ups', null, reeks('pull'), { leeg: uitlegTest, uitleg: uitlegTest, vanaf0: true, minBereik: 5 }), meting(kortNaam(duw), null, reeks(duw), { leeg: uitlegTest, uitleg: uitlegTest, vanaf0: true, minBereik: 5 }),
      h('button', { class: 'meting', type: 'button', onclick: () => uitlegVel('split', k.split, k.split && R.aantalSets('split', k.split, week)) }, naam2('Split squats', `per been, ${OEFENINGEN.split.stappen[spl ? spl.doel.modus : k.split ? k.split.modus : 'stap1'].kort.replace('achterste voet ', '').split(', met')[0]}${spl && spl.doel.kg ? `, ${getal(spl.doel.kg)} kilo` : ''}${metSplit ? `, ${datumKort(metSplit.datum)}` : ''}`, 'breeduit'), h('em', { class: 'nu', text: spl ? Math.max(...spl.sets) : '' })),
      kg.length ? meting('Gewicht', 'kilo', kg, { naam: 'Gewicht', eenheid: 'kilo', minBereik: 3, uitleg: 'Op maandag kun je je gewicht invullen. Zo zie je of je genoeg eet.' }) : h('button', { class: 'meting', type: 'button', onclick: () => vel('Gewicht', h('p', { text: 'Op maandag kun je je gewicht invullen. Zo zie je of je genoeg eet.' })) }, naam2('Gewicht', 'Vul je in op maandag, als je wilt', 'breeduit'))),
    h('div', { class: 'kopje' }, h('h2', { text: 'Je trainingen' }), h('p', { class: 'sub', text: 'routes gehaald' })), wand, log.length > 6 ? h('div', { style: 'margin-top:14px' }, kleintjes(klein('Laat alles zien', e => { vulLog(true); e.currentTarget.parentNode.parentNode.remove(); }))) : null));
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
const logVel = s => vel(SOORTEN[s.soort].naam, h('p', { class: 'duurtje', text: hoofd(datumLang(s.datum)) }), h('ul', { class: 'delen kaart' }, logRegels(s).map(([a, b]) => h('li', {}, h('span', { text: a }), h('b', { text: b })))), dicht => kleintjes(klein('Verwijder deze training', () => { dicht(); vel('Training verwijderen?', h('p', { text: 'Je doelen en je niveau blijven zoals ze nu zijn.' }), d2 => kleintjes(klein('Verwijder', () => { st.sessies = st.sessies.filter(x => x.id !== s.id); bewaar(); d2(); teken(); }, 'gevaar'), klein('Toch niet', d2))); })));

// ---------- Uitleg ----------
const terugKop = (titel, naar) => h('header', { class: 'held kort' }, h('div', { class: 'terugkop' }, knopje('terug', 'Terug', () => ga(naar)), h('h1', { text: titel })));
function etenVel() {
  const g = [...st.gewicht].sort((a, b) => (a.datum < b.datum ? 1 : -1))[0], [a, b] = g ? eiwit(g.kg) : [];
  vel('Eten en slapen', h('p', { class: 'groot', text: 'Spier opbouwen gaat beter als je iets meer eet dan je gewend bent.' }), h('ul', { class: 'delen hoog kaart', style: 'margin-top:14px' }, [['Eiwit', g ? `${a} tot ${b} gram per dag, gerekend met ${getal(g.kg)} kilo.` : 'Vul op maandag je gewicht in. Dan rekent Steil het voor je uit.'], ['Meer eten', 'Elke dag iets extra’s, bijvoorbeeld een bak kwark met muesli.'], ['Tempo', 'Ongeveer 1 kilo per maand erbij.'], ['Slaap', 'Rond de acht uur.']].map(([x, y]) => h('li', {}, h('b', { text: x }), y))),
    h('h3', { text: 'Voorbeeld: een dag met ongeveer 150 gram eiwit' }), g && (b < 150 || a > 150) ? h('p', { class: 'sub', text: b < 150 ? 'Jij hebt minder nodig, dus kleinere porties zijn genoeg.' : 'Jij hebt meer nodig, dus neem grotere porties.' }) : null, h('ul', { class: 'delen hoog kaart', style: 'margin-top:8px' }, ETEN_DAG.map(([x, y]) => h('li', {}, h('b', { text: x }), y))));
}
function vUitleg() {
  const w = Math.max(1, Math.min(13, R.weekNr(st, vandaag()) || 1)), vak = (html, t, f, klas = '') => h('li', {}, h('button', { class: 'zes-in', type: 'button', onclick: f }, h('span', { class: `prentje ${klas}`, 'aria-hidden': 'true', html }), h('b', {}, t)));
  return h('main', { class: 'vol' }, terugKop('Uitleg', 'schema'), h('div', { class: 'blad' }, h('div', { class: 'regels' }, pijnRegel()),
    h('div', { class: 'kopje' }, h('h2', { text: 'Oefeningen' })), h('ul', { class: 'zes' }, vak(Tekening.stil('touw'), 'Opwarmen', () => deelVel('warm', { week: w }, 'vol')), vak(Tekening.stil('val'), 'Vallen', valVel), vak(Tekening.stil('pull', 1), 'Pull-ups', () => uitlegVel('pull', st.kracht.pull)), vak(Tekening.stil('dip', 0), 'Dips', () => uitlegVel('dip', st.kracht.dip)), vak(Tekening.stil('push', 0), 'Push-ups', () => uitlegVel('push')), vak(Tekening.stil('split1', 1), 'Split squats', () => uitlegVel('split'))),
    h('div', { class: 'kopje' }, h('h2', { text: 'Klimtechniek' })), h('ul', { class: 'zes' }, THEMAS.map((t, i) => (i === 8 ? null : vak(Tekening.stil(i === 5 ? 'met' : `t${i + 1}`), [t.titel, i + 1 === w ? h('small', { text: 'deze week' }) : null], () => themaVel(i + 1), 'bord-achter')))),
    h('div', { class: 'regels', style: 'margin-top:26px' }, regel('Eten en slapen', 'Voor wie spier wil opbouwen', etenVel, { voor: vakje('eten', 'groen') }), regel('Niveaus', 'Wat het cijfer bij een route betekent', () => vel('Niveaus', hout('makkelijk', 'Een route met een cijfer erbij'), NIVEAU_UITLEG.map(x => h('p', { text: x })), h('p', { class: 'sub', text: 'Klim je ergens met andere cijfers? Zo reken je om:' }), h('ul', { class: 'delen kaart', style: 'margin-top:8px' }, Object.entries(R.NIVEAUS).map(([n, g]) => h('li', {}, h('span', { text: `Niveau ${n}` }), h('b', { text: g }))))), { voor: vakje('cijfer', 'paars') }))));
}

// ---------- Instellingen en kopieën ----------
function vInstellingen() {
  const schakel = (naam, veld) => h('label', { class: 'schakel' }, h('span', { text: naam }), h('input', { type: 'checkbox', role: 'switch', checked: st.inst[veld], onchange: e => { st.inst[veld] = e.target.checked; bewaar(); if (e.target.checked && veld === 'geluid') { Geluid.wek(); Geluid.piep(); } } }));
  const rust = (naam, veld, stap) => { const u = h('output', { text: mmss(st.inst[veld]) }), zet = d => () => { st.inst[veld] = Math.max(30, Math.min(300, st.inst[veld] + d)); u.textContent = mmss(st.inst[veld]); bewaar(); }; return h('div', { class: 'schakel' }, h('span', { text: naam }), h('span', { class: 'mini-keus' }, h('button', { type: 'button', 'aria-label': 'Korter', onclick: zet(-stap) }, '−'), u, h('button', { type: 'button', 'aria-label': 'Langer', onclick: zet(stap) }, '+'))); };
  const dip = (v, t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': st.dipstation === v ? 'true' : 'false', onclick: () => { st.dipstation = v; bewaar(); teken(); } }, t);
  const kopje = t => h('div', { class: 'kopje' }, h('h2', { text: t }));
  return h('main', { class: 'vol' }, terugKop('Instellingen', 'vandaag'), h('div', { class: 'blad' },
    kopje('Rust'), h('div', { class: 'kaart rijen' }, rust('Tussen sets', 'rust', 15), rust('Tussen pogingen', 'rustRoute', 30), schakel('Geluid als je weer kunt', 'geluid'), schakel('Trillen', 'trillen')),
    kopje('Donderdag'), vrijVraag(), kopje('Dipstation in de hal'), h('div', { class: 'vraagje kaart' }, h('p', { text: 'Twee vaste stangen naast elkaar, om dips aan te doen.' }), h('div', { class: 'chips' }, dip(true, 'Ja'), dip(false, 'Nee, push-ups'))),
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
  let nr = 0; const punt = (plaat, t, s) => h('li', { class: 'pop' }, h('i', { class: 'bol', 'aria-hidden': 'true', text: ++nr }), h('span', {}, h('b', { text: t }), s ? h('small', { text: s }) : null), plaat);
  return h('main', { class: 'dag beginscherm', style: 'padding-bottom:0' }, held({ klas: 'smal', titel: ['Beter boulderen', 'in 13 weken'], sub: 'Steil zegt elke dinsdag en zondag wat je doet, en telt mee.', beeld: Plaat.hallo(), tand: false }), h('div', { class: 'blad' }, h('h2', { text: 'Zet hem eerst op je beginscherm' }), h('p', { class: 'sub', style: 'margin-bottom:12px', text: 'Dan werkt hij zonder internet en blijven je trainingen bewaard.' }),
    h('ol', { class: 'stappen' }, safari ? null : punt(icoon('kompas'), 'Open deze pagina in Safari'), punt(icoon('deel'), 'Tik op het deelknopje', 'Niet te zien? Tik eerst op de drie puntjes.'), punt(icoon('plus'), 'Kies “Zet op beginscherm”', 'Scrol iets naar beneden.'), punt(h('img', { src: 'icoon-180.png', alt: '' }), 'Open Steil altijd met het icoon', 'In Safari zie je je trainingen niet.')),
    h('div', { style: 'margin:20px 0 28px' }, kleintjes(klein('Toch hier openen', () => { try { sessionStorage.setItem('steil.toch', '1'); } catch (e) {} ga('vandaag'); })))));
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
