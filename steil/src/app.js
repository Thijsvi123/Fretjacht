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
const datumMetMaand = d => datumLang(d).split(' ').slice(1).join(' ');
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
const ICOON = {
  terug: '<path d="M15 5L8 12L15 19"/>', verder: '<path d="M8.5 4.5L16 12L8.5 19.5"/>', omlaag: '<path d="M4.5 8.5L12 16L19.5 8.5"/>', sluit: '<path d="M6 6L18 18M18 6L6 18"/>', pauze: '<path d="M9 6V18M15 6V18"/>',
  deel: '<path d="M12 15V3.5M7.5 7.5L12 3L16.5 7.5M5 11.5V20H19V11.5"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11V16.5M12 7.5V7.6"/>',
  tand: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8V5.8M12 18.2V21.2M2.8 12H5.8M18.2 12H21.2M5.5 5.5L7.6 7.6M16.4 16.4L18.5 18.5M18.5 5.5L16.4 7.6M7.6 16.4L5.5 18.5"/>',
  vandaag: '<circle cx="7" cy="18" r="2.7"/><circle cx="17" cy="6" r="2.7"/><path d="M8.7 15.9L15.3 8.1"/>', schema: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10H20M8.5 3V7M15.5 3V7"/>', voortgang: '<path d="M4 18L9.5 11.5L13 14.5L20 6.5M15.5 6H20V10.5"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8V16M8 12H16"/>', kompas: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5Z"/>',
};
const icoon = (n, klas = '') => h('span', { 'aria-hidden': 'true', html: `<svg class="ic ${klas}" viewBox="0 0 24 24">${ICOON[n]}</svg>` });
const pijltje = () => icoon('verder', 'verderpijl');
// een icoon om op te tikken
const knopje = (n, naam, onclick, o = {}) => h('button', Object.assign({ class: 'rondknop', type: 'button', 'aria-label': naam, onclick }, o), icoon(n));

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
  d.append(h('div', { class: 'vel-in' }, h('div', { class: 'vel-kop' }, h('h2', { text: titel }), knopje('sluit', 'Sluiten', dicht)), inhoud.map(x => (typeof x === 'function' ? x(dicht) : x))));
  d.addEventListener('click', e => { if (e.target === d) dicht(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return dicht;
}

// ---------- Knoppen ----------
// de grote knop: hooguit één per scherm
const grijp = (tekst, na, onclick) => h('button', { class: 'grijp', type: 'button', onclick }, h('b', { text: tekst }), na ? h('i', { text: na }) : null);
const voet = (...k) => h('div', { class: 'voet' }, k); // blijft onderaan staan
const klein = (tekst, onclick, klas = '') => h('button', { class: `klein ${klas}`, type: 'button', onclick, text: tekst });
const kleintjes = (...k) => (k.flat().some(Boolean) ? h('div', { class: 'kleintjes' }, k) : null);
const link = (tekst, onclick) => h('button', { class: 'link', type: 'button', onclick, text: tekst });
// een regel met een kop, een zin en rechts iets kleins
const regel = (titel, sub, onclick, o = {}) => h(onclick ? 'button' : 'div', { class: `regel ${o.klas || ''}`, type: onclick ? 'button' : null, onclick }, o.voor || null, h('span', {}, h('b', { text: titel }), sub ? h('small', { text: sub }) : null), o.na ? (typeof o.na === 'string' ? h('em', { text: o.na }) : o.na) : null, onclick && !o.kaal ? pijltje() : null);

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
// de balk met de klok krijgt de kleur van het scherm eronder
function kleurBoven() {
  const e = document.querySelector('.rust') || document.querySelector('.ses') || document.body, k = getComputedStyle(e).backgroundColor;
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = k; });
  document.documentElement.style.background = k;
}
// vangnet: liever een uitweg dan een leeg scherm midden in je training
function vKapot(e) {
  return h('main', { class: 'vol' }, h('header', { class: 'held' }, h('h1', { text: 'Dit scherm lukt niet' })), h('div', { class: 'blad' }, h('p', { text: 'Je trainingen zijn er nog. Probeer het opnieuw. Lukt het weer niet, bewaar dan eerst een back-up.' }),
    h('div', { style: 'margin:20px 0 12px' }, grijp('Opnieuw', null, () => ga('vandaag'))),
    kleintjes(klein('Bewaar een back-up', () => Kopie.bewaar()), klein('Zet een back-up terug', () => Kopie.kies()), st.bezig ? klein('Gooi de open training weg', () => { st.bezig = null; bewaar(); ga('vandaag'); }) : null),
    h('p', { class: 'versie', text: `Wat er misging: ${e && e.message} (scherm ${scherm.naam}, versie ${document.documentElement.dataset.versie})` })));
}
const TAB = { vandaag: 'Vandaag', schema: 'Schema', voortgang: 'Voortgang' };
const HOORT_BIJ = { uitleg: 'schema', instellingen: 'vandaag' };
function balk() {
  const nu = HOORT_BIJ[scherm.naam] || scherm.naam;
  return h('nav', { class: 'balk', 'aria-label': 'Hoofdmenu' }, Object.entries(TAB).map(([naam, tekst]) => h('button', { type: 'button', class: 'tab', 'aria-current': nu === naam ? 'page' : null, onclick: () => ga(naam) }, icoon(naam), h('span', { text: tekst }))));
}
// bovenaan een scherm: datum, titel, een of twee regels en rechts wat je kunt aantikken
function held(o) {
  return h('header', { class: `held ${o.klas || ''}` }, h('div', { class: 'held-kop' }, h('p', { text: o.kop || '' }), h('span', { class: 'iconen' }, o.deel ? knopje('deel', 'Vraag iemand mee', o.deel) : null, o.tand === false ? null : knopje('tand', 'Instellingen', () => ga('instellingen')))),
    h('h1', { text: o.titel }), o.onder ? h('p', { class: 'held-onder', text: o.onder }) : null, o.sub ? h('p', { class: 'held-sub', text: o.sub }) : null, o.beeld ? h('div', { class: 'beeldvak', html: o.beeld }) : null);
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
  if (deel === 'hard') return { naam: `${R.routes(st, o).aantal} moeilijke routes`, na: `niveau ${R.zwaarNiveau(st)}` };
  const eerste = !st.sessies.some(s => s.soort === 'test');
  return { naam: deel === 'klimtest' ? 'Je niveau bepalen' : deelNaam(deel, p.week), minuten: deel === 'pullmax' && eerste ? 10 : LIJSTMIN[deel] || deelMin(deel, { soort, half: p.half }) };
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
// de training als route: links hoe ver je dan bent, op de lijn een punt per onderdeel
const urm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, op5 = m => Math.round(m / 5) * 5;
const fase = b => (b.klim ? 'Klimmen' : b.delen[0].startsWith('warm') ? 'Warm worden' : 'Kracht');
const halte = (naam, o = {}) => h('li', { class: o.klas || '' }, h('time', { text: o.tijd || '' }), h('i', { class: 'punt', 'aria-hidden': 'true' }), h(o.doe ? 'button' : 'div', { class: 'halte', type: o.doe ? 'button' : null, onclick: o.doe }, h('span', {}, h('b', { text: naam }), o.bij ? h('small', { text: o.bij }) : null), o.na || null));
function tijdlijn(delen, p, soort) {
  const l = []; let t = 0;
  for (const b of blokkenVan(delen, soort, p.half)) {
    const rijen = b.delen.map(d => deelRegel(d, p, soort)), min = b.delen.map((d, i) => rijen[i].minuten || deelMin(d, { soort, half: p.half })), som = min.reduce((a, x) => a + x, 0);
    l.push(h('li', { class: 'fase' }, h('span', { text: fase(b) })));
    let voor = 0;
    b.delen.forEach((d, i) => { const r = rijen[i], na = r.na || (r.minuten && b.delen.length > 1 ? duurTekst(r.minuten) : ''); l.push(halte(r.naam, { tijd: urm(op5(t + voor * b.min / som)), bij: r.bij, na: na ? h('em', { text: na }) : null, klas: t || voor ? '' : 'eerste', doe: () => deelVel(d, p, soort) })); voor += min[i]; });
    t += b.min;
  }
  l.push(halte('Klaar', { tijd: urm(t), klas: 'eind' }));
  return h('ol', { class: 'route' }, l);
}
// een dag met een training, open te tikken
function dagVel(dag, p, ...onder) {
  const { delen } = delenVan(p.soort, { open: p.open, half: p.half });
  return vel(SOORTEN[p.soort].naam, h('p', { class: 'duurtje', text: `${hoofd(datumLang(dag))}, ${duurVan(p.soort, { open: p.open, half: p.half })}` }), tijdlijn(delen, p, p.soort), ...onder);
}
// een dag in de toekomst: iemand meevragen, of zeggen dat je niet kunt
const dagKnoppen = (dag, p) => dicht => kleintjes(klein('Vraag iemand mee', () => { dicht(); meevragen(dag, p.soort); }), klein('Dan kan ik niet', () => {
  st.dagen[dag] = { keuze: 'niet' }; bewaar(); dicht(); teken();
  const v = R.volgende(st, R.plus(vandaag(), -1)), inhaal = R.weekdag(dag) === R.DI && v && R.weekdag(v.dag) === R.DO;
  meld(`${hoofd(wanneer(dag))} staat uit. ${inhaal ? 'Je kunt donderdag klimmen.' : v ? `${hoofd(wanneer(v.dag))} ga je verder, je hoeft niets in te halen.` : ''}`);
}));
// de volgende training
const straks = (dag, p) => regel(SOORTEN[p.soort].naam, hoofd(wanneer(dag)), () => dagVel(dag, p, dagKnoppen(dag, p)), { klas: 'straks', na: duurVan(p.soort, { open: p.open, half: p.half }) });
// deze week als route: een open punt is een training die komt, een dicht punt is gedaan
function weekroute(dag) {
  const ma = R.plus(dag, -R.weekdag(dag)), dagen = Array.from({ length: 7 }, (_, i) => R.plus(ma, i)), komt = R.vooruit(st, dag, dagen[6]);
  const wat = d => (R.opDag(st, d).length ? 'af' : d < dag ? (st.basis && d > st.basis && SOORTEN[R.rooster(st, d)] && R.rooster(st, d) !== 'lol' ? 'mis' : 'vrij') : (st.dagen[d] || {}).keuze !== 'niet' && SOORTEN[(komt[d] || {}).soort] ? 'komt' : 'vrij'), ZEG = { af: 'gedaan', mis: 'niet gedaan', vrij: 'rust', komt: 'training' };
  return h('ol', { class: 'week', 'aria-label': 'Deze week' }, dagen.map(d => { const w = wat(d); return h('li', { class: `${w}${d === dag ? ' nu' : ''}`, 'aria-label': `${dagNaam(d)}: ${ZEG[w]}` }, h('span', { text: dagNaam(d).slice(0, 2) }), h('i', { class: 'punt' }), h('span', { text: +d.slice(8, 10) })); }));
}

// ---------- Uitleg in een vel ----------
const blauw = (naam, alt) => Tekening.film(naam, alt);
const hout = (naam, alt) => { const e = Tekening.film(naam, alt); e.classList.add('kader'); return e; }; // een stuk wand krijgt een rand
const letopVak = tekst => (tekst ? h('p', { class: 'let-op', text: tekst }) : null);
function uitlegVel(oef, k, sets, zin) {
  const O = OEFENINGEN[oef], z = k && k.modus === 'zakken' && O.zakken, stap = oef === 'split' ? (k ? [O.stappen[k.modus]] : Object.values(O.stappen)) : null;
  vel(z ? z.naam : kortNaam(oef), stap ? stap.map(s => [stap.length > 1 ? h('h3', { text: `${s.hoe}: ${s.kort}` }) : null, blauw(s.beeld, s.kort)]) : blauw(beeldVan(oef, k), `Zo doe je ${kortNaam(oef).toLowerCase()}`),
    zin ? h('p', { class: 'groot', text: zin }) : null, h('ol', { class: 'genummerd' }, (z ? z.doe : O.doe).map(x => h('li', { text: x }))), letopVak(O.letop),
    k && sets ? h('p', { class: 'setuitleg' }, h('b', { text: `${setsKort(k, sets)}${oef === 'split' ? ' per been' : ''}${setsBij(oef, k) ? `, ${setsBij(oef, k)}` : ''}` }), setsUitleg(k, sets, oef)) : null);
}
// week 6 laat je zien hoe het fout en hoe het goed gaat
const themaFilm = week => (themaNr(week) === 6 ? h('div', { class: 'duo' }, [['zonder', 'Je draait weg', 'fout-t', 'M-4-4L4 4M4-4L-4 4'], ['met', 'Je blijft hangen', 'goed-t', 'M-5 0.5L-1.5 4L5-4']].map(([f, t, kl, d]) => h('figure', {}, hout(f, t), h('figcaption', {}, h('span', { 'aria-hidden': 'true', html: `<svg viewBox="-12 -12 24 24"><g class="teken ${kl}"><circle r="11"/><path d="${d}"/></g></svg>` }), t)))) : hout('t' + themaNr(week), `Zo doe je het: ${thema(week).titel.toLowerCase()}`));
const goedAls = week => h('p', { class: 'goedals' }, h('b', { text: 'Goed als ' }), thema(week).goed);
const themaVel = week => { const t = thema(week); vel(t.titel, themaFilm(week), h('p', { class: 'groot', text: t.doe }), t.extra ? h('p', { class: 'sub', text: t.extra }) : null, letopVak(t.letop), goedAls(week), h('p', { class: 'sub', text: `Techniek van week ${themaNr(week)}. Je oefent het op vijf makkelijke routes, elk twee keer.` })); };
const valVel = () => vel('Zo val je', blauw('vallen', 'Zo land je en rol je door'), h('ul', { class: 'lijstje' }, VALREGELS.map(x => h('li', { text: x }))));
const acht = lijst => h('div', { class: 'acht' }, lijst.map(([film, groot, kleintje, titel, uitleg, goed]) => h('button', { type: 'button', onclick: () => vel(titel, (film === 'makkelijk' ? hout : blauw)(film, titel), h('p', { class: 'groot', text: `${hoofd(groot)} ${kleintje}` }), h('p', { text: uitleg }), goed ? h('p', { class: 'goedals', text: goed }) : null) }, h('span', { 'aria-hidden': 'true', html: Tekening.stil(film) }), h('span', {}, h('b', { text: groot }), h('small', { text: kleintje })))));

function pijnVel(...onder) {
  const kleur = { rood: 'var(--rood)', oranje: 'var(--oranje)', groen: 'var(--goed)' };
  return vel('Doet er iets pijn?', h('ul', { class: 'trap' }, ['rood', 'oranje', 'groen'].map(k => { const s = STOPLICHT[k]; return h('li', {}, h('i', { style: `background:${kleur[k]}`, 'aria-hidden': 'true' }), h('h3', { text: s.kop }), h('p', { class: 'wat', text: `${s.wat}.` }), s.doen.map(x => h('p', { text: x }))); })),
    ...onder, h('h3', { text: 'Spaar je vingers, die hebben tijd nodig. Deze 13 weken niet:' }), h('ul', { class: 'zes', style: 'margin-top:12px' }, [['hangboard', 'Hangboard', 'balk met randjes'], ['board', 'Kilterboard, Moonboard', 'wand met lampjes'], ['randje', 'Kleine randjes', 'op een overhang']].map(([d, t, u]) => h('li', { style: 'font-size:16px;line-height:1.2;font-weight:500' }, h('span', { class: 'plaatje', style: 'height:88px', 'aria-hidden': 'true', html: Plaat.ding(d) }), t, h('small', { text: u })))),
    letopVak('Dit zijn vuistregels. De app kan niet zien wat er mis is.'));
}
const pijnRegel = () => regel('Doet er iets pijn?', 'Doorgaan, rustig aan of stoppen', () => pijnVel(), { na: h('span', { class: 'lampjes', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')) });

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
  const uit = (o, ...kids) => h('main', { class: 'dag' }, held(Object.assign({}, kop, o)), h('div', { class: 'blad' }, kids), o.voet ? voet(o.voet) : null);
  const rustig = (o, ...kids) => uit(Object.assign({ beeld: Plaat.rust(week) }, o), weekroute(dag), h('div', { class: 'regels' }, kids));

  if (b) {
    const oud = b.datum !== dag, deel = deelNaam(b.delen[Math.min(b.stap, b.delen.length - 1)], b.week).toLowerCase();
    if (oud) return uit({ titel: 'Er staat nog een training open', onder: null, voet: [grijp('Afmaken', null, () => Sessie.hervat()), kleintjes(klein('Stop en bewaar', () => Sessie.klaar()), klein('Gooi weg', () => Sessie.weg()))] }, h('div', { class: 'regels' }, regel(SOORTEN[b.soort].naam, hoofd(datumLang(b.datum)))));
    return uit({ titel: b.pauze ? 'Pauze' : 'Je bent bezig', onder: null, sub: b.pauze ? `Sinds ${kloktijd(b.pauze)}. De klok staat stil.` : null, beeld: b.pauze ? Plaat.rust(week) : null, voet: [grijp('Ga verder', null, () => Sessie.hervat()), kleintjes(klein('Stoppen', () => Sessie.stoppen()))] }, h('div', { class: 'regels' }, regel(SOORTEN[b.soort].naam, `Je bent bij ${deel}.`)));
  }
  if (klaarVandaag.length && p.soort !== 'blok') return rustig({ titel: 'Klaar voor vandaag', sub: 'Van rust word je sterker.', onder: null }, volg ? straks(volg.dag, volg.plan) : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null,
    klaarVandaag.some(s => s.soort === 'test') && st.backupOp !== dag ? regel('Bewaar een back-up', 'Voor als je telefoon stukgaat', () => Kopie.bewaar()) : null, pijnRegel());
  if (p.soort === 'blok') {
    const waar = st.blok.waar && st.blok.waar.length ? `Je ${opsom(st.blok.waar.map(x => PLEKKEN[x].toLowerCase()))} waren niet goed` : 'Je had pijn';
    return uit({ titel: 'Even niet klimmen', onder: null, beeld: Plaat.rust(week), voet: grijp('Het is weer goed', null, () => { st.blok = null; st.terug = true; bewaar(); teken(); meld('Fijn. Je eerste training is kort en rustig.'); }) }, h('p', { text: `${waar} op ${datumMetMaand(st.blok.sinds)}. Laat een fysiotherapeut of huisarts ernaar kijken voordat je weer begint. De app kan niet zien wat er mis is.` }), h('p', { class: 'sub', style: 'margin:10px 0 18px', text: 'Je eerste training daarna is kort en rustig.' }), h('div', { class: 'regels' }, pijnRegel()));
  }
  if (p.soort === 'wacht') return vVoor(dag, p);
  if (p.soort === 'klaar') return uit({ titel: '13 weken klaar', onder: null, sub: `Kijk wat er veranderd is sinds ${datumMetMaand((st.sessies.find(s => s.soort === 'test') || { datum: st.start }).datum)}.`, beeld: Plaat.rust(13), voet: grijp('Je voortgang', null, () => ga('voortgang')) }, h('div', { class: 'regels' }, regel('Blijf trainen', 'Kies zelf wat je vandaag doet', () => tochTrainen(dag)), pijnRegel()));
  if (['test', 'vol', 'lol', 'kort', 'thuis'].includes(p.soort)) {
    const eerste = !st.sessies.some(s => s.soort === 'test');
    const waarom = p.soort === 'test' ? (eerste ? 'Kijk wat je kunt. Je kunt het niet fout doen.' : 'Kijk wat erbij is gekomen.') : { 'dinsdag-gemist': 'Vandaag in plaats van dinsdag.', terug: 'Je bent net terug, dus kort en rustig.', 'gitaarles-onbekend': 'Alleen als je vandaag kunt.', 'test-later': 'De testdag schuift op. Eerst een rustige week.' }[p.reden] || (p.half === 'rustweek' ? 'Rustweek: je doet de helft.' : p.half === 'pauze' ? 'Na je pauze begin je met de helft.' : null);
    const { delen } = delenVan(p.soort, { open: p.open, half: p.half });
    return uit({ titel: SOORTEN[p.soort].naam, onder: eerste ? null : kop.onder, sub: waarom, deel: p.soort !== 'thuis' ? () => meevragen(dag, p.soort) : null, voet: grijp('Start', null, () => ga('check', p.soort)) },
      R.oranjeTeLang(st, dag) ? letopVak('Je hebt al twee weken ergens last van. Ga er een keer mee naar een fysiotherapeut.') : null, tijdlijn(delen, p, p.soort), h('button', { class: 'link nietheel', type: 'button', text: 'Lukt het niet helemaal?', onclick: () => lukNiet(dag, p) }));
  }
  const open = p.open && p.open.length ? p.open : null;
  return rustig({ titel: 'Rustdag', sub: p.reden === 'kan-niet' ? 'Vandaag niet. Je hoeft niets in te halen.' : 'Van rust word je sterker.', onder: null },
    open ? h('div', { class: 'open-kracht' }, h('p', { text: `Van dinsdag staan je ${opsom(open.map(o => (o === 'dip' ? 'push-ups' : 'split squats')))} nog open. Een kwartier thuis is genoeg.` }), klein('Nu doen', () => ga('check', 'krachtthuis'))) : null,
    volg ? straks(volg.dag, volg.plan) : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null, regel('Toch trainen', null, () => tochTrainen(dag)), pijnRegel());
}
// het eerste scherm, voor de testdag. De tekst staat naast het plaatje, dan past alles in beeld
function vVoor(dag, p) {
  const later = R.verschil(dag, st.start) > 0, toets = { week: 0, half: false };
  const DOE = [['0:00', 'warm', 'Opwarmen'], ['0:10', 'vallen', 'Vallen'], ['0:30', 'klimtest', 'Klimmen', 'je niveau bepalen'], ['1:30', 'pullmax', 'Kracht', 'hoeveel haal je er?']];
  return h('main', { class: 'dag voor' }, held({ kop: hoofd(datumLang(dag)), titel: later ? `${hoofd(wanneer(st.start))} begin je` : 'Je testdag staat nog open', klas: 'naast', sub: 'Beter boulderen in 13 weken. Je traint elke dinsdag en zondag, Steil zegt wat je doet en telt mee.', beeld: Plaat.kijk() }), h('div', { class: 'blad' },
    h('h2', { text: 'Eerst een testdag' }), h('p', { class: 'sub', style: 'margin:3px 0 6px', text: 'Je schema begint waar jij nu bent.' }),
    h('ol', { class: 'route' }, DOE.map(([t, d, n, bij], i) => halte(n, { tijd: t, klas: i ? '' : 'eerste', na: bij ? h('em', { style: 'color:var(--tekst2)', text: bij }) : null, doe: () => deelVel(d, toets, 'test') })), halte('Klaar', { tijd: '1:45', klas: 'eind' })),
    h('p', { class: 'sub', style: 'margin-top:12px' }, h('b', { style: 'color:var(--inkt)', text: 'Neem mee: ' }), 'klimschoenen (huren kan ook), water, eten en een volle telefoon.'),
    h('div', { style: 'margin:16px 0 14px' }, kleintjes(klein('Vraag iemand mee', () => meevragen(later ? st.start : dag, 'test')), klein('Nu al beginnen', () => ga('check', 'test'))))));
}

// ---------- Wat verandert er de volgende keer? ----------
const REDEN = {
  meer: () => '', zwaarder: x => (x.oef === 'split' && x.was.modus !== x.wordt.modus ? `Een stap zwaarder: ${OEFENINGEN.split.stappen[x.wordt.modus].kort}` : `Zwaarder: ${setsBij(x.oef, x.wordt)}`), gelijk: () => 'Hetzelfde, want je was op', nogeens: () => 'Nog een keer hetzelfde', terug: x => `Even ${x.wordt.herh} per set, dan gaat het weer netjes`,
  testdag: () => 'Op je volgende testdag kijk je of er een hele lukt', rustweek: () => 'Hetzelfde, het is rustweek', pauze: () => 'Hetzelfde, je bent net terug', kort: () => 'Hetzelfde, dit was een korte training', oranje: () => 'Hetzelfde tot het niet meer gevoelig is', 'nieuwe-set': () => 'Evenveel per set, maar je doet er een set bij', gestopt: () => 'Hetzelfde, want je deed niet alle sets',
};
const setsRij = (oef, k, n, onder) => h('li', {}, h('span', {}, kortNaam(oef), onder ? h('small', { text: onder }) : null), h('em', { text: setsKort(k, n) }));
function nieuwsLijst(n, was, week) {
  return h('ul', { class: 'delen' }, n.map(x => {
    if (x.niveau) return h('li', {}, h('span', {}, 'Je niveau', h('small', { text: `Drie routes van ${x.niveau} gehaald` })), h('em', { text: `nu ${x.niveau}` }));
    const a = R.aantalSets(x.oef, x.was, was), b = R.aantalSets(x.oef, x.wordt, week);
    return setsRij(x.oef, x.wordt, b, x.reden === 'meer' ? setMinder(x.was, a, x.wordt, b) || setsBij(x.oef, x.wordt) : REDEN[x.reden](x));
  }));
}
