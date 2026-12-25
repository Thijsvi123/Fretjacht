// ---------- Hoe voel je je? ----------
function vCheck(arg) {
  const { soort, kleur } = typeof arg === 'string' ? { soort: arg, kleur: null } : arg, waar = new Set();
  const stop = k => h('button', { type: 'button', class: `stop ${k}`, 'aria-pressed': k === kleur ? 'true' : 'false', onclick: () => (k === kleur ? ga('check', soort) : k === 'groen' ? Sessie.begin(soort, { kleur: k }) : ga('check', { soort, kleur: k })) }, h('i', { 'aria-hidden': 'true' }), h('span', {}, h('b', { text: STOPLICHT[k].naam }), h('small', { text: STOPLICHT[k].wat })));
  const vervolg = () => {
    const chips = h('div', { class: 'chips' }, Object.entries(PLEKKEN).map(([k, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: e => { waar.has(k) ? waar.delete(k) : waar.add(k); e.currentTarget.setAttribute('aria-pressed', waar.has(k)); fout.textContent = ''; } }, n)));
    const fout = h('p', { class: 'fout', 'aria-live': 'polite' });
    const door = () => {
      if (!waar.size) { fout.textContent = 'Kies eerst waar je het voelt.'; return; }
      const c = { kleur, waar: [...waar] };
      if (kleur === 'rood') { st.blok = { sinds: vandaag(), waar: c.waar }; bewaar(); ga('vandaag'); } else Sessie.begin(soort, c);
    };
    return h('div', { class: 'check-vervolg' }, h('h2', { text: 'Waar voel je het?' }), chips, h('p', { text: STOPLICHT[kleur].nu }), fout, grijp(kleur === 'rood' ? 'Niet klimmen' : 'Rustig beginnen', kleur === 'rood' ? 'vandaag rust' : null, door));
  };
  return h('main', { class: 'check' }, h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Terug', onclick: () => (kleur ? ga('check', soort) : ga('vandaag')) }, icoon('terug')),
    h('h1', { text: 'Hoe voelen je vingers, ellebogen en schouders?' }), h('div', { class: 'stoplicht' }, kleur ? stop(kleur) : ['groen', 'oranje', 'rood'].map(stop)), kleur ? vervolg() : null);
}

// ---------- De mat ----------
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
// het onderste deel van het scherm is de knop: één, twee of drie grepen. knoppen: [tekst, erna, doe, kleur]
function mat(knoppen, vraag) {
  const n = knoppen.length, b = (breed() - 24 - n * 4) / n, hoog = n === 3 ? 96 : 108;
  return h('footer', { class: `matte n${n}` }, vraag ? h('p', { class: 'matvraag', text: vraag }) : null,
    h('div', { class: 'vakken' }, knoppen.map(([tekst, na, doe, kleur]) => vakknop('vak', doe, h('span', { class: 'greepvorm' }, h('span', { 'aria-hidden': 'true', style: 'inset:0', html: greepsvg(b, hoog, kleur) }), h('span', {}, h('b', { text: tekst }), na ? h('i', { text: na }) : null))))));
}
// getallen om aan te tikken. Meer dan elf? Dan komt er een vel met de rest
const cijfer = (n, tekst, doe, klas = '') => vakknop(`cijfer ${klas}`, doe, tekst || String(n));
const cijferVel = (titel, van, tot, doel, kies) => vel(titel, dicht => h('div', { class: 'cijfers' }, Array.from({ length: tot - van + 1 }, (_, i) => van + i).map(n => cijfer(n, null, () => { doofTot = 0; dicht(); kies(n); }, n === doel ? 'doel' : ''))));

// ---------- Rust ----------
// Het blauw vult het scherm en zakt tot het weer de mat is. Eronder staat je volgende set al klaar.
const Rust = {
  el: null, tik: null,
  over() { return st.bezig && st.bezig.rust ? (st.bezig.rust.tot - Date.now()) / 1000 : 0; },
  toon() {
    this.weg(false);
    const r = st.bezig && st.bezig.rust, ses = document.querySelector('.ses'); if (!r || !ses) return;
    if (this.over() <= 0) { this.klaar(false); return; }
    const kop = [ses.querySelector('.streep'), ses.querySelector('.ses-kop')].map(e => e.cloneNode(true)); // zelfde plek, andere kleur
    kop[0].addEventListener('click', () => overzicht());
    kop[1].querySelectorAll('.bij').forEach(e => e.remove());
    const klok = h('span'), lijf = h('div', { class: 'rust-in' },
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:12px' }, h('h2', { text: r.tekst }), h('button', { class: 'klein', type: 'button', style: 'flex:none', text: 'Klopt niet', onclick: () => this.kloptNiet() })),
      r.tip ? h('p', { text: r.tip }) : null, r.hierna ? h('div', { class: 'rust-hierna' }, h('span', { class: 'niv', text: r.hierna[0] }), h('p', { text: r.hierna[1] })) : null,
      kleintjes(klein('Sla rust over', () => this.klaar(false)), klein('30 tellen erbij', () => { if (!st.bezig.rust) return; st.bezig.rust.tot += 30000; st.bezig.rust.duur += 30; bewaar(); loop(); })));
    ses.classList.add('stilgezet');
    this.el = h('div', { class: 'rust op-blauw', role: 'dialog', 'aria-label': 'Rust' }, kop, lijf, h('p', { class: 'rust-klok', role: 'timer' }, h('small', { class: 'rust-dan', text: r.dan }), klok));
    document.body.append(this.el);
    const hoogte = this.el.clientHeight - ses.querySelector('.matte').clientHeight;
    let onder = false; // is de rand van het blauw al onder de balk met de klok?
    const loop = () => {
      if (!this.el || !st.bezig || !st.bezig.rust) return;
      const o = this.over(), op = Math.max(0, Math.min(1, 1 - o / st.bezig.rust.duur));
      klok.textContent = mmss(Math.ceil(Math.max(0, o)));
      this.el.style.setProperty('--op', op.toFixed(4));
      for (const k of lijf.children) k.classList.toggle('weg-ermee', op * hoogte > k.offsetTop - 6);
      if (!onder && op * hoogte > 4) { onder = true; this.el.classList.add('zakt'); kleurBoven(); }
      if (o <= 0) this.klaar(o > -3);
    };
    loop(); this.tik = setInterval(loop, 100); kleurBoven();
  },
  klaar(luid) { // weer aan de beurt: groen tot je volgende tik
    this.weg(true);
    const ses = document.querySelector('.ses'); if (ses) ses.classList.add('ga');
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
    vel('Even stoppen?', dicht => h('div', { class: 'regels' }, regel('Er doet iets pijn', 'Kijk of je door kunt of moet stoppen', () => { dicht(); pijnVel(d2 => kleintjes(klein('Stop en bewaar', () => { d2(); this.klaar(); }))); }, { klas: 'pijn' }),
      regel('Pauzeer', 'Je gaat later verder waar je was.', () => { dicht(); this.pauze(); }, { kaal: true }),
      regel('Stop en bewaar', st.bezig.soort === 'test' ? 'Wat je deed telt mee. De rest schat Steil voorzichtig in.' : 'Wat je deed telt mee, de rest sla je over.', () => { dicht(); this.klaar(); }, { kaal: true }),
      regel('Gooi weg', 'Alsof deze training er niet was.', () => { dicht(); this.weg(); }, { kaal: true })));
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
function streep(b) {
  const e = h('button', { class: 'streep', type: 'button', onclick: () => overzicht() }, h('span', { class: 'stukken', 'aria-hidden': 'true' }, b.delen.map((d, i) => h('i', { class: i < b.stap ? 'af' : i === b.stap ? 'nu' : '', style: `--m:${deelMin(d, b)}` }))), h('span', { class: 'streep-t' }, h('span'), h('b', { text: 'Overzicht en pauze' })));
  return loopt(e, () => { e.querySelector('.streep-t span').textContent = `klaar rond ${klaarRond(b)}`; const nu = e.querySelector('.nu'); if (nu) nu.style.setProperty('--d', hoever(b, b.delen[b.stap]).toFixed(3)); });
}
const nogMin = (b, deel, min) => Math.max(0, min - Math.floor(duurDeel(b, deel)));
// is de tijd om, dan hoor en zie je dat, net als bij je rust
const wekker = (b, deel, min) => e => { if (nogMin(b, deel, min) > 0 || (b.gemeld || []).includes(deel)) return; b.gemeld = (b.gemeld || []).concat(deel); bewaar(); const ses = e.closest('.ses'); if (ses) ses.classList.add('ga'); Geluid.piep(); Tril.speel(3); };
const klokje = (b, deel, min, tekst, klas = '') => loopt(h('span', { class: klas }), e => { e.textContent = tekst(nogMin(b, deel, min)); });
const erna = (b, voor = 'dan ') => { const d = b.delen[b.stap + 1]; return d ? voor + (d === 'hard' ? 'de moeilijke routes' : d === 'klimtest' ? 'klimmen' : deelNaam(d, b.week).toLowerCase()) : 'einde van je training'; };
const merken = (l, klas = '') => h('ol', { class: `merken ${klas}`, 'aria-hidden': 'true' }, l.map(([kl, t]) => h('li', { class: kl, text: t || '' })));
const opnieuw = () => { bewaar(); ga('sessie'); };

function vSessie() {
  const b = st.bezig; if (!b) return vVandaag();
  const deel = b.delen[b.stap];
  if (!b.tel[deel]) { b.tel[deel] = Date.now(); bewaar(); }
  const o = DELEN[deel](b, deel), v = b.vorig && !b.rust && b.vorig.tekst && b.vorig.tot > Date.now() ? b.vorig : null;
  const net = v ? h('div', { class: 'netgetikt', role: 'status' }, h('span', { text: v.tekst }), h('button', { type: 'button', text: 'Klopt niet', onclick: herstel })) : null;
  if (net) setTimeout(() => net.remove(), 8000);
  const m = h('main', { class: `ses deel-${deel}` }, streep(b), h('header', { class: `ses-kop ${o.lang ? 'lang' : ''}` }, h('h1', { text: o.titel }), o.bij || null, o.hoever ? h('div', { class: 'hoever' }, h('p', { class: o.zacht ? 'zacht' : '' }, o.hoever), o.merken || null) : null),
    h('section', { class: `podium ${o.klas || ''}` }, o.podium, h('span', { class: `gasticker ${o.tijd ? 'smal' : ''}`, 'aria-hidden': 'true', text: o.tijd ? 'Tijd om' : 'Ga!' })), o.mat, net);
  if (o.tijd) { const w = wekker(b, deel, o.tijd); loopt(m.querySelector('.gasticker'), e => { if (e.isConnected) w(e); }, 3000); }
  if (b.rust && Rust.over() > 0) queueMicrotask(() => Rust.toon()); else if (b.rust) { b.rust = null; bewaar(); }
  doof();
  return m;
}

// ---- het overzicht: hoelang nog, wat is klaar en wat komt nog
function overzicht() {
  const b = st.bezig; if (!b) return;
  const p = { week: b.week, half: b.half };
  vel(`Nog ${duurTekst(resterend(b))}`, dicht => {
    const rij = (d, i) => {
      const u = b.kracht[d], nu = i === b.stap, af = i < b.stap;
      const na = b.over.includes(d) && af ? 'overgeslagen' : u && u.sets.length ? u.sets.join(', ') : d === 'hard' && b.routes.length ? `${b.routes.filter(r => r.gehaald).length} van ${b.routes.length} gehaald` : af ? '' : (r => r.sticker || r.na || '')(deelRegel(d, p, b.soort));
      return h('li', { class: af ? 'af' : nu ? 'nu' : 'komt' }, h('span', { text: deelNaam(d, b.week) }), nu ? h('em', {}, link((u && u.sets.length) || (d === 'hard' && b.routes.length) ? 'Stop hiermee' : 'Sla over', () => { dicht(); Rust.weg(true); if (u) u.reserve = u.sets.length ? 'geen' : null; b.vorig = null; Sessie.volgende(!(u && u.sets.length)); })) : af ? h('em', {}, na ? `${na} ` : '', link('Terug', () => { dicht(); Sessie.naar(d); })) : h('em', { text: na }));
    };
    const hard = b.delen.indexOf('hard');
    return [h('p', { class: 'duurtje', text: `Klaar rond ${klaarRond(b)}, begonnen om ${kloktijd(b.begin)}` }), h('ol', { class: 'verloop' }, b.delen.map(rij)),
      kleintjes(klein('Pauze', () => { dicht(); Sessie.pauze(); }), klein('Stoppen', () => { dicht(); Sessie.stoppen(); }), klein('Doet er iets pijn?', () => pijnVel()), hard >= 0 && b.stap > hard ? klein('Nog een route', () => { dicht(); b.meer = true; b.route = null; Sessie.naar('hard'); }) : null)];
  });
}

// ---------- Kracht: één set per scherm ----------
const vorigeKeer = (oef, k) => {
  const s = [...st.sessies].reverse().find(x => x.kracht && x.kracht[oef] && !x.kracht[oef].extra);
  if (!s) return null;
  const u = s.kracht[oef];
  return `Vorige keer ${u.sets.join(', ')}${u.doel && u.doel.kg !== k.kg ? ` met ${u.doel.kg ? getal(u.doel.kg) + ' kilo' : 'eigen gewicht'}` : ''}`;
};
const figuur = (naam, alt, doe) => h('div', { class: 'scene' }, Tekening.film(naam, ''), h('button', { type: 'button', 'aria-label': `Uitleg bij ${alt}`, onclick: doe }, h('span', { class: 'uitlegje', text: 'Uitleg' })));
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
  const kop = { titel: naam, merken: merken([...u.sets.map(x => ['af', x]), ...(nr <= u.aantal ? [['nu']] : []), ...Array(Math.max(0, u.aantal - nr)).fill([''])]) };
  if (nr > u.aantal) return Object.assign(kop, { hoever: 'Klaar', klas: 'tekstvak', podium: h('p', { class: 'groot', text: `Gedaan: ${u.sets.join(', ')}.` }), mat: mat([['Verder', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) });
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
  return Object.assign(kop, { hoever: u.aantal === 1 ? 'Eén set' : `Set ${nr} van ${u.aantal}`, bij: h('button', { class: 'klein bij', type: 'button', text: 'Ander aantal', onclick: ander }),
    podium: [h('div', { class: 'links' }, h('p', { class: `reuze ${n > 9 ? 'twee' : ''}`, text: n }), h('p', { class: 'eenheid' }, h('b', { text: 'keer' }), noot.map(x => h('span', { text: x })))), figuur(beeldVan(oef, k), naam, () => uitlegVel(oef, k, u.aantal))],
    mat: vraag ? mat([['Geen', 'ik was op', () => gedaan(n, 'geen')], ['Nog 1–2', 'net goed', () => gedaan(n, 'paar')], ['Nog 3+', 'ging makkelijk', () => gedaan(n, 'veel')]], 'Klaar? Hoeveel had je er nog gekund?') : mat([['Klaar', laatste ? erna(b) : `dan ${mmss(st.inst.rust)} rust`, () => gedaan(n)]]) });
}

// ---------- Testdag ----------
function maxtest(b, veld, oef) {
  const naam = kortNaam(oef), kies = n => { tik(() => { b.test[veld] = n; }, `${naam}: ${n}`); Sessie.volgende(); };
  return { titel: naam, hoever: 'Doe er zoveel als je netjes kunt', zacht: true, klas: 'maxtest', podium: [h('ul', { class: 'lijstje' }, OEFENINGEN[oef].test.map(x => h('li', { text: x })), OEFENINGEN[oef].kort ? h('li', { text: OEFENINGEN[oef].kort }) : null), figuur(beeldVan(oef), naam, () => uitlegVel(oef))],
    mat: h('footer', { class: 'matte' }, h('p', { class: 'matvraag', text: 'Hoeveel haalde je er?' }), h('div', { class: 'cijfers' }, Array.from({ length: 11 }, (_, i) => cijfer(i, null, () => kies(i))), cijfer(11, '11+', () => cijferVel('Hoeveel haalde je er?', 11, 34, null, kies)))) };
}
const ladderRijen = k => { const r = JSON.parse(JSON.stringify(k.rij)); if (!k.klaar) (r[k.n] = r[k.n] || []).push('nu'); return r; };

const DELEN = {
  warm: b => opwarmen(b, OPWARMEN), warmthuis: b => opwarmen(b, OPWARMEN_THUIS),

  vallen(b) {
    const i = Math.min(2, b.valronde || 0), v = VALLEN[i];
    const door = (keer, ronde) => { tik(() => { b.test.vallen = (b.test.vallen || 0) + keer; b.valronde = ronde; }, ''); if (ronde > 2) Sessie.volgende(); else opnieuw(); };
    return { titel: 'Vallen', hoever: `Ronde ${i + 1} van 3`, merken: merken([0, 1, 2].map(x => [x < i ? 'af' : x === i ? 'nu' : ''])), klas: 'tekstvak',
      podium: [blauw('vallen', 'Zo land je en rol je door'), h('h2', { text: v.t }), h('p', { class: 'zin noot', text: v.s }), h('p', { class: 'let-op', style: 'margin-top:12px', text: 'Armen gekruist voor je borst. Zet nooit een hand achter je neer.' }), i ? null : h('p', { class: 'zin sub', text: 'Vallen hoort erbij. Daarom oefen je het eerst.' }),
        h('div', { class: 'kleintjes', style: 'margin:14px 0 6px;justify-content:flex-start' }, i < 2 ? klein('Zo val je', valVel) : null, i === 2 ? klein('Weer van een meter', () => { b.valronde = 1; opnieuw(); }) : null, i ? klein('Genoeg geoefend', () => { b.vorig = null; Sessie.volgende(); }) : null)],
      mat: mat([[`${v.keer} keer gedaan`, i < 2 ? 'dan de volgende ronde' : erna(b), () => door(v.keer, i + 1)]]) };
  },

  pullmax: b => maxtest(b, 'pull', 'pull'),
  dipmax(b) {
    if (st.dipstation != null) return st.dipstation ? maxtest(b, 'dip', 'dip') : maxtest(b, 'push', 'push');
    const zet = v => () => { st.dipstation = v; opnieuw(); };
    return { titel: 'Is er een dipstation?', lang: true, klas: 'tekstvak', podium: [h('p', { class: 'noot', text: 'Twee vaste stangen naast elkaar, meestal in de trainingsruimte.' }), h('div', { class: 'stangvak', html: Plaat.ding('stangen') })], mat: mat([['Nee', 'dan push-ups', zet(false), 'wit'], ['Ja', 'dan dips', zet(true)]]) };
  },
  splittest(b) {
    const een = b.test._split === 'ja', zet = v => { tik(() => { b.test.split = v; delete b.test._split; }, ''); Sessie.volgende(); };
    return { titel: een ? 'En met je achterste voet op een bankje?' : 'Lukken er 8 split squats per been?', lang: true, klas: 'tekstvak', podium: [blauw(een ? 'split2' : 'split1', 'Split squat'), h('p', { class: 'noot', text: een ? 'Ook 8 per been, zonder te wiebelen.' : 'Achterste voet op de grond. Zak in twee tellen recht naar beneden.' })],
      mat: mat([['Nog niet', een ? 'dan op de grond' : 'dat komt nog', () => zet('stap1'), 'wit'], ['Ja', een ? 'dan op een bankje' : 'alle 8 netjes', () => { if (een) zet('stap2'); else { b.vorig = null; b.test._split = 'ja'; opnieuw(); } }]]) };
  },
  klimtest(b) {
    const rustig = b.check && b.check.kleur === 'oranje';
    if (!b.niv) {
      const begin = () => { b.vorig = null; b.niv = R.niveauBegin(); b.tel.klimtest = Date.now(); opnieuw(); };
      return { titel: 'Je niveau', hoever: 'Zo ontdek je waar je begint', zacht: true, klas: 'tekstvak', podium: [hout('makkelijk', 'Een route met een cijfer erbij'), h('ul', { class: 'lijstje' }, ['Elke route heeft een cijfer: het niveau.', 'Je begint bij 2. De 1 klom je bij het opwarmen.', 'Twee routes gehaald? Dan een niveau hoger.', 'Elke route mag je twee keer proberen. Tik pas daarna.', GEHAALD].map(x => h('li', { text: x }))), rustig ? h('p', { class: 'let-op', style: 'margin-top:12px', text: 'Klim rustig, alleen grote grepen. Stop zodra het gevoelig wordt.' }) : null], mat: mat([['Begin', 'met niveau 2', begin]]) };
    }
    const k = b.niv, x = k.t[k.n] || { ja: 0, nee: 0 }, tijdOm = () => duurDeel(b, 'klimtest') >= 45;
    const waarheen = w => { const q = R.niveauStap(k, w); return q.klaar || tijdOm() ? erna(b) : q.n === k.n ? `dan nog een ${k.n}` : `dan een ${q.n}`; };
    const zet = w => {
      tik(() => { b.niv = R.niveauStap(k, w); if (w !== 'sprong' && tijdOm()) b.niv.klaar = true; }, '');
      const q = b.niv;
      if (q.klaar) { tik0(b, `Je niveau: ${R.niveauUitTest(q.t)}`); Sessie.volgende(); return; }
      if (w !== 'sprong') b.rust = { tot: Date.now() + st.inst.rustRoute * 1000, duur: st.inst.rustRoute, hierna: [q.n, q.n === k.n ? 'Zoek alvast nog een route van dit niveau.' : 'Zoek alvast een route van dit niveau.'], tekst: w === 'ja' ? 'Gehaald' : 'Nog niet', tip: q.n > k.n ? 'Dat waren er twee. Nu een niveau hoger.' : q.n < k.n ? `Nu toch even niveau ${q.n}, dat sloeg je over.` : null, dan: `Rust, dan niveau ${q.n}` };
      opnieuw();
    };
    return { titel: 'Je niveau', hoever: x.ja + x.nee ? 'Klim er nog een' : `Klim een route van ${k.n}`, bij: x.nee || k.terug || k.n >= 10 ? null : h('button', { class: 'klein bij', type: 'button', text: 'Te makkelijk', onclick: () => zet('sprong') }), klas: 'op-hout',
      podium: [h('div', { class: 'links' }, h('p', { class: 'voorzet', text: 'niveau' }), h('p', { class: `reuze ${k.n > 9 ? 'twee' : ''}`, text: k.n }), h('p', { class: 'eenheid' }, h('b', { text: x.ja ? 'nog 1 nodig' : '2 nodig' }), h('span', {}, klokje(b, 'klimtest', 45, m => (m ? `nog ${m} min` : 'Tijd om: dit is je laatste'))))), h('div', { class: 'ladvak', html: Plaat.ladder(ladderRijen(k), k.n) })],
      mat: mat([['Nog niet', waarheen('nee'), () => zet('nee'), 'wit'], ['Gehaald', waarheen('ja'), () => zet('ja'), 'mint']]) };
  },

  pull: setjes, dip: setjes, push: setjes, split: setjes, pushextra: setjes,

  techniek(b) {
    const t = thema(b.week), n = R.techniekNiveau(st), tot = st.klimniveau || 1;
    return { titel: t.titel, lang: true, hoever: klokje(b, 'techniek', 15, m => (m ? `nog ${m} min` : 'Ga door als je zover bent')), tijd: 15, klas: 'tekstvak',
      podium: [themaFilm(b.week), h('p', { class: 'groot', text: t.doe }), t.extra ? h('p', { class: 'sub', style: 'margin-top:4px', text: t.extra }) : null, t.letop ? h('p', { class: 'let-op', style: 'margin-top:8px', text: t.letop }) : null, goedAls(b.week), h('p', { class: 'zin', text: `Klim makkelijke routes, elk twee keer. Vijf is mooi, minder mag. Niveau ${n}${n < tot ? ` of ${tot}` : ''}, ${b.week === 5 ? 'op een wand die iets overhangt' : 'op een rechte wand'}.` })],
      mat: mat([['Klaar', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) };
  },

  // ---- moeilijke routes: het scherm is de route, je tikt na elke poging
  hard(b) {
    const o = R.routes(st, { half: b.half, week: b.week }), rustig = b.check && b.check.kleur === 'oranje', min = b.half ? 20 : 40, n = R.zwaarNiveau(st, b.check);
    const kies = () => ({ niveau: n, wand: rustig ? 'recht' : R.volgendeWand(o.wanden, b.routes.map(r => r.wand)), pogingen: 0 });
    if (b.routes.length >= o.aantal && !b.meer && !b.route) { // hier kom je alleen als je teruggaat
      return { titel: 'Moeilijke routes', lang: true, hoever: `${b.routes.filter(r => r.gehaald).length} van ${b.routes.length} gehaald`, klas: 'tekstvak', podium: [h('ul', { class: 'delen' }, b.routes.map(r => h('li', {}, h('span', { text: `Niveau ${r.niveau}, ${WANDNAAM[r.wand]}` }), h('b', { text: r.gehaald ? 'gehaald' : 'nog niet' })))), h('div', { class: 'kleintjes', style: 'margin-top:16px;justify-content:flex-start' }, klein('Nog een route', () => { b.meer = true; opnieuw(); }))], mat: mat([['Verder', erna(b), () => Sessie.volgende()]]) };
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
      if (dicht && (b.routes.length >= o.aantal || tijdOm())) { b.meer = false; Sessie.volgende(); return; }
      if (dicht) { b.meer = false; b.route = kies(); }
      const w = b.route;
      b.rust = Object.assign({ tot: Date.now() + st.inst.rustRoute * 1000, duur: st.inst.rustRoute }, dicht ? { hierna: [w.niveau, `${rustig ? 'Rechte wand, met grote grepen.' : WANDZIN[w.wand]} Zoek hem alvast.`], tekst: gehaald ? 'Gehaald!' : `Route ${nr}: nog niet`, dan: `Rust, dan route ${nr + 1}` } : { tekst: `Poging ${w.pogingen}: nog niet`, tip: `Tip: ${TIPS[w.pogingen].charAt(0).toLowerCase()}${TIPS[w.pogingen].slice(1)}`, dan: `Rust, dan poging ${w.pogingen + 1} van ${o.pogingen}` });
      opnieuw();
    };
    const laat = () => { // deze route laat je voor wat hij is
      tik(() => { if (r.pogingen) b.routes.push({ niveau: r.niveau, wand: r.wand, pogingen: r.pogingen, gehaald: false }); b.route = null; }, r.pogingen ? `Route ${nr}: nog niet` : '');
      if (b.routes.length >= o.aantal || tijdOm()) { b.meer = false; Sessie.volgende(); } else opnieuw();
    };
    const eersteKeer = !st.sessies.some(s => (s.routes || []).length && s.soort !== 'test') && nr === 1 && r.pogingen === 0;
    return { titel: b.meer || nr > o.aantal ? `Route ${nr}` : `Route ${nr} van ${o.aantal}`, hoever: `Poging ${r.pogingen + 1} van ${o.pogingen}`, merken: merken(Array.from({ length: o.pogingen }, (_, i) => [i < r.pogingen ? 'mis' : i === r.pogingen ? 'nu' : '']), 'vijf'), bij: h('button', { class: 'klein bij', type: 'button', text: 'Wijzig', onclick: () => routeVel(b, r) }),
      podium: [h('div', { html: Plaat.wandsoort(r.wand, { alt: `Een wand: ${WANDNAAM[r.wand]}` }) }), h('div', { class: 'links' }, h('p', { class: 'voorzet', text: 'niveau' }), h('p', { class: `reuze ${r.niveau > 9 ? 'twee' : ''}`, text: r.niveau }),
        h('div', { class: 'eenheid' }, h('b', { text: WANDNAAM[r.wand] }), klokje(b, 'hard', min, m => (m > 8 ? `nog ${m} min` : m ? `nog ${m} min: je laatste route` : `De ${min} minuten zijn om`)), rustig ? h('span', { text: 'Alleen grote grepen, niet boven je niveau.' }) : eersteKeer ? h('span', { text: 'Tik na elke poging. Moeilijk is de bedoeling.' }) : r.pogingen === 0 ? h('span', { text: r.wand === 'steil' ? TIPS[0] : 'Wijs eerst aan waar elke voet komt.' }) : null, tijdOm() || r.pogingen ? klein(tijdOm() || (nr >= o.aantal && !b.meer) ? 'Genoeg geklommen' : 'Laat deze route', laat) : null))],
      mat: mat([['Nog niet', r.pogingen + 1 >= o.pogingen ? (nr >= o.aantal && !b.meer ? erna(b) : 'dan een andere route') : `dan ${mmss(st.inst.rustRoute)} rust`, () => klaar(false), 'wit'], ['Gehaald', nr >= o.aantal && !b.meer ? erna(b) : `dan route ${nr + 1}`, () => klaar(true), 'mint']]) };
  },

  vrij(b) {
    const t = b.telling = b.telling || {}, min = b.soort === 'kort' ? 25 : 60, rustig = b.check && b.check.kleur === 'oranje', som = Object.values(t).reduce((s, x) => s + x.ja, 0);
    return { titel: b.soort === 'kort' ? 'Klimmen' : 'Klim waar je zin in hebt', lang: b.soort !== 'kort', hoever: klokje(b, 'vrij', min, m => (m ? `nog ${m} min` : 'Ga door als je zover bent')), tijd: min, klas: 'tekstvak',
      podium: [rustig ? h('p', { class: 'let-op', text: 'Grote grepen, rechte wanden, niets boven je niveau.' }) : null, h('p', { class: 'groot', style: 'margin-top:8px', text: 'Route gehaald? Tik het niveau aan.' }), h('p', { class: 'sub', text: 'Bijhouden mag, hoeft niet.' }),
        h('div', { class: 'tien' }, Array.from({ length: 10 }, (_, i) => i + 1).map(n => h('button', { type: 'button', 'aria-label': `Niveau ${n} gehaald${t[n] ? `, ${t[n].ja} keer` : ''}`, onclick: () => { tik(() => { t[n] = t[n] || { ja: 0, nee: 0 }; t[n].ja++; }, `Niveau ${n} gehaald`); Tril.speel(); opnieuw(); doofTot = 0; } }, String(n), t[n] ? h('i', { text: t[n].ja }) : null))), som ? h('p', { class: 'zin noot', text: `${som} ${som === 1 ? 'route' : 'routes'} gehaald.` }) : null],
      mat: mat([['Klaar', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) };
  },
};
const tik0 = (b, tekst) => { if (b.vorig) b.vorig.tekst = tekst; };
const opwarmen = (b, lijst) => ({ titel: 'Opwarmen', hoever: lijst === OPWARMEN ? 'Acht korte oefeningen, 10 minuten' : 'Vijf korte oefeningen, 5 minuten', zacht: true, klas: 'rolt', podium: acht(lijst), mat: mat([['Warm, verder', erna(b), () => { b.vorig = null; Sessie.volgende(); }]]) });
const WANDNAAM = { steil: 'overhang', recht: 'recht', slab: 'slab' };
const WANDZIN = { steil: 'Overhang, met grote grepen.', recht: 'Rechte wand. Let op je voeten.', slab: 'Slab. Let op je voeten.' };
const WANDUITLEG = { steil: 'De wand hangt naar je toe.', recht: 'De wand staat rechtop.', slab: 'De wand ligt van je af.' };
function routeVel(b, r) { // een ander niveau of een andere wand
  let niveau = r.niveau, wand = r.wand;
  vel('Andere route', dicht => {
    const uit = h('p', { class: 'sub', text: WANDUITLEG[wand] }), druk = (l, e) => l.forEach(x => x.setAttribute('aria-pressed', x === e ? 'true' : 'false'));
    const nivs = Array.from({ length: 10 }, (_, i) => i + 1).map(n => h('button', { type: 'button', 'aria-label': `Niveau ${n}`, 'aria-pressed': n === niveau ? 'true' : 'false', onclick: e => { niveau = n; druk(nivs, e.currentTarget); } }, String(n)));
    const wanden = ['recht', 'steil', 'slab'].map(w => h('button', { type: 'button', 'aria-pressed': w === wand ? 'true' : 'false', onclick: e => { wand = w; uit.textContent = WANDUITLEG[w]; druk(wanden, e.currentTarget); } }, h('span', { 'aria-hidden': 'true', html: Plaat.wandsoort(w, { klas: 'x', vb: '92 46 188 176' }) }), h('b', { text: hoofd(WANDNAAM[w]) })));
    return [h('h3', { style: 'margin-top:4px', text: 'Niveau' }), h('div', { class: 'tien' }, nivs), h('h3', { text: 'Wand' }), h('div', { class: 'wandkeus' }, wanden), uit, r.pogingen ? h('p', { class: 'sub', text: `Je huidige route telt als nog niet gehaald, na ${r.pogingen} ${r.pogingen === 1 ? 'poging' : 'pogingen'}.` }) : null,
      grijp('Deze route', null, () => { dicht(); if (r.pogingen && (niveau !== r.niveau || wand !== r.wand)) { b.routes.push({ niveau: r.niveau, wand: r.wand, pogingen: r.pogingen, gehaald: false }); b.route = { niveau, wand, pogingen: 0 }; } else Object.assign(r, { niveau, wand }); b.vorig = null; opnieuw(); })];
  });
}

// ---------- Klaar ----------
function vKlaar(id) {
  const s = st.sessies.find(x => x.id === id); if (!s) return vVandaag();
  const volg = R.volgende(st, s.datum), test = s.soort === 'test', k = st.kracht, tests = st.sessies.filter(x => x.soort === 'test'), eerste = test && tests.length === 1, week = Math.max(1, volg ? volg.plan.week : 1);
  const alles = (s.routes || []).length, [kop, sub] = eindKop((s.routes || []).filter(r => r.gehaald).length, alles);
  const oefs = ['pull', st.dipstation === false ? 'push' : 'dip', 'split'], pull = k.pull, pn = R.aantalSets('pull', pull, week);
  const beeld = Plaat.klim({ week: Math.max(1, s.week), gedaan: gedaan().slice(0, -1), nieuw: s.soort });
  doof();
  const slot = [volg ? h('p', { class: 'zin noot', text: `${hoofd(wanneer(volg.dag))} weer: ${SOORTEN[volg.plan.soort].kort}.` }) : null, grijp('Klaar', null, () => { Sessie.vorige = null; ga('vandaag'); }), Sessie.vorige ? kleintjes(klein('Laatste tik klopt niet', () => Sessie.kloptNiet())) : null];
  if (test) {
    const zak = oefs.some(o => k[o].modus === 'zakken');
    return h('main', { class: 'dag klaar' }, held({ titel: eerste ? ['Je schema', 'is klaar'] : ['Testdag', 'klaar'], sub: eerste ? 'Je eerste greep zit op de wand. Elke training komt er een bij.' : 'Er zit een nieuwe greep op je wand.', beeld, tand: false }), h('div', { class: 'blad' },
      h('p', { class: 'groot', text: niveauKop(st.klimniveau) }), h('p', { class: 'sub', style: 'margin-top:4px', text: niveauWaarom(s.test && s.test.klim, st.klimniveau) }),
      h('h2', { style: 'margin-top:18px', text: volg ? `${hoofd(wanneer(volg.dag))} begin je met` : 'Hiermee ga je verder' }),
      h('ul', { class: 'delen' }, oefs.map(o => [setsRij(o, k[o], R.aantalSets(o, k[o], week), setsBij(o, k[o])), o === 'dip' && R.pushErbij(k.dip) ? setsRij('push', k.push, R.pushErbij(k.dip), 'na de dips, tot je meer dips haalt') : null]), h('li', {}, h('span', { text: `${R.routes(st, {}).aantal} moeilijke routes` }), h('em', { text: `niveau ${R.zwaarNiveau(st)}` }))),
      eerste && pn > 1 ? h('p', { class: 'zin sub', text: `${setsKort(pull, pn)}: ${setsUitleg(pull, pn).charAt(0).toLowerCase()}${setsUitleg(pull, pn).slice(1)}${pull.modus === 'zakken' ? '' : ' Per set minder dan je kunt, samen meer.'}` }) : null,
      eerste && zak ? h('p', { class: 'zin sub', text: 'Alleen omlaag: spring omhoog en zak in vier tellen. Zo bouw je de kracht op.' }) : null, slot.slice(1)));
  }
  return h('main', { class: 'dag klaar' }, held({ titel: kop.split(kop.includes(' van ') ? / (?=routes)/ : / (?=\S+$)/), sub: 'Er zit een nieuwe greep op je wand.', beeld, tand: false }), h('div', { class: 'blad' }, sub ? h('p', { class: 'noot', text: sub }) : null,
    s.nieuws && s.nieuws.length ? [h('h2', { style: 'margin-top:14px', text: 'Volgende keer' }), nieuwsLijst(s.nieuws, s.week, week)] : null, slot));
}
