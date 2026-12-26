// ---------- Plaatjes ----------
// Samengestelde taferelen: Dyno op de wand van deze week, op de mat, en de iconen van de onderdelen.
const Plaat = (() => {
  const C = Decor, { f } = Dyno, rad = g => g * Math.PI / 180, B = Tekening.BEELD;

  // ---- eindeloos klimmen. Hij blijft in beeld, de grepen schuiven langs hem omlaag.
  // Elke stap verplaatst één hand of voet: rechterhand, linkervoet, linkerhand, rechtervoet. Een ronde is C eenheden hoog.
  const RONDE = 60, STAP = 640, BEWEEG = 430;
  function klimfilm(naam, o) { // o: { G, face: [x, y] punt op de wand naast zijn heup, S schaal, vb, dik, onder }
    if (B[naam]) return naam;
    const S = o.S || 1, w = C.zijwand(o.face[0], o.face[1], o.G, { dik: o.dik || 30, lang: 900, onder: 700 }), r = rad(o.G);
    const los = (t, u) => [o.face[0] - t * Math.sin(r) - u * Math.cos(r), o.face[1] - t * Math.cos(r) + u * Math.sin(r)];
    const fase = t => { const k = Math.floor(t / STAP), x = Math.min(1, (t - k * STAP) / BEWEEG); return (k + Leven.V.zacht(x)) / 4; };
    // hoe hoog staat dit lid nu ten opzichte van zijn heup, en hoe ver van de wand?
    const lid = (p, begin, hoog, vast) => { const q = ((p - begin) % 1 + 1) % 1, laag = hoog - RONDE * 0.75; if (q < 0.25) { const x = q * 4; return los(laag + (hoog - laag) * x, vast + 9 * Math.sin(Math.PI * x)); } return los(hoog - RONDE * (q - 0.25), vast); };
    const dub = (t, d = 0) => { const p = fase(t) + d; return { hp: los(0, 31 + 2.5 * Math.cos(4 * Math.PI * p)), n: los(43, 28 - 3 * Math.cos(4 * Math.PI * p)), hR: lid(p, 0, 79, 9), vL: lid(p, 0.25, 4, 10), hL: lid(p, 0.5, 79, 9), vR: lid(p, 0.75, 4, 10), hoofd: o.G * -1 - 16, kop: [0, 0] }; };
    // grepen: precies waar een hand neerkomt. Een halve ronde later stapt zijn voet op dezelfde greep
    let grepen = '';
    for (let n = -7; n < 12; n++) for (const x of [0.25, 0.75]) grepen += C.bobbel(los((x + n) * RONDE + 79, 0), o.G, 17, 9, o.k || 'roze');
    B[naam] = { zicht: 'zij', staart: [112 + o.G * 0.3, 0.12], vb: o.vb, k: o.kleur || 'lucht', pose: dub, achter: `${o.lucht === false ? '' : C.wolken}<g${S !== 1 ? ` transform="translate(${f(o.face[0])} ${f(o.face[1])}) scale(${S}) translate(${f(-o.face[0])} ${f(-o.face[1])})"` : ''}>${w.svg}<g class="schuif">${grepen}</g></g>${o.voor || ''}`, groot: S !== 1 ? { q: o.face, S } : null,
      schuif: t => { const d = (fase(t) % 1) * RONDE; return `translate(${f(d * Math.sin(r))} ${f(d * Math.cos(r))})`; } };
    return naam;
  }
  // de drie soorten wanden van een moeilijke route
  const SOORT = { steil: { G: 30, face: [158, 136] }, recht: { G: 0, face: [156, 128] }, slab: { G: -15, face: [142, 128] } };
  const wandsoort = soort => klimfilm(`wand-${soort}`, Object.assign({ vb: '0 0 200 230', dik: 32, par: 'xMaxYMid meet' }, SOORT[soort]));

  // ---- Vandaag: hij klimt op de wand van deze week. Elke week hangt die drie graden verder over
  const klim = week => { const G = Tekening.graden(week); return Tekening.film(klimfilm(`klim-${G}`, { G, face: [150 + G * 0.3, 116 + G * 0.25], vb: '0 0 200 190', dik: 34, lucht: false, kleur: 'geen', par: 'xMaxYMid meet' }), ''); };

  // ---- rustdag: hij slaapt op de mat, onder de wand van deze week
  function slaap(week) {
    const G = Tekening.graden(week), naam = `nacht-${G}`;
    if (!B[naam]) {
      const w = C.zijwand(268, 160, G, { dik: 34, lang: 700, onder: 40 }), ster = [[-14, 62, 1.5], [22, 84, 1.2], [66, 70, 1.7], [112, 82, 1.2], [128, 34, 1.4], [150, -8, 1.7], [176, 26, 1.3], [196, 58, 1.6], [206, -14, 1.2], [92, 44, 1.1]];
      B[naam] = Object.assign({}, B.slaap, { vb: '-34 -22 320 206', par: 'xMidYMax meet', achter: `<g class="sterren">${ster.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>${w.svg}${[64, 104, 144, 184, 224].map((t, i) => C.bobbel(w.op(t), G, 15, 8, i % 2 ? 'geel' : 'roze')).join('')}${C.mat(164)}`,
        voor: (j, i, f, e, t) => [0, 1, 2].map(k => { const q = ((t / 3600 + k / 3) % 1), x = 156 + q * 26 + 5 * Math.sin(q * 9 + k), y = 122 - q * 62, a = Math.min(1, q * 5) * Math.min(1, (1 - q) * 3); return `<text class="zzz" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="opacity:${a.toFixed(2)};font-size:${(11 + q * 13).toFixed(1)}px">z</text>`; }).join('') });
    }
    return Tekening.film(naam, '');
  }
  // ---- Dyno staat of zit op de rand van het blauwe vlak bovenaan
  for (const [n, van, vb] of [['welkom', 'hallo', '36 0 130 188'], ['trots', 'flex', '30 0 140 188'], ['treurig', 'sip', '36 16 130 172'], ['twijfelt', 'denkt', '36 6 130 182'], ['danst', 'dans', '20 -14 160 202'], ['pauze', 'rust', '0 38 184 128']]) B[n] = Object.assign({}, B[van], { vb, par: 'xMidYMax meet' });
  B.thuis = Object.assign({}, B.push, { k: 'geen', vb: '2 62 200 101', par: 'xMidYMax meet', achter: C.bank(144, 112, 48, 51) });
  const hallo = () => Tekening.film('welkom', '');

  // ---- een rond plaatje per onderdeel van een training
  const HOUDING = { warm: ['touw', 0], vallen: ['vallen', 5], pull: ['pull', 3], dip: ['dip', 1], push: ['push', 1], split: ['split1', 1], techniek: ['t10', 3], hard: ['wand-steil', 0], klimtest: ['t8', 3], vrij: ['t6', 3] };
  const ALS = { pushextra: 'push' }, klaar = {};
  const BIJ = { pull: () => C.stang(-100, 300, 25), dip: () => C.paal(61, 104, 400) + C.paal(139, 104, 400), push: () => C.vloer(162) + C.bank(144, 112, 90, 51), vallen: () => C.mat(164), hard: b => b.achter.replace(C.wolken, '') };
  function mini(deel) {
    const d = HOUDING[deel] ? deel : ALS[deel]; if (klaar[d]) return klaar[d];
    if (d === 'hard') wandsoort('steil');
    const [naam, i] = HOUDING[d], b = B[naam], fig = Leven.figuur(Object.assign({}, b, { licht: null, schaduw: false })), paden = Leven.alsTekst(fig.stap(b.pose ? b.pose(200) : b.film[i][0], 0, { blik: [0, 0] })), j = fig.s.j;
    const q = [j.k, j.n, j.hp, j.eL, j.hL, j.eR, j.hR, j.kL, j.vL, j.kR, j.vR], xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs) - 14, x1 = Math.max(...xs) + 14, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + 12, z = Math.max(x1 - x0, y1 - y0) * 1.24;
    return (klaar[d] = `<svg viewBox="${f((x0 + x1 - z) / 2)} ${f((y0 + y1 - z) / 2)} ${f(z)} ${f(z)}" aria-hidden="true">${BIJ[d] ? BIJ[d](b) : ''}${paden}</svg>`);
  }

  // ---- bij de vragen na afloop: hij klimt iets moeilijks, of laat zijn spieren zien
  B['vraag-kracht'] = Object.assign({}, B.flex, { k: 'lucht', vb: '10 -14 180 216', achter: C.wolken + C.vloer(181) });
  const vraag = id => (id === 'kracht' ? 'vraag-kracht' : wandsoort('steil'));

  // ---- je wand: voor elke klimtraining een greep, onderaan beginnend, in de kolom van die week. De nieuwste ploft erin
  function muur(weken, nu, nieuw) {
    const b = 26, H = 118, y = n => H - 17 - n * 25; let s = `<clipPath id="muurvorm"><rect width="338" height="${H}" rx="17"/></clipPath><g clip-path="url(#muurvorm)"><rect class="hout" width="338" height="${H}"/><path class="naad" d="M${b * 4} 0V${H}M${b * 8} 0V${H}"/><rect class="nukolom" x="${(nu - 1) * b + 1}" y="4" width="${b - 2}" height="${H - 8}" rx="10"/>`, cijfers = '';
    weken.forEach((l, w) => {
      const x = w * b + b / 2;
      for (let n = 0; n < 4; n++) { const g = l[n]; if (!g) { s += `<circle class="gat" cx="${x}" cy="${y(n)}" r="1.9"/>`; continue; } s += `<g transform="translate(${x} ${y(n)})"><g class="${g.id === nieuw ? 'nieuwgreep' : ''}">${C.greep(0, 0, { k: g.k, n: w + n * 2, s: 0.78, r: (w * 37 + n * 53) % 40 - 20 })}${g.ster ? '<path class="ster" d="M0-5.6L1.7-1.9L5.7-1.5L2.7 1.2L3.6 5.2L0 3.1L-3.6 5.2L-2.7 1.2L-5.7-1.5L-1.7-1.9Z"/>' : ''}</g></g>`; }
      cijfers += `<text class="weeknr${w + 1 === nu ? ' nu' : ''}" x="${x}" y="${H + 17}">${w + 1}</text>`;
    });
    return `<svg viewBox="0 0 338 ${H + 21}" role="img" aria-label="Je wand: ${weken.reduce((a, l) => a + l.length, 0)} grepen, voor elke klimtraining één">${s}</g>${cijfers}</svg>`;
  }

  // ---- een los groen greepje: iets wat gelukt is
  const greepje = () => `<svg viewBox="-17 -13 34 30" aria-hidden="true">${C.greep(0, 0, { k: 'groen', n: 1 })}</svg>`;

  // ---- de weg door dertien weken: een route die steeds steiler wordt
  const BIJZONDER = { 4: 'test', 8: 'test', 9: 'rust', 13: 'test' };
  // punten op gelijke afstand langs een boog, van bijna vlak naar bijna recht omhoog. Uitkomst in procenten van het vak
  const WEG = (() => { const N = 12, tot = 78 * Math.PI / 180, B0 = 320, H0 = 128, p = t => [Math.sin(t * tot) / Math.sin(tot) * B0, (1 - Math.cos(t * tot)) / (1 - Math.cos(tot)) * H0], l = [0]; let v = p(0); for (let i = 1; i <= 400; i++) { const q = p(i / 400); l.push(l[i - 1] + Math.hypot(q[0] - v[0], q[1] - v[1])); v = q; } return Array.from({ length: 13 }, (_, k) => { const doel = l[400] * k / N, i = l.findIndex(x => x >= doel - 1e-9), q = p(i / 400); return [q[0] / B0 * 100, 100 - q[1] / H0 * 100]; }); })();

  // ---- een lijntje van een paar getallen
  function lijntje(v) {
    if (v.length < 2) return '';
    const W = 74, H = 30, a = Math.min(...v), b = Math.max(...v), p = v.map((x, i) => [f(6 + i * (W - 13) / (v.length - 1)), f(b === a ? H / 2 : H - 7 - (x - a) / (b - a) * (H - 14))]), [x, y] = p[p.length - 1];
    return `<svg class="lijntje" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${p.map(q => q.join(' ')).join('L')}"/><circle cx="${x}" cy="${y}" r="5"/></svg>`;
  }

  // ---- losse dingen
  const ding = (vb, s, k = '') => `<svg class="ding ${k}" viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  const DING = {
    hangboard: () => ding('0 0 106 70', '<rect class="hout3" x="12" y="20" width="82" height="36" rx="8"/><rect class="hout" x="12" y="16" width="82" height="36" rx="8"/><path class="gleuf" d="M25 27H38M47 27H60M69 27H82M30 41H48M59 41H77"/>'),
    board: () => ding('0 0 106 70', `<g transform="rotate(-24 53 36)"><rect class="schijf" x="34" y="0" width="38" height="70" rx="6"/>${[[45, 13, 'geel'], [61, 20, 'groen'], [50, 31, 'roze'], [62, 42, 'geel'], [45, 50, 'groen'], [60, 59, 'roze']].map(([x, y, k]) => `<circle class="lamp g-${k}" cx="${x}" cy="${y}" r="4.4"/>`).join('')}</g>`),
    randje: () => ding('0 0 106 70', C.zijwand(84, 78, 34, { dik: 30, lang: 160, onder: 60 }).svg + [18, 42, 66].map(t => { const w = C.zijwand(84, 78, 34).op(t); return C.bobbel(w, 34, 6, 3); }).join('')),
    stangen: () => ding('0 0 220 150', C.vloer(138) + C.paal(70, 52, 138) + C.paal(150, 52, 138) + '<path class="staal" d="M44 50H96M124 50H176"/><path class="staal2" d="M44 48.4H96M124 48.4H176"/>', 'stangen'),
  };
  return { wandsoort, klim, slaap, hallo, mini, vraag, muur, greepje, WEG, BIJZONDER, lijntje, ding: n => DING[n]() };
})();
