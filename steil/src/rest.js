// ---------- Schema ----------
let weekKijk = null;
const FASEZIN = { start: 'Het begint na je testdag', wennen: 'Nu wennen, tot en met week 4', opbouwen: 'Nu opbouwen, tot en met week 8', rust: 'Nu een rustweek', doorpakken: 'Nu doorpakken, tot en met week 13', klaar: 'Dertien weken gedaan' };
function vrijVraag() { // om de week een vaste avond weg
  const d = []; for (let i = 0; d.length < 2; i++) { const x = R.plus(vandaag(), i); if (R.weekdag(x) === R.DO) d.push(x); }
  const chip = (x, t, aan) => h('button', { type: 'button', class: 'chip', 'aria-pressed': aan ? 'true' : 'false', onclick: () => { st.gitaar = x; bewaar(); teken(); } }, t);
  return h('div', { class: 'vraagje kaart' }, h('p', { text: 'Vanaf week 6 mag je ook op donderdag klimmen, voor de lol. Op welke donderdag kun je niet? Daarna houdt Steil hem om de week vrij.' }), h('div', { class: 'chips' }, d.map(x => chip(x, datumKort(x), R.gitaarles(st, x) === true)), chip('nooit', 'Ik kan altijd', st.gitaar === 'nooit')));
}
// een dag die voorbij is en waar niets staat: was je er wel, dan vul je het alsnog in. Alleen na je laatste training, anders klopt de volgorde niet
function tochGedaan(d, soort) {
  const p = R.plan(Object.assign({}, st, { dagen: {} }), d), q = R.TRAINT.includes(p.soort) ? p : Object.assign(p, { soort });
  vel(SOORTEN[q.soort].naam, h('p', { text: `${hoofd(datumLang(d))} staat op niet gedaan. Was je er wel?` }), dicht => kleintjes(klein('Ja, vul in', () => { dicht(); delete st.dagen[d]; Training.rond(d, q); }), klein('Nee', dicht)));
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
    if (d < dag) return regel(SOORTEN[p.soort].naam, null, !st.bezig && !st.blok && st.sessies.every(x => x.datum < d) ? () => tochGedaan(d, p.soort) : null, { klas: `${kl}gemist`, voor: wd(d), na: 'niet gedaan', kaal: true });
    return regel(SOORTEN[p.soort].naam, p.soort === 'lol' ? 'mag, hoeft niet' : null, () => dagVel(d, p, dagKnoppen(d, p)), { klas: kl, voor: wd(d), na: duurVan(p.soort, p) });
  };
  const lijst = dagen.map(rij);
  if (testdag && w === 1 && testdag[0] < ma) { const [d, p] = testdag; lijst.unshift(regel('Testdag', 'vooraf', () => dagVel(d, p, dagKnoppen(d, p)), { klas: `dagrij ${d === dag ? 'nu' : ''}`, voor: wd(d), na: duurVan('test') })); }
  const les = lesOp(w, R.plus(ma, 1)).id, th = LES[les], vraagVrij = st.gitaar == null && st.basis && R.weekNr(st, dag) <= 13 && (R.weekNr(st, dag) >= 5 || ([R.WO, R.DO].includes(R.weekdag(dag)) && R.gemistDinsdag(st, dag)));
  const naarWeek = st.basis ? Math.max(1, R.weekNr(st, dag)) : 0, periode = ma.slice(5, 7) === dagen[6].slice(5, 7) ? `${+ma.slice(8)} tot ${datumKort(dagen[6])}` : `${datumKort(ma)} tot ${datumKort(dagen[6])}`;
  // de weg: elke week een greep, en het pad wordt steeds steiler
  const pad = h('div', { class: 'latten' }, h('span', { class: 'spoorlijn', 'aria-hidden': 'true', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${Plaat.WEG.map(q => q.map(x => x.toFixed(1)).join(' ')).join('L')}"/><path class="gehad" d="M${Plaat.WEG.slice(0, Math.max(1, Math.min(13, naarWeek))).map(q => q.map(x => x.toFixed(1)).join(' ')).join('L')}"/></svg>` }),
    Plaat.WEG.map(([x, y], i) => { const n = i + 1, soort = Plaat.BIJZONDER[n], af = st.basis && n < naarWeek, hier = st.basis && n === naarWeek; return h('button', { type: 'button', class: `${af ? 'af' : hier ? 'nu' : ''}`, style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`, 'aria-current': n === w ? 'true' : null, 'aria-label': `Week ${n}${soort ? `, ${soort === 'test' ? 'testdag' : 'rustweek'}` : ''}`, onclick: () => naar(n) }, h('i', {}, af ? icoon('vink') : String(n)), soort ? h('small', { text: soort }) : null); }));
  return h('main', { class: 'vol schema' }, h('header', { class: 'held' },
    h('div', { class: 'weekrij' }, knopje('terug', 'Vorige week', () => naar(w - 1), { disabled: w <= 1 }), h('div', {}, h('h1', { text: `Week ${w}` }), h('p', { text: periode })), knopje('verder', 'Volgende week', () => naar(w + 1), { disabled: w >= 13 })), pad,
    h('p', { class: 'held-sub', text: w >= 6 && w !== 9 && !vraagVrij ? 'Vanaf week 6 mag je ook op donderdag.' : st.basis ? `${FASEZIN[R.fase(Math.max(1, R.weekNr(st, dag)))]}.` : `${FASEZIN.start}.` })),
  h('div', { class: 'blad' }, h('div', { class: 'regels dagen' }, lijst), vraagVrij ? vrijVraag() : null,
    h('button', { class: 'themakaart pop', type: 'button', onclick: () => lesVel({ id: les }) }, h('span', {}, h('small', { text: `Techniek van ${wekenZin(lesweken(R.LESSEN[w - 1]))}` }), h('b', { text: th.titel }), h('p', { text: th.kort || th.doe })), hout(th.tech ? beeldNaam(th.tech[0]) : th.beeld, '')),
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
// waar je aan werkte en hoe het de laatste keer ging. Het nieuwste bovenaan
function techniekRijen(alles) {
  const per = {}; for (const s of st.sessies) if (s.techniek && R.lesVan(s.techniek) !== 'rust') { const id = R.lesVan(s.techniek); per[id] = (per[id] || []).concat(s); } // de rustweek is geen techniek
  const w0 = st.basis ? R.weekNr(st, vandaag()) : 1, nu = w0 <= R.WEKEN ? lesOp(Math.max(1, w0), vandaag()).id : null, laatst = id => (id === nu ? '9' : per[id][per[id].length - 1].datum); if (nu && nu !== 'rust' && !per[nu]) per[nu] = [];
  const l = Object.keys(per).sort((a, b) => (laatst(a) < laatst(b) ? 1 : -1)), zin = (id, x = per[id][per[id].length - 1]) => { const hoe = x.project ? 'gehaald' : Training.zeg('techniek', x.techniek.hoe, id, x.techniek.keer); return per[id].length > 1 ? `${per[id].length} keer geoefend, laatst: ${hoe}` : `${hoofd(dagNaam(x.datum))} ${hoe}`; };
  return { meer: l.length > 3, rijen: (alles ? l : l.slice(0, 3)).map(id => regel(LES[id].titel, per[id].length ? zin(id) : w0 < 1 || !st.basis ? 'Hier begin je mee' : 'Deze week aan de beurt', () => lesVel({ id }), { voor: lesPrent(id) })) };
}
// per type boulder hoe ver je komt, het sterkste bovenaan. Elk blokje is een cijfer
function typeKaart() {
  const rij = R.types(st), v = R.vergelijk(rij), n = rij.reduce((a, x) => a + x.aantal, 0);
  return h('div', { class: 'types kaart pop' }, rij.map(x => {
    const k = v && v.sterk === x.t ? 'sterk' : v && v.zwak === x.t ? 'zwak' : '', aantal = `${x.aantal} ${x.aantal === 1 ? 'route' : 'routes'}`;
    return h('button', { type: 'button', class: k, onclick: () => typeVel(x.t) }, typePrent(x.t), h('span', {}, h('span', { class: 'typekop' }, h('b', { text: TYPE[x.t].naam }), h('em', { text: x.top ? `een ${x.top}` : '' })),
      h('span', { class: 'treden', 'aria-hidden': 'true' }, Array.from({ length: 10 }, (_, i) => h('i', { class: i < x.top ? 'aan' : '' }))),
      h('small', { text: !x.aantal ? 'Nog niets genoteerd' : k === 'sterk' ? `Je sterkste, ${aantal}` : k === 'zwak' ? 'Hier valt het meest te winnen' : v && x.aantal < 3 ? `Nog maar ${aantal}` : `${aantal} gehaald` })));
  }), v ? null : h('p', { class: 'sub', text: n ? 'Na een paar trainingen zie je hier wat je sterkste en je zwakste type is.' : 'Tik tijdens je training op Route gelukt. Dan zie je hier per type hoe ver je komt.' }));
}
function typeVel(t) {
  const T = TYPE[t], l = R.behaald(st).filter(x => x.t === t), per = {}, punten = []; let hoog = 0;
  for (const x of l) { per[x.c] = (per[x.c] || 0) + 1; hoog = Math.max(hoog, x.c); const p = punten[punten.length - 1]; if (p && p.x === x.dag) p.y = hoog; else punten.push({ x: x.dag, y: hoog }); }
  vel(T.naam, hout(typeBeeld(t), T.naam), h('p', { class: 'groot', text: T.zin }), R.zwakste(st) === t ? h('p', { text: `Hier valt nu het meest te winnen. Daarom begin je bij Iets moeilijks met ${T.een}.` }) : null,
    l.length ? [h('h3', { text: 'Wat je haalde' }), punten.length > 1 ? lijn(punten, { naam: 'Hoogste cijfer', trap: true, minBereik: 3 }) : null, h('ul', { class: 'delen kaart', style: 'margin-top:8px' }, Object.keys(per).map(Number).sort((a, b) => b - a).map(c => h('li', {}, h('span', { text: `Een ${c}` }), h('b', { text: `${per[c]} keer` }))))] : null,
    h('h3', { text: 'Deze technieken helpen hier' }), h('div', { class: 'regels', style: 'margin-top:9px' }, T.tech.map(x => techRegel(x))));
}
// ---------- Op weg naar een muscle-up ----------
// Eerst kracht: tien pull-ups en acht dips. De beweging zelf komt na week 13. st.muscle: de stap waar je bent, 1 tot en met 5
const muscleOpen = () => !!st.basis && R.weekNr(st, vandaag()) > R.WEKEN;
const muscleStand = () => (!muscleOpen() ? 'Leer je na week 13' : st.muscle > MUSCLESTAPPEN.length ? 'Gehaald!' : st.muscle ? `Stap ${st.muscle} van ${MUSCLESTAPPEN.length}: ${MUSCLESTAPPEN[st.muscle - 1].titel.toLowerCase()}` : 'Eerst genoeg kracht');
const muscleRegel = () => regel('Muscle-up', muscleStand(), muscleVel, { voor: h('span', { class: 'typeprent', 'aria-hidden': 'true', html: Tekening.stil('muscle') }) });
function muscleKaart() {
  const m = R.muscle(st), rij = (oef, naam, n, sub) => { const doel = R.MUSCLE[oef], er = n >= doel; return h('button', { type: 'button', class: er && !sub ? 'sterk' : '', onclick: () => uitlegVel(oef, st.kracht[oef], null) }, h('span', { class: 'typeprent', 'aria-hidden': 'true', html: Tekening.stil(oef, oef === 'pull' ? 3 : 0) }),
    h('span', {}, h('span', { class: 'typekop' }, h('b', { text: naam }), h('em', { text: `${n == null ? '–' : n} van ${doel}` })), h('span', { class: 'treden', style: `grid-template-columns:repeat(${doel},1fr)`, 'aria-hidden': 'true' }, Array.from({ length: doel }, (_, i) => h('i', { class: i < n ? 'aan' : '' }))),
      h('small', { text: sub || (n == null ? 'Nog niet getest' : er ? 'Genoeg voor een muscle-up' : `Nog ${doel - n} erbij`) }))); };
  return h('div', { class: 'types kaart pop' }, rij('pull', 'Pull-ups', m.pull), rij('dip', 'Dips', m.dip, st.dipPijn ? 'Eerst opdrukken zonder pijn' : ''),
    h('button', { type: 'button', onclick: muscleVel }, h('span', { class: 'typeprent', 'aria-hidden': 'true', html: Tekening.stil('muscle') }), h('span', {}, h('b', { style: 'font-size:18px', text: 'De beweging' }), h('small', { text: muscleStand() }))));
}
function muscleVel() {
  const open = muscleOpen(), nu = st.muscle || 0, m = R.muscle(st), klaar = nu > MUSCLESTAPPEN.length, zet = (n, dicht) => { st.muscle = n; bewaar(); dicht(); teken(); if (n > MUSCLESTAPPEN.length) Feest.groot(); };
  vel('Muscle-up', hout('muscle', 'Zo gaat een muscle-up'), h('p', { class: 'groot', text: klaar ? 'Gelukt. Je kunt een muscle-up!' : 'Je trekt jezelf op en drukt je dan boven de stang uit.' }),
    klaar ? null : h('p', { text: !nu ? `Reken op ongeveer ${R.MUSCLE.pull} pull-ups en ${R.MUSCLE.dip} dips achter elkaar, zonder pijn.${open ? '' : ' Daar werk je deze dertien weken naartoe.'}` : 'Oefen twee keer per week, als je nog fris bent. Doe het niet na zwaar klimmen.' }),
    st.dipPijn && !klaar ? h('div', { class: 'regels', style: 'margin-top:13px' }, dipRegel()) : null,
    h('h3', { text: open ? 'De stappen' : 'De stappen, na week 13' }), h('div', { class: 'regels', style: 'margin-top:9px' }, MUSCLESTAPPEN.map((s, i) => regel(`${i + 1}. ${s.titel}`, i + 1 < nu ? 'Gelukt' : i + 1 === nu ? 'Hier ben je nu' : s.kort, () => muscleStapVel(s), { klas: i + 1 === nu ? 'nu' : '', voor: h('span', { class: 'typeprent', 'aria-hidden': 'true', html: Tekening.stil(s.beeld) }) }))),
    letopVak('Gebruik een vaste stang met ruimte erboven, geen optrekstang in een deurpost. Pijn in je schouder of elleboog? Stop.'),
    dicht => (!open || klaar || st.dipPijn ? null : grijp(nu ? 'Deze stap lukt' : m.sterk ? 'Begin met stap 1' : 'Zoveel haal ik nu', null, () => zet(nu + 1, dicht))),
    dicht => (open && nu ? h('div', { class: 'midden' }, link('Een stap terug', () => zet(nu - 1, dicht))) : null));
}
const muscleStapVel = s => vel(s.titel, hout(s.beeld, s.titel), h('p', { class: 'groot', text: s.doe }), h('p', { text: s.hoeveel }), goedVak(h('b', { text: 'Door als ' }), s.goed));
// ---------- Dips als je schouders het opdrukken niet aankunnen ----------
const dipRegel = () => regel(st.dipPijn ? 'Je gaat bij dips alleen omlaag' : 'Doet opdrukken pijn?', st.dipPijn ? 'Tot opdrukken geen pijn meer doet' : 'Dan ga je bij dips alleen omlaag', dipVel, { voor: vakje('pleister', 'rood') });
function dipVel() {
  const zet = (doe, tekst, dicht) => () => { doe(); bewaar(); dicht(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); teken(); meld(tekst); };
  vel('Pijn bij dips', blauw('dipzak', 'Rustig omlaag, dan stap je weer omhoog'),
    st.dipPijn ? [h('p', { class: 'groot', text: 'Bouw het opdrukken rustig weer op.' }), h('ol', { class: 'genummerd' }, DIPTERUG.map(x => h('li', { text: x })))]
      : [h('p', { class: 'groot', text: 'Je zakt rustig en stapt weer omhoog. Je drukt je dus niet op.' }), h('ul', { class: 'lijstje' }, ['Zak hooguit tot je bovenarmen horizontaal zijn.', 'Houd je schouders laag, weg van je oren.', 'Op je testdag doe je push-ups in plaats van dips.'].map(x => h('li', { text: x })))],
    letopVak('Na drie weken niet beter, of doet het ook pijn buiten het trainen? Laat een fysiotherapeut meekijken.'),
    dicht => grijp(st.dipPijn ? 'Opdrukken gaat weer' : 'Alleen omlaag', null, zet(() => R.zetDipPijn(st, !st.dipPijn), st.dipPijn ? 'Je begint weer met 2 dips per set.' : 'Genoteerd. Bij dips ga je alleen omlaag.', dicht)),
    dicht => (st.dipstation === false ? null : h('div', { class: 'midden' }, link('Omlaag doet ook pijn', zet(() => { st.dipstation = false; }, 'Je doet voortaan push-ups in plaats van dips.', dicht)))));
}
function vVoortgang() {
  const dag = vandaag(), n = st.sessies.length, tests = st.sessies.filter(s => s.soort === 'test'), w = R.weekNr(st, dag), k = st.kracht, week = Math.max(1, Math.min(13, w));
  const boven = held({ klas: 'smal', beeld: Tekening.film(n ? 'trots' : 'welkom', ''), kop: w >= 1 && w <= 13 ? `Week ${w} van 13` : hoofd(datumLang(dag)), sub: n ? `${n} ${n === 1 ? 'training' : 'trainingen'} gedaan` : 'Hier zie je straks wat er verandert.', titel: 'Voortgang' });
  if (!n) return h('main', { class: 'vol' }, boven, h('div', { class: 'blad' }, h('p', { text: 'Na je testdag staat hier hoe het gaat:' }), h('ul', { class: 'lijstje' }, ['Hoe netjes je klimt, elke twee weken met iets nieuws', 'Hoeveel pull-ups en dips je achter elkaar doet', 'Je gewicht, als je dat invult'].map(x => h('li', { text: x })))));
  const meer = tests.length > 1, metSplit = [...st.sessies].reverse().find(s => s.kracht && R.deed(s.kracht.split)), spl = metSplit && metSplit.kracht.split;
  const reeks = veld => tests.filter(s => s.test && s.test[veld] != null).map(s => ({ x: s.datum, y: s.test[veld] }));
  const naam2 = (naam, sub, klas) => h('span', { class: klas || '' }, h('b', { text: naam }), sub ? h('small', { text: sub }) : null);
  const meting = (naam, sub, punten, o = {}) => {
    const a = punten[0], z = punten[punten.length - 1];
    return h('button', { class: 'meting', type: 'button', onclick: () => vel(naam, punten.length > 1 ? lijn(punten, Object.assign({ naam }, o)) : h('p', { class: 'groot', text: a ? `${getal(a.y)}${o.eenheid ? ' ' + o.eenheid : ''} op ${datumMetMaand(a.x)}` : o.leeg }), h('p', { class: 'sub', style: 'margin-top:8px', text: o.uitleg })) },
      naam2(naam, sub), h('span', { html: Plaat.lijntje(punten.map(x => x.y)) }), h('em', { text: punten.length > 1 ? getal(a.y) : '' }), h('em', { class: 'nu', text: z ? getal(z.y) : '' }));
  };
  // drie routes met hetzelfde cijfer: steeds minder pogingen
  const routes = tests.filter(s => s.test && s.test.wanden), laatste = routes[routes.length - 1], kort = s => R.TESTWANDEN.map(x => (s.test.wanden[x] ? (s.test.wanden[x] > 2 ? '3+' : s.test.wanden[x]) : '–')).join(' ');
  const routeRij = laatste ? h('button', { class: 'meting routes', type: 'button', onclick: () => vel('Drie routes', h('ul', { class: 'delen kaart' }, routes.map(s => h('li', {}, h('span', {}, hoofd(datumMetMaand(s.datum)), h('small', { text: `een ${s.test.cijfer}` })), h('b', { text: pogingenZin(s.test.wanden) })))), h('p', { class: 'sub', text: 'Op elke testdag klim je een rechte wand, een overhang en een slab. Heb je minder pogingen nodig, dan klim je beter.' })) }, naam2('Drie routes', `pogingen op een ${laatste.test.cijfer}`), h('em', { text: routes.length > 1 ? kort(routes[0]) : '' }), h('em', { class: 'nu', text: kort(laatste) })) : null;
  const duw = tests.some(s => s.test && s.test[TESTDUW()] != null) ? TESTDUW() : DUWOEF(), uitlegTest = 'Hoeveel je er haalt op een testdag.', kg = st.gewicht.map(g => ({ x: g.datum, y: g.kg }));
  const log = [...st.sessies].reverse(), wand = h('div', { class: 'logwand regels' }), beeldje = s => plaatje(s.soort === 'test' ? 'klimtest' : R.klimt(s) ? 'techniek' : 'push');
  const vulLog = alles => wand.replaceChildren(...(alles ? log : log.slice(0, 5)).map(s => regel(SOORTEN[s.soort].naam, hoofd(datumMetMaand(s.datum)), () => logVel(s), { voor: beeldje(s) })));
  const tech = h('div', { class: 'regels' }), vulTech = alles => tech.replaceChildren(...techniekRijen(alles).rijen);
  vulLog(false); vulTech(false);
  const alles = (vul, naam) => h('div', { style: 'margin-top:14px' }, kleintjes(klein(naam, e => { vul(true); e.currentTarget.parentNode.parentNode.remove(); })));
  return h('main', { class: 'vol' }, boven, h('div', { class: 'blad' },
    h('div', { class: 'kopje' }, h('h2', { text: 'Je wand' }), h('p', { class: 'sub', text: 'elke klimtraining een greep' })), muurKaart(null, h('ul', { class: 'legenda' }, [['groen', 'gelukt'], ['geel', 'soms'], ['paars', 'nog niet'], ['blauw', 'geklommen']].map(([kl, x]) => h('li', { class: `g-${kl}` }, h('i'), x)))),
    h('div', { class: 'kopje' }, h('h2', { text: 'Waar je goed in bent' })), typeKaart(),
    h('div', { class: 'kopje' }, h('h2', { text: 'Je techniek' })), tech, techniekRijen().meer ? alles(vulTech, 'Alle technieken') : null,
    h('div', { class: 'kopje' }, h('h2', { text: 'Op weg naar een muscle-up' })), muscleKaart(),
    h('div', { class: 'kopje' }, h('h2', { text: 'Je testdagen' })),
    h('div', { class: 'metingen kaart pop' }, h('p', { class: 'koprij' }, h('span', { style: 'text-align:left', text: 'Achter elkaar' }), h('span', { text: meer ? datumKort(tests[0].datum) : '' }), h('span', { text: meer ? datumKort(tests[tests.length - 1].datum) : tests[0] ? datumKort(tests[0].datum) : '' })),
      meting('Pull-ups', null, reeks('pull'), { leeg: uitlegTest, uitleg: uitlegTest, vanaf0: true, minBereik: 5 }), meting(kortNaam(duw), null, reeks(duw), { leeg: uitlegTest, uitleg: uitlegTest, vanaf0: true, minBereik: 5 }),
      h('button', { class: 'meting', type: 'button', onclick: () => uitlegVel('split', k.split, k.split && R.aantalSets('split', k.split, week)) }, naam2('Split squats', `per been, ${OEFENINGEN.split.stappen[spl ? spl.doel.modus : k.split ? k.split.modus : 'stap1'].kort.replace('achterste voet ', '').split(', met')[0]}${spl && spl.doel.kg ? `, ${getal(spl.doel.kg)} kilo` : ''}`, 'breeduit'), h('em', { class: 'nu', text: spl ? (spl.sets ? Math.max(...spl.sets) : spl.doel.herh) : k.split ? k.split.herh : '' })),
      routeRij,
      kg.length ? meting('Gewicht', 'kilo', kg, { naam: 'Gewicht', eenheid: 'kilo', minBereik: 3, uitleg: 'Op maandag kun je je gewicht invullen. Zo zie je of je genoeg eet.' }) : h('button', { class: 'meting', type: 'button', onclick: () => vel('Gewicht', h('p', { text: 'Op maandag kun je je gewicht invullen. Zo zie je of je genoeg eet.' })) }, naam2('Gewicht', 'Vul je in op maandag, als je wilt', 'breeduit'))),
    h('div', { class: 'kopje' }, h('h2', { text: 'Je trainingen' })), wand, log.length > 5 ? alles(vulLog, 'Laat alles zien') : null,
    st.klimniveau ? h('div', { class: 'regels', style: 'margin-top:24px' }, regel('Je niveau', `Nu een ${st.klimniveau}, als houvast bij het kiezen`, niveauVel, { voor: vakje('cijfer', 'paars') })) : null));
}
// het cijfer bij een route: een houvast, geen doel. Klopt het niet meer, dan zet je het zelf goed
function niveauVel() {
  vel('Je niveau', h('p', { class: 'groot', text: 'Een cijfer is een houvast, geen doel. Kies je routes op gevoel.' }), h('p', { text: 'Welk cijfer haal je meestal?' }),
    dicht => h('div', { class: 'tien' }, Array.from({ length: 10 }, (_, i) => i + 1).map(n => h('button', { type: 'button', 'aria-label': `Een ${n}`, 'aria-pressed': n === st.klimniveau ? 'true' : 'false', onclick: () => { st.klimniveau = n; bewaar(); dicht(); teken(); } }, String(n)))),
    h('p', { class: 'sub', text: `Een ${st.klimniveau} is ongeveer ${R.NIVEAUS[st.klimniveau]} op de Franse schaal. Op een testdag klim je drie routes met dit cijfer. Lukken ze alle drie in één keer, dan gaat het vanzelf omhoog.` }));
}
// wat er bij een training staat: [naam, hoe het ging, wat je deed]
function logRegels(s) {
  const l = [], over = d => ({ warm: 'opwarmen', warmthuis: 'opwarmen', vallen: 'vallen', techniek: 'techniek', hard: 'iets moeilijks', vrij: 'klimmen', pullmax: 'pull-ups', klimtest: 'klimmen', dipmax: kortNaam(TESTDUW()).toLowerCase(), splittest: 'split squats' }[d] || (d === 'pushextra' ? 'push-ups' : kortNaam(d).toLowerCase()));
  if (s.check && s.check.kleur !== 'groen') l.push(['Gevoelig', opsom((s.check.waar || []).map(x => PLEKKEN[x].toLowerCase()))]);
  if (s.techniek) l.push([LES[R.lesVan(s.techniek)].titel, s.project ? 'gehaald' : Training.zeg('techniek', s.techniek.hoe, R.lesVan(s.techniek), s.techniek.keer)]);
  if (s.gehaald) l.push([s.moeilijk != null ? 'Iets moeilijks' : 'Routes', `${s.gehaald.length} gehaald`, routesZin(s.gehaald)]);
  else if (s.moeilijk != null) l.push(['Iets moeilijks', Training.zeg('hard', s.moeilijk)]);
  if (s.test) { const t = s.test; if (t.pull != null) l.push(['Pull-ups', `${t.pull} achter elkaar`]); if (t.wanden) l.push([`Drie routes van een ${t.cijfer}`, pogingenZin(t.wanden)]); else if (t.cijfer) l.push(['Hoogste cijfer', String(t.cijfer)]); if (t.dip != null) l.push(['Dips', `${t.dip} achter elkaar`]); if (t.push != null) l.push(['Push-ups', `${t.push} achter elkaar`]); if (t.split) l.push(['Split squats', OEFENINGEN.split.stappen[t.split].kort]); }
  for (const [oef, u] of Object.entries(s.kracht || {})) if (R.deed(u)) { const o = oef === 'pushextra' ? 'push' : oef, bij = u.doel ? setsBij(o, u.doel) : ''; l.push(u.sets ? [kortNaam(o), u.sets.join(', '), bij] : [kortNaam(o), UITKOMST[u.uitkomst], `${setsKort(u.doel, u.aantal)}${bij ? `, ${bij}` : ''}`]); }
  const r = s.routes || []; // van voor de versie zonder klokken: toen telde je per route
  if (r.length) { const per = {}; r.forEach(x => { const o = per[x.niveau] = per[x.niveau] || [0, 0]; o[1]++; if (x.gehaald) o[0]++; }); for (const [n, [a, b]] of Object.entries(per)) l.push([`Routes van een ${n}`, `${a} van ${b} gehaald`]); }
  if (s.na && s.na.kleur !== 'groen') l.push(['Na afloop', `${STOPLICHT[s.na.kleur].naam.toLowerCase()}: ${opsom((s.na.waar || []).map(x => PLEKKEN[x].toLowerCase()))}`]);
  if (s.over && s.over.length) l.push(['Overgeslagen', opsom([...new Set(s.over.map(over))])]);
  return l;
}
const logRij = ([a, b, c]) => h('li', {}, h('span', {}, a, c ? h('small', { text: c }) : null), h('b', { text: b }));
const logVel = s => vel(SOORTEN[s.soort].naam, h('p', { class: 'duurtje', text: hoofd(datumLang(s.datum)) }), h('ul', { class: 'delen kaart' }, (l => (l.length ? l : [['Geklommen', 'voor de lol']]))(logRegels(s)).map(logRij)), dicht => kleintjes(klein('Verwijder deze training', () => { dicht(); vel('Training verwijderen?', h('p', { text: 'Je doelen blijven zoals ze nu zijn.' }), d2 => kleintjes(klein('Verwijder', () => { st.sessies = st.sessies.filter(x => x.id !== s.id); bewaar(); d2(); teken(); }, 'gevaar'), klein('Toch niet', d2))); })));

// ---------- Uitleg ----------
const terugKop = (titel, naar) => h('header', { class: 'held kort' }, h('div', { class: 'terugkop' }, knopje('terug', 'Terug', () => ga(naar)), h('h1', { text: titel })));
function etenVel() {
  const g = [...st.gewicht].sort((a, b) => (a.datum < b.datum ? 1 : -1))[0], [a, b] = g ? eiwit(g.kg) : [];
  vel('Eten en slapen', h('p', { class: 'groot', text: 'Spier opbouwen gaat beter als je iets meer eet dan je gewend bent.' }), h('ul', { class: 'delen hoog kaart', style: 'margin-top:14px' }, [['Eiwit', g ? `${a} tot ${b} gram per dag, gerekend met ${getal(g.kg)} kilo.` : 'Vul op maandag je gewicht in. Dan rekent Steil het voor je uit.'], ['Meer eten', 'Elke dag iets extra’s, bijvoorbeeld een bak kwark met muesli.'], ['Tempo', 'Ongeveer 1 kilo per maand erbij.'], ['Slaap', 'Rond de acht uur.']].map(([x, y]) => h('li', {}, h('b', { text: x }), y))),
    h('h3', { text: 'Voorbeeld: een dag met ongeveer 150 gram eiwit' }), g && (b < 150 || a > 150) ? h('p', { class: 'sub', text: b < 150 ? 'Jij hebt minder nodig, dus kleinere porties zijn genoeg.' : 'Jij hebt meer nodig, dus neem grotere porties.' }) : null, h('ul', { class: 'delen hoog kaart', style: 'margin-top:8px' }, ETEN_DAG.map(([x, y]) => h('li', {}, h('b', { text: x }), y))));
}
function vUitleg() {
  const nu = R.LESTECH[lesOp(Math.max(1, Math.min(13, R.weekNr(st, vandaag()) || 1)), vandaag()).id] || [], vak = (html, t, f, klas = '') => h('li', {}, h('button', { class: 'zes-in', type: 'button', onclick: f }, h('span', { class: `prentje ${klas}`, 'aria-hidden': 'true', html }), h('b', {}, t)));
  return h('main', { class: 'vol' }, terugKop('Uitleg', 'schema'), h('div', { class: 'blad' }, h('div', { class: 'regels' }, pijnRegel(true)),
    h('div', { class: 'kopje' }, h('h2', { text: 'Oefeningen' })), h('ul', { class: 'zes' }, vak(Tekening.stil('touw'), 'Opwarmen', () => vel('Opwarmen', acht(OPWARMEN))), vak(Tekening.stil('val'), 'Vallen', valVel), vak(Tekening.stil('pull', 1), 'Pull-ups', () => uitlegVel('pull', st.kracht.pull)), vak(Tekening.stil('dip', 0), 'Dips', () => uitlegVel('dip', st.kracht.dip)), vak(Tekening.stil('push', 0), 'Push-ups', () => uitlegVel('push')), vak(Tekening.stil('split1', 1), 'Split squats', () => uitlegVel('split'))),
    h('div', { class: 'kopje' }, h('h2', { text: 'Klimtechniek' })), h('ul', { class: 'zes' }, [7, 1, 2, 3, 4, 5, 6, 8, 11, ...EXTRA].map(x => vak(Tekening.stil(beeldNaam(x)), [TECHNIEK[x].titel, nu.includes(x) ? h('small', { text: 'nu' }) : x === 7 ? h('small', { text: 'elke route' }) : EXTRA.includes(x) ? h('small', { text: 'extra' }) : null], () => techVel(x), 'bord-achter'))),
    h('div', { class: 'regels', style: 'margin-top:26px' }, regel('Eten en slapen', 'Voor wie spier wil opbouwen', etenVel, { voor: vakje('eten', 'groen') }), regel('Cijfers', 'Wat het cijfer bij een route betekent', () => vel('Cijfers', hout('makkelijk', 'Een route met een cijfer erbij'), NIVEAU_UITLEG.map(x => h('p', { text: x })), h('p', { class: 'sub', text: 'Klim je ergens met andere cijfers? Zo reken je om:' }), h('ul', { class: 'delen kaart', style: 'margin-top:8px' }, Object.entries(R.NIVEAUS).map(([n, g]) => h('li', {}, h('span', { text: n }), h('b', { text: g }))))), { voor: vakje('cijfer', 'paars') }))));
}

// ---------- Instellingen en kopieën ----------
function vInstellingen() {
  const schakel = (naam, veld) => h('label', { class: 'schakel' }, h('span', { text: naam }), h('input', { type: 'checkbox', role: 'switch', checked: st.inst[veld], onchange: e => { st.inst[veld] = e.target.checked; bewaar(); Tril.speel(); } }));
  const dip = (v, t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': st.dipstation === v ? 'true' : 'false', onclick: () => { st.dipstation = v; bewaar(); teken(); } }, t);
  const kopje = t => h('div', { class: 'kopje' }, h('h2', { text: t }));
  return h('main', { class: 'vol' }, terugKop('Instellingen', 'vandaag'), h('div', { class: 'blad' },
    kopje('Donderdag'), vrijVraag(), kopje('Dipstation in de hal'), h('div', { class: 'vraagje kaart' }, h('p', { text: 'Twee vaste stangen naast elkaar, om dips aan te doen.' }), h('div', { class: 'chips' }, dip(true, 'Ja'), dip(false, 'Nee, push-ups'))), st.dipstation === false ? null : h('div', { class: 'regels', style: 'margin-top:10px' }, dipRegel()),
    h('div', { class: 'kaart rijen', style: 'margin-top:14px' }, schakel('Trillen als je tikt', 'trillen')),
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
    if (st.blok) r.push(`Klimt niet sinds ${datumMetMaand(st.blok.sinds)} door ${opsom(st.blok.waar || [])}.`); else if (st.klacht) r.push(`Gevoelig sinds ${datumMetMaand(st.klacht.sinds)}: ${opsom(st.klacht.waar)}.`);
    if (st.gewicht.length) r.push(`Gewicht: ${st.gewicht.slice(-10).map(g => `${datumKort(g.datum)} ${getal(g.kg)}`).join('; ')}.`);
    const types = R.types(st).filter(x => x.aantal); if (types.length) r.push(`Per type boulder: ${types.map(x => `${TYPE[x.t].naam.toLowerCase()} tot een ${x.top} (${x.aantal} keer gehaald)`).join(', ')}.`);
    if (st.sessies.length) r.push('', 'Laatste trainingen:', ...st.sessies.slice(-10).map(s => `- ${datumLang(s.datum)}, ${SOORTEN[s.soort].kort}${logRegels(s).length ? `: ${logRegels(s).map(([a, b, c]) => `${a.toLowerCase()} ${b}${c ? ` (${c})` : ''}`).join('; ')}` : ''}`));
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
  return h('main', { class: 'dag beginscherm', style: 'padding-bottom:0' }, held({ klas: 'smal', titel: ['Beter boulderen', 'in 13 weken'], sub: 'Steil zegt elke dinsdag en zondag wat je doet.', beeld: Plaat.hallo(), tand: false }), h('div', { class: 'blad' }, h('h2', { text: 'Zet hem eerst op je beginscherm' }), h('p', { class: 'sub', style: 'margin-bottom:12px', text: 'Dan werkt hij zonder internet en blijven je trainingen bewaard.' }),
    h('ol', { class: 'stappen' }, safari ? null : punt(icoon('kompas'), 'Open deze pagina in Safari'), punt(icoon('deel'), 'Tik op het deelknopje', 'Niet te zien? Tik eerst op de drie puntjes.'), punt(icoon('plus'), 'Kies “Zet op beginscherm”', 'Scrol iets naar beneden.'), punt(h('img', { src: 'icoon-180.png', alt: '' }), 'Open Steil altijd met het icoon', 'In Safari zie je je trainingen niet.')),
    h('div', { style: 'margin:20px 0 28px' }, kleintjes(klein('Toch hier openen', () => { try { sessionStorage.setItem('steil.toch', '1'); } catch (e) {} ga('vandaag'); })))));
}

// ---------- Start ----------
const SCHERMEN = { vandaag: vVandaag, vraag: vVraag, check: vCheck, klaar: vKlaar, schema: vSchema, voortgang: vVoortgang, uitleg: vUitleg, instellingen: vInstellingen, installeer: vInstalleer };
function start() {
  Opslag.laad(); st = Opslag.st;
  let dagNu = vandaag();
  if (moetInstalleren()) scherm = { naam: 'installeer' };
  teken();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', kleurBoven);
  let breedte = innerWidth; addEventListener('resize', () => { if (innerWidth !== breedte && innerWidth > 200) { breedte = innerWidth; teken(); } }); // gedraaid
  addEventListener('error', e => meld(`Er ging iets mis: ${e.message}`));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (vandaag() !== dagNu) { dagNu = vandaag(); weekKijk = null; if (!['vraag', 'check'].includes(scherm.naam)) teken(); } // de app stond nog open van gisteren
  });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update().catch(() => {})).catch(() => {});
    // een nieuwe versie: niet midden in een vraag, dan wacht hij even
    const nieuw = () => { if (['vraag', 'check'].includes(scherm.naam)) { setTimeout(nieuw, 2000); return; } document.body.append(h('div', { class: 'meld nieuw', role: 'status' }, 'Er is een nieuwe versie.', h('button', { type: 'button', text: 'Vernieuw', onclick: () => location.reload() }))); };
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) nieuw(); });
  }
}
start();
