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
  terug: '<path d="M15 5L8 12L15 19"/>', verder: '<path d="M8.5 4.5L16 12L8.5 19.5"/>', omlaag: '<path d="M4.5 8.5L12 16L19.5 8.5"/>', sluit: '<path d="M6 6L18 18M18 6L6 18"/>', vink: '<path d="M4.5 12.5L10 18L19.5 7"/>', streep: '<path d="M6 12H18"/>',
  deel: '<path d="M12 15V3.5M7.5 7.5L12 3L16.5 7.5M5 11.5V20H19V11.5"/>', info: '<path d="M12 11V18M12 6V6.2"/>', camera: '<path style="fill:currentColor;stroke-width:2" d="M3 8.6C3 7.2 4 6.2 5.4 6.2H12.8C14.2 6.2 15.2 7.2 15.2 8.6V15.4C15.2 16.8 14.2 17.8 12.8 17.8H5.4C4 17.8 3 16.8 3 15.4ZM18 11.4L21.4 9V15L18 12.6Z"/>',
  tand: '<path d="M4 7H13M17.5 7H20M4 17H6.5M11 17H20"/><circle cx="15.2" cy="7" r="2.4"/><circle cx="8.8" cy="17" r="2.4"/>',
  vandaag: '<path class="vlak" d="M4 10.5C3.4 6 8 3.4 12.4 3.8S21 6.4 21 11.4S18.2 20.8 11.8 20.6S4.6 15 4 10.5Z"/><circle class="bout" cx="12.4" cy="12.2" r="2.5"/>',
  schema: '<path class="weg" d="M5 18.6C11.5 18.4 17 14.4 19 5.6"/><circle class="vlak" cx="4.9" cy="18.5" r="3.1"/><circle class="vlak" cx="14.2" cy="14.2" r="3.1"/><circle class="vlak" cx="19" cy="5.4" r="3.1"/>',
  voortgang: '<rect class="vlak" x="3" y="13" width="5" height="8" rx="1.8"/><rect class="vlak" x="9.5" y="8.4" width="5" height="12.6" rx="1.8"/><rect class="vlak" x="16" y="3" width="5" height="18" rx="1.8"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8V16M8 12H16"/>', kompas: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5Z"/>',
  pleister: '<g transform="rotate(-45 12 12)"><rect class="vlak" x="1.5" y="7" width="21" height="10" rx="5"/><rect class="gaas" x="8" y="7" width="8" height="10"/><path class="stip" d="M10.4 10.3V10.4M13.6 10.3V10.4M10.4 13.6V13.7M13.6 13.6V13.7"/></g>',
  boek: '<path class="vlak" d="M3 5.4C6 4.2 9.4 4.4 12 6.2C14.6 4.4 18 4.2 21 5.4V19C18 17.9 14.6 18.1 12 19.8C9.4 18.1 6 17.9 3 19Z"/><path class="stip" d="M12 6.6V19"/>',
  eten: '<path class="vlak" d="M3.4 11.2H20.6C20.6 16.4 17.4 20 12 20S3.4 16.4 3.4 11.2Z"/><path class="lijn" d="M8.4 8.2C7.2 6.8 9.6 5.8 8.4 4M12.6 8.2C11.4 6.8 13.8 5.8 12.6 4M16.6 8.2C15.4 6.8 17.8 5.8 16.6 4"/>',
  wolk: '<path class="vlak" d="M7 19.4A4.7 4.7 0 0 1 6.4 10A6 6 0 0 1 17.9 9.4A5 5 0 0 1 17.4 19.4Z"/><path class="stip" d="M12 16.4V11.4M9.9 13.4L12 11.2L14.1 13.4"/>',
  cijfer: '<rect class="vlak" x="3.4" y="3.4" width="17.2" height="17.2" rx="5"/><path class="stip" d="M10 9.2L12.6 7.4V16.8"/>',
  kaart: '<rect class="vlak" x="3" y="4.6" width="18" height="16" rx="4"/><path class="stip" d="M3.6 9.8H20.4"/><path class="lijn" d="M8 2.8V6M16 2.8V6"/>',
};
const icoon = (n, klas = '') => h('span', { 'aria-hidden': 'true', html: `<svg class="ic ${klas}" viewBox="0 0 24 24">${ICOON[n]}</svg>` });
const pijltje = () => icoon('verder', 'verderpijl');
// een icoon om op te tikken
const knopje = (n, naam, onclick, o = {}) => h('button', Object.assign({ class: 'rondknop', type: 'button', 'aria-label': naam, onclick }, o), icoon(n));

// ---------- Opslag ----------
const Opslag = {
  SLEUTEL: 'steil.v1', st: null, kapot: false,
  vul(s) {
    const n = R.nieuw(vandaag()), uit = Object.assign(n, s, { inst: { trillen: !s.inst || s.inst.trillen !== false }, kracht: Object.assign(n.kracht, s.kracht) });
    // van voor de versie zonder klokken: iets gevoelig stond toen alleen bij de training zelf
    if (uit.oranjeSinds && !uit.klacht) { const c = [...uit.sessies].reverse().map(x => x.check).find(x => x && x.kleur === 'oranje'); uit.klacht = { waar: (c && c.waar) || [], sinds: uit.oranjeSinds }; }
    delete uit.oranjeSinds;
    if (uit.bezig && uit.bezig.delen) uit.bezig = Training.vanOud(uit.bezig);
    return uit;
  },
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

// ---------- Trillen ----------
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
// ---------- Meldingen en vellen ----------
function meld(tekst) {
  const oud = document.querySelector('.meld'); if (oud) oud.remove();
  const e = h('div', { class: 'meld', role: 'status', text: tekst });
  document.body.append(e);
  setTimeout(() => e.remove(), 4200);
}
// een vel gaat meteen dicht. Wat je nog ziet wegschuiven is een afdruk ervan
function spook(d) {
  if (Tekening.rustig()) return;
  const r = d.getBoundingClientRect(), s = h('div', { class: 'vel spook', 'aria-hidden': 'true', style: `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` }), waas = h('div', { class: 'waas', 'aria-hidden': 'true' });
  s.append(...[...d.childNodes].map(n => n.cloneNode(true))); document.body.append(waas, s); s.scrollTop = d.scrollTop;
  setTimeout(() => { s.remove(); waas.remove(); }, 230);
}
function vel(titel, ...inhoud) {
  const d = h('dialog', { class: 'vel', 'aria-label': titel });
  const dicht = () => { spook(d); d.close(); d.remove(); };
  d.append(h('div', { class: 'vel-in' }, h('div', { class: 'vel-kop' }, h('h2', { text: titel }), knopje('sluit', 'Sluiten', dicht)), inhoud.map(x => (typeof x === 'function' ? x(dicht) : x))));
  d.addEventListener('click', e => { if (e.target === d) dicht(); });
  d.addEventListener('cancel', e => { e.preventDefault(); dicht(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return dicht;
}

// ---------- Knoppen ----------
// de grote knop: hooguit één per scherm
const grijp = (tekst, na, onclick, klas = '') => h('button', { class: `grijp ${klas}`, type: 'button', onclick }, h('b', { text: tekst }), na ? h('i', { text: na }) : null);
const voet = (...k) => h('div', { class: 'voet' }, k); // blijft onderaan staan
const klein = (tekst, onclick, klas = '') => h('button', { class: `klein ${klas}`, type: 'button', onclick, text: tekst });
const kleintjes = (...k) => (k.flat().some(Boolean) ? h('div', { class: 'kleintjes' }, k) : null);
const link = (tekst, onclick) => h('button', { class: 'link', type: 'button', onclick, text: tekst });
// een rond plaatje van een onderdeel, of een rond vakje met een icoon
const plaatje = deel => h('span', { class: `rondje k-${['techniek', 'hard', 'klimtest', 'vrij'].includes(deel) ? 'klim' : ['warm', 'vallen'].includes(deel) ? 'warm' : 'kracht'}`, 'aria-hidden': 'true', html: Plaat.mini(deel) });
const vakje = (n, kleur) => h('span', { class: `rondje v-${kleur}`, 'aria-hidden': 'true' }, icoon(n));
// een kaart met een kop, een zin en rechts iets kleins
const regel = (titel, sub, onclick, o = {}) => h(onclick ? 'button' : 'div', { class: `regel ${o.klas || ''}`, type: onclick ? 'button' : null, onclick }, o.voor || null, h('span', { class: 'regeltekst' }, h('b', { text: titel }), sub ? h('small', { text: sub }) : null), o.na ? (typeof o.na === 'string' ? h('em', { text: o.na }) : o.na) : null, onclick && !o.kaal ? pijltje() : null);

// ---------- Schermen wisselen ----------
let scherm = { naam: 'vandaag' };
const app = () => document.getElementById('app');
function ga(naam, arg) { scherm = { naam, arg }; if (naam !== 'schema') weekKijk = null; teken(true); scrollTo(0, 0); }
function teken(nieuw) { // nieuw: een ander scherm, dan komen de vakken één voor één binnen
  const el = app(), f = SCHERMEN[scherm.naam] || SCHERMEN.vandaag;
  const vol = ['vraag', 'check', 'klaar', 'installeer'].includes(scherm.naam);
  document.body.dataset.scherm = scherm.naam;
  let inhoud;
  try { inhoud = f(scherm.arg); } catch (e) { console.error(e); inhoud = vKapot(e); }
  if (nieuw) Feest.binnen(inhoud);
  el.replaceChildren(inhoud, ...(vol ? [] : [balk()]));
  kleurBoven();
}
// de balk met de klok krijgt de kleur van het scherm eronder
function kleurBoven() {
  const e = document.querySelector('#app .held') || document.body, k = getComputedStyle(e).backgroundColor;
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = k; });
  document.documentElement.style.background = innerWidth > 480 ? '' : k; // op een breed scherm blijft de rand naast de app gewoon wit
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
// bovenaan een scherm: datum, titel, een zin en rechts een tafereel
const lijnen = t => (Array.isArray(t) ? t.flatMap((x, i) => (i ? [h('br'), x] : [x])) : [t]);
function held(o) {
  return h('header', { class: `held ${o.klas || ''} ${o.beeld ? 'metbeeld' : ''}` }, o.beeld ? h('div', { class: 'tafereel', 'aria-hidden': 'true' }, o.beeld) : null,
    h('div', { class: 'held-kop' }, h('p', {}, h('b', { text: o.kop || '' }), o.onder ? h('span', { text: o.onder }) : null), o.tand === false ? null : knopje('tand', 'Instellingen', () => ga('instellingen'))),
    h('h1', {}, lijnen(o.titel)), o.sub ? h('p', { class: 'held-sub', text: o.sub }) : null, o.na || null);
}

// ---------- Een training in blokken ----------
const beeldVan = (oef, k) => (oef === 'split' ? OEFENINGEN.split.stappen[k ? k.modus : 'stap1'].beeld : k && k.modus === 'zakken' ? OEFENINGEN[oef].zakken.beeld : OEFENINGEN[oef].beeld);
const DUWOEF = () => (st.dipstation === false ? 'push' : 'dip'), TESTDUW = () => R.testDuw(st);
const eersteTest = () => !st.sessies.some(s => s.soort === 'test');
// hoelang ongeveer, met lopen en uitrusten erbij
const DUUR = { vol: '1 uur 45', test: '1 uur 45', lol: '1 uur 15', kort: '45 min', thuis: '25 min', krachtthuis: '15 min' };
const duurVan = (soort, o = {}) => (soort === 'vol' && o.half ? '1 uur' : DUUR[soort]);
const blokkenVan = p => R.blokken(st, p.soort, { half: p.half, week: p.week, open: p.open });
const blokInfo = (b, p, dag) => blokTekst(b.id, { week: p.week, soort: p.soort, les: lesOp(p.week, dag, p.half), half: p.half, wanden: R.wanden(p.week, dag, R.zwakste(st)), zwak: R.zwakste(st), oranje: !!st.klacht, eerste: eersteTest(), cijfer: st.klimniveau, duw: TESTDUW(), vallen: b.delen.includes('vallen') });
// de oefeningen van het blok kracht, met hoeveel je er vandaag doet. Voor je eerste testdag is dat nog niet bekend (k is dan leeg)
const krachtRijen = (b, p) => b.delen.map(deel => {
  const oef = deel === 'pushextra' ? 'push' : deel, k = st.kracht[oef]; if (!k) return { deel, oef, k, n: 0, naam: kortNaam(oef), bij: '', tekst: '', klein: '' };
  const n = deel === 'pushextra' ? R.pushErbij(st.kracht.dip, p) : R.aantalSets(oef, k, p.week, p);
  return { deel, oef, k, n, naam: kortNaam(oef), bij: [oef === 'split' ? 'per been' : '', setsBij(oef, k)].filter(Boolean).join(', '), tekst: setsKort(k, n), klein: setsKlein(oef, k) };
});
const BLOKKLEUR = { warm: 'warm', techniek: 'klim', vrij: 'klim', klimtest: 'klim', hard: 'hard', kracht: 'kracht', krachttest: 'kracht', pulltest: 'kracht' };
const BLOKBEELD = { kracht: 'pull', pulltest: 'pull', krachttest: 'dip' };
// Eén kaart per blok: wat je doet in één zin, en waar je op let. Tik erop voor de uitleg.
// o.antw: hoe het ging, als je dat al invulde. Dan tik je erop om het te veranderen (o.doe). o.noot: wat je al noteerde. o.kort: alleen de titel
function blokKaart(b, p, dag, o = {}) {
  const i = blokInfo(b, p, dag), af = o.antw !== undefined;
  return h('li', { class: `blokje b-${BLOKKLEUR[b.id]} ${af ? (o.antw === false ? 'af niet' : 'af') : ''}` },
    h('button', { class: 'blok-in', type: 'button', onclick: af && o.doe ? o.doe : () => blokVel(b, p, dag) }, h('span', { class: 'rondje', 'aria-hidden': 'true', html: Plaat.mini(BLOKBEELD[b.id] || b.id) }),
      h('span', { class: 'blok-tekst' }, h('span', { class: 'blok-kop' }, h('b', { text: i.titel }), af ? null : o.noot ? h('em', { class: `nootje${o.nieuw ? ' nieuw' : ''}` }, b.id === 'klimtest' ? null : h('i', { 'aria-hidden': 'true', html: Plaat.greepje() }), o.noot) : h('em', { text: i.duur })),
        af ? h('span', { class: 'hoe', text: Training.zeg(b.id, o.antw, lesOp(p.week, dag).id) }) : o.kort ? null : [i.zin ? h('span', { text: i.zin }) : null, i.let ? h('span', { class: 'let', text: i.let }) : null,
          b.id === 'kracht' ? h('span', { class: 'sets' }, krachtRijen(b, p).map(r => h('span', {}, h('span', {}, r.naam, r.klein ? h('small', { text: ` ${r.klein}` }) : null), h('strong', { text: r.tekst })))) : null]), af ? vakje(o.antw === false ? 'streep' : 'vink', o.antw === false ? 'grijs' : 'groen') : pijltje()));
}
const plankaarten = (p, dag, o = () => ({})) => h('ol', { class: 'plan' }, blokkenVan(p).map(b => blokKaart(b, p, dag, o(b))));

// tik op een blok: zo doe je het
function blokVel(b, p, dag) {
  const i = blokInfo(b, p, dag), n = st.klimniveau, houvast = c => (n && !eersteTest() ? h('p', { class: 'sub', text: `Houvast: voor jou is dat nu meestal een ${Math.max(1, Math.min(10, c))}.` }) : null);
  const lijst = l => h('ul', { class: 'lijstje' }, l.filter(Boolean).map(x => h('li', { text: x })));
  const oefeningen = l => h('div', { class: 'regels' }, l.map(([deel, naam, sub, doe]) => regel(naam, sub, doe, { voor: plaatje(deel) })));
  const maxRegel = oef => [oef, kortNaam(oef), 'Zoveel als je netjes kunt', () => uitlegVel(oef, null, null, 'Doe er zoveel als je netjes kunt. Nul mag ook.')];
  return {
    warm: () => (p.soort === 'thuis' || p.soort === 'krachtthuis' ? vel('Opwarmen', acht(OPWARMEN_THUIS)) : vel('Opwarmen', acht(OPWARMEN), b.delen.includes('vallen') ? h('div', { class: 'regels', style: 'margin-top:12px' }, regel('Vallen', 'Tien keer, van laag naar hoog', () => valVel(true), { voor: plaatje('vallen') })) : i.terug ? h('div', { class: 'regels', style: 'margin-top:12px' }, techRegel(i.terug, `Herhaal: ${TECHNIEK[i.terug].titel.toLowerCase()}`, 'Bij je vier makkelijke routes')) : null)),
    techniek: () => { const l = lesOp(p.week, dag, p.half); return lesVel(l, { zin: i.kaal, onder: p.week === 13 || st.klacht || l.id === 'minst' ? null : houvast(l.stap === 2 ? n : n - 1) }); },
    hard: () => {
      const z = R.zwakste(st), top = Object.fromEntries(R.types(st).map(x => [x.t, x.top])), haalde = [...new Set(R.wanden(p.week, dag, z))].filter(t => top[t]).map((t, j) => `${TYPE[t].op} ${j ? '' : 'haalde je tot nu toe '}een\u00a0${top[t]}`);
      return vel(i.titel, hout('t8', 'Een moeilijke route'), h('p', { class: 'groot', text: i.zin }), z ? h('div', { class: 'regels', style: 'margin-top:13px' }, regel(`Eerst ${TYPE[z].een}`, 'Daar valt het meest te winnen, en nu ben je nog fris.', () => typeVel(z), { voor: typePrent(z) })) : null,
        lijst([...MOEILIJKTIPS, i.mee, GEHAALD]), haalde.length ? h('p', { class: 'sub', text: `Houvast: ${haalde.join(', ')}.` }) : houvast(n + 1));
    },
    vrij: () => vel(i.titel, hout('t6', 'Klimmen'), h('p', { class: 'groot', text: i.zin }), p.soort === 'lol' && !st.klacht ? [h('h3', { text: 'Zin in iets extra’s?' }), h('div', { class: 'regels', style: 'margin-top:9px' }, EXTRA.map(x => techRegel(x)))] : null),
    kracht: () => { const r = krachtRijen(b, p); return vel(i.titel, h('p', { class: 'duurtje', text: 'Rust een minuut of twee tussen je sets.' }), oefeningen(r.map(x => [x.deel, x.naam, [x.tekst || 'Hoeveel weet je na je testdag', x.bij].filter(Boolean).join(', '), () => uitlegVel(x.oef, x.k, x.n, x.deel === 'pushextra' ? st.dipPijn ? 'Hiermee oefen je het opdrukken zonder pijn.' : 'Tot je meer dips haalt, doe je er push-ups bij.' : null)]))); },
    pulltest: () => uitlegVel('pull', null, null, i.zin),
    klimtest: () => vel(i.titel, hout('makkelijk', 'Een route met een cijfer erbij'), h('p', { class: 'groot', text: i.zin }), lijst([i.let, GEHAALD, ...(eersteTest() ? ['Elke route mag je een paar keer proberen.', NIVEAU_UITLEG[1]] : ['Neem veel rust tussen je pogingen.', 'Volgende testdag doe je dit weer. Zo zie je of je minder pogingen nodig hebt.'])])),
    krachttest: () => vel(i.titel, oefeningen(b.delen.map(d => (d === 'splittest' ? ['split', 'Split squats', '8 keer per been, zo zwaar als netjes lukt', () => uitlegVel('split', null, null, 'Kijk welke je 8 keer per been haalt.')] : maxRegel(TESTDUW()))))),
  }[b.id]();
}
// een dag met een training, open te tikken
function dagVel(dag, p, ...onder) {
  return vel(SOORTEN[p.soort].naam, h('p', { class: 'duurtje', text: `${hoofd(datumLang(dag))}, ongeveer ${duurVan(p.soort, p)}` }), plankaarten(p, dag), ...onder);
}
// een dag in de toekomst: iemand meevragen, of zeggen dat je niet kunt
const dagKnoppen = (dag, p) => dicht => kleintjes(klein('Vraag iemand mee', () => { dicht(); meevragen(dag, p.soort); }), klein('Dan kan ik niet', () => {
  st.dagen[dag] = { keuze: 'niet' }; bewaar(); dicht(); teken();
  const v = R.volgende(st, R.plus(vandaag(), -1)), inhaal = R.weekdag(dag) === R.DI && v && R.weekdag(v.dag) === R.DO;
  meld(`${hoofd(wanneer(dag))} staat uit. ${inhaal ? 'Je kunt donderdag klimmen.' : v ? `${hoofd(wanneer(v.dag))} ga je verder, je hoeft niets in te halen.` : ''}`);
}));
// de volgende training
const straks = (dag, p) => regel(SOORTEN[p.soort].naam, hoofd(wanneer(dag)), () => dagVel(dag, p, dagKnoppen(dag, p)), { klas: 'straks', voor: plaatje(p.soort === 'test' ? 'klimtest' : R.klimt(p) ? 'techniek' : 'pull'), na: duurVan(p.soort, p) });
// deze week: een vinkje is gedaan, een ring is een training die komt
function weekroute(dag) {
  const ma = R.plus(dag, -R.weekdag(dag)), dagen = Array.from({ length: 7 }, (_, i) => R.plus(ma, i)), komt = R.vooruit(st, dag, dagen[6]);
  const wat = d => (R.opDag(st, d).length ? 'af' : d < dag ? (st.basis && d > st.basis && SOORTEN[R.rooster(st, d)] && R.rooster(st, d) !== 'lol' ? 'mis' : 'vrij') : (st.dagen[d] || {}).keuze !== 'niet' && SOORTEN[(komt[d] || {}).soort] ? 'komt' : 'vrij'), ZEG = { af: 'gedaan', mis: 'niet gedaan', vrij: 'rust', komt: 'training' };
  return h('ol', { class: 'week', 'aria-label': 'Deze week' }, dagen.map(d => { const w = wat(d); return h('li', { class: `${w}${d === dag ? ' nu' : ''}`, 'aria-label': `${dagNaam(d)}: ${ZEG[w]}` }, h('span', { text: dagNaam(d).slice(0, 2) }), h('i', { class: 'bol' }, w === 'af' ? icoon('vink') : w === 'mis' ? icoon('streep') : String(+d.slice(8, 10)))); }));
}

// ---------- Uitleg in een vel ----------
const blauw = (naam, alt) => Tekening.film(naam, alt), hout = blauw;
const letopVak = tekst => (tekst ? h('p', { class: 'let-op' }, icoon('info'), h('span', { text: tekst })) : null);
function uitlegVel(oef, k, sets, zin) {
  const O = OEFENINGEN[oef], z = k && k.modus === 'zakken' && O.zakken, stap = oef === 'split' ? (k ? [O.stappen[k.modus]] : Object.values(O.stappen)) : null;
  vel(z ? z.naam : kortNaam(oef), stap ? stap.map(s => [stap.length > 1 ? h('h3', { text: `${s.hoe}: ${s.kort}` }) : null, blauw(s.beeld, s.kort)]) : blauw(beeldVan(oef, k), `Zo doe je ${kortNaam(oef).toLowerCase()}`),
    zin ? h('p', { class: 'groot', text: zin }) : null, h('ol', { class: 'genummerd' }, (z ? z.doe : O.doe).map(x => h('li', { text: x }))), letopVak(O.letop),
    k && sets ? h('p', { class: 'setuitleg kaart' }, h('b', { text: `${setsKort(k, sets)}${oef === 'split' ? ' per been' : ''}${setsBij(oef, k) ? `, ${setsBij(oef, k)}` : ''}` }), setsUitleg(k, sets, oef)) : null,
    oef === 'dip' ? h('div', { class: 'regels', style: 'margin-top:14px' }, dipRegel()) : null);
}
// een been als tegengewicht: je ziet hoe het fout en hoe het goed gaat
const techFilm = id => (id === 6 ? h('div', { class: 'duo' }, [['zonder', 'Je draait weg', 'fout-t', 'M-4-4L4 4M4-4L-4 4'], ['met', 'Je blijft hangen', 'goed-t', 'M-5 0.5L-1.5 4L5-4']].map(([f, t, kl, d]) => h('figure', {}, hout(f, t), h('figcaption', {}, h('span', { 'aria-hidden': 'true', html: `<svg viewBox="-12 -12 24 24"><g class="teken ${kl}"><circle r="11"/><path d="${d}"/></g></svg>` }), t)))) : hout(`t${id}`, `Zo doe je het: ${TECHNIEK[id].titel.toLowerCase()}`));
const goedVak = (...k) => h('p', { class: 'goedals' }, icoon('vink'), h('span', {}, k)), goedAls = t => goedVak(h('b', { text: 'Goed als ' }), t.goed);
const beeldNaam = id => (id === 6 ? 'met' : `t${id}`);
// één techniek, met wanneer hij aan de beurt is
const lesweken = id => R.LESSEN.map((x, i) => (x === id ? i + 1 : 0)).filter(Boolean), wekenZin = l => `week ${l.join(' en ')}`;
const techVel = id => { const t = TECHNIEK[id], w = lesweken(Object.keys(R.LESTECH).find(x => R.LESTECH[x].includes(id))); return vel(t.titel, techFilm(id), h('p', { class: 'groot', text: t.doe }), t.extra ? h('p', { class: 'sub', text: t.extra }) : null, letopVak(t.letop), goedAls(t), h('p', { class: 'sub', text: w.length ? `Aan de beurt in ${wekenZin(w)}. Daarna komt hij terug in je opwarmroutes.` : id === 7 ? 'Doe dit voor elke route.' : 'Een extraatje, bijvoorbeeld voor een donderdag.' })); };
const techRegel = (id, titel, sub) => regel(titel || TECHNIEK[id].titel, sub || TECHNIEK[id].let, () => techVel(id), { voor: techprent(id) });
// Het onderwerp van een training. Horen er twee technieken bij, dan staan ze naast elkaar
const lesFilm = (id, tik) => { const L = LES[id]; return L.tech && L.tech.length > 1 ? h('div', { class: 'duo' }, L.tech.map(x => (tik ? h('button', { type: 'button', class: 'duoknop', onclick: () => techVel(x) }, hout(beeldNaam(x), ''), h('b', { text: TECHNIEK[x].titel })) : h('figure', {}, hout(beeldNaam(x), TECHNIEK[x].titel), h('figcaption', { text: TECHNIEK[x].titel }))))) : L.tech ? techFilm(L.tech[0]) : hout(L.beeld, L.titel); };
const lesPrent = id => (LES[id].tech ? techprent(LES[id].tech[0]) : h('span', { class: 'techprent', 'aria-hidden': 'true', html: Tekening.stil(LES[id].beeld) }));
// Wat je die dag oefent. Na een pauze of met iets gevoeligs blijf je op makkelijke routes.
// Week 12 hangt af van hoe het ging, dus tot die tijd staat dat nog open
const lesOp = (week, dag, half) => {
  const komt = !(st.basis && R.weekNr(st, vandaag()) >= week), l = R.les(st, week, dag, komt);
  if (half || st.klacht) Object.assign(l, { stap: 1, film: false });
  return komt && R.LESSEN[week - 1] === 'minst' ? Object.assign(l, { id: 'minst', om: null, stap: 1, film: false }) : l;
};
// vandaag: { zin, onder } bij een training. Zonder dat: waar het over gaat
function lesVel(l, nu) {
  const L = LES[l.id], twee = L.tech && L.tech.length > 1, w = lesweken(l.id), makkelijker = 'Lukt het niet netjes? Neem dan een makkelijkere route.';
  if (!nu) return L.tech && !twee ? techVel(L.tech[0]) : vel(L.titel, lesFilm(l.id, true), h('p', { class: 'groot', text: L.kort || L.doe }), L.goed ? goedAls(L) : null, w.length > 1 ? h('p', { class: 'sub', text: `${hoofd(wekenZin(w))}. Eerst op makkelijke routes, dan op iets moeilijkere.` }) : null);
  return vel(L.titel, lesFilm(l.id, true), h('p', { class: 'groot', text: nu.zin }), l.om ? h('p', { text: { nieuw: 'Deze sloeg je eerder over.', minst: 'Dit ging tot nu toe het minst, dus je doet het nog een keer.', lang: 'Dit is het langst geleden, dus je doet het nog een keer.' }[l.om] }) : null, twee ? h('p', { text: l.stap === 2 ? `Nu allebei tegelijk. ${makkelijker}` : L.een }) : h('p', { text: L.klim ? L.let : L.doe }), twee || !L.extra ? null : h('p', { class: 'sub', text: L.extra }), !twee && l.stap === 2 ? h('p', { text: makkelijker }) : null, letopVak(L.letop), L.goed ? goedAls(L) : null,
    l.film ? h('p', { class: 'filmen' }, icoon('camera'), h('span', {}, h('b', { text: 'Film één poging ' }), FILMEN)) : null, L.klim ? null : h('div', { class: 'regels', style: 'margin-top:14px' }, techRegel(7, null, 'Doe dit voor elke route')), nu.onder);
}
const valVel = oefenen => vel('Zo val je', blauw('vallen', 'Zo land je en rol je door'), h('ul', { class: 'lijstje' }, VALREGELS.map(x => h('li', { text: x }))), oefenen === true ? [h('h3', { text: 'Tien keer oefenen' }), h('ol', { class: 'genummerd', style: 'margin-top:10px' }, VALLEN.map(([a, b]) => h('li', {}, h('b', { text: a }), h('br'), b)))] : null);
const acht = lijst => h('div', { class: 'acht' }, lijst.map(([film, groot, kleintje, titel, uitleg, goed]) => h('button', { type: 'button', onclick: () => vel(titel, blauw(film, titel), h('p', { class: 'groot', text: `${hoofd(groot)} ${kleintje}` }), h('p', { text: uitleg }), goed ? goedVak(goed) : null) }, Tekening.film(film, '', { langzaam: true }), h('span', {}, h('b', { text: groot }), h('small', { text: kleintje })))));

const GEZICHT = { groen: 'blij', oranje: 'twijfel', rood: 'au' };
function pijnVel(...onder) {
  return vel('Doet er iets pijn?', h('ul', { class: 'trap' }, ['rood', 'oranje', 'groen'].map(k => { const s = STOPLICHT[k]; return h('li', { class: `kaart s-${k}` }, Tekening.film(GEZICHT[k], ''), h('div', {}, h('h3', { text: s.kop }), h('p', { class: 'wat', text: `${s.wat}.` }), s.doen.map(x => h('p', { text: x })))); })),
    ...onder, h('h3', { text: 'Spaar je vingers, die hebben tijd nodig. Deze 13 weken niet:' }), h('ul', { class: 'zes', style: 'margin-top:12px' }, [['hangboard', 'Hangboard', 'balk met randjes'], ['board', 'Kilterboard, Moonboard', 'wand met lampjes'], ['randje', 'Kleine randjes', 'op een overhang']].map(([d, t, u]) => h('li', {}, h('div', { class: 'zes-in' }, h('span', { class: 'prentje', 'aria-hidden': 'true', html: Plaat.ding(d) }), h('b', { text: t }), h('small', { text: u }))))),
    letopVak('Dit zijn vuistregels. De app kan niet zien wat er mis is.'));
}
// op Vandaag past Steil je volgende trainingen aan, in de uitleg lees je alleen wat je kunt doen
const pijnRegel = uitleg => regel('Doet er iets pijn?', uitleg ? 'Doorgaan, rustig aan of stoppen' : 'Dan past Steil je training aan', () => (uitleg ? pijnVel() : ga('check', {})), { voor: vakje('pleister', 'rood') });

// ---------- Een gelukte route noteren ----------
// Eén knop op je trainingsblad: tik aan wat er lukte, Dyno juicht even, en je telefoon kan weer weg
const techprent = id => h('span', { class: 'techprent', 'aria-hidden': 'true', html: Tekening.stil(beeldNaam(id)) });
const typeBeeld = t => (t === 'dyn' ? 'sprong' : Plaat.wandsoort(t)), typePrent = t => h('span', { class: `typeprent${t === 'dyn' ? ' bord-achter' : ''}`, 'aria-hidden': 'true', html: Tekening.stil(typeBeeld(t)) });
// Bij elk type staat het cijfer van je vorige route van dat type, en de eerste keer iets boven je niveau. Klopt dat, dan is één tik genoeg.
// Was het een ander cijfer, dan tik je dat eerst aan en geldt het voor alle vier
function typeKeuze(p, kies) {
  const nu = ((st.bezig || {}).noot || {}).routes || [], alles = R.behaald(st).concat(nu), begin = Math.max(1, Math.min(10, (st.klimniveau || 2) + (p.soort === 'vol' ? 1 : 0)));
  const eigen = Object.fromEntries(R.TYPES.map(t => [t, (alles.filter(x => x.t === t).pop() || { c: begin }).c])); let ander = null;
  const tegels = R.TYPES.map(t => { const c = h('small', {}); return { t, c, knop: h('button', { type: 'button', onclick: e => kies(t, ander || eigen[t], e) }, typePrent(t), h('span', {}, h('b', { text: TYPE[t].naam }), c)) }; });
  const zet = () => tegels.forEach(x => { x.c.textContent = `een ${ander || eigen[x.t]}`; }), [van, tot] = R.cijferrij(Object.values(eigen));
  const rij = h('div', { class: `cijferrij${tot - van > 4 ? ' lang' : ''}`, style: `--n:${tot - van + 1}` }, h('span', { text: 'Cijfer' }), Array.from({ length: tot - van + 1 }, (_, i) => van + i).map(n => h('button', { type: 'button', 'aria-label': `Cijfer ${n}`, 'aria-pressed': 'false',
    onclick: e => { ander = ander === n ? null : n; rij.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', ander && x === e.currentTarget ? 'true' : 'false')); zet(); } }, String(n))));
  zet();
  return [rij, h('ul', { class: 'typekeus' }, tegels.map(x => h('li', {}, x.knop))), h('p', { class: 'sub', text: 'Twijfel je? Kies wat hem moeilijk maakte.' })];
}
function noteerVel(dag, p) {
  const wat = Training.noteerbaar(p), noot = () => (st.bezig && st.bezig.datum === dag && st.bezig.noot) || {}; if (!wat) return;
  const gelukt = (e, dicht, id, veld, waarde, zin) => {
    Feest.uit(e.currentTarget, 30, { breed: 150, kracht: 640 }); Tril.speel(); Training.noteer(dag, p, veld, waarde); dicht(); doof();
    const net = Training.net = { id, zin, kop: id === 'techniek' && p.week !== 13 ? 'gelukt!' : 'gehaald!' }; teken(); scrollTo(0, 0);
    setTimeout(() => { if (Training.net !== net) return; Training.net = null; const kop = document.querySelector('.held.gelukt'); if (kop && scherm.naam === 'vandaag') { const weer = vVandaag().querySelector('.held'); weer.classList.add('weer'); kop.replaceWith(weer); kleurBoven(); } }, 3400);
  };
  // op een testdag: de eerste keer je hoogste cijfer, daarna hoeveel pogingen je nodig had
  if (wat.test && eersteTest()) return vel('Wat is nu je hoogste cijfer?', dicht => h('div', { class: 'tien' }, Array.from({ length: 10 }, (_, i) => i + 1).map(n => h('button', { type: 'button', 'aria-label': `Een ${n}`, 'aria-pressed': noot().cijfer === n ? 'true' : 'false', onclick: e => gelukt(e, dicht, 'klimtest', 'cijfer', n, `Genoteerd: een ${n}.`) }, String(n)))));
  if (wat.test) {
    const w = Object.assign({}, noot().wanden);
    return vel('Hoeveel pogingen had je nodig?', dicht => pogingKeuze(w, [1, 2, 3], (y, n, e) => {
      if (w[y] === n) { delete w[y]; Training.noteer(dag, p, 'wanden', Object.keys(w).length ? w : null); dicht(); teken(); return; } // nog een keer tikken: toch niet
      w[y] = n; gelukt(e, dicht, 'klimtest', 'wanden', w, `${TYPE[y].naam} in ${n > 2 ? '3 of meer' : n}.`);
    }));
  }
  const alle = () => noot().routes || [], keer = () => noot().techniek || 0, eind = p.week === 13, id = lesOp(p.week, dag).id, L = LES[id];
  // wat je vandaag al noteerde. Verkeerd getikt? Dan tik je hem hier weer weg
  const lijst = h('div', {}), weg = (tekst, doe) => h('button', { type: 'button', class: 'chip weghaal', 'aria-label': `Haal weg: ${tekst}`, onclick: () => { doe(); vul(); teken(); } }, tekst, icoon('sluit'));
  const vul = () => {
    const l = alle().map((x, i) => weg(`${TYPE[x.t].naam} ${x.c}`, () => Training.noteer(dag, p, 'routes', alle().filter((_, j) => j !== i)))); if (keer()) l.unshift(weg(`${L.titel}${keer() > 1 ? `, ${keer()} keer` : ''}`, () => Training.noteer(dag, p, 'techniek', keer() - 1)));
    lijst.replaceChildren(...(l.length ? [h('h3', { text: 'Vandaag genoteerd' }), h('div', { class: 'chips' }, l)] : []));
  };
  vul();
  vel('Wat lukte er?',
    dicht => (wat.techniek ? h('div', { class: 'regels' }, regel(L.titel, eind ? 'Je haalde hem helemaal.' : `Goed als ${L.goed}`, e => gelukt(e, dicht, 'techniek', 'techniek', keer() + 1, eind ? 'Je eindproject zit erin.' : 'Genoteerd. En door!'), { voor: lesPrent(id), kaal: true })) : null),
    wat.techniek && wat.routes ? h('h3', { text: eind ? 'Een andere route' : 'Iets moeilijks' }) : null,
    dicht => (wat.routes ? typeKeuze(p, (t, c, e) => {
      const eerder = R.behaald(st).concat(alle()).filter(x => x.t === t).map(x => x.c), record = eerder.length && c > Math.max(...eerder);
      gelukt(e, dicht, p.soort === 'vol' ? 'hard' : 'vrij', 'routes', alle().concat({ t, c }), `${TYPE[t].naam}, een ${c}${record ? ': record!' : '.'}`);
    }) : null), lijst);
}

// ---------- Vandaag ----------
const weekTekst = p => (p.week >= 1 && p.week <= 13 ? `Week ${p.week} van 13` : p.week > 13 ? 'Dertien weken gedaan' : st.basis ? `Week 1 begint ${wanneer(st.basis)}` : 'Je begint met een testdag');

function meevragen(dag, soort) {
  const tekst = `Ik ga ${datumLang(dag)} boulderen${soort === 'vol' ? ' en wat kracht doen' : ''}. Ga je mee?`;
  if (navigator.share) navigator.share({ text: tekst }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(tekst).then(() => meld(`Gekopieerd: “${tekst}” Plak het in een bericht.`), () => meld(tekst));
}
// zelf een andere training kiezen, of zeggen dat je niet gaat. Zonder keuze geldt je schema weer
function kiesDag(dag, keuze, tekst) {
  if (keuze) st.dagen[dag] = { keuze }; else delete st.dagen[dag];
  if (st.bezig && st.bezig.datum === dag) st.bezig = null;
  bewaar(); teken(true); if (tekst) meld(tekst);
}
function lukNiet(dag, p) {
  const di = R.weekdag(dag) === R.DI, inhalen = di && R.gitaarles(st, R.plus(dag, 2)) !== true, kies = (keuze, tekst, dicht) => () => { dicht(); kiesDag(dag, keuze, tekst); };
  vel('Hoeveel lukt er vandaag?', dicht => h('div', { class: 'regels' },
    p.soort === 'vol' ? regel('Kort klimmen', `Opwarmen, klimmen, ${kortNaam(DUWOEF()).toLowerCase()} en split squats`, kies('kort', '', dicht), { voor: plaatje('vrij'), na: DUUR.kort, kaal: true }) : null,
    p.soort !== 'test' && p.soort !== 'thuis' ? regel('Kracht thuis', 'Pull-ups, push-ups en split squats', kies('thuis', '', dicht), { voor: plaatje('push'), na: DUUR.thuis, kaal: true }) : null,
    regel('Vandaag niet', p.soort === 'test' ? 'De testdag schuift door naar je volgende klimdag.' : inhalen ? 'Dan kun je donderdag klimmen.' : 'Je hoeft niets in te halen.', kies('niet', p.soort !== 'test' && inhalen ? 'Donderdag staat klaar.' : 'Genoteerd. Het schema gaat gewoon verder.', dicht), { voor: vakje('kaart', 'grijs'), kaal: true })),
  h('p', { class: 'sub', text: 'Kun je morgen wel? Kies dan morgen “Toch trainen”.' }));
}
function tochTrainen(dag) {
  const gisteren = st.sessies.some(s => s.datum === R.plus(dag, -1) && R.klimt(s));
  vel('Toch trainen', gisteren ? letopVak('Je klom gisteren. Je vingers herstellen langzamer dan je spieren, dus houd het rustig.') : null,
    dicht => h('div', { class: 'regels' }, ['vol', 'kort', 'lol', 'thuis'].map(s => regel(SOORTEN[s].naam, null, () => { dicht(); kiesDag(dag, s); }, { voor: plaatje(s === 'thuis' ? 'push' : s === 'vol' ? 'techniek' : 'vrij'), na: duurVan(s), kaal: true }))));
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
  return h('form', { class: 'gewicht kaart', onsubmit: e => { e.preventDefault(); doe(); } }, h('label', { for: 'kg', text: g ? 'Gewicht vandaag' : 'Je gewicht, als je wilt' }), h('small', {}, g ? `Goed voor ${eiwit(g.kg).join(' tot ')} gram eiwit per dag.` : 'Dan rekent Steil uit hoeveel eiwit je nodig hebt.'),
    h('div', {}, h('span', { class: 'gewicht-in' }, inp, h('span', { text: 'kilo' })), klein(g ? 'Wijzig' : 'Bewaar', doe)), fout, g ? link('Hoe haal je dat?', etenVel) : null);
}

// Je training op één blad. Je leest hem, legt je telefoon weg en vult na afloop in hoe het ging.
// p: het plan van die dag, of de training die al openstaat. oud: hij is van een eerdere dag
function vTraining(dag, p, o = {}) {
  const b = st.bezig && st.bezig.datum === dag ? st.bezig : null, eerste = eersteTest(), thuis = ['thuis', 'krachtthuis'].includes(p.soort), kop = { kop: hoofd(datumLang(dag)), onder: eerste ? null : weekTekst(p) };
  const net = Training.net, invullen = b && Object.keys(b.antw).length > 0; // begon je met invullen, dan telt wat je noteerde ook als ingevuld
  const kaarten = plankaarten(p, dag, x => ({ antw: invullen ? Training.antwoord(x.id, b) : undefined, noot: Training.briefje(x.id, b), nieuw: net && net.id === x.id, doe: () => (b.antw[x.id] === undefined ? noteerVel(dag, p) : Training.opnieuw(dag, p, x.id)) }));
  if (o.oud) return h('main', { class: 'dag' }, held(Object.assign(kop, { titel: ['Hoe ging het', `${dagNaam(dag)}?`], klas: 'smal', beeld: Tekening.film('welkom', '') })), h('div', { class: 'blad' }, kaarten), voet(grijp('Vul in', null, () => Training.rond(dag, p)), h('div', { class: 'midden' }, link('Toch niet getraind', () => Training.weg(dag)))));
  const waarom = p.soort === 'test' ? (eerste ? 'Kijk wat je kunt. Je kunt het niet fout doen.' : null) : { 'dinsdag-gemist': 'Vandaag in plaats van dinsdag.', terug: 'Je bent net terug, dus kort en rustig.', 'gitaarles-onbekend': 'Alleen als je vandaag kunt.', 'test-later': 'Je testdag schuift op. Eerst een rustige training.' }[p.reden] || (p.half === 'rustweek' ? 'Rustweek: je doet minder.' : p.half === 'pauze' ? 'Na je pauze begin je rustig.' : null);
  const titel = SOORTEN[p.soort].kop, klaar = grijp('Klaar', 'vul in hoe het ging', () => Training.rond(dag, p));
  return h('main', { class: 'dag' }, held(Object.assign(kop, net ? { titel: titel.length > 1 ? ['Lekker,', net.kop] : hoofd(net.kop), sub: net.zin, klas: 'klimt gelukt', beeld: Tekening.film('danst', '') } : { titel, sub: waarom || (thuis ? 'Telefoon weg en beginnen.' : 'Kijk eerst, klim dan.'), klas: thuis ? 'mat' : 'klimt', beeld: thuis ? Tekening.film('thuis', '') : Plaat.klim(Math.max(1, p.week)) })), h('div', { class: 'blad' },
    vergetenVak(dag), klachtVak(dag), kaarten,
    h('div', { class: 'onderaan' }, b ? klein('Toch niet getraind', () => Training.weg(dag)) : p.reden === 'zelf' ? klein('Toch niet', () => kiesDag(dag)) : klein('Lukt het niet helemaal?', () => lukNiet(dag, p)), thuis ? null : klein('Vraag iemand mee', () => meevragen(dag, p.soort))), h('div', { class: 'regels', style: 'margin-top:12px' }, pijnRegel())),
    Training.noteerbaar(p) ? h('div', { class: 'voet twee' }, grijp('Route gelukt', 'noteer hem', () => noteerVel(dag, p), 'goed'), klaar) : voet(klaar));
}
// iets gevoelig: je plan is al aangepast, en hier zeg je dat het weer goed is
const klachtVak = dag => (st.klacht ? h('div', { class: 'melding let-op' }, icoon('info'), h('div', {}, h('p', { text: `Je ${opsom(st.klacht.waar.map(x => PLEKKEN[x].toLowerCase())) || 'lijf'} ${st.klacht.waar.length === 1 && st.klacht.waar[0] === 'benen' ? 'zijn' : 'waren'} gevoelig, dus je klimt rustig.${R.oranjeTeLang(st, dag) ? ' Dat duurt nu al twee weken. Ga er een keer mee naar een fysiotherapeut.' : ''}` }), klein('Het is weer goed', () => { R.meldKlacht(st, { kleur: 'groen' }, dag); bewaar(); teken(true); meld('Fijn. Je traint weer gewoon.'); }))) : null);
// de vorige training niet ingevuld? Dan vraagt Steil er één keer naar
function vergetenVak(dag) {
  const v = R.vergeten(st, dag); if (!v) return null;
  return h('div', { class: 'melding kaart' }, h('p', {}, h('b', { text: `Heb je ${dagNaam(v.dag)} getraind?` }), ' Dan vul je het nu nog in.'), h('div', { class: 'kleintjes' }, klein('Nee', () => kiesDag(v.dag, 'niet')), klein('Ja, vul in', () => Training.rond(v.dag, v.plan))));
}

function vVandaag() {
  const dag = vandaag(), b = st.bezig; Training.stap = null;
  if (b) return vTraining(b.datum, b, { oud: b.datum !== dag });
  const p = R.plan(st, dag), klaarVandaag = R.opDag(st, dag), week = Math.max(1, p.week), kop = { kop: hoofd(datumLang(dag)), onder: weekTekst(p) }, volg = R.volgende(st, dag);
  const uit = (o, ...kids) => h('main', { class: 'dag' }, held(Object.assign({}, kop, o)), h('div', { class: 'blad' }, kids), o.voet ? voet(o.voet) : null);
  const rustig = (o, ...kids) => uit(o.beeld ? o : Object.assign({ klas: 'nacht', beeld: Plaat.slaap(week) }, o), weekroute(dag), vergetenVak(dag), klachtVak(dag), h('div', { class: 'regels' }, kids));
  const figuur = naam => Tekening.film(naam, '');

  if (klaarVandaag.length && p.soort !== 'blok') return rustig({ titel: ['Klaar voor', 'vandaag'], sub: 'Van rust word je sterker.', klas: 'mat', beeld: figuur('pauze') }, volg ? straks(volg.dag, volg.plan) : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null,
    klaarVandaag.some(s => s.soort === 'test') && st.backupOp !== dag ? regel('Bewaar een back-up', 'Voor als je telefoon stukgaat', () => Kopie.bewaar(), { voor: vakje('wolk', 'blauw') }) : null, pijnRegel());
  if (p.soort === 'blok') {
    const waar = st.blok.waar && st.blok.waar.length ? `Je ${opsom(st.blok.waar.map(x => PLEKKEN[x].toLowerCase()))} waren niet goed` : 'Je had pijn';
    return uit({ titel: ['Even niet', 'klimmen'], klas: 'smal', beeld: figuur('treurig'), voet: grijp('Het is weer goed', null, () => { st.blok = null; st.terug = true; bewaar(); teken(); meld('Fijn. Je eerste training is kort en rustig.'); }) }, h('p', { text: `${waar} op ${datumMetMaand(st.blok.sinds)}. Laat een fysiotherapeut of huisarts ernaar kijken voordat je weer begint. De app kan niet zien wat er mis is.` }), h('p', { class: 'sub', style: 'margin:10px 0 18px', text: 'Je eerste training daarna is kort en rustig.' }), h('div', { class: 'regels' }, pijnRegel(true)));
  }
  if (p.soort === 'wacht') return vVoor(dag, p);
  if (p.soort === 'klaar') return uit({ titel: ['13 weken', 'klaar'], klas: 'smal', sub: `Kijk wat er veranderd is sinds ${datumMetMaand((st.sessies.find(s => s.soort === 'test') || { datum: st.start }).datum)}.`, beeld: figuur('danst'), voet: grijp('Je voortgang', null, () => ga('voortgang')) }, h('div', { class: 'regels' }, regel('Blijf trainen', 'Kies zelf wat je vandaag doet', () => tochTrainen(dag), { voor: plaatje('vrij') }), muscleRegel(), pijnRegel()));
  if (R.TRAINT.includes(p.soort)) return vTraining(dag, p);
  const open = p.open && p.open.length ? p.open : null;
  return rustig({ titel: 'Rustdag', sub: p.reden === 'kan-niet' ? 'Vandaag niet. Je hoeft niets in te halen.' : 'Van rust word je sterker.' },
    open ? h('div', { class: 'melding kaart' }, h('p', { text: `Van dinsdag staan je ${opsom(open.map(o => (o === 'dip' ? 'push-ups' : 'split squats')))} nog open. Een kwartier thuis is genoeg.` }), klein('Nu doen', () => kiesDag(dag, 'krachtthuis'))) : null,
    volg ? straks(volg.dag, volg.plan) : null, R.weekdag(dag) === 0 ? gewichtVak(dag) : null, regel('Toch trainen', 'Kies zelf wat je doet', () => tochTrainen(dag), { voor: plaatje('vrij') }), pijnRegel());
}
// het eerste scherm, voor de testdag. De tekst staat naast Dyno, dan past alles in beeld
function vVoor(dag, p) {
  const later = R.verschil(dag, st.start) > 0, begin = later ? st.start : dag;
  return h('main', { class: 'dag voor' }, held({ kop: hoofd(datumLang(dag)), titel: later ? [hoofd(wanneer(st.start)), 'begin je'] : ['Je testdag staat', 'nog open'], klas: 'smal', sub: 'Beter boulderen in 13 weken, met elke dinsdag en zondag een training.', beeld: Plaat.hallo() }), h('div', { class: 'blad' },
    h('h2', { text: 'Eerst een testdag' }), h('p', { class: 'sub', text: 'Zo begint je schema waar jij nu bent. Reken op 1\u00a0uur\u00a045.' }),
    plankaarten({ soort: 'test', week: 0, half: false, open: [] }, begin, () => ({ kort: true })),
    h('p', { class: 'meenemen sub' }, h('b', { text: 'Neem mee: ' }), 'klimschoenen (huren kan ook), water en eten.'),
    h('div', { class: 'onderaan' }, klein('Vraag iemand mee', () => meevragen(begin, 'test')), klein('Nu al beginnen', () => { st.start = dag; bewaar(); teken(true); }))));
}

// ---------- Wat verandert er de volgende keer? ----------
const REDEN = {
  meer: () => '', zwaarder: x => (x.oef === 'split' && x.was.modus !== x.wordt.modus ? `Een stap zwaarder: ${OEFENINGEN.split.stappen[x.wordt.modus].kort}` : `Zwaarder: ${setsBij(x.oef, x.wordt)}`), gelijk: () => 'Hetzelfde, want je was op', nogeens: () => 'Nog een keer hetzelfde', terug: x => `Even ${x.wordt.herh} per set, dan gaat het weer netjes`,
  testdag: x => (x.oef === 'dip' && st.dipPijn ? 'Hetzelfde, tot opdrukken geen pijn meer doet' : 'Op je volgende testdag kijk je of er een hele lukt'), rustweek: () => 'Hetzelfde, het is rustweek', pauze: () => 'Hetzelfde, je bent net terug', kort: () => 'Hetzelfde, dit was een korte training', oranje: () => 'Hetzelfde tot het niet meer gevoelig is', 'nieuwe-set': () => 'Evenveel per set, maar je doet er een set bij',
};
// je zwakste type werd bekend, of het is nu een ander. a: het type waar je net vooruitging
const nieuwsType = ({ nu: z, van: a }) => h('div', { class: 'regels' }, regel(z ? `Eerst ${TYPE[z].een}` : 'Weer je gewone schema', a ? `${hoofd(TYPE[a].op)} ben je vooruitgegaan.` : 'Daar valt nu het meest te winnen.', () => typeVel(z || a), { voor: typePrent(z || a) }));
const setsRij = (oef, k, n, onder) => h('li', {}, h('span', {}, kortNaam(oef), onder ? h('small', { text: onder }) : null), h('em', { text: setsKort(k, n) }));
function nieuwsLijst(n, was, week) {
  return h('ul', { class: 'delen' }, n.map(x => {
    const a = R.aantalSets(x.oef, x.was, was), b = R.aantalSets(x.oef, x.wordt, week);
    return setsRij(x.oef, x.wordt, b, x.reden === 'meer' ? setMinder(x.was, a, x.wordt, b) || setsBij(x.oef, x.wordt) : REDEN[x.reden](x));
  }));
}
