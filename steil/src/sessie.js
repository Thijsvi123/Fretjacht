// ---------- Hoe voel je je? ----------
function vCheck(arg) {
  const { soort, kleur } = typeof arg === 'string' ? { soort: arg, kleur: null } : arg, waar = new Set();
  const stop = k => h('button', { type: 'button', class: `stop ${k}`, 'aria-pressed': k === kleur ? 'true' : 'false', onclick: () => (k === kleur ? ga('check', soort) : k === 'groen' ? Sessie.begin(soort, { kleur: k }) : ga('check', { soort, kleur: k })) }, Tekening.film(GEZICHT[k], ''), h('span', {}, h('b', { text: STOPLICHT[k].naam }), h('small', { text: STOPLICHT[k].wat })), k === kleur ? null : pijltje());
  const vervolg = () => {
    const chips = h('div', { class: 'chips' }, Object.entries(PLEKKEN).map(([k, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: e => { waar.has(k) ? waar.delete(k) : waar.add(k); e.currentTarget.setAttribute('aria-pressed', waar.has(k)); fout.textContent = ''; } }, n)));
    const fout = h('p', { class: 'fout', 'aria-live': 'polite' });
    const door = () => {
      if (!waar.size) { fout.textContent = 'Kies eerst waar je het voelt.'; return; }
      const c = { kleur, waar: [...waar] };
      if (kleur === 'rood') { st.blok = { sinds: vandaag(), waar: c.waar }; bewaar(); ga('vandaag'); } else Sessie.begin(soort, c);
    };
    return h('div', { class: 'check-vervolg' }, h('h2', { text: 'Waar voel je het?' }), chips, h('p', { class: `kaart nu-${kleur}`, text: STOPLICHT[kleur].nu }), fout, voet(grijp(kleur === 'rood' ? 'Niet klimmen' : 'Rustig beginnen', kleur === 'rood' ? 'vandaag rust' : null, door)));
  };
  return h('main', { class: 'check' }, h('header', {}, knopje('terug', 'Terug', () => (kleur ? ga('check', soort) : ga('vandaag')))),
    h('h1', { text: 'Hoe voelen je vingers, ellebogen en schouders?' }), h('div', { class: 'stoplicht' }, kleur ? stop(kleur) : ['groen', 'oranje', 'rood'].map(stop)), kleur ? vervolg() : null);
}

// ---------- De knop onderaan ----------
// Na elke wissel is het scherm even doof, zodat een dubbele tik niet op de volgende knop terechtkomt.
let doofTot = 0, slikTot = 0;
const doof = () => { doofTot = Date.now() + 700; };
document.addEventListener('click', e => {
  const slik = e.detail && Date.now() < slikTot; // de klik die de browser nog nastuurt nadat je losliet, op wat er intussen op die plek staat
  if (slik) slikTot = 0;
  if (slik || (Date.now() < doofTot && !e.target.closest('dialog'))) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
// Een vinger met krijt schuift: de tik telt als je in hetzelfde vlak loslaat.
function vakknop(klas, doe, ...kids) {
  let neer = null;
  const e = h('button', { type: 'button', class: klas }, kids), los = () => { neer = null; e.classList.remove('in'); };
  const raak = () => { if (Date.now() < doofTot) return; Tril.speel(); Geluid.wek(); doe(); };
  e.addEventListener('pointerdown', ev => { neer = ev.pointerId; e.classList.add('in'); });
  e.addEventListener('pointercancel', los);
  e.addEventListener('pointerup', ev => { if (neer !== ev.pointerId) return; los(); const r = e.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { slikTot = Date.now() + 450; raak(); } });
  e.addEventListener('click', raak); // toetsenbord en voorleeshulp
  return e;
}
// het onderste deel van het scherm is de knop: één, twee of drie vlakken. knoppen: [tekst, erna, doe, 'leeg' voor een open knop]
const mat = (knoppen, vraag) => h('footer', { class: `matte n${knoppen.length}` }, vraag ? h('p', { class: 'matvraag', text: vraag }) : null,
  h('div', { class: 'vakken' }, knoppen.map(([tekst, na, doe, klas]) => vakknop(`vak ${klas || ''}`, doe, h('span', { class: 'vlakknop' }, h('b', { text: tekst }), na ? h('i', { text: na }) : null)))));
// getallen om aan te tikken. Meer dan elf? Dan komt er een vel met de rest
const cijfer = (n, tekst, doe, klas = '') => vakknop(`cijfer ${klas}`, doe, tekst || String(n));
const cijferVel = (titel, van, tot, doel, kies) => vel(titel, dicht => h('div', { class: 'cijfers' }, Array.from({ length: tot - van + 1 }, (_, i) => van + i).map(n => cijfer(n, null, () => { doofTot = 0; dicht(); kies(n); }, n === doel ? 'doel' : ''))));

// ---------- Rust ----------
// Een rond raam waar Dyno uitrust. Om het raam loopt een ring leeg, eronder staat wat je net deed en wat er komt.
const Rust = {
  el: null, tik: null,
  over() { return st.bezig && st.bezig.rust ? (st.bezig.rust.tot - Date.now()) / 1000 : 0; },
  toon() {
    this.weg(false);
    const b = st.bezig, r = b && b.rust, ses = document.querySelector('.ses'); if (!r || !ses) return;
    if (this.over() <= 0) { this.klaar(false); return; }
    const vers = !r.gezien, goed = r.uit === 'ja', mis = r.uit === 'nee'; r.gezien = true; // alleen de eerste keer juichen of vallen
    const tijd = h('b'), raam = h('div', { class: 'raam', role: 'timer' }, Plaat.raam(vers ? [goed ? 'juich' : mis ? 'vallen' : 'juich'] : []), h('span', { html: Plaat.ring() }), tijd), loop0 = raam.querySelector('.loop');
    ses.classList.add('stilgezet');
    const net = h('div', { class: 'rust-net' }, vakje(mis ? 'streep' : 'vink', mis ? 'grijs' : 'groen'), h('b', { text: r.tekst }), h('button', { class: 'klein', type: 'button', text: 'Klopt niet', onclick: () => this.kloptNiet() }));
    this.el = h('div', { class: `rust ${mis ? 'mis' : 'raak'} ${vers ? 'vers' : ''}`, role: 'dialog', 'aria-label': 'Rust' }, sesKop(b, { titel: 'Rust', hoever: r.dan.replace(/^Rust, /, '') }), h('div', { class: 'raamvak' }, raam), h('div', { class: 'rust-in' }, net,
      r.hierna ? h('div', { class: 'rust-hierna' }, h('b', { text: r.hierna[0] }), h('p', { text: r.hierna[1] })) : null, r.tip ? h('p', { class: 'rust-tip', text: r.tip }) : null,
      h('div', { class: 'rustknoppen' }, klein('30 tellen erbij', () => { if (!st.bezig.rust) return; st.bezig.rust.tot += 30000; st.bezig.rust.duur += 30; bewaar(); loop(); }), klein('Sla rust over', () => this.klaar(false)))));
    document.body.append(this.el);
    if (vers && goed) { Feest.groot(); setTimeout(() => this.el && Feest.uit(raam, 40, { breed: 300, kracht: 700 }), 420); } else if (vers && !mis) Feest.uit(raam, 26, { breed: 200, kracht: 620 });
    let toen = '';
    const loop = () => {
      if (!this.el || !st.bezig || !st.bezig.rust) return;
      const o = this.over(), t = mmss(Math.ceil(Math.max(0, o)));
      if (t !== toen) { toen = t; tijd.textContent = t; if (o <= 5) { raam.classList.remove('bijna'); void raam.offsetWidth; raam.classList.add('bijna'); } }
      loop0.style.strokeDashoffset = (Plaat.OMTREK * (1 - Math.max(0, Math.min(1, o / st.bezig.rust.duur)))).toFixed(1);
      if (o <= 0) this.klaar(o > -3);
    };
    loop(); this.tik = setInterval(loop, 100); kleurBoven();
  },
  klaar(luid) { // weer aan de beurt: het scherm kleurt tot je volgende tik
    this.weg(true);
    const ses = document.querySelector('.ses'); if (ses) ses.classList.add('ga', 'vers');
    if (luid) { Geluid.piep(); Tril.speel(3); }
    kleurBoven();
  },
  kloptNiet() {
    const b = st.bezig, r = b && b.rust; if (!r) return;
    if (r.set) { const u = b.kracht[r.set]; cijferVel(`Set ${u.sets.length}: hoeveel deed je er?`, 0, Math.max(11, u.doel.herh + 7), u.doel.herh, n => { u.sets[u.sets.length - 1] = n; r.tekst = `Set ${u.sets.length}: ${n} keer`; bewaar(); ga('sessie'); }); } else herstel();
  },
  weg(wis) { clearInterval(this.tik); if (this.el) this.el.remove(); this.el = null; const ses = document.querySelector('.ses'); if (ses) ses.classList.remove('stilgezet'); if (wis && st.bezig) { st.bezig.rust = null; bewaar(); } },
};

// ---------- Een training ----------
// Elke tik die iets bewaart, kun je op het volgende scherm terugdraaien.
function tik(doe, tekst) {
  const b = st.bezig, staat = JSON.stringify(Object.assign({}, b, { vorig: null, rust: null }));
  doe(b);
  b.vorig = { tekst: typeof tekst === 'function' ? tekst(b) : tekst, tot: Date.now() + 25000, staat };
  bewaar();
}
function herstel() { const v = st.bezig && st.bezig.vorig; if (!v) return; Rust.weg(true); st.bezig = JSON.parse(v.staat); bewaar(); ga('sessie'); }
const Sessie = {
  begin(soort, check) {
    const dag = vandaag(), p = R.plan(st, dag), { delen, extra } = delenVan(soort, { check, half: p.half, open: p.open });
    st.bezig = { id: Date.now().toString(36), datum: dag, soort, week: p.week, half: p.half, check, delen, stap: 0, begin: Date.now(), test: {}, kracht: {}, routes: [], route: null, over: [], tel: {}, rust: null, extra };
    bewaar(); Geluid.wek(); Scherm.aan(); ga('sessie');
  },
  volgende(over) {
    const b = st.bezig; if (!b) return;
    const d = b.delen[b.stap];
    b.over = b.over.filter(x => x !== d).concat(over && !(d === 'hard' && b.routes.length) ? [d] : []); // ging je terug en deed je het toch, dan is het niet meer overgeslagen
    b.stap++; b.rust = null;
    bewaar();
    if (b.stap >= b.delen.length) this.klaar(); else ga('sessie');
  },
  naar(deel) { const b = st.bezig, i = b.delen.indexOf(deel); if (i < 0) return; Rust.weg(true); b.stap = i; b.vorig = null; bewaar(); ga('sessie'); },
  pauze() { const b = st.bezig; b.pauze = Date.now(); Rust.weg(false); bewaar(); Scherm.uit(); ga('vandaag'); },
  hervat() { // tijdens een pauze staat de klok van het onderdeel stil. Je rust loopt wel door: na tien minuten ben je uitgerust
    const b = st.bezig; if (!b) return;
    if (b.pauze) { const d = Date.now() - b.pauze; for (const k of Object.keys(b.tel)) b.tel[k] += d; b.pauze = null; bewaar(); }
    if (b.datum === vandaag()) Scherm.aan();
    ga('sessie');
  },
  vorige: null, // de staat van vlak voor het afronden, voor als de laatste tik niet klopte
  klaar() {
    const b = st.bezig; if (!b) return;
    Rust.weg(true); Scherm.uit();
    this.vorige = b.vorig ? JSON.stringify(Object.assign({}, st, { bezig: JSON.parse(b.vorig.staat) })) : null;
    if (b.niv && Object.keys(b.niv.t).length > 1) b.test.klim = b.niv.t;
    delete b.test._split;
    for (let i = b.stap; i < b.delen.length; i++) if (!b.over.includes(b.delen[i]) && !(b.kracht[b.delen[i]] && b.kracht[b.delen[i]].sets.length) && !(b.delen[i] === 'hard' && b.routes.length)) b.over.push(b.delen[i]);
    const s = { id: b.id, datum: b.datum, soort: b.soort, week: b.week, half: b.half, check: b.check, begin: b.begin, eind: Date.now(), over: b.over, kracht: {}, routes: b.routes.slice() };
    if (b.route && b.route.pogingen > 0) s.routes.push(Object.assign({}, b.route, { gehaald: false }));
    for (const [k, u] of Object.entries(b.kracht)) if (u.sets.length) s.kracht[k] = u;
    if (b.soort === 'test') { s.test = b.test; s.routes = tellingNaarRoutes(b.test.klim, b.niv ? 2 : 1); if (!s.routes.length) delete s.test.klim; }
    if (b.telling) s.routes = s.routes.concat(tellingNaarRoutes(b.telling));
    const iets = s.routes.length || Object.keys(s.kracht).length || (s.test && Object.keys(s.test).length) || b.stap > 1;
    if (!iets) { st.bezig = null; bewaar(); ga('vandaag'); meld('Niets bewaard, want je was nog niet begonnen.'); return; }
    const uit = R.rondAf(st, s, vandaag());
    Opslag.st = st = uit.st;
    st.sessies.find(x => x.id === s.id).nieuws = uit.nieuws;
    if (st.dagen[s.datum]) delete st.dagen[s.datum];
    bewaar(); ga('klaar', s.id);
  },
  kloptNiet() { if (!this.vorige) return; Opslag.st = st = JSON.parse(this.vorige); this.vorige = null; bewaar(); Scherm.aan(); ga('sessie'); },
  weg() { vel('Deze training weggooien?', h('p', { text: 'Wat je vandaag hebt ingevuld, gaat verloren.' }), dicht => kleintjes(klein('Gooi weg', () => { dicht(); Rust.weg(true); Scherm.uit(); st.bezig = null; bewaar(); ga('vandaag'); }, 'gevaar'), klein('Toch bewaren', dicht))); },
  stoppen() {
    vel('Even stoppen?', dicht => h('div', { class: 'regels' }, regel('Pauzeer', 'Je gaat later verder waar je was.', () => { dicht(); this.pauze(); }, { voor: vakje('pauze', 'blauw'), kaal: true }),
      regel('Er doet iets pijn', 'Kijk of je door kunt of moet stoppen', () => { dicht(); pijnVel(d2 => kleintjes(klein('Stop en bewaar', () => { d2(); this.klaar(); }))); }, { voor: vakje('pleister', 'rood'), kaal: true }),
      regel('Stop en bewaar', st.bezig.soort === 'test' ? 'Wat je deed telt mee. De rest schat Steil voorzichtig in.' : 'Wat je deed telt mee, de rest sla je over.', () => { dicht(); this.klaar(); }, { voor: vakje('vink', 'groen'), kaal: true }),
      regel('Gooi weg', 'Alsof deze training er niet was.', () => { dicht(); this.weg(); }, { voor: vakje('sluit', 'grijs'), kaal: true })));
  },
};
const tellingNaarRoutes = (t, vanaf = 1) => Object.entries(t || {}).filter(([n]) => +n >= vanaf).flatMap(([n, x]) => [...Array(x.ja).fill(true), ...Array(x.nee).fill(false)].map(g => ({ niveau: +n, gehaald: g })));

// ---- hoe ver ben je?
const duurDeel = (b, deel) => Math.max(0, (Date.now() - (b.tel[deel] || Date.now())) / 60000);
function hoever(b, deel) { // 0 tot 1
  if (b.kracht[deel]) return b.kracht[deel].sets.length / b.kracht[deel].aantal;
  if (KLIMDEEL.includes(deel) || deel === 'warm' || deel === 'warmthuis') return Math.min(0.97, duurDeel(b, deel) / deelMin(deel, b));
  return deel === 'vallen' ? (b.valronde || 0) / 3 : 0;
}
function resterend(b) { // minuten, met lopen en wachten erbij
  const som = b.delen.reduce((s, d) => s + deelMin(d, b), 0), totaal = blokkenVan(b.delen, b.soort, b.half).reduce((s, x) => s + x.min, 0);
  return Math.max(1, Math.round(b.delen.slice(b.stap).reduce((s, d, i) => s + deelMin(d, b) * (i ? 1 : 1 - hoever(b, d)), 0) * totaal / som));
}
const kloktijd = ms => new Date(ms).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
const klaarRond = b => kloktijd(Math.round((Date.now() + resterend(b) * 60000) / 300000) * 300000); // op vijf minuten
// iets wat met de klok meeloopt, zolang het in beeld is
function loopt(e, doe, ms = 5000) { const l = () => { if (!e.isConnected && e.dataset.aan) return; e.dataset.aan = '1'; doe(e); setTimeout(l, ms); }; l(); return e; }
// de kop van een training: pauze, hoe ver je bent en hoe laat je klaar bent. Daaronder wat je doet
let balkWas = null; // zo vol was de balk op het vorige scherm: vanaf daar schuift hij door
function sesKop(b, o) {
  const deel = b.delen[b.stap], vol = i => (i < b.stap ? 1 : i === b.stap ? hoever(b, deel) : 0).toFixed(3), was = balkWas && balkWas.id === b.id ? balkWas.d : null;
  const stukken = h('div', { class: 'stukken', 'aria-hidden': 'true' }, b.delen.map((d, i) => h('i', { class: i < b.stap ? 'af' : i === b.stap ? 'nu' : '', style: `--m:${deelMin(d, b)};--d:${was ? was[i] : vol(i)}` })));
  const vul = () => { const d = b.delen.map((_, i) => vol(i)); d.forEach((x, i) => stukken.children[i].style.setProperty('--d', x)); balkWas = { id: b.id, d }; };
  requestAnimationFrame(() => requestAnimationFrame(vul));
  const tekst = h('span'), streep = h('button', { class: 'streep', type: 'button', onclick: () => overzicht() }, tekst, icoon('omlaag'));
  loopt(streep, () => { tekst.textContent = `tot ${klaarRond(b)}`; streep.setAttribute('aria-label', `Overzicht, klaar rond ${klaarRond(b)}`); if (streep.isConnected) vul(); });
  return h('header', { class: `ses-kop ${o.lang ? 'lang' : ''}` }, h('div', { class: 'ses-balk' }, knopje('pauze', 'Pauze of stoppen', () => Sessie.stoppen()), stukken, streep),
    h('div', { class: 'naam' }, h('div', {}, h('h1', { text: o.titel }), o.hoever ? h('p', { class: 'hoever' }, o.hoever) : null), o.merken || null, o.tijd ? null : h('p', { class: 'gasticker', 'aria-hidden': 'true', text: 'Ga!' })));
}
const nogMin = (b, deel, min) => Math.max(0, min - Math.floor(duurDeel(b, deel)));
// is de tijd om, dan hoor en zie je dat, net als bij je rust
const wekker = (b, deel, min) => e => { if (nogMin(b, deel, min) > 0 || (b.gemeld || []).includes(deel)) return; b.gemeld = (b.gemeld || []).concat(deel); bewaar(); const ses = e.closest('.ses'); if (ses) ses.classList.add('ga'); Geluid.piep(); Tril.speel(3); };
const klokje = (b, deel, min, tekst, klas = '') => loopt(h('span', { class: klas }), e => { e.textContent = tekst(nogMin(b, deel, min)); });
const erna = (b, voor = 'dan ') => { const d = b.delen[b.stap + 1]; return d ? voor + (d === 'hard' ? 'de moeilijke routes' : d === 'klimtest' ? 'klimmen' : deelNaam(d, b.week).toLowerCase()) : 'einde van je training'; };
const merken = (l, klas = '') => h('ol', { class: `merken ${klas}`, 'aria-hidden': 'true' }, l.map(([kl, t]) => h('li', { class: kl }, kl === 'mis' ? icoon('sluit') : t != null ? String(t) : null)));
const opnieuw = () => { bewaar(); ga('sessie'); };

let vorigBeeld = '';
function vSessie() {
  const b = st.bezig; if (!b) return vVandaag();
  const deel = b.delen[b.stap];
  if (!b.tel[deel]) { b.tel[deel] = Date.now(); bewaar(); }
  const o = DELEN[deel](b, deel), v = b.vorig && !b.rust && b.vorig.tekst && b.vorig.tot > Date.now() ? b.vorig : null;
  const net = v ? h('div', { class: 'netgetikt', role: 'status' }, vakje('vink', 'groen'), h('span', { text: v.tekst }), h('button', { type: 'button', text: 'Klopt niet', onclick: herstel })) : null;
  if (net) setTimeout(() => net.remove(), 8000);
  const m = h('main', { class: `ses deel-${deel} ${o.tijd ? 'tijdom' : ''}` }, sesKop(b, o),
    h('section', { class: `podium ${o.klas || ''}` }, o.podium, o.info ? knopje('info', `Uitleg bij ${o.titel}`, o.info, { class: 'rondknop infoknop' }) : null), o.mat, net);
  if (o.tijd) { const w = wekker(b, deel, o.tijd); loopt(m.querySelector('.hoever'), e => { if (e.isConnected) w(e); }, 3000); }
  const nu = `${deel} ${o.titel} ${o.sleutel || ''}`; if (nu !== vorigBeeld) m.classList.add('binnen'); vorigBeeld = nu;
  if (b.rust && Rust.over() > 0) queueMicrotask(() => Rust.toon()); else if (b.rust) { b.rust = null; bewaar(); }
  doof();
  return m;
}

// een stap in het overzicht: hoe laat, een rondje op de lijn, de naam en rechts iets kleins
const stap = (deel, naam, o) => h('li', { class: o.klas }, h('time', { text: o.tijd || '' }), h('span', { class: 'bol', 'aria-hidden': 'true' }, o.klas.startsWith('af') ? icoon(o.klas.includes('over') ? 'streep' : 'vink') : null), h('div', { class: 'halte' }, h('span', {}, h('b', { text: naam })), o.na || null));
// ---- het overzicht: hoelang nog, wat is klaar en wat komt nog
function overzicht() {
  const b = st.bezig; if (!b) return;
  const p = { week: b.week, half: b.half };
  // hoe laat begon een onderdeel, of hoe laat begint het ongeveer?
  const nog = b.delen.slice(b.stap).map((d, i) => deelMin(d, b) * (i ? 1 : 1 - hoever(b, d))), schaal = resterend(b) / (nog.reduce((s, x) => s + x, 0) || 1);
  const wanneerDeel = (d, i) => (i <= b.stap ? (b.tel[d] ? kloktijd(b.tel[d]) : '') : kloktijd(Math.round((Date.now() + nog.slice(0, i - b.stap).reduce((s, x) => s + x, 0) * schaal * 60000) / 300000) * 300000));
  vel(`Nog ${duurTekst(resterend(b))}`, dicht => {
    const rij = (d, i) => {
      const u = b.kracht[d], nu = i === b.stap, af = i < b.stap;
      const na = b.over.includes(d) && af ? 'overgeslagen' : u && u.sets.length ? u.sets.join(', ') : d === 'hard' && b.routes.length ? `${b.routes.filter(r => r.gehaald).length} van ${b.routes.length} gehaald` : af ? '' : (r => r.sticker || r.na || '')(deelRegel(d, p, b.soort));
      return stap(d, deelNaam(d, b.week), { klas: af ? (b.over.includes(d) ? 'af over' : 'af') : nu ? 'nu' : 'komt', tijd: wanneerDeel(d, i), na: nu ? h('em', {}, link((u && u.sets.length) || (d === 'hard' && b.routes.length) ? 'Stop hiermee' : 'Sla over', () => { dicht(); Rust.weg(true); if (u) u.reserve = u.sets.length ? 'geen' : null; b.vorig = null; Sessie.volgende(!(u && u.sets.length)); })) : af ? h('em', {}, na ? h('span', { text: na }) : null, link('Terug', () => { dicht(); Sessie.naar(d); })) : na ? h('em', { text: na }) : null });
    };
    const hard = b.delen.indexOf('hard');
    return [h('ol', { class: 'verloop' }, b.delen.map(rij), stap(null, 'Klaar', { tijd: klaarRond(b), klas: 'komt eind' })),
      kleintjes(klein('Pauze of stoppen', () => { dicht(); Sessie.stoppen(); }), hard >= 0 && b.stap > hard ? klein('Nog een route', () => { dicht(); b.meer = true; b.route = null; Sessie.naar('hard'); }) : null)];
  });
}

// ---------- Kracht: één set per scherm ----------
const vorigeKeer = (oef, k) => {
  const s = [...st.sessies].reverse().find(x => x.kracht && x.kracht[oef] && !x.kracht[oef].extra);
  if (!s) return null;
  const u = s.kracht[oef];
  return `Vorige keer ${u.sets.join(', ')}${u.doel && u.doel.kg !== k.kg ? ` met ${u.doel.kg ? getal(u.doel.kg) + ' kilo' : 'eigen gewicht'}` : ''}`;
};
const prent = (naam, o) => h('div', { class: 'prent' }, Tekening.film(naam, '', o));
function setjes(b, deel) {
  const extra = deel === 'pushextra', oef = extra ? 'push' : deel;
  let u = b.kracht[deel];
  if (!u) {
    const doel = JSON.parse(JSON.stringify(st.kracht[oef]));
    u = b.kracht[deel] = { sets: [], aantal: extra ? b.extra : R.aantalSets(oef, doel, b.week, { soort: b.soort, half: b.half }), doel, reserve: null };
    if (extra) u.extra = true;
    bewaar();
  }
  const k = u.doel, O = OEFENINGEN[oef], naam = kortNaam(oef), nr = u.sets.length + 1, laatste = nr >= u.aantal, n = b.ander != null ? b.ander : k.herh;
  const kop = { titel: naam, sleutel: nr, info: () => uitlegVel(oef, k, u.aantal), merken: merken([...u.sets.map(x => ['af', x]), ...(nr <= u.aantal ? [['nu']] : []), ...Array(Math.max(0, u.aantal - nr)).fill([''])]) };
  if (nr > u.aantal) return Object.assign(kop, { hoever: 'Klaar', klas: 'tekstvak', info: null, podium: h('p', { class: 'groot', text: `Gedaan: ${u.sets.join(', ')}.` }), mat: mat([['Verder', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) });
  const gedaan = (keer, reserve) => {
    b.ander = null;
    tik(() => { u.sets.push(keer); u.reserve = laatste && !extra ? reserve || (u.sets.some(x => x < k.herh) ? 'geen' : null) : null; }, () => (laatste ? `${naam}: ${u.sets.join(', ')}` : ''));
    if (laatste) { Sessie.volgende(); return; }
    const eerste = !st.sessies.some(s => s.soort !== 'test') && b.delen.findIndex(d => KRACHT.includes(d)) === b.stap && nr === 1;
    b.rust = { tot: Date.now() + st.inst.rust * 1000, duur: st.inst.rust, set: deel, tekst: `Set ${nr}: ${keer} keer`, tip: eerste ? 'Deed je er meer of minder? Tik op Klopt niet.' : null, dan: `Rust, dan set ${nr + 1} van ${u.aantal}` };
    opnieuw();
  };
  // na je laatste set bepaalt dit wat je de volgende keer doet. Onder je doel gebleven? Dan is de vraag niet nodig
  const vraag = laatste && !extra && n >= k.herh && u.sets.every(x => x >= k.herh);
  const ander = () => cijferVel('Hoeveel deed je er?', 0, Math.max(11, k.herh + 7), k.herh, x => { if (laatste && !extra && x >= k.herh && u.sets.every(y => y >= k.herh)) { b.ander = x; opnieuw(); } else gedaan(x); });
  const bij = setsBij(oef, k), voor = b.delen[b.stap - 1], krachtVoor = KRACHT.includes(voor) || voor === 'pushextra';
  const noot = [oef === 'split' ? 'per been' : k.modus === 'zakken' ? 'Spring omhoog en zak in vier tellen.' : oef === 'push' ? 'met je voeten op een bankje' : null, oef !== 'pull' || k.kg ? (k.modus !== 'zakken' ? bij : null) : null, oef === 'dip' ? O.kort : nr === 1 && krachtVoor ? 'Begin als je weer op adem bent.' : nr === 1 ? vorigeKeer(oef, k) : null].filter(Boolean);
  if (u.aantal === 1) kop.merken = null;
  return Object.assign(kop, { hoever: u.aantal === 1 ? 'Eén set' : `Set ${nr} van ${u.aantal}`, klas: 'set',
    podium: [prent(beeldVan(oef, k)), h('div', { class: 'tel' }, h('p', { class: `reuze ${n > 9 ? 'twee' : ''}`, text: n }), h('div', { class: 'eenheid' }, h('b', { text: 'keer' }), noot.map(x => h('span', { text: x }))), klein('Ander aantal', ander))],
    mat: vraag ? mat([['Geen', 'ik was op', () => gedaan(n, 'geen')], ['Nog 1–2', 'net goed', () => gedaan(n, 'paar')], ['Nog 3+', 'ging makkelijk', () => gedaan(n, 'veel')]], 'Klaar? Hoeveel had je er nog gekund?') : mat([['Klaar', laatste ? erna(b) : `dan ${mmss(st.inst.rust)} rust`, () => gedaan(n)]]) });
}

// het niveau, als een bordje op de wand
const bordje = n => h('div', { class: `bordje ${n > 9 ? 'twee' : ''}` }, h('span', { text: 'niveau' }), h('b', { text: n }));
// ---------- Testdag ----------
function maxtest(b, veld, oef) {
  const naam = kortNaam(oef), kies = n => { tik(() => { b.test[veld] = n; }, `${naam}: ${n}`); Sessie.volgende(); };
  return { titel: naam, lang: true, hoever: 'Doe er zoveel als je netjes kunt', info: () => uitlegVel(oef), klas: 'maxtest', podium: [h('ul', { class: 'lijstje' }, OEFENINGEN[oef].test.map(x => h('li', { text: x })), OEFENINGEN[oef].kort ? h('li', { text: OEFENINGEN[oef].kort }) : null), prent(beeldVan(oef))],
    mat: h('footer', { class: 'matte' }, h('p', { class: 'matvraag', text: 'Hoeveel haalde je er?' }), h('div', { class: 'cijfers' }, Array.from({ length: 11 }, (_, i) => cijfer(i, null, () => kies(i))), cijfer(11, '11+', () => cijferVel('Hoeveel haalde je er?', 11, 34, null, kies)))) };
}
const ladderRijen = k => { const r = JSON.parse(JSON.stringify(k.rij)); if (!k.klaar) (r[k.n] = r[k.n] || []).push('nu'); return r; };

const DELEN = {
  warm: b => opwarmen(b, OPWARMEN), warmthuis: b => opwarmen(b, OPWARMEN_THUIS),

  vallen(b) {
    const i = Math.min(2, b.valronde || 0), v = VALLEN[i];
    const door = (keer, ronde) => { tik(() => { b.test.vallen = (b.test.vallen || 0) + keer; b.valronde = ronde; }, ''); if (ronde > 2) Sessie.volgende(); else opnieuw(); };
    return { titel: 'Vallen', sleutel: i, hoever: `Ronde ${i + 1} van 3`, merken: merken([0, 1, 2].map(x => [x < i ? 'af' : x === i ? 'nu' : ''])), klas: 'tekstvak',
      podium: [blauw('vallen', 'Zo land je en rol je door'), h('h2', { text: v.t }), h('p', { class: 'zin noot', text: v.s }), letopVak('Armen gekruist voor je borst. Zet nooit een hand achter je neer.'), i ? null : h('p', { class: 'zin sub', text: 'Vallen hoort erbij. Daarom oefen je het eerst.' }),
        i ? h('div', { style: 'margin:16px 0 8px' }, kleintjes(i === 2 ? klein('Weer van een meter', () => { b.valronde = 1; opnieuw(); }) : null, klein('Genoeg geoefend', () => { b.vorig = null; Sessie.volgende(); }))) : null],
      mat: mat([[`${v.keer} keer gedaan`, i < 2 ? 'dan de volgende ronde' : erna(b), () => door(v.keer, i + 1)]]) };
  },

  pullmax: b => maxtest(b, 'pull', 'pull'),
  dipmax(b) {
    if (st.dipstation != null) return st.dipstation ? maxtest(b, 'dip', 'dip') : maxtest(b, 'push', 'push');
    const zet = v => () => { st.dipstation = v; opnieuw(); };
    return { titel: 'Is er een dipstation?', lang: true, klas: 'tekstvak', podium: [h('p', { class: 'noot', text: 'Twee vaste stangen naast elkaar, meestal in de trainingsruimte.' }), h('div', { class: 'stangvak', html: Plaat.ding('stangen') })], mat: mat([['Nee', 'dan push-ups', zet(false), 'leeg'], ['Ja', 'dan dips', zet(true)]]) };
  },
  splittest(b) {
    const een = b.test._split === 'ja', zet = v => { tik(() => { b.test.split = v; delete b.test._split; }, ''); Sessie.volgende(); };
    return { titel: een ? 'En met je achterste voet op een bankje?' : 'Lukken er 8 split squats per been?', lang: true, klas: 'tekstvak', podium: [blauw(een ? 'split2' : 'split1', 'Split squat'), h('p', { class: 'noot', text: een ? 'Ook 8 per been, zonder te wiebelen.' : 'Achterste voet op de grond. Zak in twee tellen recht naar beneden.' })],
      mat: mat([['Nog niet', een ? 'dan op de grond' : 'dat komt nog', () => zet('stap1'), 'leeg'], ['Ja', een ? 'dan op een bankje' : 'alle 8 netjes', () => { if (een) zet('stap2'); else { b.vorig = null; b.test._split = 'ja'; opnieuw(); } }]]) };
  },
  klimtest(b) {
    const rustig = b.check && b.check.kleur === 'oranje';
    if (!b.niv) {
      const begin = () => { b.vorig = null; b.niv = R.niveauBegin(); b.tel.klimtest = Date.now(); opnieuw(); };
      return { titel: 'Je niveau', lang: true, hoever: 'Zo ontdek je waar je begint', klas: 'tekstvak', podium: [hout('makkelijk', 'Een route met een cijfer erbij'), h('ul', { class: 'lijstje' }, ['Elke route heeft een cijfer: het niveau.', 'Je begint bij 2. De 1 klom je bij het opwarmen.', 'Twee routes gehaald? Dan een niveau hoger.', 'Elke route mag je twee keer proberen. Tik pas daarna.', GEHAALD].map(x => h('li', { text: x }))), rustig ? letopVak('Klim rustig, alleen grote grepen. Stop zodra het gevoelig wordt.') : null], mat: mat([['Begin', 'met niveau 2', begin]]) };
    }
    const k = b.niv, x = k.t[k.n] || { ja: 0, nee: 0 }, tijdOm = () => duurDeel(b, 'klimtest') >= 45;
    const waarheen = w => { const q = R.niveauStap(k, w); return q.klaar || tijdOm() ? erna(b) : q.n === k.n ? `dan nog een ${k.n}` : `dan een ${q.n}`; };
    const zet = w => {
      tik(() => { b.niv = R.niveauStap(k, w); if (w !== 'sprong' && tijdOm()) b.niv.klaar = true; }, '');
      const q = b.niv;
      if (q.klaar) { tik0(b, `Je niveau: ${R.niveauUitTest(q.t)}`); Sessie.volgende(); return; }
      if (w !== 'sprong') b.rust = { tot: Date.now() + st.inst.rustRoute * 1000, duur: st.inst.rustRoute, uit: w, hierna: [q.n, q.n === k.n ? 'Zoek alvast nog een route van dit niveau.' : 'Zoek alvast een route van dit niveau.'], tekst: w === 'ja' ? 'Gehaald!' : 'Nog niet', tip: q.n > k.n ? 'Dat waren er twee. Nu een niveau hoger.' : q.n < k.n ? `Nu toch even niveau ${q.n}, dat sloeg je over.` : null, dan: `Rust, dan niveau ${q.n}` };
      opnieuw();
    };
    return { titel: 'Je niveau', sleutel: `${k.n} ${x.ja} ${x.nee}`, info: () => deelVel('klimtest', { week: b.week }, 'test'), hoever: x.ja + x.nee ? 'Klim er nog een' : `Klim een route van ${k.n}`, klas: 'wand ladders',
      podium: [h('div', { class: 'links' }, bordje(k.n), h('div', { class: 'eenheid' }, h('b', { text: x.ja ? 'nog 1 nodig' : '2 nodig' }), h('span', {}, klokje(b, 'klimtest', 45, m => (m ? `nog ${m} min` : 'Tijd om: dit is je laatste')))), x.nee || k.terug || k.n >= 10 ? null : klein('Te makkelijk', () => zet('sprong'))), h('div', { class: 'ladvak' }, Plaat.ladder(ladderRijen(k), k.n))],
      mat: mat([['Nog niet', waarheen('nee'), () => zet('nee'), 'leeg'], ['Gehaald', waarheen('ja'), () => zet('ja')]]) };
  },

  pull: setjes, dip: setjes, push: setjes, split: setjes, pushextra: setjes,

  techniek(b) {
    const t = thema(b.week), n = R.techniekNiveau(st), tot = st.klimniveau || 1;
    return { titel: t.titel, lang: true, hoever: klokje(b, 'techniek', 15, m => (m ? `nog ${m} min` : 'Tijd om. Ga door als je zover bent.')), tijd: 15, klas: 'tekstvak',
      podium: [themaFilm(b.week), h('p', { class: 'groot', text: t.doe }), t.extra ? h('p', { class: 'sub', style: 'margin-top:4px', text: t.extra }) : null, letopVak(t.letop), goedAls(b.week), h('p', { class: 'zin sub', text: `Klim makkelijke routes, elk twee keer. Vijf is mooi, minder mag. Niveau ${n}${n < tot ? ` of ${tot}` : ''}, ${b.week === 5 ? 'op een wand die iets overhangt' : 'op een rechte wand'}.` })],
      mat: mat([['Klaar', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) };
  },

  // ---- moeilijke routes: het scherm is de route, je tikt na elke poging
  hard(b) {
    const o = R.routes(st, { half: b.half, week: b.week }), rustig = b.check && b.check.kleur === 'oranje', min = b.half ? 20 : 40, n = R.zwaarNiveau(st, b.check);
    const kies = () => ({ niveau: n, wand: rustig ? 'recht' : R.volgendeWand(o.wanden, b.routes.map(r => r.wand)), pogingen: 0 });
    if (b.routes.length >= o.aantal && !b.meer && !b.route) { // hier kom je alleen als je teruggaat
      return { titel: 'Moeilijke routes', lang: true, hoever: `${b.routes.filter(r => r.gehaald).length} van ${b.routes.length} gehaald`, klas: 'tekstvak', podium: [h('ul', { class: 'delen' }, b.routes.map(r => h('li', {}, h('span', { text: `Niveau ${r.niveau}, ${WANDNAAM[r.wand]}` }), h('b', { text: r.gehaald ? 'gehaald' : 'nog niet' })))), h('div', { style: 'margin-top:18px' }, kleintjes(klein('Nog een route', () => { b.meer = true; opnieuw(); })))], mat: mat([['Verder', erna(b), () => Sessie.volgende()]]) };
    }
    if (!b.route) { b.route = kies(); bewaar(); }
    const r = b.route, nr = b.routes.length + 1, tijdOm = () => nogMin(b, 'hard', min) <= 0;
    const klaar = gehaald => {
      let dicht;
      tik(() => {
        r.pogingen++; dicht = gehaald || r.pogingen >= o.pogingen;
        if (dicht) { b.routes.push({ niveau: r.niveau, wand: r.wand, pogingen: r.pogingen, gehaald }); b.route = null; }
      }, () => (dicht ? `Route ${nr}: ${gehaald ? 'gehaald' : 'nog niet'}` : ''));
      if (gehaald) Tril.speel(3);
      const uit = gehaald ? 'ja' : 'nee';
      if (dicht && (b.routes.length >= o.aantal || tijdOm())) { b.meer = false; Sessie.volgende(); return; }
      if (dicht) { b.meer = false; b.route = kies(); }
      const w = b.route;
      b.rust = Object.assign({ tot: Date.now() + st.inst.rustRoute * 1000, duur: st.inst.rustRoute, uit }, dicht ? { hierna: [w.niveau, `${rustig ? 'Rechte wand, met grote grepen.' : WANDZIN[w.wand]} Zoek hem alvast.`], tekst: gehaald ? 'Gehaald!' : `Route ${nr}: nog niet`, dan: `Rust, dan route ${nr + 1}` } : { tekst: `Poging ${w.pogingen}: nog niet`, tip: `Tip: ${TIPS[w.pogingen].charAt(0).toLowerCase()}${TIPS[w.pogingen].slice(1)}`, dan: `Rust, dan poging ${w.pogingen + 1} van ${o.pogingen}` });
      opnieuw();
    };
    const laat = () => { // deze route laat je voor wat hij is
      tik(() => { if (r.pogingen) b.routes.push({ niveau: r.niveau, wand: r.wand, pogingen: r.pogingen, gehaald: false }); b.route = null; }, r.pogingen ? `Route ${nr}: nog niet` : '');
      if (b.routes.length >= o.aantal || tijdOm()) { b.meer = false; Sessie.volgende(); } else opnieuw();
    };
    const eersteKeer = !st.sessies.some(s => (s.routes || []).length && s.soort !== 'test') && nr === 1 && r.pogingen === 0;
    return { titel: b.meer || nr > o.aantal ? `Route ${nr}` : `Route ${nr} van ${o.aantal}`, sleutel: r.pogingen, hoever: `Poging ${r.pogingen + 1} van ${o.pogingen}`, merken: merken(Array.from({ length: o.pogingen }, (_, i) => [i < r.pogingen ? 'mis' : i === r.pogingen ? 'nu' : '']), 'vijf'), info: () => deelVel('hard', { week: b.week, half: b.half }, b.soort), klas: 'wand',
      podium: [h('div', { class: 'wandvak' }, Tekening.film(Plaat.wandsoort(r.wand), `Een wand: ${WANDNAAM[r.wand]}`)), h('div', { class: 'links' }, bordje(r.niveau),
        h('div', { class: 'eenheid' }, h('b', { text: WANDNAAM[r.wand] }), klokje(b, 'hard', min, m => (m > 8 ? `nog ${m} min` : m ? `nog ${m} min: je laatste route` : `De ${min} minuten zijn om`)), rustig ? h('span', { text: 'Alleen grote grepen, niet boven je niveau.' }) : eersteKeer ? h('span', { text: 'Tik na elke poging. Moeilijk is de bedoeling.' }) : r.pogingen === 0 ? h('span', { text: r.wand === 'steil' ? TIPS[0] : 'Wijs eerst aan waar elke voet komt.' }) : null, tijdOm() || r.pogingen ? klein(tijdOm() || (nr >= o.aantal && !b.meer) ? 'Genoeg geklommen' : 'Laat deze route', laat) : klein('Andere route', () => routeVel(b, r))))],
      mat: mat([['Nog niet', r.pogingen + 1 >= o.pogingen ? (nr >= o.aantal && !b.meer ? erna(b) : 'dan een andere route') : `dan ${mmss(st.inst.rustRoute)} rust`, () => klaar(false), 'leeg'], ['Gehaald', nr >= o.aantal && !b.meer ? erna(b) : `dan route ${nr + 1}`, () => klaar(true)]]) };
  },

  vrij(b) {
    const t = b.telling = b.telling || {}, min = b.soort === 'kort' ? 25 : 60, rustig = b.check && b.check.kleur === 'oranje', som = Object.values(t).reduce((s, x) => s + x.ja, 0);
    return { titel: b.soort === 'kort' ? 'Klimmen' : 'Klim waar je zin in hebt', lang: b.soort !== 'kort', hoever: klokje(b, 'vrij', min, m => (m ? `nog ${m} min` : 'Tijd om. Ga door als je zover bent.')), tijd: min, klas: 'tekstvak',
      podium: [rustig ? letopVak('Grote grepen, rechte wanden, niets boven je niveau.') : null, h('div', { class: 'prent laag' }, Tekening.film(Plaat.wandsoort('recht'), '')), h('p', { class: 'groot', text: 'Route gehaald? Tik het niveau aan.' }), h('p', { class: 'sub', text: 'Bijhouden mag, hoeft niet.' }),
        h('div', { class: 'tien' }, Array.from({ length: 10 }, (_, i) => i + 1).map(n => h('button', { type: 'button', 'aria-label': `Niveau ${n} gehaald${t[n] ? `, ${t[n].ja} keer` : ''}`, onclick: e => { tik(() => { t[n] = t[n] || { ja: 0, nee: 0 }; t[n].ja++; }, `Niveau ${n} gehaald`); Tril.speel(); Feest.uit(e.currentTarget, 22, { breed: 160, kracht: 560 }); opnieuw(); doofTot = 0; } }, String(n), t[n] ? h('i', { text: t[n].ja }) : null))), som ? h('p', { class: 'zin noot', text: `${som} ${som === 1 ? 'route' : 'routes'} gehaald.` }) : null],
      mat: mat([['Klaar', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) };
  },
};
const tik0 = (b, tekst) => { if (b.vorig) b.vorig.tekst = tekst; };
const opwarmen = (b, lijst) => ({ titel: 'Opwarmen', lang: true, hoever: lijst === OPWARMEN ? 'Acht korte oefeningen, 10 minuten' : 'Vijf korte oefeningen, 5 minuten', klas: 'rolt', podium: acht(lijst), mat: mat([['Warm, verder', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) });
const WANDNAAM = { steil: 'overhang', recht: 'recht', slab: 'slab' };
const WANDZIN = { steil: 'Overhang, met grote grepen.', recht: 'Rechte wand. Let op je voeten.', slab: 'Slab. Let op je voeten.' };
const WANDUITLEG = { steil: 'De wand hangt naar je toe.', recht: 'De wand staat rechtop.', slab: 'De wand ligt van je af.' };
function routeVel(b, r) { // een ander niveau of een andere wand, zolang je er nog niet aan begonnen bent
  let niveau = r.niveau, wand = r.wand;
  vel('Andere route', dicht => {
    const uit = h('p', { class: 'sub', text: WANDUITLEG[wand] }), druk = (l, e) => l.forEach(x => x.setAttribute('aria-pressed', x === e ? 'true' : 'false'));
    const nivs = Array.from({ length: 10 }, (_, i) => i + 1).map(n => h('button', { type: 'button', 'aria-label': `Niveau ${n}`, 'aria-pressed': n === niveau ? 'true' : 'false', onclick: e => { niveau = n; druk(nivs, e.currentTarget); } }, String(n)));
    const wanden = ['recht', 'steil', 'slab'].map(w => h('button', { type: 'button', 'aria-pressed': w === wand ? 'true' : 'false', onclick: e => { wand = w; uit.textContent = WANDUITLEG[w]; druk(wanden, e.currentTarget); } }, h('span', { 'aria-hidden': 'true', html: Tekening.stil(Plaat.wandsoort(w)) }), h('b', { text: hoofd(WANDNAAM[w]) })));
    return [h('h3', { style: 'margin-top:4px', text: 'Niveau' }), h('div', { class: 'tien' }, nivs), h('h3', { text: 'Wand' }), h('div', { class: 'wandkeus' }, wanden), uit,
      grijp('Deze route', null, () => { dicht(); Object.assign(r, { niveau, wand }); b.vorig = null; opnieuw(); })];
  });
}

// ---------- Klaar ----------
let feestVoor = null;
function vKlaar(id) {
  const s = st.sessies.find(x => x.id === id); if (!s) return vVandaag();
  const volg = R.volgende(st, s.datum), test = s.soort === 'test', k = st.kracht, tests = st.sessies.filter(x => x.soort === 'test'), eerste = test && tests.length === 1, week = Math.max(1, volg ? volg.plan.week : 1);
  const alles = (s.routes || []).length, [kop, sub] = eindKop((s.routes || []).filter(r => r.gehaald).length, alles);
  const oefs = ['pull', st.dipstation === false ? 'push' : 'dip', 'split'], pull = k.pull, pn = R.aantalSets('pull', pull, week);
  doof();
  // een paar getallen die optellen: hoelang, hoeveel routes en hoeveel sets
  const min = s.begin && s.eind ? Math.round((s.eind - s.begin) / 60000) : 0, sets = Object.values(s.kracht || {}).reduce((a, u) => a + u.sets.length, 0), gehaald = (s.routes || []).filter(r => r.gehaald).length;
  const tegel = (kleur, naam, n, zet) => { const b = h('b'); Feest.tel(b, n, { zet, wacht: 350 }); return h('div', { class: `tegel t-${kleur}` }, h('span', { text: naam }), b); };
  const tegels = h('div', { class: 'tegels' }, min >= 5 && min < 300 ? tegel('blauw', 'Tijd', min, x => `${Math.floor(x / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`) : null, alles ? tegel('paars', alles === 1 ? 'Route' : 'Routes', gehaald, x => `${Math.round(x)}/${alles}`) : null, sets ? tegel('roze', sets === 1 ? 'Set' : 'Sets', sets) : null);
  if (feestVoor !== s.id) { feestVoor = s.id; setTimeout(Feest.groot, 250); }
  const toon = (titel, onder, ...kids) => h('main', { class: 'dag klaar' }, held({ kop: hoofd(datumLang(s.datum)), titel, sub: onder, tand: false, klas: 'smal', beeld: Tekening.film('danst', '') }), h('div', { class: 'blad' }, tegels.children.length > 1 ? tegels : null, kids, volg && !test ? h('p', { class: 'sub tot', text: `${hoofd(wanneer(volg.dag))} weer: ${SOORTEN[volg.plan.soort].kort}.` }) : null),
    voet(grijp('Klaar', null, () => { Sessie.vorige = null; ga('vandaag'); }), Sessie.vorige ? h('div', { class: 'midden' }, link('Laatste tik klopt niet', () => Sessie.kloptNiet())) : null));
  if (test) {
    const zak = oefs.some(o => k[o].modus === 'zakken');
    return toon(eerste ? 'Je schema is klaar' : 'Testdag klaar', null, h('p', { class: 'groot', text: niveauKop(st.klimniveau) }), h('p', { class: 'sub', style: 'margin-top:4px', text: niveauWaarom(s.test && s.test.klim, st.klimniveau) }),
      h('h2', { text: volg ? `${hoofd(wanneer(volg.dag))} begin je met` : 'Hiermee ga je verder' }),
      h('ul', { class: 'delen' }, oefs.map(o => [setsRij(o, k[o], R.aantalSets(o, k[o], week), setsBij(o, k[o])), o === 'dip' && R.pushErbij(k.dip) ? setsRij('push', k.push, R.pushErbij(k.dip), 'na de dips, tot je meer dips haalt') : null]), h('li', {}, h('span', { text: `${R.routes(st, {}).aantal} moeilijke routes` }), h('em', { text: `niveau ${R.zwaarNiveau(st)}` }))),
      eerste && pn > 1 ? h('p', { class: 'zin sub', text: `${setsKort(pull, pn)}: ${setsUitleg(pull, pn).charAt(0).toLowerCase()}${setsUitleg(pull, pn).slice(1)}${pull.modus === 'zakken' ? '' : ' Per set minder dan je kunt, samen meer.'}` }) : null,
      eerste && zak ? h('p', { class: 'zin sub', text: 'Alleen omlaag: spring omhoog en zak in vier tellen. Zo bouw je de kracht op.' }) : null);
  }
  const nieuws = s.nieuws || [], omhoog = nieuws.filter(x => x.niveau).pop(), rest = nieuws.filter(x => !x.niveau);
  return toon(kop, sub, omhoog ? h('div', { class: 'omhoog kaart pop' }, bordje(omhoog.niveau), h('div', {}, h('h2', { text: 'Een niveau hoger!' }), h('p', { text: `Je haalde drie routes van ${omhoog.niveau}. ${omhoog.niveau < 10 ? `Vanaf nu oefen je op ${omhoog.niveau + 1}.` : 'Hoger gaat niet.'}` }))) : null,
    rest.length ? [h('h2', { text: 'Volgende keer' }), nieuwsLijst(rest, s.week, week)] : null);
}
