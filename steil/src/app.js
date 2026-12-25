// ---------- Hulp ----------
const R = Regels;
const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const vandaag = () => R.iso(new Date());
const dagNaam = d => DAGEN[R.weekdag(d)];
const datumKort = d => `${+d.slice(8, 10)} ${MAANDEN[+d.slice(5, 7) - 1].slice(0, 3).replace('maa', 'mrt')}`;
const datumLang = d => `${dagNaam(d)} ${+d.slice(8, 10)} ${MAANDEN[+d.slice(5, 7) - 1]}`;
const wanneer = d => { const n = R.verschil(vandaag(), d); return n === 0 ? 'vandaag' : n === 1 ? 'morgen' : n > 1 && n < 7 ? dagNaam(d) : datumLang(d); };
const hoofd = s => s.charAt(0).toUpperCase() + s.slice(1);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
const opsom = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1]);

function h(tag, a, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(a || {})) {
    if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v; // alleen eigen tekeningen, nooit invoer
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c);
  return e;
}
const ICOON = { terug: 'M15 4L7 12L15 20', verder: 'M9 4L17 12L9 20', sluit: 'M5 5L19 19M19 5L5 19' };
const icoon = (n, klas = '') => h('span', { 'aria-hidden': 'true', html: `<svg class="lijnic ${klas}" viewBox="0 0 24 24"><path d="${ICOON[n]}"/></svg>` });
const pijltje = () => icoon('verder', 'stap2');
const MOER = '<svg class="moer" viewBox="0 0 28 28" aria-hidden="true"><path fill-rule="evenodd" d="M8 3.500H20L26 14L20 24.500H8L2 14ZM14 9.200A4.800 4.800 0 1 0 14 18.800A4.800 4.800 0 1 0 14 9.200Z"/></svg>';
const regels = t => t.map((x, i) => [i ? h('br') : null, x]);

// ---------- Opslag ----------
const Opslag = {
  SLEUTEL: 'steil.v1', st: null, kapot: false,
  vul(s) { const n = R.nieuw(vandaag()); return Object.assign(n, s, { inst: Object.assign(n.inst, s.inst), kracht: Object.assign(n.kracht, s.kracht) }); },
  geldig: s => !!(s && s.v === 1 && Array.isArray(s.sessies) && Array.isArray(s.gewicht) && s.kracht && typeof s.kracht === 'object'),
  laad() {
    try {
      const t = localStorage.getItem(this.SLEUTEL), s = t ? JSON.parse(t) : null;
      this.st = this.geldig(s) ? this.vul(s) : R.nieuw(vandaag());
    } catch (e) { this.st = R.nieuw(vandaag()); }
  },
  bewaar() {
    try { localStorage.setItem(this.SLEUTEL, JSON.stringify(this.st)); this.kapot = false; } catch (e) {
      if (!this.kapot) { this.kapot = true; meld('Opslaan lukt niet. Zet privé-modus uit of maak ruimte vrij.'); }
    }
  },
};
let st;
const bewaar = () => Opslag.bewaar();

// ---------- Geluid, trillen, scherm aan ----------
const Geluid = {
  ctx: null,
  wek() { try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state !== 'running') this.ctx.resume(); } catch (e) {} },
  piep() {
    if (!st.inst.geluid || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [[660, 0], [660, 0.18], [990, 0.36]].forEach(([f, d]) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.frequency.value = f; o.type = 'triangle';
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.5, t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
        o.connect(g).connect(this.ctx.destination); o.start(t + d); o.stop(t + d + 0.18);
      });
    } catch (e) {}
  },
};
// iPhone (iOS 18 en nieuwer) geeft een tikje als een schakelaar omgaat; Android heeft vibrate
const Tril = {
  el: null, ios: /iP(hone|ad|od)/.test(navigator.userAgent),
  tik() {
    if (!this.el || !this.el.isConnected) { this.el = h('label', { class: 'hx', 'aria-hidden': 'true' }, h('input', { type: 'checkbox', switch: true, tabindex: '-1' })); document.body.append(this.el); }
    this.el.click();
    if (document.activeElement === this.el.firstChild) this.el.firstChild.blur();
  },
  speel(n = 1) {
    if (!st.inst.trillen) return;
    try {
      if (navigator.vibrate && !this.ios) navigator.vibrate(n === 1 ? 15 : [60, 80, 60, 80, 120]);
      else if (this.ios) for (let i = 0; i < n; i++) setTimeout(() => this.tik(), i * 130);
    } catch (e) {}
  },
};
const Scherm = {
  slot: null,
  async aan() { try { if (navigator.wakeLock && !this.slot) { this.slot = await navigator.wakeLock.request('screen'); this.slot.addEventListener('release', () => { this.slot = null; }); } } catch (e) { this.slot = null; } },
  uit() { try { if (this.slot) this.slot.release(); } catch (e) {} this.slot = null; },
};

// ---------- Meldingen en vellen ----------
function meld(tekst) {
  const oud = document.querySelector('.meld'); if (oud) oud.remove();
  const e = h('div', { class: 'meld', role: 'status', text: tekst });
  document.body.append(e);
  setTimeout(() => e.remove(), 4200);
}
function vel(titel, ...inhoud) {
  const d = h('dialog', { class: 'vel', 'aria-label': titel });
  const dicht = () => { d.close(); d.remove(); };
  d.append(h('div', { class: 'vel-in' }, h('div', { class: 'vel-kop' }, h('h2', { text: titel }), h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Sluiten', onclick: dicht }, icoon('sluit'))), inhoud.map(x => (typeof x === 'function' ? x(dicht) : x))));
  d.addEventListener('click', e => { if (e.target === d) dicht(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return dicht;
}

// ---------- Knoppen ----------
const breed = () => Math.max(320, Math.min(480, innerWidth || 390));
const greepsvg = (b, hoog, kleur) => Teken.knop(Math.round(b), hoog, kleur || 'koraal');
// de grote knop: hooguit één per scherm
const grijp = (tekst, na, onclick, kleur) => h('button', { class: 'grijp', type: 'button', onclick }, h('span', { 'aria-hidden': 'true', html: greepsvg(breed() - 32, 88, kleur) }), h('span', {}, h('b', { text: tekst }), na ? h('i', { text: na }) : null));
const klein = (tekst, onclick, klas = '') => h('button', { class: `klein ${klas}`, type: 'button', onclick, text: tekst });
const kleintjes = (...k) => (k.flat().some(Boolean) ? h('div', { class: 'kleintjes' }, k) : null);
const link = (tekst, onclick) => h('button', { class: 'link', type: 'button', onclick, text: tekst });
// een regel met een kop, een zin en rechts iets kleins
const regel = (titel, sub, onclick, o = {}) => h(onclick ? 'button' : 'div', { class: `regel ${o.klas || ''}`, type: onclick ? 'button' : null, onclick }, o.voor || null, h('span', {}, h('b', { text: titel }), sub ? h('small', { text: sub }) : null), o.na ? h('em', { text: o.na }) : null, onclick && !o.kaal ? pijltje() : null);

// ---------- Schermen wisselen ----------
let scherm = { naam: 'vandaag' };
const app = () => document.getElementById('app');
function ga(naam, arg) { scherm = { naam, arg }; if (naam !== 'schema') weekKijk = null; teken(); scrollTo(0, 0); }
function teken() {
  const el = app(), f = SCHERMEN[scherm.naam] || SCHERMEN.vandaag;
  const vol = ['sessie', 'check', 'klaar', 'installeer'].includes(scherm.naam);
  document.body.dataset.scherm = scherm.naam;
  if (scherm.naam === 'sessie' && !st.bezig) { ga('vandaag'); return; }
  let inhoud;
  try { inhoud = f(scherm.arg); } catch (e) { console.error(e); inhoud = vKapot(e); }
  el.replaceChildren(inhoud, ...(vol ? [] : [balk()]));
  kleurBoven();
}
// de balk met de klok krijgt de kleur van wat eronder staat
function kleurBoven() {
  const e = document.querySelector('.rust:not(.zakt)') || app().querySelector('.held') || document.body, k = getComputedStyle(e).backgroundColor;
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = k; });
  document.documentElement.style.background = k;
}
// vangnet: liever een uitweg dan een leeg scherm midden in je training
function vKapot(e) {
  return h('main', { class: 'vol' }, h('div', { class: 'blad' }, h('div', { class: 'kopje' }, h('h2', { text: 'Dit scherm lukt niet' })), h('p', { text: 'Je trainingen zijn er nog. Probeer het opnieuw. Lukt het weer niet, bewaar dan eerst een back-up.' }),
    grijp('Opnieuw', null, () => ga('vandaag')),
    kleintjes(klein('Bewaar een back-up', () => Kopie.bewaar()), klein('Zet een back-up terug', () => Kopie.kies()), st.bezig ? klein('Gooi de open training weg', () => { st.bezig = null; bewaar(); ga('vandaag'); }) : null),
    h('p', { class: 'versie', text: `Wat er misging: ${e && e.message} (scherm ${scherm.naam}, versie ${document.documentElement.dataset.versie})` })));
}
const TAB = {
  vandaag: ['Vandaag', '<path fill-rule="evenodd" d="M4.6 11.6C4.8 7 9.4 5.4 13 6.300C16.4 7.100 19.8 4.800 22.6 7.600C25.4 10.600 24 14.400 22.6 17.200C20.8 20.800 17 19.800 13.8 21.400C10.4 23 6.600 22 5.400 18.800C4.600 16.600 4.500 14 4.600 11.600ZM14 12A2 2 0 1 0 14 16A2 2 0 1 0 14 12Z"/>'],
  schema: ['Schema', [[4.5, 9], [10.8, 9], [17.1, 9], [23.4, 9], [7.6, 18], [13.9, 18], [20.2, 18]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 || i === 6 ? 3.6 : 1.8}"/>`).join('')],
  voortgang: ['Voortgang', '<path d="M10.2 3.500H17.4L25 24H16.8Z"/><ellipse cx="8.400" cy="8.600" rx="3.200" ry="2.200" transform="rotate(-18 8.400 8.600)"/><ellipse cx="11.400" cy="16.600" rx="3.200" ry="2.200" transform="rotate(-18 11.400 16.600)"/>'],
};
const HOORT_BIJ = { uitleg: 'schema', instellingen: 'vandaag' };
function balk() {
  const nu = HOORT_BIJ[scherm.naam] || scherm.naam;
  return h('nav', { class: 'balk', 'aria-label': 'Hoofdmenu' }, Object.entries(TAB).map(([naam, [tekst, pad]]) => h('button', { type: 'button', class: 'tab', 'aria-current': nu === naam ? 'page' : null, onclick: () => ga(naam) }, h('span', { 'aria-hidden': 'true', html: `<svg viewBox="0 0 28 28">${pad}</svg>` }), h('span', { text: tekst }))));
}
// het blauwe beeld bovenaan: plaatje, datum, titel en hooguit één zin
function held(o) {
  return h('header', { class: `held op-blauw ${o.klas || ''}` }, o.beeld ? h('div', { class: 'beeld', html: o.beeld }) : null,
    o.kop ? h('div', { class: 'held-kop' }, h('b', { text: o.kop }), o.onder ? h('span', { text: o.onder }) : null) : null,
    h('h1', {}, regels([].concat(o.titel))), o.sub ? h('p', { class: 'held-sub', text: o.sub }) : null,
    o.tand === false ? null : h('button', { class: 'rondknop tand', type: 'button', 'aria-label': 'Instellingen', html: MOER, onclick: () => ga('instellingen') }));
}

// ---------- Onderdelen van een training ----------
const modusNaam = (oef, k) => (k && k.modus === 'zakken' && OEFENINGEN[oef].zakken ? OEFENINGEN[oef].zakken.naam : OEFENINGEN[oef].naam);
const beeldVan = (oef, k) => (oef === 'split' ? OEFENINGEN.split.stappen[k ? k.modus : 'stap1'].beeld : k && k.modus === 'zakken' ? OEFENINGEN[oef].zakken.beeld : OEFENINGEN[oef].beeld);
const KRACHT = ['pull', 'dip', 'push', 'split'], KLIMDEEL = ['techniek', 'hard', 'klimtest', 'vrij'];
// naam en minuten
const DEEL = {
  warm: ['Opwarmen', 10], warmthuis: ['Opwarmen', 5], vallen: ['Vallen', 10], pullmax: ['Pull-ups', 5], klimtest: ['Je niveau', 50], dipmax: ['Dips', 5], splittest: ['Benen', 8],
  pull: ['Pull-ups', 6], techniek: ['Techniek', 15], hard: ['Moeilijke routes', 40], dip: ['Dips', 9], pushextra: ['Push-ups', 4], push: ['Push-ups', 9], split: ['Split squats', 10], vrij: ['Klimmen', 60],
};
const deelMin = (deel, b) => (deel === 'vrij' && b.soort === 'kort' ? 25 : deel === 'hard' && b.half ? 20 : DEEL[deel][1]);
// wat er in de lijst staat, met lopen erbij, zodat het optelt tot de tijd van het blok
const LIJSTMIN = { klimtest: 60, splittest: 10 };
const deelNaam = (deel, week) => (deel === 'techniek' ? thema(week).titel : deel === 'dipmax' && st.dipstation === false ? 'Push-ups' : DEEL[deel][0]);
// de onderdelen van een training, met de push-ups die na de dips horen
function delenVan(soort, o = {}) {
  const l = R.onderdelen(st, soort, o), i = l.indexOf('dip'), extra = i < 0 ? 0 : R.pushErbij(st.kracht.dip, { soort, half: o.half });
  if (extra) l.splice(i + 1, 0, 'pushextra');
  return { delen: l, extra };
}
// drie blokken laten zien hoe de tijd verdeeld is, met lopen en wachten erbij
const BLOKMIN = { vol: [15, 60, 30], half: [10, 35, 15], eerste: [30, 60, 15], test: [15, 60, 15], lol: [10, 60, 15], kort: [10, 25, 10], thuis: [5, 0, 20], krachtthuis: [5, 0, 10] };
function blokkenVan(delen, soort, half) {
  const i = delen.findIndex(d => KLIMDEEL.includes(d)), j = delen.filter(d => KLIMDEEL.includes(d)).length;
  const groep = i < 0 ? [delen.slice(0, 1), [], delen.slice(1)] : [delen.slice(0, i), delen.slice(i, i + j), delen.slice(i + j)];
  const min = BLOKMIN[half && soort === 'vol' ? 'half' : soort === 'test' && delen.includes('vallen') ? 'eerste' : soort];
  return groep.map((d, n) => ({ delen: d, min: min[n], klim: n === 1 })).filter(b => b.delen.length);
}
const duurTekst = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} uur${m % 60 ? ` ${m % 60}` : ''}`);
const duurVan = (soort, o = {}) => duurTekst(blokkenVan(delenVan(soort, o).delen, soort, o.half).reduce((s, b) => s + b.min, 0));

// wat staat er in de regel van een onderdeel?
function deelRegel(deel, p, soort) {
  const o = { soort, half: p.half, week: p.week }, k = st.kracht;
  if (KRACHT.includes(deel)) return k[deel] ? { naam: kortNaam(deel), bij: setsBij(deel, k[deel]), na: setsKort(k[deel], R.aantalSets(deel, k[deel], p.week, o)) } : { naam: kortNaam(deel) };
  if (deel === 'pushextra') return { naam: 'Push-ups', na: setsKort(k.push, R.pushErbij(k.dip, o)) };
  if (deel === 'techniek') return { naam: thema(p.week).titel, bij: 'techniek van deze week', na: '15 min' };
  if (deel === 'hard') return { naam: `${R.routes(st, o).aantal} moeilijke routes`, sticker: `niveau ${R.zwaarNiveau(st)}` };
  const eerste = !st.sessies.some(s => s.soort === 'test');
  return { naam: deel === 'klimtest' ? 'Klimmen: je niveau' : deelNaam(deel, p.week), minuten: deel === 'pullmax' && eerste ? 10 : LIJSTMIN[deel] || deelMin(deel, { soort, half: p.half }) };
}
// tik op een onderdeel: zo doe je het
function deelVel(deel, p, soort) {
  const o = { soort, half: p.half, week: p.week }, k = st.kracht;
  if (deel === 'techniek') return themaVel(p.week);
  if (KRACHT.includes(deel)) return uitlegVel(deel, k[deel], k[deel] && R.aantalSets(deel, k[deel], p.week, o));
  if (deel === 'pushextra') return uitlegVel('push', k.push, R.pushErbij(k.dip, o), 'Tot je meer dips haalt, doe je er push-ups bij.');
  if (deel === 'warm' || deel === 'warmthuis') return vel('Opwarmen', h('p', { class: 'duurtje', text: deel === 'warm' ? '10 minuten, van rustig naar warm' : '5 minuten' }), acht(deel === 'warm' ? OPWARMEN : OPWARMEN_THUIS));
  if (deel === 'vallen') return valVel();
  if (deel === 'hard') { const r = R.routes(st, o), n = R.zwaarNiveau(st); return vel('Moeilijke routes', hout('t8', 'Een moeilijke route'), h('p', { class: 'groot', text: `Je kiest ${inWoord(r.aantal)} routes van niveau ${n}.` }), h('ul', { class: 'lijstje' }, [wandenZin(r), `Per route krijg je ${inWoord(r.pogingen)} pogingen, met rust ertussen.`, GEHAALD, `Moeilijk is de bedoeling. Eén van de ${inWoord(r.aantal)} halen is al goed.`].map(x => h('li', { text: x })))); }
  if (deel === 'klimtest') return vel('Je niveau', hout('makkelijk', 'Een route met een cijfer erbij'), h('p', { class: 'groot', text: 'Je klimt steeds een niveau hoger, tot het niet meer lukt.' }), NIVEAU_UITLEG.map(x => h('p', { class: 'sub', text: x })));
  if (deel === 'vrij') return vel('Klimmen', hout('t1', 'Klimmen'), h('p', { class: 'groot', text: 'Klim waar je zin in hebt.' }), h('p', { class: 'sub', text: 'Bijhouden mag, hoeft niet.' }));
  if (deel === 'splittest') return uitlegVel('split', null, null, 'Je kijkt welke split squat bij je past.');
  return uitlegVel(deel === 'pullmax' ? 'pull' : st.dipstation === false ? 'push' : 'dip', null, null, 'Doe er zoveel als je netjes kunt. Nul mag ook.');
}
function blokken(delen, p, soort) {
  return h('div', { class: 'blokken' }, blokkenVan(delen, soort, p.half).map(b => h('section', { class: `blok ${b.klim ? 'klim' : ''}` }, h('p', { class: 'blokmin' }, h('b', { text: b.min }), 'min'),
    h('ul', {}, b.delen.map(d => { const r = deelRegel(d, p, soort); if (r.minuten && b.delen.length > 1) r.na = duurTekst(r.minuten); return h('li', {}, h('button', { class: 'deel', type: 'button', onclick: () => deelVel(d, p, soort) }, h('span', { 'aria-hidden': 'true', html: Plaat.mini(d) }), h('span', {}, h('b', { text: r.naam }), r.bij ? h('small', { text: r.bij }) : null), r.sticker ? h('em', { class: 'sticker', text: r.sticker }) : r.na ? h('em', { text: r.na }) : null)); })))));
}
// een dag met een training, open te tikken
function dagVel(dag, p, ...onder) {
  const { delen } = delenVan(p.soort, { open: p.open, half: p.half });
  return vel(SOORTEN[p.soort].naam, h('p', { class: 'duurtje', text: `${hoofd(datumLang(dag))}, ${duurVan(p.soort, { open: p.open, half: p.half })}` }), blokken(delen, p, p.soort), ...onder);
}
// een dag in de toekomst: iemand meevragen, of zeggen dat je niet kunt
const dagKnoppen = (dag, p) => dicht => kleintjes(klein('Vraag iemand mee', () => { dicht(); meevragen(dag, p.soort); }), klein('Kan niet op deze dag', () => {
  st.dagen[dag] = { keuze: 'niet' }; bewaar(); dicht(); teken();
  const v = R.volgende(st, R.plus(vandaag(), -1)), inhaal = R.weekdag(dag) === R.DI && v && R.weekdag(v.dag) === R.DO;
  meld(`${hoofd(wanneer(dag))} staat uit. ${inhaal ? 'Je kunt donderdag klimmen.' : v ? `${hoofd(wanneer(v.dag))} ga je verder, je hoeft niets in te halen.` : ''}`);
}));
// de volgende training als strook: de lengte is tijd
const BLOKNAAM = b => (b.klim ? 'klimmen' : b.delen[0].startsWith('warm') ? 'warm' : 'kracht');
function straks(dag, p) {
  const { delen } = delenVan(p.soort, { open: p.open, half: p.half });
  return h('button', { class: 'straks', type: 'button', onclick: () => dagVel(dag, p, dagKnoppen(dag, p)) }, h('span', {}, h('span', {}, h('small', { text: hoofd(wanneer(dag)) }), h('b', { text: SOORTEN[p.soort].naam })), h('em', { text: duurVan(p.soort, { open: p.open, half: p.half }) })),
    h('div', { class: 'strook', 'aria-hidden': 'true' }, blokkenVan(delen, p.soort, p.half).map(b => h('i', { class: b.klim ? 'klim' : '', style: `flex:${b.min} 0 0`, text: BLOKNAAM(b) }))));
}

// ---------- Uitleg in een vel ----------
const blauw = (naam, alt) => { const e = Tekening.film(naam, alt); e.classList.add('op-blauw'); e.style.background = 'var(--lucht)'; return e; };
const hout = (naam, alt) => { const e = Tekening.film(naam, alt); e.classList.add('op-hout'); return e; };
const letopVak = tekst => (tekst ? h('p', { class: 'let-op', text: tekst }) : null);
function uitlegVel(oef, k, sets, zin) {
  const O = OEFENINGEN[oef], z = k && k.modus === 'zakken' && O.zakken, stap = oef === 'split' ? (k ? [O.stappen[k.modus]] : Object.values(O.stappen)) : null;
  vel(z ? z.naam : kortNaam(oef), stap ? stap.map(s => [stap.length > 1 ? h('h3', { text: `${s.hoe}: ${s.kort}` }) : null, blauw(s.beeld, s.kort)]) : blauw(beeldVan(oef, k), `Zo doe je ${kortNaam(oef).toLowerCase()}`),
    zin ? h('p', { class: 'groot', text: zin }) : null, h('ol', { class: 'genummerd' }, (z ? z.doe : O.doe).map(x => h('li', { text: x }))), letopVak(O.letop),
    k && sets ? h('p', { class: 'setuitleg' }, h('b', { text: `${setsKort(k, sets)}${oef === 'split' ? ' per been' : ''}${setsBij(oef, k) ? `, ${setsBij(oef, k)}` : ''}` }), setsUitleg(k, sets, oef)) : null);
}
// week 6 laat je zien hoe het fout en hoe het goed gaat
const themaFilm = week => (themaNr(week) === 6 ? h('div', { class: 'duo' }, [['zonder', 'Je draait weg', 'fout-t', 'M-4-4L4 4M4-4L-4 4'], ['met', 'Je blijft hangen', 'goed-t', 'M-5 0.500L-1.500 4L5-4']].map(([f, t, kl, d]) => h('figure', {}, hout(f, t), h('figcaption', {}, h('span', { 'aria-hidden': 'true', html: `<svg viewBox="-12 -12 24 24"><g class="teken ${kl}"><circle r="11"/><path d="${d}"/></g></svg>` }), t)))) : hout('t' + themaNr(week), `Zo doe je het: ${thema(week).titel.toLowerCase()}`));
const goedAls = week => h('p', { class: 'goedals' }, h('b', { text: 'Goed als ' }), thema(week).goed);
const themaVel = week => { const t = thema(week); vel(t.titel, themaFilm(week), h('p', { class: 'groot', text: t.doe }), t.extra ? h('p', { class: 'sub', text: t.extra }) : null, letopVak(t.letop), goedAls(week), h('p', { class: 'sub', text: `Techniek van week ${themaNr(week)}. Je oefent het op vijf makkelijke routes, elk twee keer.` })); };
const valVel = () => vel('Zo val je', blauw('vallen', 'Zo land je en rol je door'), h('ul', { class: 'lijstje' }, VALREGELS.map(x => h('li', { text: x }))));
const acht = lijst => h('div', { class: 'acht' }, lijst.map(([film, groot, kleintje, titel, uitleg, goed]) => h('button', { type: 'button', class: film === 'makkelijk' ? 'klim' : '', onclick: () => vel(titel, (film === 'makkelijk' ? hout : blauw)(film, titel), h('p', { class: 'groot', text: `${hoofd(groot)} ${kleintje}` }), h('p', { text: uitleg }), goed ? h('p', { class: 'goedals', text: goed }) : null) }, h('span', { 'aria-hidden': 'true', html: Tekening.stil(film) }), h('span', {}, h('b', { text: groot }), h('small', { text: kleintje })))));

function pijnVel(...onder) {
  const kleur = { rood: '#E0453A', oranje: '#F2992E', groen: 'var(--mint)' };
  return vel('Doet er iets pijn?', h('ul', { class: 'trap' }, ['rood', 'oranje', 'groen'].map(k => { const s = STOPLICHT[k]; return h('li', {}, h('i', { style: `background:${kleur[k]}`, 'aria-hidden': 'true' }), h('h3', { text: s.kop }), h('p', { class: 'wat', text: `${s.wat}.` }), s.doen.map(x => h('p', { text: x }))); })),
    ...onder, h('h3', { text: 'Spaar je vingers, die hebben tijd nodig. Deze 13 weken niet:' }), h('ul', { class: 'zes', style: 'margin-top:10px' }, [['hangboard', 'Hangboard', 'balk met randjes'], ['board', 'Kilterboard, Moonboard', 'wand met lampjes'], ['randje', 'Kleine randjes', 'op een overhang']].map(([d, t, u]) => h('li', {}, h('button', { type: 'button', disabled: true, style: 'opacity:1;width:100%' }, h('span', { class: 'plaatje', 'aria-hidden': 'true', html: Plaat.ding(d) }), t, h('small', { text: u }))))),
    letopVak('Dit zijn vuistregels. De app kan niet zien wat er mis is.'));
}
const pijnRegel = () => regel('Doet er iets pijn?', 'Doorgaan, rustig aan of stoppen', () => pijnVel(), { klas: 'pijn', voor: h('span', { class: 'lampjes', 'aria-hidden': 'true', style: 'flex:none' }, h('i'), h('i'), h('i')) });

// ---------- Vandaag ----------
const gedaan = () => st.sessies.map(s => s.soort);
const weekTekst = p => (p.week >= 1 && p.week <= 13 ? `Week ${p.week} van 13` : p.week > 13 ? 'Dertien weken gedaan' : st.basis ? `Week 1 begint ${wanneer(st.basis)}` : 'Je begint met een testdag');

function meevragen(dag, soort) {
  const tekst = `Ik ga ${datumLang(dag)} boulderen${soort === 'vol' ? ' en wat kracht doen' : ''}. Ga je mee?`;
  if (navigator.share) navigator.share({ text: tekst }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(tekst).then(() => meld(`Gekopieerd: “${tekst}” Plak het in een bericht.`), () => meld(tekst));
}
const DUWNAAM = () => (st.dipstation === false ? 'push-ups' : 'dips');
function lukNiet(dag, p) {
  const di = R.weekdag(dag) === R.DI, inhalen = di && R.gitaarles(st, R.plus(dag, 2)) !== true;
  const zet = (keuze, tekst, dicht) => () => { st.dagen[dag] = { keuze }; bewaar(); dicht(); teken(); if (tekst) meld(tekst); };
  vel('Hoeveel lukt er vandaag?', dicht => h('div', { class: 'regels' },
    p.soort === 'vol' ? regel('Kort klimmen', `Opwarmen, klimmen, ${DUWNAAM()} en split squats`, () => { dicht(); ga('check', 'kort'); }, { na: '45 min', kaal: true }) : null,
    p.soort !== 'test' && p.soort !== 'thuis' ? regel('Kracht thuis', 'Pull-ups, push-ups en split squats', zet('thuis', '', dicht), { na: '25 min', kaal: true }) : null,
    regel('Vandaag niet', p.soort === 'test' ? 'De testdag schuift door naar je volgende klimdag.' : inhalen ? 'Dan kun je donderdag klimmen.' : 'Je hoeft niets in te halen.', zet('niet', p.soort !== 'test' && inhalen ? 'Donderdag staat klaar.' : 'Genoteerd. Het schema gaat gewoon verder.', dicht), { kaal: true })),
  h('p', { class: 'sub', text: 'Kun je morgen wel? Kies dan morgen “Toch trainen”.' }));
}
function tochTrainen(dag) {
  const gisteren = st.sessies.some(s => s.datum === R.plus(dag, -1) && R.klimt(s));
  vel('Toch trainen', gisteren ? letopVak('Je klom gisteren. Je vingers herstellen langzamer dan je spieren, dus houd het rustig.') : null,
    dicht => h('div', { class: 'regels' }, ['vol', 'kort', 'lol', 'thuis'].map(s => regel(SOORTEN[s].naam, null, () => { dicht(); ga('check', s); }, { na: duurVan(s), kaal: true }))));
}
function gewichtVak(dag) {
  const g = st.gewicht.find(x => x.datum === dag);
  const inp = h('input', { type: 'text', inputmode: 'decimal', id: 'kg', autocomplete: 'off', value: g ? getal(g.kg) : null });
  const doe = () => {
    const kg = parseFloat(inp.value.replace(',', '.'));
    if (!(kg >= 40 && kg <= 180)) { fout.textContent = 'Vul je gewicht in kilo in, bijvoorbeeld 70,5.'; inp.focus(); return; }
    st.gewicht = st.gewicht.filter(x => x.datum !== dag).concat({ datum: dag, kg: Math.round(kg * 10) / 10 }).sort((a, b) => (a.datum < b.datum ? -1 : 1));
    const tip = R.gewichtTip(st, dag); if (tip) st.tipOp = dag;
    bewaar(); teken();
    if (tip) vel('Je gewicht staat stil', h('p', { text: 'Je bent drie weken niet aangekomen. Eet iets meer, bijvoorbeeld een extra bak kwark met muesli per dag. Dat is genoeg.' }));
    else { const [a, b] = eiwit(kg); meld(`Bewaard. Eet ongeveer ${a} tot ${b} gram eiwit per dag.`); }
  };
  const fout = h('p', { class: 'fout', 'aria-live': 'polite' });
  return h('form', { class: 'gewicht', onsubmit: e => { e.preventDefault(); doe(); } }, h('label', { for: 'kg', text: g ? 'Gewicht vandaag' : 'Je gewicht, als je wilt' }), h('small', {}, g ? `Goed voor ${eiwit(g.kg).join(' tot ')} gram eiwit per dag.` : 'Dan rekent Steil uit hoeveel eiwit je nodig hebt.'),
    h('div', {}, h('span', { class: 'gewicht-in' }, inp, h('span', { text: 'kilo' })), klein(g ? 'Wijzig' : 'Bewaar', doe)), fout, g ? link('Hoe haal je dat?', etenVel) : null);
}

function vVandaag() {
  const dag = vandaag(), p = R.plan(st, dag), klaarVandaag = R.opDag(st, dag), b = st.bezig, week = Math.max(1, p.week);
  const kop = { kop: hoofd(datumLang(dag)), onder: weekTekst(p) }, volg = R.volgende(st, dag);
  const uit = (o, ...kids) => h('main', { class: `dag ${o.scherm || ''}` }, held(Object.assign({}, kop, o)), h('div', { class: 'blad' }, kids));
  const rustig = (o, ...kids) => uit(Object.assign({ klas: 'hoog', beeld: Plaat.rust({ week, gedaan: gedaan() }) }, o), h('div', { class: 'regels' }, kids));

  if (b) {
    const oud = b.datum !== dag;
    const bij = `Je bent bij ${deelNaam(b.delen[Math.min(b.stap, b.delen.length - 1)], b.week).toLowerCase()}`;
    if (oud) return uit({ titel: ['Er staat nog', 'een training', 'open'], beeld: Plaat.klim({ week, gedaan: gedaan() }) }, h('div', { class: 'regels' }, regel(SOORTEN[b.soort].naam, hoofd(datumLang(b.datum)))), grijp('Afmaken', null, () => Sessie.hervat()), kleintjes(klein('Stop en bewaar', () => Sessie.klaar()), klein('Gooi weg', () => Sessie.weg())));
    return uit({ titel: b.pauze ? 'Pauze' : ['Je bent', 'bezig'], klas: b.pauze ? 'hoog' : '', sub: b.pauze ? `Sinds ${kloktijd(b.pauze)}. De klok staat stil.` : null, beeld: b.pauze ? Plaat.rust({ week, gedaan: gedaan() }) : Plaat.klim({ week, gedaan: gedaan() }) }, h('div', { class: 'regels' }, regel(SOORTEN[b.soort].naam, `${bij}.`)), grijp('Ga verder', null, () => Sessie.hervat()), kleintjes(klein('Stoppen', () => Sessie.stoppen())));
  }
  if (klaarVandaag.length && p.soort !== 'blok') return rustig({ titel: ['Klaar voor', 'vandaag'], klas: 'hoog lang', sub: 'Van rust word je sterker.' }, volg ? straks(volg.dag, volg.plan) : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null, pijnRegel(),
    klaarVandaag.some(s => s.soort === 'test') && st.backupOp !== dag ? regel('Bewaar een back-up', 'Voor als je telefoon stukgaat', () => Kopie.bewaar()) : null);
  if (p.soort === 'blok') {
    const waar = st.blok.waar && st.blok.waar.length ? `Je ${opsom(st.blok.waar.map(x => PLEKKEN[x].toLowerCase()))} waren niet goed` : 'Je had pijn';
    return rustig({ titel: ['Even niet', 'klimmen'], klas: 'hoog lang' }, letopVak(`${waar} op ${datumLang(st.blok.sinds).split(' ').slice(1).join(' ')}. Laat een fysiotherapeut of huisarts ernaar kijken voordat je weer begint. De app kan niet zien wat er mis is.`), h('p', { class: 'sub', style: 'padding:4px 14px', text: 'Je eerste training daarna is kort en rustig.' }), pijnRegel(),
      kleintjes(klein('Het is weer goed', () => { st.blok = null; st.terug = true; bewaar(); teken(); meld('Fijn. Je eerste training is kort en rustig.'); })));
  }
  if (p.soort === 'wacht') return vVoor(dag, p);
  if (p.soort === 'klaar') return uit({ titel: ['13 weken', 'klaar'], beeld: Plaat.klim({ week: 13, gedaan: gedaan() }) }, h('p', { class: 'groot', text: `Kijk wat er veranderd is sinds ${datumLang((st.sessies.find(s => s.soort === 'test') || { datum: st.start }).datum).split(' ').slice(1).join(' ')}.` }), grijp('Je voortgang', 'van week 1 tot nu', () => ga('voortgang')), kleintjes(klein('Blijf trainen', () => tochTrainen(dag))));
  if (['test', 'vol', 'lol', 'kort', 'thuis'].includes(p.soort)) {
    const eerste = !st.sessies.some(s => s.soort === 'test');
    const waarom = p.soort === 'test' ? (eerste ? 'Kijk wat je kunt. Je kunt het niet fout doen.' : 'Kijk wat erbij is gekomen.') : { 'dinsdag-gemist': 'Vandaag in plaats van dinsdag.', terug: 'Je bent net terug, dus kort en rustig.', 'gitaarles-onbekend': 'Alleen als je vandaag kunt.', 'test-later': 'De testdag schuift op. Eerst een rustige week.' }[p.reden] || (p.half === 'rustweek' ? 'Rustweek: je doet de helft.' : p.half === 'pauze' ? 'Na je pauze begin je met de helft.' : null);
    const { delen } = delenVan(p.soort, { open: p.open, half: p.half });
    return uit({ scherm: 'training', titel: SOORTEN[p.soort].kop, sub: waarom, beeld: p.soort === 'thuis' ? Plaat.thuis() : Plaat.klim({ week, gedaan: gedaan() }) },
      R.oranjeTeLang(st, dag) ? letopVak('Je hebt al twee weken ergens last van. Ga er een keer mee naar een fysiotherapeut.') : null,
      blokken(delen, p, p.soort), grijp('Start', duurVan(p.soort, { open: p.open, half: p.half }), () => ga('check', p.soort)),
      kleintjes(klein('Lukt het niet helemaal?', () => lukNiet(dag, p)), p.soort !== 'thuis' ? klein('Vraag iemand mee', () => meevragen(dag, p.soort)) : null));
  }
  const open = p.open && p.open.length ? p.open : null;
  return rustig({ titel: 'Rustdag', klas: 'hoog', sub: p.reden === 'kan-niet' ? 'Vandaag niet. Je hoeft niets in te halen.' : 'Van rust word je sterker.' },
    open ? h('div', { class: 'open-kracht' }, h('p', { text: `Van dinsdag staan je ${opsom(open.map(o => (o === 'dip' ? 'push-ups' : 'split squats')))} nog open. Een kwartier thuis is genoeg.` }), klein('Nu doen', () => ga('check', 'krachtthuis'))) : null,
    volg ? straks(volg.dag, volg.plan) : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null, pijnRegel(), kleintjes(klein('Toch trainen', () => tochTrainen(dag))));
}
// het eerste scherm, voor de testdag
function vVoor(dag, p) {
  const later = R.verschil(dag, st.start) > 0, toets = { week: 0, half: false };
  const plaatje = (film, klas) => h('span', { class: `plaatje ${klas || ''}`, 'aria-hidden': 'true', html: Plaat.mini(film) });
  const DOE = [['warm', 'Opwarmen'], ['vallen', 'Vallen'], ['klimtest', 'Klimmen'], ['pullmax', 'Kracht']], MEE = [['schoen', 'Klimschoenen', 'huren kan ook'], ['water', 'Water'], ['eten', 'Eten'], ['telefoon', 'Volle telefoon']];
  return h('main', { class: 'dag voor' }, held({ kop: hoofd(datumLang(dag)), onder: 'Beter boulderen in 13 weken', titel: later ? [hoofd(wanneer(st.start)), 'begin je'] : ['Je testdag', 'staat nog open'], beeld: Plaat.kijk(), klas: 'hoog lang' }), h('div', { class: 'blad' },
    h('p', { text: 'Je traint elke dinsdag en zondag. Steil zegt wat je doet en telt mee.' }),
    h('div', { class: 'kopje', style: 'margin:12px 0 0' }, h('h2', { text: 'Eerst een testdag' }), h('em', { class: 'klok', style: 'font-size:23px;font-style:normal', text: duurVan('test') })),
    h('p', { class: 'sub', text: 'Kijken wat je kunt. Je schema begint waar jij nu bent.' }),
    h('ul', { class: 'vier' }, DOE.map(([d, t]) => h('li', {}, h('button', { type: 'button', onclick: () => deelVel(d, toets, 'test') }, plaatje(d, d === 'klimtest' ? 'klim' : ''), t)))),
    h('h3', { style: 'margin-top:12px', text: 'Neem mee' }), h('ul', { class: 'vier los' }, MEE.map(([d, t, u]) => h('li', {}, h('div', {}, h('span', { 'aria-hidden': 'true', html: Plaat.ding(d) }), t, u ? h('small', { text: u }) : null)))),
    kleintjes(klein('Vraag iemand mee', () => meevragen(later ? st.start : dag, 'test')), klein('Nu al beginnen', () => ga('check', 'test')))));
}

// ---------- Wat verandert er de volgende keer? ----------
const REDEN = {
  meer: () => '', zwaarder: x => (x.oef === 'split' && x.was.modus !== x.wordt.modus ? `Een stap zwaarder: ${OEFENINGEN.split.stappen[x.wordt.modus].kort}` : `Zwaarder: ${setsBij(x.oef, x.wordt)}`), gelijk: () => 'Hetzelfde, want je was op', nogeens: () => 'Nog een keer hetzelfde', terug: x => `Even ${x.wordt.herh} per set, dan gaat het weer netjes`,
  testdag: () => 'Op je volgende testdag kijk je of er een hele lukt', rustweek: () => 'Hetzelfde, het is rustweek', pauze: () => 'Hetzelfde, je bent net terug', kort: () => 'Hetzelfde, dit was een korte training', oranje: () => 'Hetzelfde tot het niet meer gevoelig is', 'nieuwe-set': () => 'Evenveel per set, maar je doet er een set bij', gestopt: () => 'Hetzelfde, want je deed niet alle sets',
};
const setsRij = (oef, k, n, onder) => h('li', {}, h('span', {}, kortNaam(oef), onder ? h('small', { text: onder }) : null), h('em', { text: `${setsKort(k, n)}${oef === 'split' ? ' per been' : ''}` }));
function nieuwsLijst(n, was, week) {
  return h('ul', { class: 'delen' }, n.map(x => {
    if (x.niveau) return h('li', {}, h('span', {}, 'Je niveau', h('small', { text: `Drie routes van ${x.niveau} gehaald` })), h('em', { text: `nu ${x.niveau}` }));
    const a = R.aantalSets(x.oef, x.was, was), b = R.aantalSets(x.oef, x.wordt, week);
    return setsRij(x.oef, x.wordt, b, x.reden === 'meer' ? setMinder(x.was, a, x.wordt, b) || setsBij(x.oef, x.wordt) : REDEN[x.reden](x));
  }));
}
