// ---------- Samengestelde plaatjes ----------
const Plaat = (() => {
  const T = Teken, B = Tekening.BEELD, f = T.f;
  const stand = (naam, i) => { const b = B[naam]; return b.techniek ? Tekening.lijf(b.film[i][0], b.zij, b.kant) : b.film[i][0]; };

  // ---- kleine figuren bij de onderdelen van een training
  const JUICH = { hL: [60, 18], hR: [140, 18], eL: [70, 42], eR: [130, 42], sL: [86, 64], sR: [114, 64], k: [100, 44], n: [100, 62], hp: [100, 106], kL: [84, 134], kR: [116, 134], vL: [74, 163], vR: [126, 163] };
  const MINI = {
    warm: () => ['14 0 172 180', JUICH, {}],
    pull: () => ['14 -4 172 180', stand('pull', 1), { v: '<path class="ding" d="M42 22H158"/>' }],
    techniek: () => ['14 2 172 176', stand('t1', 3), {}],
    hard: () => ['26 -34 172 200', stand('t8', 3), {}],
    dip: () => ['14 14 172 180', stand('dip', 0), { v: '<path class="ding" d="M62 98V188M138 98V188"/>' }],
    push: () => ['18 48 172 132', stand('push', 0), { zij: true, kijk: -1 }],
    split: () => ['18 18 172 172', stand('split1', 1), { zij: true, kijk: -1 }],
    vallen: () => ['6 44 172 140', stand('vallen', 3), { zij: true }],
  };
  Object.assign(MINI, { warmthuis: MINI.warm, pullmax: MINI.pull, klimtest: MINI.hard, dipmax: MINI.dip, splittest: MINI.split, pushextra: MINI.push, vrij: MINI.hard });
  const mini = n => { const [vb, j, o] = MINI[n](); return `<svg class="mini" viewBox="${vb}" aria-hidden="true">${o.v || ''}${T.figuur(j, o)}</svg>`; };

  // ---- de klimmer op de schuine wand
  // houding: [langs de wand, van de wand af], gerekend vanaf het punt op de wand naast zijn heup
  const KLIM = { hp: [0, 30], n: [41, 28], hL: [80, 10], hR: [72, 11], vL: [-50, 9], vR: [-10, 9] };
  function klimbeeld({ G, face, by, S = 1.2, laag = 21, grepen = [], voor = '', achter = '' }) {
    const r = G * Math.PI / 180, bx = face[0] + (by - face[1]) * Math.tan(r), W = T.zijwand(bx, by, G, { laag });
    const los = ([t, u]) => [-t * Math.sin(r) - u * Math.cos(r), -t * Math.cos(r) + u * Math.sin(r)];
    const j = Tekening.lijf(Object.fromEntries(Object.entries(KLIM).map(([k, v]) => [k, los(v)])), true);
    const op = (t, u = 0) => { const q = los([t, u]); return [face[0] + q[0], face[1] + q[1]]; }; // t gerekend vanaf de heup
    const bol = ([t, k, m = 1, kl = '']) => { const s = T.bobbel(op(t), G, 29 * m, 15.5 * m, k); return kl ? s.replace('class="k-', `class="${kl} k-`) : s; };
    return `${achter}${grepen.map(bol).join('')}${W.svg}${voor}<g transform="translate(${T.P(face)}) scale(${S})">${T.figuur(j, { zij: true, voetL: G * 0.5 - 8, voetR: G * 0.5 - 14 })}</g>`;
  }
  // kleur van een training op de wand
  const KLEUR = { test: 'roze', vol: 'mint', kort: 'mint', lol: 'geel', thuis: 'mint', krachtthuis: 'mint' };
  // het blauwe beeld bovenaan: elke week hangt de wand verder over, elke training is er een greep bij.
  // gedaan: soorten trainingen van oud naar nieuw. nieuw: de greep van vandaag zit er net op
  function klim({ week, gedaan = [], nieuw = null }) {
    const G = Tekening.graden(week), d = (G - 8) / 36, oud = [...gedaan].reverse(), plek = oud.length > 1 ? [30, -17, -66, -115, -164] : [-17];
    const grepen = [[78, nieuw ? KLEUR[nieuw] : 'koraal', 1, nieuw ? 'plop' : ''], [132, 'wit', 0.94], [184, 'wit', 0.94], [236, 'wit', 0.94], [288, 'wit', 0.94], ...plek.map((t, i) => [t, oud[i] ? KLEUR[oud[i]] : 'wit', i ? 1 : 0.9])];
    return `<svg class="beeld" viewBox="0 0 390 228" aria-hidden="true">${klimbeeld({ G, face: [326 + d * 16, 162 - d * 44], by: 228, grepen: grepen.map(([t, ...x]) => [t * 1.2, ...x]) })}</svg>`;
  }
  // rustdag: hij ligt op de mat, zijn schoenen hangen aan de laatste greep
  const LIG = { hp: [0, -10], n: [-45, -11], k: [-63, -19], kL: [19, -31], vL: [37, -8], kR: [8, -37], vR: [36, -42], eL: [-27, -17], hL: [-7, -22], eR: [-60, -33], hR: [-78, -17] };
  function rust({ week, gedaan = [] }) {
    const G = Tekening.graden(week), tan = Math.tan(G * Math.PI / 180), cos = Math.cos(G * Math.PI / 180), H = 436;
    const W = T.zijwand(300 + 358 * tan, H, G, { laag: 21 }), y = Math.min(246, 78 + 62 / tan), op = W.op, t = (H - y) / cos, oud = [...gedaan].reverse();
    const bol = (i, m) => T.bobbel(op(t + i * 60), G, 30 * m, 16 * m, i > 0 || !oud[-i] ? 'wit' : KLEUR[oud[-i]]), q = op(t - 4, 17);
    return `<svg class="beeld" viewBox="0 0 390 436" aria-hidden="true">${[4, 3, 2, 1, 0, -1, -2].map(i => bol(i, i ? 0.95 : 1)).join('')}${W.svg}${T.hangschoen(q[0] - 3, q[1] + 6, 9)}${T.hangschoen(q[0] + 9, q[1] + 5, -7)}<g transform="translate(172 ${H}) scale(1.8)">${T.figuur(LIG, { zij: true, bloot: true, hoofdVoor: true, voetL: 6, voetR: -52, mouw: 0.55 })}</g></svg>`;
  }
  // voor de start: hij staat op de mat en kijkt naar zijn eerste route
  function kijk() {
    const G = 8, by = 300, S = 1.32, W = T.zijwand(352, by, G, { laag: 21 }), j = Tekening.lijf({ hp: [0, -55], n: [-1, -99], hL: [33, -120], hR: [-13, -56], vL: [6, 0], vR: [-9, 0], kop: [-3, 2] }, true, { aL: 1, aR: 1 });
    const bol = (t, k, m = 1) => T.bobbel(W.op(t), G, 29 * m, 15.5 * m, k);
    return `<svg class="beeld" viewBox="0 0 390 300" aria-hidden="true">${bol(348, 'wit', 0.95)}${bol(290, 'wit', 0.95)}${bol(232, 'wit', 0.95)}${bol(174, 'wit')}${bol(112, 'wit', 0.95)}${bol(52, 'wit')}${W.svg}<g transform="translate(226 ${by - 8 * S}) scale(${S})">${T.figuur(j, { zij: true, voetL: 0, voetR: 0 })}</g></svg>`;
  }
  // kracht thuis: push-up met zijn voeten op een bankje
  const thuis = () => `<svg class="beeld" viewBox="0 0 390 228" aria-hidden="true"><g transform="translate(118 6) scale(1.36)"><path class="bank" d="M146 111H190M154 111V163M182 111V163"/>${T.figuur(stand('push', 0), { zij: true, kijk: -1 })}</g></svg>`;

  // ---- de drie soorten wanden, met de klimmer erop
  const WAND = { steil: { G: 30, face: [214, 150] }, recht: { G: 0, face: [206, 160] }, slab: { G: -16, face: [186, 160] } };
  function wandsoort(soort, o = {}) {
    const w = WAND[soort], S = 1.24, k = ['roze', 'mint', 'geel'];
    const grepen = [78, 132, 184, 30, -17, -66, -115].map((t, i) => [t * 1.24, k[i % 3], i === 0 ? 1 : 0.92]);
    return `<svg class="${o.klas || 'wandje-groot'}" viewBox="${o.vb || '0 0 280 330'}" preserveAspectRatio="xMaxYMax slice" ${o.alt ? `role="img" aria-label="${o.alt}"` : 'aria-hidden="true"'}>${klimbeeld({ G: w.G, face: w.face, by: 330, S, laag: 18, grepen })}</svg>`;
  }

  // ---- dertien planken: elke week staat de wand drie graden verder over
  const BIJZONDER = { 4: 'test', 8: 'test', 9: 'rust', 13: 'test' };
  // één plank, voor in een knop. staat: af, nu of straks
  const plank = (w, o = {}) => {
    const L = o.lang || 44, D = o.dik || 8, a = Tekening.graden(w), r = a * Math.PI / 180, breed = 30, m = breed / 2 + L * Math.sin(r) / 2 - D * Math.cos(r) / 2;
    return `<svg class="plank" viewBox="-8 0 ${breed + 16} ${L + 4}" width="${breed + 16}" height="${L + 4}" aria-hidden="true"><g transform="translate(${f(m)} ${L + 2}) rotate(${-a})"><rect class="p1" x="0" y="${-L}" width="${D}" height="${L}"/><rect class="p2" x="${f(D * 0.62)}" y="${-L}" width="${f(D * 0.38)}" height="${L}"/></g></svg>`;
  };

  // ---- ladder van tien niveaus, bij het bepalen van je niveau. rijen: { niveau: ['ja', 'nee', 'nu'] }
  const VLEK = ['M-10-2C-9-8-3-8 1-7S11-5 11 1S4 7-2 6S-11 4-10-2Z', 'M-9 1C-11-5-4-8 2-7S10-3 9 3S0 8-5 6S-8 4-9 1Z', 'M-11 0C-10-6-2-6 3-7S12-2 10 3S2 6-4 6S-12 5-11 0Z'];
  function ladder(rijen, nu) {
    const R = 33, K = 36, y = n => 316 - (n - 1) * R, x = k => 54 + k * K; let s = '';
    for (let n = 1; n <= 10; n++) {
      s += `<text class="lad${n === nu ? ' nu' : ''}" x="21" y="${y(n) + (n === nu ? 9 : 7)}">${n}</text>`;
      for (let k = 0; k < 3; k++) {
        const g = (rijen[n] || [])[k];
        s += !g ? `<circle class="boutgat" cx="${x(k)}" cy="${y(n)}" r="2.6"/>` : g === 'nu' ? `<circle class="ladnu" cx="${x(k)}" cy="${y(n)}" r="11.5"/>`
          : `<g transform="translate(${x(k)} ${y(n)})"><path class="${g === 'ja' ? 'ladja' : 'ladnee'}" transform="scale(1.55)" d="${VLEK[(n + k) % 3]}"/>${g === 'ja' ? '<path class="ladvink" d="M-5.5 0L-1.5 4L6.5-4.5"/>' : ''}</g>`;
      }
    }
    return `<svg class="ladder" viewBox="0 0 146 334" role="img" aria-label="Je bent bij niveau ${nu}">${s}</svg>`;
  }

  // ---- losse dingen
  const ding = (vb, s) => `<svg class="dingetje" viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  const DING = {
    schoen: () => ding('-52 -40 60 48', '<path fill="var(--koraal)" stroke="var(--koraal)" stroke-width="3" stroke-linejoin="round" d="M0 0C-6 3-16 4-27 1L-38 0C-47-1-48-12-45-19C-43-25-37-28-31-28L-21-28C-17-20-9-13-2-9C4-6 4-1 0 0Z"/><path fill="none" d="M-22-23L-30-15M-15-16L-23-9" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'),
    water: () => ding('0 0 47 47', '<rect x="15" y="15" width="17" height="29" rx="5" fill="var(--roze)"/><rect x="19" y="4" width="9" height="9" rx="2.5" fill="var(--roze-d)"/><path d="M15 25H32" stroke="#fff" stroke-width="3"/>'),
    eten: () => ding('0 0 47 47', '<path fill="var(--geel)" d="M9 9C7 27 20 41 38 38C40 38 41 35 39 34C27 31 18 22 15 8C14 5 9 6 9 9Z"/><path d="M12 8L11 4" stroke="var(--geel-d)" stroke-width="4" stroke-linecap="round"/>'),
    telefoon: () => ding('0 0 47 47', '<rect x="11" y="3" width="25" height="41" rx="6" fill="var(--tekst)"/><rect x="16" y="15" width="15" height="23" rx="2.500" fill="var(--mint)"/><path d="M20 10H27" stroke="var(--mint)" stroke-width="3" stroke-linecap="round"/>'),
    deel: () => ding('0 0 44 44', '<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M16 17H10V39H34V17H28M22 28V5M14 12L22 4L30 12"/>'),
    icoon: () => '<img class="dingetje icoontje" src="icoon-180.png" alt="">',
    hangboard: () => ding('0 0 106 70', '<rect x="14" y="20" width="78" height="30" rx="7" fill="var(--berk)"/><g fill="var(--berk2)"><rect x="21" y="27" width="18" height="7" rx="3.500"/><rect x="44" y="27" width="18" height="7" rx="3.500"/><rect x="67" y="27" width="18" height="7" rx="3.500"/><rect x="26" y="39" width="23" height="6" rx="3"/><rect x="57" y="39" width="23" height="6" rx="3"/></g>'),
    board: () => ding('0 0 106 70', '<g transform="rotate(-24 53 36)"><rect x="37" y="3" width="34" height="64" rx="4" fill="var(--berk)"/><circle cx="45" cy="14" r="4" fill="var(--mint)"/><circle cx="62" cy="21" r="4" fill="var(--lucht)"/><circle cx="50" cy="32" r="4" fill="var(--lucht)"/><circle cx="63" cy="42" r="4" fill="var(--lucht)"/><circle cx="46" cy="49" r="4" fill="var(--koraal)"/><circle cx="60" cy="58" r="4" fill="var(--koraal)"/></g>'),
    randje: () => ding('0 0 106 70', '<g transform="translate(80 68) rotate(-34)"><rect x="0" y="-90" width="12" height="100" fill="var(--berk)"/><rect x="12" y="-90" width="6" height="100" fill="var(--berk2)"/><rect x="-6" y="-24" width="6" height="4" fill="var(--mint-d)"/><rect x="-6" y="-42" width="6" height="4" fill="var(--mint-d)"/><rect x="-6" y="-61" width="6" height="4" fill="var(--mint-d)"/></g>'),
    stangen: () => `<svg class="stangen" viewBox="0 0 220 150" aria-hidden="true"><path class="ding" d="M62 60V146M158 60V146"/><path class="ding" d="M40 60H92M136 60H188"/><path class="grond" d="M20 146H200"/></svg>`,
  };
  const greep = (soort, i = 0) => { const V = ['bak', 'bol', 'vin', 'maan', 'peer', 'lat', 'bak']; return `<svg class="loggreep" viewBox="-40 -36 84 78" aria-hidden="true">${T.greep(V[i % 7], 0, 0, { k: soort === 'leeg' ? 'leeg' : KLEUR[soort] || 'mint', r: (i * 37) % 24 - 12 })}</svg>`; };
  return { mini, klim, rust, kijk, thuis, wandsoort, plank, BIJZONDER, ladder, ding: n => DING[n](), greep, stand };
})();
