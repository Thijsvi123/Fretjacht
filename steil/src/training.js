// ---------- Een training invullen ----------
// Je telefoon hoeft niet mee te doen. Op Vandaag staat je training in een paar blokken, meer is er niet.
// Lukt er een route, dan kun je die meteen noteren. Na afloop vul je de rest in: één vraag per blok, en hoe je vingers voelen.
const VRAAGT = ['techniek', 'hard', 'kracht', 'pulltest', 'klimtest', 'krachttest'];
const Training = {
  nu: null, // de training die je invult. Zodra er iets is ingevuld, staat hij ook in st.bezig
  van(dag, p) { return (this.nu = st.bezig && st.bezig.datum === dag ? st.bezig : { id: Date.now().toString(36), datum: dag, soort: p.soort, week: p.week, half: p.half || false, open: p.open || [], antw: {} }); },
  zet(id, antwoord) { this.nu.antw[id] = antwoord; st.bezig = this.nu; bewaar(); },
  // ---- tijdens het klimmen: een route die lukte, meteen genoteerd. Wat je noteert, vraagt Steil na afloop niet meer.
  // noot: { techniek: 2, routes: [{ t: 'steil', c: 6 }] }, dus hoe vaak je techniek lukte, en van elke route het type en het cijfer.
  // Op een testdag { wanden: { recht: 2 } } met je pogingen, de eerste keer { cijfer: 4 }
  net: null, // wat je zojuist noteerde: dan juicht Dyno even
  noteerbaar(p) {
    const l = blokkenVan(p).map(x => x.id); if (l.includes('klimtest')) return { test: true };
    const uit = { techniek: l.includes('techniek') && p.half !== 'rustweek', routes: l.includes('hard') || ((l.includes('vrij') || p.week === 13) && !p.half && !st.klacht) };
    return uit.techniek || uit.routes ? uit : null;
  },
  noteer(dag, p, veld, waarde) { // geen waarde: haal hem weg
    const b = this.van(dag, p), n = Object.assign({}, b.noot); if (waarde && waarde.length !== 0) n[veld] = waarde; else delete n[veld];
    if (Object.keys(n).length) b.noot = n; else delete b.noot;
    delete b.antw[{ techniek: 'techniek', cijfer: 'klimtest', wanden: 'klimtest' }[veld] || 'hard'];
    this.nu = st.bezig = b.noot || Object.keys(b.antw).length ? b : null; bewaar();
  },
  // het antwoord op de vraag van een blok: wat je invulde, of anders wat je noteerde
  antwoord(id, b = this.nu) {
    if (b.antw[id] !== undefined) return b.antw[id];
    const n = b.noot || {};
    if (id === 'techniek' && n.techniek) return 2;
    if (id === 'hard' && n.routes) return 2;
    if (id === 'klimtest' && n.cijfer) return { cijfer: n.cijfer };
    if (id === 'klimtest' && n.wanden && R.TESTWANDEN.every(w => n.wanden[w])) return { cijfer: st.klimniveau, wanden: n.wanden };
  },
  // het groene briefje op de kaart van een blok
  briefje(id, b) {
    const n = (b && b.noot) || {};
    if (id === 'techniek' && n.techniek) return b.week === 13 ? 'gehaald' : this.zeg('techniek', 2, '', n.techniek);
    if ((id === 'hard' || id === 'vrij') && n.routes) return `${n.routes.length} gehaald`;
    if (id === 'klimtest' && (n.cijfer || n.wanden)) return n.cijfer ? `een ${n.cijfer}` : `${Object.keys(n.wanden).length} van 3`;
    return '';
  },
  // een antwoord veranderen
  opnieuw(dag, p, id) { this.van(dag, p); this.stap = null; ga('vraag', { id }); },
  // alles wat nog niet is ingevuld, achter elkaar
  rond(dag, p) { this.van(dag, p); this.verder(); },
  verder() {
    const b = this.nu, open = this.open(); this.stap = null;
    if (open.length) { ga('vraag', { id: open[0].id }); return; }
    if (b.antw.na === undefined && this.gedaan()) { ga('check', { na: true }); return; }
    this.klaar();
  },
  blokken() { return blokkenVan(this.nu); },
  open() { return this.blokken().filter(x => VRAAGT.includes(x.id) && this.antwoord(x.id) === undefined); },
  gedaan() { return this.blokken().some(x => x.id !== 'warm' && this.antwoord(x.id) !== false); },
  vorige: null, // de staat van vlak voor het afronden, voor als er iets niet klopt
  klaar() {
    const b = this.nu, n = b.noot || {}; Object.assign(b, { klaarOp: Date.now() });
    if (!this.gedaan()) { st.bezig = this.nu = null; bewaar(); ga('vandaag'); meld('Niets bewaard, want je deed niets.'); return; }
    this.vorige = JSON.stringify(Object.assign({}, st, { bezig: b }));
    const s = { id: b.id, datum: b.datum, soort: b.soort, week: b.week, half: b.half, check: R.check(st), over: [], kracht: {}, routes: [] };
    if (b.soort === 'test') s.test = {};
    for (const x of this.blokken()) {
      const v = this.antwoord(x.id); if (v === false) { s.over.push(...x.delen); continue; }
      if (x.id === 'techniek') { s.techniek = { week: Math.max(1, Math.min(R.WEKEN, b.week || 1)), les: R.les(st, b.week, b.datum).id, hoe: v }; if (n.techniek > 1) s.techniek.keer = n.techniek; if (n.techniek && b.week === 13) s.project = true; }
      else if (x.id === 'hard') s.moeilijk = v;
      else if (x.id === 'kracht') for (const r of krachtRijen(x, b)) { if (v[r.deel] === 'niet') s.over.push(r.deel); else s.kracht[r.deel] = Object.assign({ uitkomst: v[r.deel], aantal: r.n, doel: r.k }, r.deel === 'pushextra' ? { extra: true } : {}); }
      else if (x.id === 'pulltest') s.test.pull = v;
      else if (x.id === 'klimtest' || x.id === 'krachttest') Object.assign(s.test, v);
    }
    if (n.routes) s.gehaald = n.routes;
    if (b.antw.na) s.na = b.antw.na;
    const voor = R.types(st), eerst = R.zwakste(st), uit = R.rondAf(st, s);
    Opslag.st = st = uit.st; this.nu = null;
    const af = st.sessies.find(y => y.id === s.id), zwak = R.zwakste(st); af.nieuws = uit.nieuws;
    if (zwak !== eerst) af.type = { nu: zwak, van: eerst && (!zwak || voor.find(x => x.t === zwak).aantal >= 3) ? eerst : null }; // haalde je eerste type het andere in, of kende Steil dat nu pas?
    delete st.dagen[s.datum];
    bewaar(); ga('klaar', s.id);
  },
  aanpassen() { if (!this.vorige) return; Opslag.st = st = JSON.parse(this.vorige); this.vorige = null; delete st.bezig.antw.na; bewaar(); ga('vandaag'); }, // de vraag over je vingers komt opnieuw
  weg(dag) { vel('Toch niet getraind?', h('p', { text: 'Wat je hebt ingevuld, gaat weg.' }), dicht => kleintjes(klein('Gooi weg', () => { dicht(); st.bezig = this.nu = null; if (dag < vandaag()) st.dagen[dag] = { keuze: 'niet' }; bewaar(); ga('vandaag'); }, 'gevaar'), klein('Toch bewaren', dicht))); },

  // hoe het ging, in een paar woorden
  zeg(id, v, les, keer) {
    if (v === false) return 'niet gedaan';
    if (id === 'techniek') return ['nog niet', ((LES[les] || {}).midden || 'Soms').toLowerCase(), keer > 1 ? `${keer} keer gelukt` : 'gelukt'][v];
    if (id === 'hard') return ['nog niet gehaald', 'bijna gehaald', 'gehaald'][v];
    if (id === 'kracht') { const per = w => Object.entries(v).filter(([d, u]) => u === w && d !== 'pushextra').map(([d]) => kortNaam(d).toLowerCase()), m = per('minder'), n = per('niet'), z = per('makkelijk'); return m.length || n.length ? [m.length ? `${opsom(m)} niet alles` : '', n.length ? `${opsom(n)} niet gedaan` : ''].filter(Boolean).join(', ') : z.length ? 'gehaald, ging makkelijk' : 'alles gehaald'; }
    if (id === 'pulltest') return `${v} achter elkaar`;
    if (id === 'klimtest') return v.wanden ? pogingenZin(v.wanden) : `een ${v.cijfer} gehaald`;
    if (id === 'krachttest') return opsom([v.dip != null ? `${v.dip} dips` : v.push != null ? `${v.push} push-ups` : '', v.split ? OEFENINGEN.split.stappen[v.split].kort : ''].filter(Boolean));
    return 'gedaan';
  },
  // een training die nog openstond in de versie met klokken en losse sets
  vanOud(o) {
    const b = { id: o.id || 'oud', datum: o.datum, soort: o.soort, week: o.week || 0, half: o.half || false, open: [], antw: {} }, t = o.test || {}, k = o.kracht || {}, d = o.delen || [];
    if (o.soort === 'test') {
      if (t.pull != null) b.antw.pulltest = t.pull;
      const klim = t.klim || (o.niv && o.niv.t); if (klim && Object.keys(klim).length > 1 && d.indexOf('klimtest') < o.stap) b.antw.klimtest = { klim, cijfer: R.niveauUitTest(klim) };
      if ((t.dip != null || t.push != null) && t.split) b.antw.krachttest = { ...(t.dip != null ? { dip: t.dip } : { push: t.push }), split: t.split };
      return b;
    }
    if ((o.routes || []).length) b.antw.hard = o.routes.some(r => r.gehaald) ? 2 : 0;
    const l = d.filter(x => ['pull', 'dip', 'push', 'pushextra', 'split'].includes(x));
    if (l.length && l.every(x => k[x] && k[x].sets.length)) b.antw.kracht = Object.fromEntries(l.map(x => { const u = k[x], goed = u.sets.length >= u.aantal && u.sets.every(n => n >= u.doel.herh); return [x, goed ? (u.reserve === 'veel' ? 'makkelijk' : 'ja') : 'minder']; }));
    return b;
  },
};
// bijvoorbeeld: overhang een 6, slab een 4
const routesZin = l => l.map(x => `${TYPE[x.t].naam.toLowerCase()} een ${x.c}`).join(', ');
const pogingenZin = w => R.TESTWANDEN.map(x => `${TYPE[x].naam.toLowerCase()} ${w[x] ? `in ${w[x] > 2 ? '3 of meer' : w[x]}` : 'nog niet'}`).join(', ');

// ---------- De knop onderaan ----------
// Na elke wissel is het scherm even doof, zodat een dubbele tik niet op de volgende knop terechtkomt.
let doofTot = 0, slikTot = 0;
const doof = () => { doofTot = Date.now() + 450; };
document.addEventListener('click', e => {
  const slik = e.detail && Date.now() < slikTot; // de klik die de browser nog nastuurt nadat je losliet, op wat er intussen op die plek staat
  if (slik) slikTot = 0;
  if (slik || (Date.now() < doofTot && !e.target.closest('dialog'))) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
// Een vinger met krijt schuift: de tik telt als je in hetzelfde vlak loslaat.
function vakknop(klas, doe, ...kids) {
  let neer = null;
  const e = h('button', { type: 'button', class: klas }, kids), los = () => { neer = null; e.classList.remove('in'); };
  const raak = () => { if (Date.now() < doofTot) return; Tril.speel(); doe(e); };
  e.addEventListener('pointerdown', ev => { neer = ev.pointerId; e.classList.add('in'); });
  e.addEventListener('pointercancel', los);
  e.addEventListener('pointerup', ev => { if (neer !== ev.pointerId) return; los(); const r = e.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { slikTot = Date.now() + 400; raak(); } });
  e.addEventListener('click', raak); // toetsenbord en voorleeshulp
  return e;
}
// het onderste deel van het scherm is de knop: twee of drie vlakken. knoppen: [tekst, doe, 'leeg' voor een open knop, 'goed' voor een groene]
const mat = (...knoppen) => h('footer', { class: `matte n${knoppen.length}` }, h('div', { class: 'vakken' }, knoppen.map(([tekst, doe, klas]) => vakknop(`vak ${klas || ''}`, doe, h('span', { class: 'vlakknop' }, h('b', { text: tekst }))))));
// getallen om aan te tikken. Meer dan elf? Dan komt er een vel met de rest
const cijfer = (n, tekst, doe) => vakknop('cijfer', doe, tekst || String(n));
const cijferVel = (titel, van, tot, kies) => vel(titel, dicht => h('div', { class: 'cijfers' }, Array.from({ length: tot - van + 1 }, (_, i) => cijfer(van + i, null, () => { doofTot = 0; dicht(); kies(van + i); }))));
const cijfers = kies => h('footer', { class: 'matte' }, h('div', { class: 'cijfers' }, Array.from({ length: 11 }, (_, i) => cijfer(i, null, () => kies(i))), cijfer(11, '11+', () => cijferVel('Hoeveel?', 11, 34, kies))));

// ---------- Eén vraag per scherm ----------
// bovenaan een stukje per vraag. De laatste gaat over je vingers
function stukken(id) { return h('div', { class: 'stukken', 'aria-hidden': 'true' }, Training.blokken().filter(y => VRAAGT.includes(y.id)).map(y => y.id).concat('na').map(y => h('i', { class: y === id ? 'nu' : Training.antwoord(y) !== undefined ? 'af' : '' }))); }
// per wand in hoeveel pogingen het lukte. 0 is niet gehaald, 3 is drie of meer
const pogingKeuze = (w, keuzes, kies) => h('div', { class: 'perstuk' }, R.TESTWANDEN.map(y => h('div', { class: 'kaart metwand' }, h('span', { class: 'wandje', 'aria-hidden': 'true', html: Tekening.stil(Plaat.wandsoort(y)) }), h('div', {}, h('p', {}, h('b', { text: TYPE[y].naam })),
  h('div', { class: `keus ${keuzes.length > 3 ? 'vier' : ''}` }, keuzes.map(n => h('button', { type: 'button', 'aria-label': `${TYPE[y].naam}: ${n === 0 ? 'niet gehaald' : n === 3 ? '3 of meer' : n}`, 'aria-pressed': w[y] === n ? 'true' : 'false', onclick: e => { [...e.currentTarget.parentNode.children].forEach(z => z.setAttribute('aria-pressed', z === e.currentTarget ? 'true' : 'false')); kies(y, n, e); }, text: n === 0 ? 'Niet' : n === 3 ? '3+' : String(n) })))))));
function vVraag(arg) {
  const b = Training.nu, x = b && VRAAGT.includes(arg.id) && Training.blokken().find(y => y.id === arg.id); if (!x) return vVandaag();
  const { id } = arg, i = blokInfo(x, b, b.datum), stap = Training.stap || {}; doof();
  const zet = (v, e) => { if (e && v !== false) Feest.uit(e, v === 0 || v === 'minder' ? 0 : 24, { breed: 150, kracht: 620 }); Training.zet(id, v); Training.verder(); };
  const naar = s => { Training.stap = Object.assign({}, stap, s); teken(true); };
  const terug = () => { if (Training.stap) { Training.stap = null; teken(true); } else ga('vandaag'); };
  // boven hoeveel vragen er nog zijn, dan het blok en de vraag, in het midden Dyno en onderaan de antwoorden
  const toon = (vraag, midden, onder, klas = '') => h('main', { class: `ses vraag v-${id}` }, h('header', { class: 'ses-kop' },
    h('div', { class: 'ses-balk' }, knopje('terug', 'Terug', terug), stukken(id), stap.welke ? null : klein('Niet gedaan', () => zet(false), 'kaal')),
    h('p', { class: 'vraagkop', text: i.titel }), h('h1', { text: vraag })), h('section', { class: `podium ${klas}` }, midden), onder);
  const drie = (v, waarden) => mat(...v.kies.map((k, n) => [k, e => { if (n === 2 && v.ja) { Feest.uit(e, 24, { breed: 150, kracht: 620 }); v.ja(); } else zet(waarden[n], e); }, ['leeg', '', 'goed'][n]]));

  if (id === 'techniek') { const l = R.les(st, b.week, b.datum).id, v = VRAAG.techniek(l); return toon(v.vraag, lesFilm(l), drie(v, [0, 1, 2])); }
  if (id === 'hard' && stap.welke) return toon('Wat voor route was het?', Tekening.film(Plaat.vraag('hard'), ''), h('footer', { class: 'matte welke' }, typeKeuze(b, (t, c) => { Training.noteer(b.datum, b, 'routes', [{ t, c }]); Training.verder(); }), link('Weet ik niet meer', () => zet(2))));
  if (id === 'hard') { const v = VRAAG.hard(); v.ja = () => naar({ welke: true }); return toon(v.vraag, Tekening.film(Plaat.vraag('hard'), ''), drie(v, [0, 1, 2])); }
  if (id === 'kracht') {
    const v = VRAAG.kracht(), rijen = krachtRijen(x, b), alle = u => Object.fromEntries(rijen.map(r => [r.deel, u]));
    if (!stap.per) return toon(v.vraag, [Tekening.film(Plaat.vraag('kracht'), ''), h('ul', { class: 'setlijst' }, rijen.map(r => h('li', {}, h('span', { text: r.naam }), h('b', { text: r.tekst }))))], mat([v.kies[0], () => (rijen.length > 1 ? naar({ per: alle('ja') }) : zet(alle('minder'))), 'leeg'], [v.kies[1], e => zet(alle('ja'), e)], [v.kies[2], e => zet(alle('makkelijk'), e), 'goed']), 'metlijst');
    const per = stap.per, keuze = (r, u, t) => h('button', { type: 'button', 'aria-pressed': per[r.deel] === u ? 'true' : 'false', onclick: e => { per[r.deel] = u; [...e.currentTarget.parentNode.children].forEach(y => y.setAttribute('aria-pressed', y === e.currentTarget ? 'true' : 'false')); }, text: t });
    return toon('Wat lukte niet?', h('div', { class: 'perstuk' }, rijen.map(r => h('div', { class: 'kaart' }, h('p', {}, h('b', { text: r.naam }), h('span', { text: r.tekst })), h('div', { class: 'keus' }, keuze(r, 'ja', 'Gehaald'), keuze(r, 'minder', 'Niet alles'), keuze(r, 'niet', 'Niet gedaan'))))),
      h('footer', { class: 'matte' }, h('div', { class: 'vakken' }, vakknop('vak', () => zet(Object.values(per).every(u => u === 'niet') ? false : per), h('span', { class: 'vlakknop' }, h('b', { text: 'Verder' }))))), 'rolt');
  }
  if (id === 'pulltest') return toon('Hoeveel pull-ups haalde je?', blauw('pull', ''), cijfers(n => zet(n)));
  if (id === 'klimtest') {
    const tien = kies => h('footer', { class: 'matte' }, h('div', { class: 'cijfers' }, Array.from({ length: 10 }, (_, n) => cijfer(n + 1, null, () => kies(n + 1)))));
    if (eersteTest()) return toon('Wat was het hoogste cijfer dat je haalde?', Tekening.film(Plaat.vraag('hard'), ''), tien(n => zet({ cijfer: n })));
    const w = Object.assign({}, (b.noot || {}).wanden, stap.w), vol = () => R.TESTWANDEN.every(y => w[y] !== undefined), door = vakknop('vak', e => vol() && zet({ cijfer: st.klimniveau, wanden: w }, e), h('span', { class: 'vlakknop' }, h('b', { text: 'Verder' }))); door.disabled = !vol();
    return toon('Hoeveel pogingen had je nodig?', pogingKeuze(w, [1, 2, 3, 0], (y, n) => { w[y] = n; Training.stap = { w }; door.disabled = !vol(); }),
      h('footer', { class: 'matte' }, h('div', { class: 'vakken' }, door)), 'rolt');
  }
  // dips of push-ups, en welke split squat
  const v = stap.v || {}, duw = x.delen.includes('dipmax'), been = x.delen.includes('splittest'), klaarmet = n => (been ? naar({ v: n }) : zet(n));
  if (duw && !stap.v) {
    if (st.dipstation == null && !st.dipPijn) return toon('Wat deed je?', h('div', { class: 'stangvak', html: Plaat.ding('stangen') }), mat(['Push-ups', () => { st.dipstation = false; bewaar(); teken(true); }, 'leeg'], ['Dips', () => { st.dipstation = true; bewaar(); teken(true); }]));
    const oef = TESTDUW(); return toon(`Hoeveel ${kortNaam(oef).toLowerCase()} haalde je?`, blauw(beeldVan(oef), ''), cijfers(n => klaarmet({ [oef]: n })));
  }
  return toon('Welke split squat haalde je 8 keer per been?', h('div', { class: 'duo' }, [['split1', 'Voet op de grond'], ['split2', 'Voet op een bankje']].map(([f, t]) => h('figure', {}, blauw(f, t), h('figcaption', { text: t })))), mat(['Op de grond', e => zet(Object.assign({}, v, { split: 'stap1' }), e)], ['Op een bankje', e => zet(Object.assign({}, v, { split: 'stap2' }), e)]));
}

// ---------- Hoe voelen je vingers? ----------
// arg.na: de laatste vraag na een training. Anders kom je van Vandaag, omdat je ergens last van hebt
function vCheck(arg) {
  const { kleur, na } = arg, waar = new Set(); if (na) doof();
  const klaar = c => {
    if (na) { Training.zet('na', c); Training.klaar(); return; }
    const had = !!st.klacht; R.meldKlacht(st, c, vandaag()); bewaar(); ga('vandaag');
    if (c.kleur === 'oranje') meld('Genoteerd. Je klimt rustig tot het weg is.'); else if (c.kleur === 'groen' && had) meld('Fijn. Je traint weer gewoon.');
  };
  const stop = k => h('button', { type: 'button', class: `stop ${k}`, 'aria-pressed': k === kleur ? 'true' : 'false', onclick: () => (k === kleur ? ga('check', { na }) : k === 'groen' ? klaar({ kleur: k }) : ga('check', { na, kleur: k })) }, Tekening.film(GEZICHT[k], ''), h('span', {}, h('b', { text: STOPLICHT[k].naam }), h('small', { text: STOPLICHT[k].wat })), k === kleur ? null : pijltje());
  const vervolg = () => {
    const fout = h('p', { class: 'fout', 'aria-live': 'polite' }), chips = h('div', { class: 'chips' }, Object.entries(PLEKKEN).map(([k, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: e => { waar.has(k) ? waar.delete(k) : waar.add(k); e.currentTarget.setAttribute('aria-pressed', waar.has(k)); fout.textContent = ''; } }, n)));
    const door = () => { if (!waar.size) { fout.textContent = 'Kies eerst waar je het voelt.'; return; } klaar({ kleur, waar: [...waar] }); };
    return h('div', { class: 'check-vervolg' }, h('h2', { text: 'Waar voel je het?' }), chips, h('p', { class: `kaart nu-${kleur}`, text: STOPLICHT[kleur].nu }), fout, voet(grijp(kleur === 'rood' ? 'Even niet klimmen' : na ? 'Klaar' : 'Rustig aan', null, door)));
  };
  return h('main', { class: 'check' }, h('header', { class: 'ses-balk' }, knopje('terug', 'Terug', () => (kleur ? ga('check', { na }) : ga('vandaag'))), na && Training.nu ? stukken('na') : null),
    h('h1', { text: 'Hoe voelen je vingers, ellebogen en schouders?' }), h('div', { class: 'stoplicht' }, kleur ? stop(kleur) : ['groen', 'oranje', 'rood'].map(stop)), kleur ? vervolg() : null);
}

// ---------- Klaar ----------
const muurKaart = (nieuw, ...onder) => h('section', { class: 'muurkaart kaart pop' }, h('div', { class: 'muur', html: Plaat.muur(grepen(), st.basis ? Math.max(1, Math.min(13, R.weekNr(st, vandaag()))) : 1, nieuw) }), onder);
// voor elke klimtraining een greep, in de kolom van die week. De kleur zegt hoe je techniek ging
function grepen() {
  const w = Array.from({ length: 13 }, () => []);
  for (const s of st.sessies) if (R.klimt(s)) w[Math.max(1, Math.min(13, R.weekNr(st, s.datum))) - 1].push({ id: s.id, k: s.techniek ? ['paars', 'geel', 'groen'][s.techniek.hoe] : 'blauw', ster: s.soort === 'test' });
  return w;
}
let feestVoor = null;
function vKlaar(id) {
  const s = st.sessies.find(x => x.id === id); if (!s) return vVandaag();
  const nu = vandaag(), volg = R.volgende(st, s.datum > nu ? s.datum : nu), test = s.soort === 'test', k = st.kracht, tests = st.sessies.filter(x => x.soort === 'test'), eerste = test && tests.length === 1, week = Math.max(1, volg ? volg.plan.week : 1), nr = st.sessies.findIndex(x => x.id === id) + 1;
  doof();
  const pijn = s.na && s.na.kleur === 'rood';
  if (pijn) Feest.stil(); else if (feestVoor !== s.id) { feestVoor = s.id; setTimeout(Feest.groot, 250); }
  const titel = eerste ? ['Je schema', 'is klaar'] : test ? ['Testdag', 'zit erop'] : [`Training ${nr}`, 'zit erop'], oefs = ['pull', DUWOEF(), 'split'];
  const lijst = pijn ? [letopVak(`${STOPLICHT.rood.kop}. ${STOPLICHT.rood.nu}`)] : [];
  if (st.klacht && s.na && s.na.kleur === 'oranje') lijst.push(letopVak(`Je ${opsom(st.klacht.waar.map(x => PLEKKEN[x].toLowerCase()))} zijn gevoelig, dus je volgende training is rustig.`));
  if (R.klimt(s)) lijst.push(muurKaart(s.id, h('p', { class: 'muurzin', text: test ? 'De greep met de ster is je testdag.' : s.techniek ? s.project ? 'Je haalde je eindproject!' : `${LES[R.lesVan(s.techniek)].titel}: ${Training.zeg('techniek', s.techniek.hoe, R.lesVan(s.techniek), s.techniek.keer)}.` : 'Er hangt een greep bij.' })));
  if (test) {
    const l = logRegels(s).filter(([a]) => a !== 'Overgeslagen'); if (l.length && !eerste) lijst.push(h('ul', { class: 'delen' }, l.map(logRij)));
    if (st.kracht.pull) lijst.push(h('h2', { text: volg ? `${hoofd(wanneer(volg.dag))} begin je met` : 'Hiermee ga je verder' }), h('ul', { class: 'delen' }, oefs.map(o => [setsRij(o, k[o], R.aantalSets(o, k[o], week), setsBij(o, k[o])), o === 'dip' && R.pushErbij(k.dip) ? setsRij('push', k.push, R.pushErbij(k.dip), 'na de dips, tot je meer dips haalt') : null])));
  } else {
    const g = s.gehaald, zwaar = s.moeilijk != null ? 'moeilijke ' : '';
    if (g) lijst.push(h('p', { class: 'groot muurzin', text: g.length > 1 ? `Je haalde ${g.length} ${zwaar}routes.` : `Je haalde een ${g[0].c} ${TYPE[g[0].t].op}.` }), g.length > 1 ? h('ul', { class: 'delen kaart gehaald' }, g.map(x => h('li', {}, h('span', { text: TYPE[x.t].naam }), h('b', { text: `een ${x.c}` })))) : null);
    else if (s.moeilijk != null) lijst.push(h('p', { class: 'groot muurzin', text: ['Iets moeilijks lukte nog niet. Dat hoort erbij.', 'Iets moeilijks lukte bijna.', 'Je haalde iets wat eerst niet lukte.'][s.moeilijk] }));
    // de volgende keer dat je dit doet is niet altijd de eerstvolgende training: soms komt er eerst een testdag, of een donderdag voor de lol
    const van = R.plus(s.datum > nu ? s.datum : nu, 1), komt = R.vooruit(st, van, R.plus(van, 13)), dan = Object.keys(komt).find(d => komt[d].soort === 'vol');
    const n = s.nieuws || [], type = s.type && (!dan || blokkenVan(komt[dan]).some(b => b.id === 'hard'));
    if ((n.length || type) && !pijn) lijst.push(h('h2', { text: dan && volg && dan !== volg.dag ? `${hoofd(wanneer(dan))} doe je` : 'Volgende keer' }), type ? nieuwsType(s.type) : null, n.length ? nieuwsLijst(n, s.week, dan ? komt[dan].week : week) : null);
  }
  return h('main', { class: 'dag klaar' }, held({ kop: hoofd(datumLang(s.datum)), titel, sub: volg ? `${hoofd(wanneer(volg.dag))} weer.` : null, tand: false, klas: 'smal', beeld: Tekening.film(pijn ? 'treurig' : 'danst', '') }), h('div', { class: 'blad' }, lijst),
    voet(grijp('Klaar', null, () => { Training.vorige = null; ga('vandaag'); }), Training.vorige ? h('div', { class: 'midden' }, link('Er klopt iets niet', () => Training.aanpassen())) : null));
}
