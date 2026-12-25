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
const getal = n => String(Math.round(n * 10) / 10).replace('.', ',');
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
  vandaag: '<path d="M4 20H20M17 20L9 4"/><circle cx="8.6" cy="10" r="1.9" class="vol"/>',
  week: '<path d="M4 6H20M4 12H20M4 18H14"/>',
  voortgang: '<path d="M4 20V14H9V9H14V4H20"/>',
  tandwiel: '<path d="M4 7H13M19 7H20M4 17H5M11 17H20"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  sluit: '<path d="M6 6L18 18M18 6L6 18"/>',
  terug: '<path d="M14.5 5L7.5 12L14.5 19"/>',
  verder: '<path d="M9.5 5L16.5 12L9.5 19"/>',
  vink: '<path d="M5 12.5L10 17.5L19.5 7"/>',
  uitleg: '<path d="M12 11V17M12 7.2V7.3"/><circle cx="12" cy="12" r="9"/>',
};
const icoon = n => h('span', { class: 'ic', 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24">${ICOON[n]}</svg>` });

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
  wek() { try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} },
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
const knop = (tekst, onclick, soort = '') => h('button', { class: 'knop ' + soort, type: 'button', onclick, text: tekst });
const linkje = (tekst, onclick) => h('button', { class: 'linkje', type: 'button', onclick, text: tekst });

// ---------- Schermen wisselen ----------
let scherm = { naam: 'vandaag' };
const app = () => document.getElementById('app');
function ga(naam, arg) { scherm = { naam, arg }; if (naam !== 'week') weekKijk = null; teken(); scrollTo(0, 0); }
function teken() {
  const el = app(), f = SCHERMEN[scherm.naam] || SCHERMEN.vandaag;
  const vol = ['sessie', 'check', 'klaar', 'installeer'].includes(scherm.naam);
  document.body.dataset.scherm = scherm.naam;
  if (scherm.naam === 'sessie' && !st.bezig) { ga('vandaag'); return; }
  let inhoud;
  try { inhoud = f(scherm.arg); } catch (e) { console.error(e); inhoud = vKapot(e); }
  el.replaceChildren(inhoud, ...(vol ? [] : [balk()]));
}
// vangnet: liever een uitweg dan een leeg scherm midden in je training
function vKapot(e) {
  return h('main', { class: 'gewoon' }, h('h1', { text: 'Dit scherm lukt niet' }), h('p', { class: 'sub', text: 'Je trainingen zijn er nog. Probeer het opnieuw. Lukt het weer niet, bewaar dan eerst een back-up.' }),
    knop('Opnieuw', () => ga('vandaag'), 'groot'), knop('Bewaar een back-up', () => Kopie.bewaar(), 'groot rand'),
    h('div', { class: 'linkjes' }, linkje('Zet een back-up terug', () => Kopie.kies()), st.bezig ? linkje('Gooi de open training weg', () => { st.bezig = null; bewaar(); ga('vandaag'); }) : null),
    h('p', { class: 'versie', text: `Stuur dit naar Claude: ${e && e.message} (scherm ${scherm.naam}, versie ${document.documentElement.dataset.versie})` }));
}
function balk() {
  const t = (naam, tekst) => h('button', { type: 'button', class: 'tab', 'aria-current': scherm.naam === naam ? 'page' : null, onclick: () => ga(naam) }, icoon(naam), h('span', { text: tekst }));
  return h('nav', { class: 'balk', 'aria-label': 'Hoofdmenu' }, t('vandaag', 'Vandaag'), t('week', 'Week'), t('voortgang', 'Voortgang'));
}
const kopTerug = (titel, naar) => h('header', { class: 'kop-terug' }, h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Terug', onclick: () => ga(naar) }, icoon('terug')), h('h1', { text: titel }));

// ---------- Doelen als tekst ----------
const modusNaam = (oef, k) => (k && k.modus === 'zakken' && OEFENINGEN[oef].zakken ? OEFENINGEN[oef].zakken.naam : OEFENINGEN[oef].naam);
const beeldVan = (oef, k) => (oef === 'split' ? OEFENINGEN.split.stappen[k ? k.modus : 'stap1'].beeld : k && k.modus === 'zakken' ? OEFENINGEN[oef].zakken.beeld : OEFENINGEN[oef].beeld);
function doelTekst(oef, k, sets) {
  const basis = `${sets ? sets + ' × ' : ''}${k.herh}`;
  if (oef === 'split') return basis + (k.modus === 'stap3' ? `, 2 × ${getal(k.kg)} kilo` : '');
  if (k.modus === 'zakken') return basis + ' zakken';
  return basis + (k.kg ? `, +${getal(k.kg)} kilo` : '');
}
const DEEL = {
  warm: ['Opwarmen', 10], warmthuis: ['Opwarmen', 5], vallen: ['Vallen oefenen', 10], pullmax: ['Pull-ups testen', 5], klimtest: ['Je niveau bepalen', 50], dipmax: ['Dips testen', 5], splittest: ['Benen testen', 8],
  pull: ['Pull-ups', 6], techniek: ['Techniek', 15], hard: ['Moeilijke routes', 40], dip: ['Dips', 9], pushextra: ['Push-ups erna', 4], push: ['Push-ups', 9], split: ['Split squats', 10], vrij: ['Klimmen', 60],
};
// de onderdelen van een training, met de push-ups die na de dips horen
function delenVan(soort, o = {}) {
  const l = R.onderdelen(st, soort, o), i = l.indexOf('dip'), extra = i < 0 ? 0 : R.pushErbij(st.kracht.dip, { soort, half: o.half });
  if (extra) l.splice(i + 1, 0, 'pushextra');
  return { delen: l, extra };
}
function deelRegel(deel, p, soort) {
  const o = { soort, half: p.half }, k = st.kracht;
  const kr = oef => (k[oef] ? doelTekst(oef, k[oef], R.aantalSets(oef, k[oef], p.week, o)) : '');
  if (['pull', 'dip', 'push', 'split'].includes(deel)) return [deel === 'pull' || deel === 'dip' ? modusNaam(deel, k[deel]).replace(', alleen zakken', '') : DEEL[deel][0], kr(deel)];
  if (deel === 'pushextra') return [DEEL.pushextra[0], `${R.pushErbij(k.dip, o)} × ${k.push.herh}`];
  if (deel === 'hard') { const r = R.routes(st, o); return [DEEL.hard[0], `${r.aantal} op niveau ${R.zwaarNiveau(st)}`]; }
  if (deel === 'vrij') return [DEEL.vrij[0], soort === 'kort' ? '25 min' : '60 min'];
  return [DEEL[deel][0], `${DEEL[deel][1]} min`];
}

// ---------- Vandaag ----------
function wandNu(dag) {
  const begin = st.basis ? R.plus(st.basis, -1) : st.start, tot = R.WEKEN * 7;
  const plek = d => Math.max(0, Math.min(1, R.verschil(begin, d) / tot)), grepen = [], w = R.weekNr(st, dag);
  if (!st.basis) for (let i = 0; i <= tot; i += 7) { grepen.push({ t: i / tot }); if (i < tot) grepen.push({ t: (i + 2) / tot }); }
  else for (let i = 0; i <= tot; i++) {
    const d = R.plus(begin, i), s = st.sessies.find(x => x.datum === d || (i === 0 && x.datum < d));
    if (s) grepen.push({ t: i / tot, soort: s.soort, gedaan: true });
    else if (R.rooster(st, d) !== 'rust' || i === 0) grepen.push({ t: i / tot });
  }
  const week = w < 1 ? 'voor de start' : `week ${Math.min(w, 13)} van 13`;
  return h('div', { class: 'wandvak', html: Tekening.wand({ week: w, grepen, nu: plek(dag), tekst: `Je klimwand, ${week}: ${Tekening.graden(w)} graden overhang, ${st.sessies.length} trainingen gedaan.` }) });
}
function koptekst(dag, p) {
  const f = p.week >= 1 && p.week <= 13 ? `Week ${p.week} van 13, ${R.FASEN[p.fase].toLowerCase()}` : p.week > 13 ? 'Schema afgerond' : st.basis ? `Week 1 begint ${wanneer(st.basis)}` : 'Voor de start';
  return h('div', { class: 'boven' }, h('div', {}, h('p', { class: 'datum', text: hoofd(datumLang(dag)) }), h('p', { class: 'fase', text: f })),
    h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Instellingen', onclick: () => ga('instellingen') }, icoon('tandwiel')));
}
const delenLijst = (delen, p, soort) => h('ul', { class: 'delen' }, delen.map(d => { const [a, b] = deelRegel(d, p, soort); return h('li', {}, h('span', { text: a }), h('b', { text: b })); }));

function meevragen(dag, soort) {
  const tekst = `Ik ga ${datumLang(dag)} boulderen${soort === 'test' ? '' : ' en wat kracht doen'}. Ga je mee?`;
  if (navigator.share) navigator.share({ text: tekst }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(tekst).then(() => meld('Tekst gekopieerd. Plak hem in een bericht.'), () => meld(tekst));
}
function kanNiet(dag, p) {
  const zet = (keuze, tekst) => dicht => () => { st.dagen[dag] = { keuze }; bewaar(); dicht(); teken(); if (tekst) meld(tekst); };
  const di = R.weekdag(dag) === R.DI, les = di ? R.gitaarles(st, R.plus(dag, 2)) : true;
  vel('Vandaag niet naar de hal',
    p.soort === 'test' ? h('p', { text: 'De testdag schuift door naar je volgende klimdag.' }) : null,
    p.soort !== 'test' ? dicht => h('button', { class: 'keuze', type: 'button', onclick: zet('thuis')(dicht) }, h('b', { text: 'Kracht thuis doen' }), h('span', { text: '25 minuten: pull-ups, push-ups en split squats.' })) : null,
    dicht => h('button', { class: 'keuze', type: 'button', onclick: zet('niet', di && les !== true ? 'Donderdag staat klaar als inhaaldag.' : 'Genoteerd. Het schema gaat gewoon verder.')(dicht) }, h('b', { text: 'Vandaag niets doen' }), h('span', { text: di && les !== true ? 'Dan staat donderdag klaar om te klimmen.' : 'Je hoeft niets in te halen.' })));
}
function tochTrainen(dag, p) {
  const gisteren = st.sessies.some(s => s.datum === R.plus(dag, -1) && R.klimt(s));
  vel('Toch trainen',
    gisteren ? h('p', { text: 'Je klom gisteren. Je vingers herstellen langzamer dan je spieren, dus houd het rustig.' }) : null,
    dicht => ['vol', 'kort', 'lol', 'thuis'].map(s => h('button', { class: 'keuze', type: 'button', onclick: () => { dicht(); ga('check', s); } }, h('b', { text: SOORTEN[s].naam }), h('span', { text: SOORTEN[s].duur }))));
}
function gewichtVak(dag) {
  const g = st.gewicht.find(x => x.datum === dag), laatst = [...st.gewicht].sort((a, b) => (a.datum < b.datum ? 1 : -1))[0];
  const inp = h('input', { type: 'text', inputmode: 'decimal', id: 'kg', autocomplete: 'off', placeholder: laatst ? getal(laatst.kg) : '', value: g ? getal(g.kg) : null });
  const doe = () => {
    const kg = parseFloat(inp.value.replace(',', '.'));
    if (!(kg >= 40 && kg <= 180)) { fout.textContent = 'Vul je gewicht in kilo in, bijvoorbeeld 80,5.'; inp.focus(); return; }
    st.gewicht = st.gewicht.filter(x => x.datum !== dag).concat({ datum: dag, kg: Math.round(kg * 10) / 10 }).sort((a, b) => (a.datum < b.datum ? -1 : 1));
    const tip = R.gewichtTip(st, dag); if (tip) st.tipOp = dag;
    bewaar(); teken();
    if (tip) vel('Je gewicht staat stil', h('p', { text: 'Je bent drie weken niet aangekomen. Eet iets meer, bijvoorbeeld een extra bak kwark met muesli per dag. Dat is genoeg.' }));
    else meld('Gewicht bewaard.');
  };
  const fout = h('p', { class: 'fout', 'aria-live': 'polite' });
  return h('form', { class: 'gewicht', onsubmit: e => { e.preventDefault(); doe(); } }, h('label', { for: 'kg', text: g ? 'Gewicht vandaag' : 'Weeg jezelf, als je wilt' }), h('div', { class: 'gewicht-rij' }, inp, h('span', { text: 'kilo' }), knop(g ? 'Wijzig' : 'Bewaar', doe, 'klein')), fout);
}

function vVandaag() {
  const dag = vandaag(), p = R.plan(st, dag), gedaan = R.opDag(st, dag), b = st.bezig;
  const uit = (titel, sub, ...kids) => h('main', { class: 'vandaag' }, koptekst(dag, p), wandNu(dag), h('div', { class: 'inhoud' }, h('h1', { text: titel }), sub ? h('p', { class: 'sub', text: sub }) : null, kids));
  const volg = R.volgende(st, dag), volgTekst = volg ? `Je volgende training is ${wanneer(volg.dag)}: ${SOORTEN[volg.plan.soort].kort}.` : '';

  if (b) {
    const oud = b.datum !== dag;
    return uit(oud ? 'Er staat nog een training open' : 'Je bent bezig', `${SOORTEN[b.soort].naam}, ${oud ? datumLang(b.datum) : `onderdeel ${Math.min(b.stap + 1, b.delen.length)} van ${b.delen.length}`}.`,
      knop(oud ? 'Afmaken' : 'Ga verder', () => ga('sessie'), 'groot'),
      h('div', { class: 'linkjes' }, linkje('Stop en bewaar wat ik deed', () => Sessie.klaar()), linkje('Gooi weg', () => Sessie.weg())));
  }
  if (gedaan.length && p.soort !== 'blok') {
    const s = gedaan[gedaan.length - 1];
    return uit('Dat was het voor vandaag', `${SOORTEN[s.soort].naam} gedaan. ${volgTekst}`, s.nieuws && s.nieuws.length ? [h('h2', { text: 'Volgende keer' }), nieuwsLijst(s.nieuws)] : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null,
      h('div', { class: 'linkjes' }, linkje('Toch nog iets doen', () => tochTrainen(dag, p))));
  }
  if (p.soort === 'blok') return uit('Even niet klimmen', `Je gaf op ${datumLang(st.blok.sinds)} scherpe pijn of zwelling aan${st.blok.waar && st.blok.waar.length ? ` (${opsom(st.blok.waar.map(x => PLEKKEN[x].toLowerCase()))})` : ''}. Laat een fysiotherapeut of huisarts ernaar kijken voordat je weer begint. Deze app kan niet zien wat er mis is.`,
    knop('Het is weer goed', () => { st.blok = null; st.terug = true; bewaar(); teken(); meld('Fijn. Je eerste training is kort en rustig.'); }, 'groot'));
  if (p.soort === 'wacht') return uit(R.verschil(dag, st.start) > 0 ? `${hoofd(wanneer(st.start))} begin je` : 'Je testdag staat nog open', R.verschil(dag, st.start) > 0 ? `Je testdag is ${datumLang(st.start)}. Reken op ${SOORTEN.test.duur}.` : 'Doe hem op je volgende klimdag, of begin nu.',
    knop('Bekijk de oefeningen', () => ga('uitleg'), 'groot'), h('div', { class: 'linkjes' }, linkje('Begin nu al', () => ga('check', 'test')), linkje('Vraag iemand mee', () => meevragen(st.start, 'test'))),
    delenLijst(delenVan('test').delen, p, 'test'),
    h('p', { class: 'mee' }, h('b', { text: 'Neem mee: ' }), 'klimschoenen, water, iets te eten en een opgeladen telefoon.'));
  if (p.soort === 'klaar') return uit('Je route is af', 'Dertien weken klimmen zitten erop. Bij Voortgang zie je wat er veranderd is.', knop('Bekijk je voortgang', () => ga('voortgang'), 'groot'),
    h('div', { class: 'linkjes' }, linkje('Kopieer voor Claude', () => Kopie.claude()), linkje('Gewoon doortrainen', () => tochTrainen(dag, p))));
  if (['test', 'vol', 'lol', 'kort', 'thuis'].includes(p.soort)) {
    const waarom = { 'dinsdag-gemist': 'Je miste dinsdag, dus je haalt het vandaag in.', terug: 'Je bent net terug, dus kort en rustig.', 'gitaarles-onbekend': 'Alleen als je vandaag geen gitaarles hebt.', 'test-later': 'De testdag schuift op. Eerst een rustige week.' }[p.reden];
    const half = p.half === 'rustweek' ? 'Rustweek: alles half.' : p.half === 'pauze' ? 'Na je pauze begin je met de helft.' : null;
    const th = p.soort === 'vol' ? `Thema: ${thema(p.week).titel.toLowerCase()}.` : null;
    const { delen } = delenVan(p.soort, { open: p.open, half: p.half }), duur = p.half && p.soort === 'vol' ? 'een uur' : SOORTEN[p.soort].duur;
    return uit(SOORTEN[p.soort].naam, [waarom, half, th, `Ongeveer ${duur}.`].filter(Boolean).join(' '),
      R.oranjeTeLang(st, dag) ? h('p', { class: 'let-op', text: 'Je hebt al twee weken ergens last van. Ga er een keer mee naar een fysiotherapeut.' }) : null,
      knop('Start', () => ga('check', p.soort), 'groot'),
      h('div', { class: 'linkjes' }, p.soort === 'vol' ? linkje('Korter', () => ga('check', 'kort')) : null, linkje('Kan niet', () => kanNiet(dag, p)), p.soort !== 'thuis' ? linkje('Vraag iemand mee', () => meevragen(dag, p.soort)) : null),
      delenLijst(delen, p, p.soort));
  }
  const open = p.open && p.open.length ? p.open : null;
  return uit('Rust', p.reden === 'kan-niet' ? `Vandaag niet. ${volgTekst}` : volgTekst,
    open ? h('div', { class: 'open' }, h('p', { text: `Van dinsdag staan je ${opsom(open.map(o => (o === 'dip' ? 'push-ups' : 'split squats')))} nog open. Een kwartier thuis is genoeg.` }), knop('Nu doen', () => ga('check', 'krachtthuis'), '')) : null,
    R.weekdag(dag) === 0 ? gewichtVak(dag) : null,
    h('div', { class: 'linkjes' }, linkje('Toch trainen', () => tochTrainen(dag, p)), linkje('Bekijk de oefeningen', () => ga('uitleg'))));
}

const REDEN = {
  meer: d => `Volgende keer ${d}`, zwaarder: d => `Een zwaardere stap: ${d}`, gelijk: d => `Nog een keer ${d}, want je was op`, nogeens: d => `Nog een keer ${d}`, terug: d => `Een stapje terug: ${d}`,
  testdag: () => 'Op je volgende testdag kijk je of er een hele lukt', rustweek: d => `Blijft ${d} in de rustweek`, pauze: d => `Blijft ${d} na je pauze`, kort: d => `Blijft ${d} na een korte training`, oranje: d => `Blijft ${d} zolang het gevoelig is`, 'nieuwe-set': d => `Blijft ${d}, want er is een set bij gekomen`, gestopt: d => `Blijft ${d}, want je deed niet alle sets`,
};
const nieuwsLijst = n => h('ul', { class: 'delen nieuws' }, n.map(x => (x.niveau ? h('li', {}, h('span', { text: 'Klimniveau' }), h('b', { text: `Naar niveau ${x.niveau}` })) : h('li', {}, h('span', { text: OEFENINGEN[x.oef].naam.replace(' met je voeten omhoog', '') }), h('b', { text: REDEN[x.reden](doelTekst(x.oef, x.wordt) + (x.oef === 'split' && x.reden === 'zwaarder' ? `, ${OEFENINGEN.split.stappen[x.wordt.modus].kort}` : '')) })))));
