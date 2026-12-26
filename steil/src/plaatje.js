// ---------- Samengestelde plaatjes ----------
const Plaat = (() => {
  const T = Teken, f = T.f, rad = g => g * Math.PI / 180;

  // ---- de klimmer op de schuine wand
  // houding: [langs de wand, van de wand af], gerekend vanaf het punt op de wand naast zijn heup
  const KLIM = { hp: [0, 30], n: [41, 28], hL: [80, 10], hR: [72, 11], vL: [-50, 9], vR: [-10, 9] };
  function klimbeeld({ G, face, by, S = 1.2, grepen = [] }) {
    const r = rad(G), bx = face[0] + (by - face[1]) * Math.tan(r), W = T.zijwand(bx, by, G, { dik: 18, lang: 900, stap: 11 });
    const los = ([t, u]) => [-t * Math.sin(r) - u * Math.cos(r), -t * Math.cos(r) + u * Math.sin(r)];
    const j = Tekening.lijf(Object.fromEntries(Object.entries(KLIM).map(([k, v]) => [k, los(v)])), true);
    const op = t => { const q = los([t * S, 0]); return [face[0] + q[0], face[1] + q[1]]; }; // t gerekend vanaf de heup
    return `${W.svg}${grepen.map(([t, kl, m = 1]) => T.bobbel(op(t), G, 21 * m, 11 * m, kl)).join('')}<g transform="translate(${T.P(face)}) scale(${S})">${T.figuur(j, { zij: true, voetL: G * 0.5 - 8, voetR: G * 0.5 - 14 })}</g>`;
  }
  // de drie soorten wanden. De gekleurde greep is de bovenste, daar moet je heen
  const WAND = { steil: { G: 30, face: [234, 206], doel: 114 }, recht: { G: 0, face: [246, 206], doel: 136 }, slab: { G: -16, face: [208, 206], doel: 136 } };
  function wandsoort(soort, o = {}) {
    const w = WAND[soort], grepen = [[w.doel, 'aan', 1.1], [78, '', 1], [72, '', 0.9], [32, '', 0.9], [-14, '', 0.8], [-54, '', 0.8], [-104, '', 0.8]];
    return `<svg class="${o.klas || 'wandbeeld'}" viewBox="${o.vb || '0 0 280 380'}" preserveAspectRatio="xMaxYMax slice" ${o.alt ? `role="img" aria-label="${o.alt}"` : 'aria-hidden="true"'}>${klimbeeld({ G: w.G, face: w.face, by: 380, S: 1.24, grepen })}</svg>`;
  }

  // ---- rustdag: hij ligt op de mat, zijn schoenen hangen aan een greep
  const LIG = { hp: [0, -10], n: [-45, -11], k: [-63, -19], kL: [19, -31], vL: [37, -8], kR: [8, -37], vR: [36, -42], eL: [-27, -17], hL: [-7, -22], eR: [-60, -33], hR: [-78, -17] };
  function rust(week) {
    const G = Tekening.graden(week), H = 150, W = T.zijwand(322 + Math.tan(rad(G)) * 40, H, G, { dik: 14, lang: 420, onder: 12 }), haak = W.op(74), q = [haak[0] - 9, haak[1] + 4];
    const schoen = (x, r) => `<g transform="translate(${T.P(q)}) rotate(${r})"><path class="veter" d="M0 0C-3 6-4 10-4 16"/><path class="schoen" transform="translate(${x} 17) rotate(78)" d="M-5.6-5.8C-5.3-7.8 2.2-7.8 3.2-5.2C5.2-2.6 12.6-2 14.6 1.2C15.8 4.2 14 5.6 11.4 5.6H-3.6C-6.8 5.6-6.2-1-5.6-5.8Z"/></g>`;
    return `<svg class="beeld" viewBox="0 0 350 152" aria-hidden="true">${W.svg}${[74, 122, 168, 26].map((t, i) => T.bobbel(W.op(t), G, 15, 8, i ? '' : 'aan')).join('')}<path class="grond" d="M-200 ${H}H600"/>${schoen(-4, 14)}${schoen(-3, -10)}<g transform="translate(150 ${H}) scale(1.6)">${T.figuur(LIG, { zij: true, bloot: true, hoofdVoor: true, voetL: 6, voetR: -52 })}</g></svg>`;
  }
  // voor de start: hij staat op de mat en kijkt naar zijn eerste route
  function kijk() {
    const G = 8, H = 158, S = 1.02, W = T.zijwand(312, H, G, { dik: 14, lang: 420, onder: 12 }), j = Tekening.lijf({ hp: [0, -55], n: [-1, -99], hL: [33, -120], hR: [-13, -56], vL: [6, 0], vR: [-9, 0], kop: [-3, 2] }, true, { aL: 1, aR: 1 });
    return `<svg class="beeld" viewBox="0 0 350 160" aria-hidden="true">${W.svg}${[150, 113, 78, 46, 17].map((t, i) => T.bobbel(W.op(t), G, i ? 14.5 : 17, i ? 7.6 : 9, i ? '' : 'aan')).join('')}<path class="grond" d="M-200 ${H}H600"/><g transform="translate(232 ${H - 6 * S}) scale(${S})">${T.figuur(j, { zij: true, voetL: 0, voetR: 0 })}</g></svg>`;
  }

  // ---- dertien lijnen: elke week staat de wand drie graden verder over
  const BIJZONDER = { 4: 'test', 8: 'test', 9: 'rust', 13: 'test' };
  const lat = w => { const L = 38, r = rad(Tekening.graden(w)), x = L * Math.sin(r) / 2; return `<svg class="lat" viewBox="-20 0 40 42" width="40" height="42" aria-hidden="true"><path d="M${f(x)} 40L${f(-x)} ${f(40 - L * Math.cos(r))}"/></svg>`; };

  // ---- ladder van tien niveaus, bij het bepalen van je niveau. rijen: { niveau: ['ja', 'nee', 'nu'] }
  function ladder(rijen, nu) {
    const R = 33, y = n => 316 - (n - 1) * R, x = k => 58 + k * 34; let s = '<path class="ladlijn" d="M36 8V328"/>';
    for (let n = 1; n <= 10; n++) {
      s += `<text class="lad${n === nu ? ' nu' : ''}" x="16" y="${y(n) + 6}">${n}</text><path class="ladlijn${n === nu ? ' nu' : ''}" d="M${n === nu ? 30 : 32} ${y(n)}H${n === nu ? 42 : 40}"/>`;
      for (let k = 0; k < 3; k++) {
        const g = (rijen[n] || [])[k], m = `translate(${x(k)} ${y(n)})`;
        s += !g ? `<circle class="ladstip" cx="${x(k)}" cy="${y(n)}" r="1.8"/>` : g === 'nu' ? `<circle class="ladnu" cx="${x(k)}" cy="${y(n)}" r="11"/>` : g === 'ja' ? `<g transform="${m}"><circle class="ladja" r="11"/><path class="ladvink" d="M-5 .5L-1.5 4L5.5-4"/></g>` : `<g transform="${m}"><circle class="ladnee" r="11"/><path class="ladkruis" d="M-3.5-3.5L3.5 3.5M3.5-3.5L-3.5 3.5"/></g>`;
      }
    }
    return `<svg class="ladder" viewBox="0 0 146 334" role="img" aria-label="Je bent bij niveau ${nu}">${s}</svg>`;
  }

  // ---- de rustklok: zestig streepjes, elk een deel van je rust
  const STREEPJES = 60;
  const klok = () => `<svg class="wijzerplaat" viewBox="0 0 280 280" aria-hidden="true">${Array.from({ length: STREEPJES }, (_, i) => { const h = i / STREEPJES * 2 * Math.PI - Math.PI / 2, a = i % 5 ? 122 : 114, p = r => `${f(140 + r * Math.cos(h))} ${f(140 + r * Math.sin(h))}`; return `<path d="M${p(136)}L${p(a)}"/>`; }).join('')}</svg>`;
  // ---- een lijntje van een paar getallen
  function lijntje(v) {
    if (v.length < 2) return '';
    const W = 74, H = 26, a = Math.min(...v), b = Math.max(...v), p = v.map((x, i) => `${f(4 + i * (W - 9) / (v.length - 1))} ${f(b === a ? H / 2 : H - 5 - (x - a) / (b - a) * (H - 10))}`), [x, y] = p[p.length - 1].split(' ');
    return `<svg class="lijntje" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${p.join('L')}"/><circle cx="${x}" cy="${y}" r="3.5"/></svg>`;
  }

  // ---- losse dingen, als lijntekening
  const ding = (vb, s, k = '') => `<svg class="ding2 ${k}" viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  const DING = {
    hangboard: () => ding('0 0 106 70', '<rect x="14" y="18" width="78" height="34" rx="7"/><rect x="22" y="25" width="17" height="8" rx="4"/><rect x="44.5" y="25" width="17" height="8" rx="4"/><rect x="67" y="25" width="17" height="8" rx="4"/><rect x="27" y="39" width="22" height="6" rx="3"/><rect x="57" y="39" width="22" height="6" rx="3"/>'),
    board: () => ding('0 0 106 70', '<g transform="rotate(-24 53 36)"><rect x="36" y="3" width="36" height="64" rx="4"/><circle cx="46" cy="14" r="3.5"/><circle class="aan" cx="62" cy="21" r="3.5"/><circle cx="51" cy="31" r="3.5"/><circle class="aan" cx="63" cy="41" r="3.5"/><circle cx="46" cy="49" r="3.5"/><circle class="aan" cx="60" cy="58" r="3.5"/></g>'),
    randje: () => ding('0 0 106 70', '<g transform="translate(78 72) rotate(-34)"><path d="M0-96V10M12-96V10"/><path class="aan" d="M0-24H-7M0-43H-7M0-62H-7"/></g>'),
    stangen: () => ding('0 0 220 150', '<path class="dik" d="M62 60V146M158 60V146M40 60H92M136 60H188"/><path d="M20 146H200"/>', 'stangen'),
  };
  return { rust, kijk, wandsoort, lat, BIJZONDER, ladder, klok, STREEPJES, lijntje, ding: n => DING[n]() };
})();
