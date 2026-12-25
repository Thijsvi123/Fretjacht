// ---------- Stoplicht vooraf ----------
function vCheck(soort) {
  const waar = new Set();
  const start = check => Sessie.begin(soort, check);
  const vak = h('div', { class: 'check-vervolg' });
  const kies = kleur => {
    vak.replaceChildren();
    if (kleur === 'groen') { start({ kleur }); return; }
    const chips = h('div', { class: 'chips' }, Object.entries(PLEKKEN).map(([k, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: e => { waar.has(k) ? waar.delete(k) : waar.add(k); e.currentTarget.setAttribute('aria-pressed', waar.has(k)); fout.textContent = ''; } }, n)));
    const fout = h('p', { class: 'fout', 'aria-live': 'polite' });
    const door = () => {
      if (!waar.size) { fout.textContent = 'Kies eerst waar je het voelt.'; return; }
      const c = { kleur, waar: [...waar] };
      if (kleur === 'rood') { st.blok = { sinds: vandaag(), waar: c.waar }; bewaar(); ga('vandaag'); } else start(c);
    };
    vak.append(h('h2', { text: 'Waar voel je het?' }), chips, h('p', { class: 'sub', text: STOPLICHT[kleur].doen }), fout, knop(kleur === 'rood' ? 'Vandaag niet klimmen' : 'Start rustig', door, 'groot'));
    vak.scrollIntoView({ behavior: Tekening.rustig() ? 'auto' : 'smooth', block: 'end' });
  };
  const rij = k => h('button', { type: 'button', class: `stop ${k}`, onclick: e => { document.querySelectorAll('.stop').forEach(x => x.setAttribute('aria-pressed', x === e.currentTarget)); kies(k); }, 'aria-pressed': 'false' }, h('i', { 'aria-hidden': 'true' }), h('span', {}, h('b', { text: STOPLICHT[k].naam }), h('small', { text: STOPLICHT[k].wat })));
  return h('main', { class: 'check' }, h('header', { class: 'kop-terug' }, h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Terug', onclick: () => ga('vandaag') }, icoon('terug'))),
    h('h1', { text: 'Hoe voelen je vingers, ellebogen en schouders?' }), h('div', { class: 'stoplicht' }, rij('groen'), rij('oranje'), rij('rood')), vak);
}

// ---------- Rust tussen sets ----------
const Rust = {
  el: null, tik: null, af: false,
  start(sec, wat, na) { st.bezig.rust = { tot: Date.now() + sec * 1000, duur: sec, wat, na }; bewaar(); this.toon(); },
  over() { return st.bezig && st.bezig.rust ? (st.bezig.rust.tot - Date.now()) / 1000 : 0; },
  toon() {
    this.weg(false);
    const r = st.bezig && st.bezig.rust; if (!r) return;
    if (this.over() <= 0) { st.bezig.rust = null; bewaar(); return; }
    this.af = false;
    const cijfer = h('div', { class: 'rust-tijd', role: 'timer' }), vulling = h('div', { class: 'rust-vul' });
    document.body.dataset.rust = '1';
    this.el = h('div', { class: 'rust', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Rust' }, vulling, h('div', { class: 'rust-in' }, h('p', { class: 'rust-kop', text: 'Rust' }), cijfer, h('p', { class: 'rust-wat', text: r.wat }),
      h('div', { class: 'rust-knoppen' }, h('button', { type: 'button', class: 'knop rand', text: '+30 s', onclick: () => { if (!st.bezig.rust) return; st.bezig.rust.tot += 30000; st.bezig.rust.duur += 30; bewaar(); loop(); } }), h('button', { type: 'button', class: 'knop rand', text: 'Sla over', onclick: () => this.weg(true) }))));
    document.body.append(this.el);
    const loop = () => {
      if (!this.el || this.af || !st.bezig || !st.bezig.rust) return;
      const o = this.over();
      cijfer.textContent = mmss(Math.ceil(Math.max(0, o)));
      vulling.style.transform = `scaleY(${Math.max(0, Math.min(1, 1 - o / st.bezig.rust.duur))})`;
      if (o <= 0 && !this.af) {
        this.af = true; Geluid.piep(); Tril.speel(3); this.el.classList.add('af'); cijfer.textContent = 'Ga'; this.el.querySelector('.rust-kop').textContent = 'Je kunt weer'; this.el.querySelector('.rust-wat').textContent = r.na || '';
        this.el.querySelector('.rust-knoppen').remove();
        this.el.addEventListener('click', () => this.weg(true)); // tikken mag, anders gaat hij vanzelf weg
        setTimeout(() => this.weg(true), o < -3 ? 0 : 2600);
      }
    };
    loop(); this.tik = setInterval(loop, 200);
  },
  weg(wis) { clearInterval(this.tik); delete document.body.dataset.rust; if (this.el) this.el.remove(); this.el = null; if (wis && st.bezig) { st.bezig.rust = null; bewaar(); } },
};

// ---------- Een training ----------
const Sessie = {
  begin(soort, check) {
    const dag = vandaag(), p = R.plan(st, dag), { delen, extra } = delenVan(soort, { check, half: p.half, open: p.open });
    st.bezig = { id: Date.now().toString(36), datum: dag, soort, week: p.week, half: p.half, check, delen, stap: 0, begin: Date.now(), warm: [], techniek: [0, 0, 0, 0, 0], test: {}, kracht: {}, routes: [], route: null, over: [], tel: {}, rust: null, extra };
    bewaar(); Geluid.wek(); Scherm.aan(); ga('sessie');
  },
  volgende(over) {
    const b = st.bezig; if (!b) return;
    const d = b.delen[b.stap];
    b.over = b.over.filter(x => x !== d).concat(over ? [d] : []); // ging je terug en deed je het toch, dan is het niet meer overgeslagen
    b.stap++;
    bewaar();
    if (b.stap >= b.delen.length) this.klaar(); else ga('sessie');
  },
  terug() { const b = st.bezig; if (b && b.stap > 0) { b.stap--; bewaar(); ga('sessie'); } },
  klaar() {
    const b = st.bezig; if (!b) return;
    Rust.weg(true); Scherm.uit();
    if (b.test.klim) b.test.klim = schoon(b.test.klim);
    if (b.telling) b.telling = schoon(b.telling);
    delete b.test._split;
    for (let i = b.stap; i < b.delen.length; i++) if (!b.over.includes(b.delen[i]) && !(b.kracht[b.delen[i]] && b.kracht[b.delen[i]].sets.length)) b.over.push(b.delen[i]);
    const s = { id: b.id, datum: b.datum, soort: b.soort, week: b.week, half: b.half, check: b.check, begin: b.begin, eind: Date.now(), over: b.over, kracht: {}, routes: b.routes.slice() };
    if (b.route && b.route.pogingen > 0) s.routes.push(Object.assign({}, b.route, { gehaald: false }));
    for (const [k, u] of Object.entries(b.kracht)) if (u.sets.length) s.kracht[k] = u;
    if (b.soort === 'test') { s.test = b.test; s.routes = tellingNaarRoutes(b.test.klim); if (!s.routes.length) delete s.test.klim; }
    if (b.telling) s.routes = s.routes.concat(tellingNaarRoutes(b.telling));
    const iets = s.routes.length || Object.keys(s.kracht).length || (s.test && Object.keys(s.test).length) || b.stap > 1;
    if (!iets) { st.bezig = null; bewaar(); ga('vandaag'); meld('Niets bewaard, want je was nog niet begonnen.'); return; }
    const uit = R.rondAf(st, s, vandaag());
    Opslag.st = st = uit.st;
    st.sessies.find(x => x.id === s.id).nieuws = uit.nieuws;
    if (st.dagen[s.datum]) delete st.dagen[s.datum];
    bewaar(); ga('klaar', s.id);
  },
  weg() { vel('Deze training weggooien?', h('p', { text: 'Wat je vandaag hebt ingevuld, gaat verloren.' }), dicht => knop('Gooi weg', () => { dicht(); Rust.weg(true); Scherm.uit(); st.bezig = null; bewaar(); ga('vandaag'); }, 'groot gevaar'), dicht => knop('Toch bewaren', dicht, 'groot rand')); },
  stoppen() {
    vel('Even stoppen?', dicht => h('button', { class: 'keuze', type: 'button', onclick: () => { dicht(); Scherm.uit(); ga('vandaag'); } }, h('b', { text: 'Pauzeer' }), h('span', { text: 'Je gaat later verder waar je was.' })),
      dicht => h('button', { class: 'keuze', type: 'button', onclick: () => { dicht(); this.klaar(); } }, h('b', { text: 'Stop en bewaar' }), h('span', { text: st.bezig.soort === 'test' ? 'Wat je deed telt mee. De rest schat de app voorzichtig in.' : 'Wat je deed telt mee, de rest sla je over.' })),
      dicht => h('button', { class: 'keuze', type: 'button', onclick: () => { dicht(); this.weg(); } }, h('b', { text: 'Gooi weg' }), h('span', { text: 'Alsof deze training er niet was.' })));
  },
};
const tellingNaarRoutes = t => Object.entries(t || {}).flatMap(([n, x]) => [...Array(x.ja).fill(true), ...Array(x.nee).fill(false)].map(g => ({ niveau: +n, gehaald: g })));

function vSessie() {
  const b = st.bezig; if (!b) return vVandaag();
  const deel = b.delen[b.stap], f = DELEN[deel];
  if (!b.tel[deel]) { b.tel[deel] = Date.now(); bewaar(); }
  const kop = h('header', { class: 'ses-kop' },
    h('div', { class: 'ses-rij' }, h('button', { class: 'rondknop', type: 'button', 'aria-label': b.stap ? 'Vorig onderdeel' : 'Terug', onclick: () => (b.stap ? Sessie.terug() : Sessie.stoppen()) }, icoon('terug')), h('span', { text: `${b.stap + 1} van ${b.delen.length}` }), h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Stoppen', onclick: () => Sessie.stoppen() }, icoon('sluit'))),
    h('div', { class: 'streepjes', 'aria-hidden': 'true' }, b.delen.map((d, i) => h('i', { class: i < b.stap ? 'af' : i === b.stap ? 'nu' : '' }))));
  const m = h('main', { class: `sessie deel-${deel}` }, kop, f(b, deel));
  // de links horen bij de knop onderaan, zodat ze samen boven de rand van het scherm blijven staan
  const v = m.querySelector('.ses-in > .voet'), l = v && v.nextElementSibling;
  if (l && l.classList.contains('linkjes')) v.append(l);
  if (b.rust && Rust.over() > 0) setTimeout(() => Rust.toon()); else if (b.rust) { b.rust = null; bewaar(); }
  return m;
}
const opnieuw = () => { bewaar(); const y = scrollY; teken(); scrollTo(0, y); };
const voet = (...k) => h('footer', { class: 'voet' }, k);
const slaOver = () => linkje('Sla over', () => Sessie.volgende(true));

// aftelklok van een onderdeel (15 min techniek, 40 min moeilijk)
function klokje(b, deel, min) {
  const e = h('span', { class: 'klokje' });
  const loop = () => { if (e.isConnected === false && e.dataset.aan) return; e.dataset.aan = '1'; const o = min - Math.floor((Date.now() - b.tel[deel]) / 60000); e.textContent = o > 0 ? `nog ${o} min` : 'tijd zit erop'; e.classList.toggle('om', o <= 0); setTimeout(loop, 5000); };
  loop(); return e;
}
// een getal met min en plus
function teller(waarde, zet, o = {}) {
  const uit = h('output', { class: 'getal', 'aria-live': 'polite', text: getal(waarde) });
  const stap = d => { waarde = Math.max(o.min || 0, Math.min(o.max || 99, waarde + d)); uit.textContent = getal(waarde); zet(waarde); Tril.speel(); };
  return h('div', { class: 'teller' }, h('button', { type: 'button', 'aria-label': 'Minder', onclick: () => stap(-1) }, '−'), uit, h('button', { type: 'button', 'aria-label': 'Meer', onclick: () => stap(1) }, '+'));
}
const uitlegVel = (oef, k) => {
  const O = OEFENINGEN[oef], z = k && k.modus === 'zakken' && O.zakken;
  vel(z ? z.naam : O.naam, Tekening.film(beeldVan(oef, k), `Zo doe je ${O.naam}`), h('ol', { class: 'stappen' }, (z ? z.doe : O.doe).map(x => h('li', { text: x }))), h('p', { class: 'let-op', text: O.letop }));
};
const themaFilm = week => Tekening.film('t' + themaNr(week), `Tekening bij ${thema(week).titel.toLowerCase()}`);
const themaVel = week => { const t = thema(week); vel(t.titel, themaFilm(week), h('p', { class: 'groot-tekst', text: t.doe }), h('p', { class: 'goed', text: `Goed als: ${t.goed.charAt(0).toLowerCase() + t.goed.slice(1)}` }), h('p', { class: 'sub', text: `Het thema van week ${themaNr(week)}.` })); };
const vorigeKeer = (oef, k) => {
  const s = [...st.sessies].reverse().find(x => x.kracht && x.kracht[oef] && !x.kracht[oef].extra);
  if (!s) return null;
  const u = s.kracht[oef];
  return `Vorige keer ${u.sets.join(', ')}${u.doel && u.doel.kg !== k.kg ? ` met ${u.doel.kg ? getal(u.doel.kg) + ' kilo' : 'eigen gewicht'}` : ''}`;
};

function setjes(b, deel) {
  const extra = deel === 'pushextra', oef = extra ? 'push' : deel, sleutel = extra ? 'pushextra' : oef;
  let u = b.kracht[sleutel];
  if (!u) {
    const doel = JSON.parse(JSON.stringify(st.kracht[oef]));
    u = b.kracht[sleutel] = { sets: [], aantal: extra ? b.extra : R.aantalSets(oef, doel, b.week, { soort: b.soort, half: b.half }), doel, reserve: null };
    if (extra) u.extra = true;
    bewaar();
  }
  const k = u.doel, O = OEFENINGEN[oef], perBeen = oef === 'split';
  const naam = modusNaam(oef, k), onder = perBeen ? hoofd(O.stappen[k.modus].kort) : k.modus === 'zakken' ? 'In vier tellen naar beneden' : null;
  if (u.sets.length >= u.aantal) {
    if (u.reserve == null && !extra) {
      const kies = r => { u.reserve = r; Sessie.volgende(); };
      return h('div', { class: 'ses-in vraag' }, h('h1', { text: 'Hoeveel had je er nog gekund?' }), h('p', { class: 'sub', text: `Na je laatste set ${O.naam.toLowerCase()}. Hiermee kiest de app je volgende doel.` }),
        h('div', { class: 'keuzes' }, [['geen', 'Geen, ik was op'], ['paar', '1 of 2'], ['veel', '3 of meer']].map(([r, t]) => h('button', { type: 'button', class: 'keuze-groot', onclick: () => kies(r), text: t }))),
        h('div', { class: 'linkjes' }, linkje('Laatste set aanpassen', () => { u.sets.pop(); opnieuw(); })));
    }
    return h('div', { class: 'ses-in' }, h('h1', { text: naam }), h('p', { class: 'sub', text: `Gedaan: ${u.sets.join(', ')}.` }), voet(knop('Verder', () => Sessie.volgende(), 'groot')), h('div', { class: 'linkjes' }, linkje('Laatste set aanpassen', () => { u.sets.pop(); u.reserve = null; opnieuw(); })));
  }
  let n = k.herh;
  const nr = u.sets.length + 1, rust = st.inst.rust, laatste = nr >= u.aantal;
  const klaar = () => {
    Geluid.wek(); u.sets.push(n); bewaar();
    if (laatste && !extra && u.sets.some(x => x < k.herh)) u.reserve = 'geen'; // niet gehaald: dan hoef je niets te kiezen
    if (laatste) { if (extra || u.reserve) Sessie.volgende(); else opnieuw(); } else { opnieuw(); Rust.start(rust, `Daarna set ${nr + 1} van ${u.aantal}`, `Set ${nr + 1} van ${u.aantal}`); }
  };
  return h('div', { class: 'ses-in' },
    h('button', { class: 'filmknop', type: 'button', 'aria-label': `Uitleg bij ${naam}`, onclick: () => uitlegVel(oef, k) }, Tekening.film(beeldVan(oef, k), naam), h('span', { class: 'filmknop-i' }, icoon('uitleg'))),
    h('h1', { text: naam }), onder ? h('p', { class: 'sub', text: onder + (k.kg ? `, ${perBeen ? '2 × ' : '+'}${getal(k.kg)} kilo` : '') }) : k.kg ? h('p', { class: 'sub', text: `Met ${getal(k.kg)} kilo extra` }) : null,
    h('p', { class: 'setnr' }, h('b', { text: `Set ${nr} van ${u.aantal}` }), h('span', { text: `doel ${k.herh}${perBeen ? ' per been' : ''}` })),
    teller(n, v => { n = v; }), h('p', { class: 'vorige', text: (u.sets.length ? `Deze training ${u.sets.join(', ')}` : vorigeKeer(oef, k)) || ' ' }),
    voet(knop(laatste ? 'Klaar' : `Klaar, rust ${mmss(rust)}`, klaar, 'groot')),
    h('div', { class: 'linkjes' }, u.sets.length ? linkje('Vorige set aanpassen', () => { u.sets.pop(); opnieuw(); }) : null, u.sets.length ? linkje('Stop deze oefening', () => { u.reserve = 'geen'; Sessie.volgende(); }) : slaOver()));
}

// routes tellen per niveau: voor de testdag en vrij klimmen
function tellijst(bron, na) {
  const t = bron, rij = n => {
    const x = t[n] = t[n] || { ja: 0, nee: 0 };
    const doe = w => e => { x[w]++; (t._ = t._ || []).push([n, w]); e.currentTarget.querySelector('b').textContent = x[w]; e.currentTarget.classList.add('vol'); Tril.speel(); na(); };
    const kn = (w, naam) => h('button', { type: 'button', class: `tel ${w}${x[w] ? ' vol' : ''}`, 'aria-label': `Niveau ${n} ${naam}`, onclick: doe(w) }, icoon(w === 'ja' ? 'vink' : 'sluit'), h('b', { text: x[w] || '' }));
    return h('li', {}, h('span', { class: 'niv', text: n }), h('small', { text: R.NIVEAUS[n] }), kn('nee', 'niet gehaald'), kn('ja', 'gehaald'));
  };
  const l = h('ul', { class: 'niveaus' }, Object.keys(R.NIVEAUS).map(n => rij(+n)));
  const ongedaan = linkje('Laatste tik ongedaan maken', () => { const z = (t._ || []).pop(); if (!z) return; t[z[0]][z[1]]--; opnieuw(); });
  return [l, h('div', { class: 'linkjes' }, ongedaan)];
}
const TELWOORD = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht'];
const schoon = t => { const o = {}; for (const n of Object.keys(R.NIVEAUS)) if (t && t[n] && (t[n].ja || t[n].nee)) o[n] = { ja: t[n].ja, nee: t[n].nee }; return o; };

const DELEN = {
  warm: (b, deel) => opwarmen(b, OPWARMEN, 'Tien minuten, van rustig naar warm.'),
  warmthuis: b => opwarmen(b, OPWARMEN_THUIS, 'Vijf minuten is genoeg.'),

  vallen(b) {
    const n = b.test.vallen || 0, fase = VALLEN.find(v => n < v.tot) || VALLEN[2], klaar = n >= 10;
    return h('div', { class: 'ses-in' }, h('button', { class: 'filmknop', type: 'button', 'aria-label': 'Uitleg bij vallen', onclick: () => vel('Zo val je', h('ul', { class: 'stappen' }, VALREGELS.map(x => h('li', { text: x })))) }, Tekening.film('vallen', 'Zo land je en rol je door'), h('span', { class: 'filmknop-i' }, icoon('uitleg'))),
      h('h1', { text: klaar ? 'Vallen zit erin' : fase.t }), h('p', { class: 'sub', text: klaar ? 'Land op twee voeten, zak door en rol door op je rug. Armen gekruist.' : fase.s }), h('p', { class: 'grootgetal' }, h('b', { text: n }), h('span', { text: 'van 10' })),
      voet(klaar ? knop('Verder', () => Sessie.volgende(), 'groot') : knop('Gevallen', () => { b.test.vallen = n + 1; Tril.speel(); opnieuw(); }, 'groot')), klaar ? null : h('div', { class: 'linkjes' }, linkje('Genoeg geoefend', () => Sessie.volgende())));
  },

  pullmax: b => maxtest(b, 'pull', 'pull', 'Hoeveel nette pull-ups haal je?', 'Eén set. Begin met gestrekte armen, kin boven de stang, en stop als het niet meer netjes gaat. Nul mag ook.', 3),
  dipmax(b) {
    if (st.dipstation == null) return h('div', { class: 'ses-in vraag' }, h('h1', { text: 'Is er een dipstation?' }), h('p', { class: 'sub', text: 'Twee vaste stangen naast elkaar, meestal in de trainingsruimte.' }), h('div', { class: 'keuzes' }, h('button', { type: 'button', class: 'keuze-groot', text: 'Ja', onclick: () => { st.dipstation = true; opnieuw(); } }), h('button', { type: 'button', class: 'keuze-groot', text: 'Nee, dan push-ups', onclick: () => { st.dipstation = false; opnieuw(); } })), h('div', { class: 'linkjes' }, slaOver()));
    return st.dipstation ? maxtest(b, 'dip', 'dip', 'Hoeveel nette dips haal je?', 'Eén set. Zak tot je bovenarmen ongeveer evenwijdig aan de grond zijn. Nul mag ook.', 3) : maxtest(b, 'push', 'push', 'Hoeveel push-ups met je voeten omhoog?', 'Eén set, voeten op een bankje. Stop als het niet meer netjes gaat.', 12);
  },
  splittest(b) {
    const een = b.test._split === 'ja', zet = v => { if (v) b.test.split = v; delete b.test._split; Sessie.volgende(); };
    return h('div', { class: 'ses-in vraag' }, Tekening.film(een ? 'split2' : 'split1', 'Split squat'), h('h1', { text: een ? 'En met je achterste voet op een bankje?' : 'Lukken er 8 split squats per been?' }), h('p', { class: 'sub', text: een ? 'Ook 8 per been, zonder te wiebelen.' : 'Achterste voet op de grond. Zak in twee tellen recht naar beneden.' }),
      h('div', { class: 'keuzes' }, h('button', { type: 'button', class: 'keuze-groot', text: 'Ja, netjes', onclick: () => { if (een) zet('stap2'); else { b.test._split = 'ja'; opnieuw(); } } }), h('button', { type: 'button', class: 'keuze-groot', text: 'Nog niet', onclick: () => zet('stap1') })), h('div', { class: 'linkjes' }, slaOver()));
  },
  klimtest(b) {
    b.test.klim = b.test.klim || {};
    const uit = h('p', { class: 'sub tussenstand', 'aria-live': 'polite' }), rustig = b.check && b.check.kleur === 'oranje';
    const reken = () => { const t = schoon(b.test.klim), n = Object.keys(t).length ? R.niveauUitTest(t) : null; uit.textContent = n ? `Je niveau tot nu toe: ${n}` : 'Tik na elke route op het vinkje of het kruisje.'; bewaar(); };
    reken();
    return h('div', { class: 'ses-in' }, h('div', { class: 'titelrij' }, h('h1', { text: 'Je niveau' }), klokje(b, 'klimtest', 50)), h('p', { class: 'sub', text: rustig ? 'Begin bij niveau 1 en klim rustig, alleen grote grepen. Stop zodra het gevoelig wordt.' : 'Begin bij niveau 1 en doe twee of drie routes per niveau. Haal je er van een niveau geen een, dan ben je klaar. Het niveau staat als cijfer bij elke route.' }), tellijst(b.test.klim, reken), uit,
      voet(knop('Klaar met klimmen', () => { b.test.klim = schoon(b.test.klim); Sessie.volgende(); }, 'groot')));
  },

  pull: setjes, dip: setjes, push: setjes, split: setjes, pushextra: setjes,

  techniek(b) {
    const t = thema(b.week), af = b.techniek.filter(x => x >= 2).length;
    return h('div', { class: 'ses-in' }, h('div', { class: 'filmvak' }, themaFilm(b.week)), h('div', { class: 'titelrij' }, h('h1', { text: t.titel }), klokje(b, 'techniek', 15)), h('p', { class: 'groot-tekst', text: t.doe }), h('p', { class: 'goed', text: `Goed als: ${t.goed.charAt(0).toLowerCase() + t.goed.slice(1)}` }),
      h('p', { class: 'sub', text: `Vijf makkelijke routes, elk twee keer. Niveau ${R.techniekNiveau(st)}${R.techniekNiveau(st) < (st.klimniveau || 1) ? ` of ${st.klimniveau}` : ''}, op ${b.week === 5 ? 'een licht overhangende wand' : 'rechte wanden'}.` }),
      h('div', { class: 'vijf' }, b.techniek.map((x, i) => h('button', { type: 'button', class: `rondje n${x}`, 'aria-label': `Route ${i + 1}: ${x} van 2 keer`, onclick: () => { b.techniek[i] = (x + 1) % 3; Tril.speel(); opnieuw(); } }, h('b', { text: i + 1 }), h('i'), h('i')))),
      voet(knop(af >= 5 ? 'Verder' : 'Klaar met techniek', () => Sessie.volgende(), 'groot')), h('div', { class: 'linkjes' }, slaOver()));
  },

  hard(b) {
    const o = R.routes(st, { half: b.half }), rustig = b.check && b.check.kleur === 'oranje', n = R.zwaarNiveau(st, b.check), nr = b.routes.length + 1;
    const lijst = b.routes.length ? h('ul', { class: 'gedaan' }, b.routes.map(r => h('li', { class: r.gehaald ? 'ja' : '' }, h('span', { class: 'niv', text: r.niveau }), `${hoofd(r.wand)}, ${r.pogingen} ${r.pogingen === 1 ? 'poging' : 'pogingen'}`, h('b', { text: r.gehaald ? 'gehaald' : 'niet gehaald' })))) : null;
    const ongedaan = b.vorig ? linkje('Laatste tik ongedaan maken', () => { Object.assign(b, JSON.parse(b.vorig)); b.vorig = null; opnieuw(); }) : null;
    if (b.route) {
      const r = b.route, klaar = gehaald => {
        Geluid.wek(); b.vorig = JSON.stringify({ route: r, routes: b.routes }); r.pogingen++;
        const dicht = gehaald || r.pogingen >= o.pogingen;
        if (dicht) { b.routes.push({ niveau: r.niveau, wand: r.wand, pogingen: r.pogingen, gehaald }); b.route = null; }
        if (gehaald) Tril.speel(3); else Tril.speel();
        opnieuw();
        if (dicht && b.routes.length >= o.aantal) return;
        Rust.start(st.inst.rustRoute, dicht ? (gehaald ? 'Gehaald! Zoek alvast je volgende route' : 'Zoek alvast je volgende route') : `Daarna poging ${r.pogingen + 1} van ${o.pogingen}`, dicht ? 'Op naar je volgende route' : `Poging ${r.pogingen + 1} van ${o.pogingen}`);
      };
      return h('div', { class: 'ses-in' }, h('div', { class: 'titelrij' }, h('h1', { text: `Route ${nr}` }), klokje(b, 'hard', b.half ? 20 : 40)), h('div', { class: 'routekop' }, h('span', { class: 'niv groot', text: r.niveau }), h('div', {}, h('b', { text: hoofd(r.wand) }), h('span', { text: `Poging ${r.pogingen + 1} van ${o.pogingen}` }))),
        h('p', { class: 'sub', text: r.pogingen === 0 ? 'Bedenk eerst waar je handen en voeten komen. Dan pas klimmen.' : 'Wat ging er mis? Verander één ding.' }),
        lijst, voet(h('div', { class: 'keuzes' }, h('button', { type: 'button', class: 'keuze-groot', text: 'Niet gehaald', onclick: () => klaar(false) }), h('button', { type: 'button', class: 'keuze-groot ja', text: 'Gehaald', onclick: () => klaar(true) }))),
        h('div', { class: 'linkjes' }, linkje('Andere route kiezen', () => { if (r.pogingen) b.routes.push({ niveau: r.niveau, wand: r.wand, pogingen: r.pogingen, gehaald: false }); b.route = null; b.vorig = null; opnieuw(); }), ongedaan));
    }
    if (b.routes.length >= o.aantal && !b.meer) return h('div', { class: 'ses-in' }, h('h1', { text: `${hoofd(TELWOORD[b.routes.length] || String(b.routes.length))} ${b.routes.length === 1 ? 'route' : 'routes'} gedaan` }), h('p', { class: 'sub', text: 'Genoeg voor vandaag. Stop voordat je helemaal leeg bent.' }), lijst, voet(knop('Verder', () => Sessie.volgende(), 'groot')), h('div', { class: 'linkjes' }, linkje('Nog een route', () => { b.meer = true; opnieuw(); }), ongedaan));
    const steil = b.routes.filter(r => r.wand === 'steil').length;
    b.kies = b.kies && b.kies.voor === nr ? b.kies : { voor: nr, niveau: n, wand: rustig ? 'recht' : steil < o.steil ? 'steil' : 'recht' };
    const wk = (w, t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': b.kies.wand === w ? 'true' : 'false', onclick: () => { b.kies.wand = w; opnieuw(); } }, t);
    return h('div', { class: 'ses-in' }, h('div', { class: 'titelrij' }, h('h1', { text: b.meer ? `Route ${nr}` : `Route ${nr} van ${o.aantal}` }), klokje(b, 'hard', b.half ? 20 : 40)),
      h('p', { class: 'sub', text: rustig ? 'Kies grote grepen op een rechte wand, niet boven je niveau.' : `Een route die je net niet haalt, met grote grepen. ${hoofd(TELWOORD[o.steil])} van de ${TELWOORD[o.aantal]} op steil.` }),
      h('h2', { text: 'Niveau' }), h('div', { class: 'nivkeuze' }, teller(b.kies.niveau, v => { b.kies.niveau = v; document.querySelector('.nivkeuze small').textContent = R.NIVEAUS[v]; bewaar(); }, { min: 1, max: 10 }), h('small', { text: R.NIVEAUS[b.kies.niveau] })),
      h('h2', { text: 'Wand' }), h('div', { class: 'chips drie' }, wk('steil', 'Steil'), wk('recht', 'Recht'), wk('slab', 'Slab')), lijst,
      voet(knop('Begin', () => { b.route = { niveau: b.kies.niveau, wand: b.kies.wand, pogingen: 0 }; b.meer = false; opnieuw(); }, 'groot')), h('div', { class: 'linkjes' }, b.routes.length ? linkje('Klaar met klimmen', () => Sessie.volgende()) : slaOver(), ongedaan));
  },

  vrij(b) {
    b.telling = b.telling || {};
    const min = b.soort === 'kort' ? 25 : 60, rustig = b.check && b.check.kleur === 'oranje';
    return h('div', { class: 'ses-in' }, h('div', { class: 'titelrij' }, h('h1', { text: b.soort === 'kort' ? 'Klimmen' : 'Klim waar je zin in hebt' }), klokje(b, 'vrij', min)), h('p', { class: 'sub', text: rustig ? 'Grote grepen, rechte wanden, niets boven je niveau.' : 'Bijhouden mag, hoeft niet. Tik na een route op het vinkje of het kruisje.' }), tellijst(b.telling, bewaar),
      voet(knop('Klaar met klimmen', () => { b.telling = schoon(b.telling); Sessie.volgende(); }, 'groot')));
  },
};
function opwarmen(b, lijst, sub) {
  const af = lijst.every((_, i) => b.warm[i]);
  return h('div', { class: 'ses-in' }, h('h1', { text: 'Opwarmen' }), h('p', { class: 'sub', text: sub }),
    h('ul', { class: 'vinklijst' }, lijst.map((x, i) => h('li', {}, h('button', { type: 'button', 'aria-pressed': b.warm[i] ? 'true' : 'false', onclick: () => { b.warm[i] = !b.warm[i]; Tril.speel(); opnieuw(); } }, h('i', {}, icoon('vink')), h('span', {}, h('b', { text: x.t }), h('small', { text: x.s })))))),
    voet(knop(af ? 'Warm, verder' : 'Verder', () => Sessie.volgende(), 'groot')));
}
function maxtest(b, veld, oef, titel, sub, begin) {
  let n = b.test[veld] != null ? b.test[veld] : begin;
  return h('div', { class: 'ses-in' }, h('button', { class: 'filmknop', type: 'button', 'aria-label': 'Uitleg', onclick: () => uitlegVel(oef) }, Tekening.film(beeldVan(oef), OEFENINGEN[oef].naam), h('span', { class: 'filmknop-i' }, icoon('uitleg'))), h('h1', { text: titel }), h('p', { class: 'sub', text: sub }), teller(n, v => { n = v; }),
    voet(knop('Bewaar', () => { b.test[veld] = n; Sessie.volgende(); }, 'groot')), h('div', { class: 'linkjes' }, slaOver()));
}

// ---------- Klaar ----------
function vKlaar(id) {
  const s = st.sessies.find(x => x.id === id); if (!s) return vVandaag();
  const volg = R.volgende(st, s.datum), test = s.soort === 'test', k = st.kracht;
  const eerste = st.sessies.filter(x => x.soort === 'test').length === 1;
  const p = { week: volg ? volg.plan.week : 1, half: false };
  const gehaald = (s.routes || []).filter(r => r.gehaald).length;
  const oefs = ['pull', st.dipstation === false ? 'push' : 'dip', 'split'];
  return h('main', { class: 'vandaag klaar' }, wandNu(s.datum), h('div', { class: 'inhoud' },
    h('h1', { text: test ? (eerste ? 'Je schema is klaar' : 'Getest') : 'Goed gedaan' }),
    h('p', { class: 'sub', text: test ? `Je klimt op niveau ${st.klimniveau}. Hiermee ga je verder:` : `${s.routes && s.routes.length ? `${gehaald} van ${s.routes.length} routes gehaald. ` : ''}Er zit een nieuwe greep op je wand.` }),
    test ? h('ul', { class: 'delen' }, oefs.map(o => h('li', {}, h('span', { text: OEFENINGEN[o].naam.replace(' met je voeten omhoog', '') }), h('b', { text: doelTekst(o, k[o], R.aantalSets(o, k[o], Math.max(1, p.week))) }))), h('li', {}, h('span', { text: 'Moeilijke routes' }), h('b', { text: `niveau ${R.zwaarNiveau(st)}` }))) : s.nieuws && s.nieuws.length ? nieuwsLijst(s.nieuws) : null,
    volg ? h('p', { class: 'mee', text: `Je volgende training is ${wanneer(volg.dag)}: ${SOORTEN[volg.plan.soort].kort}.` }) : null,
    knop('Klaar', () => ga('vandaag'), 'groot'), test ? h('div', { class: 'linkjes' }, linkje('Bewaar een back-up', () => Kopie.bewaar())) : null));
}
