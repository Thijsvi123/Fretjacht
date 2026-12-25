// ---------- Tekeningen bij de techniekthema's ----------
// Eén film per week. Het blauwe deel is waar je op let.
(() => {
  const B = Tekening.BEELD, van = (a, b) => Object.assign({}, a, b);
  const VORM = ['M-10-2C-9-8-3-8 1-7S11-5 11 1S4 7-2 6S-11 4-10-2Z', 'M-9 1C-11-5-4-8 2-7S10-3 9 3S0 8-5 6S-8 4-9 1Z', 'M-11 0C-10-6-2-6 3-7S12-2 10 3S2 6-4 6S-12 5-11 0Z'];
  const greep = (x, y, s = 1, n = 0) => `<path class="greep" transform="translate(${x} ${y}) scale(${s})" d="${VORM[n % 3]}"/>`;
  const treden = l => l.map(([x, y], i) => greep(x, y + 5, 0.62, i)).join(''), handen = l => l.map(([x, y], i) => greep(x, y - 1, 1, i)).join('');
  // de wand recht van voren: multiplex met boutgaten, ruim buiten beeld zodat hij het hele vak vult
  const gaten = Array.from({ length: 21 * 9 }, (_, i) => `<circle class="boutgat" cx="${-200 + (i % 21) * 30}" cy="${-68 + Math.floor(i / 21) * 30}" r="1.6"/>`).join('');
  const paneel = `<rect class="paneel" x="-400" y="-200" width="1000" height="600"/>${gaten}`;
  const mat = '<rect class="matje" x="-400" y="163" width="1000" height="90"/>';
  // de wand van opzij
  const zijwand = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${-g})">${[0, 1, 2, 3, 4, 5].map(i => `<rect class="laag${i % 2}" x="${i * 4}" y="-340" width="4.2" height="480"/>`).join('')}</g>`;
  const bobbel = (x, y, g, r = 7) => `<ellipse class="greep" transform="translate(${x} ${y}) rotate(${-g})" rx="${r}" ry="${r * 0.62}"/>`;
  const ring = (q, f, r = 13) => `<circle class="ring" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(r + 5 * (1 - f)).toFixed(1)}"/>`;
  const vinkje = (x, y) => `<g class="teken goed-t" transform="translate(${x} ${y})"><circle r="11"/><path d="M-5 0.5L-1.5 4L5-4"/></g>`;
  const kruisje = (x, y) => `<g class="teken fout-t" transform="translate(${x} ${y})"><circle r="11"/><path d="M-4-4L4 4M4-4L-4 4"/></g>`;

  // 1. Stille voeten: je blik blijft op je voet tot hij staat
  {
    const h = [[80, 30], [122, 34]], v = [[80, 150], [120, 152], [131, 116]];
    const a = { n: [101, 68], hp: [101, 112], hL: h[0], hR: h[1], vL: v[0], vR: v[1], kop: [3, 3] };
    const b = van(a, { vR: [133, 104], n: [100, 67], kop: [5, 4] }), c = van(b, { vR: v[2] });
    B.t1 = { techniek: true, vb: '22 0 156 166', achter: paneel + handen(h) + treden(v), licht: ['beenR'], eind: 3, film: [[a, 700], [a, 1100], [b, 1000], [c, 900], [c, 500], [c, 900]],
      extra: (j, i) => (i < 3 ? `<path class="blik" d="M${j.k[0].toFixed(1)} ${j.k[1].toFixed(1)}L${j.vR[0].toFixed(1)} ${j.vR[1].toFixed(1)}"/>` : i < 5 ? ring(j.vR, 1) : '') };
  }
  // 2. Precies op je tenen: links de middenvoet, rechts de punt
  {
    const schoen = 'M0 0C-6 3-16 4-27 1L-38 0C-47-1-48-12-45-19C-43-25-37-28-31-28L-21-28C-17-20-9-13-2-9C4-6 4-1 0 0Z';
    const voet = (x, y, hoek, tx) => `<g transform="translate(${x} ${y}) rotate(${hoek.toFixed(1)} ${tx} 0)"><path class="onderbeen" d="M-32-25L-40-120"/><path class="schoen" d="${schoen}"/></g>`;
    B.t2 = { vb: '0 0 200 150', een: true, eind: 0, film: [[{}, 1600], [{}, 1600]],
      achter: `<rect class="laag0" x="82" y="-200" width="5" height="600"/><rect class="laag1" x="87" y="-200" width="5" height="600"/><rect class="laag0" x="182" y="-200" width="5" height="600"/><rect class="laag1" x="187" y="-200" width="5" height="600"/><path class="greep" d="M82 104H60C52 104 52 114 58 118L82 132Z"/><path class="greep" d="M182 104H166C158 104 158 114 164 118L182 132Z"/>`,
      teken: (i, f) => { const z = i ? 1 - f : f; return voet(81, 102, 0, 0) + voet(171, 103, 4 + 15 * z, 0) + kruisje(18, 18) + vinkje(107, 18); } };
  }
  // 3. Gestrekte armen: hangen aan je botten, buigen alleen om te bewegen
  {
    const h = [[80, 36], [124, 37], [127, 4]], v = [[76, 148], [126, 146]];
    const a = { n: [101, 82], hp: [101, 125], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { n: [107, 50], hp: [104, 93], hR: h[2] });
    B.t3 = { techniek: true, vb: '16 -16 170 180', achter: paneel + handen(h) + treden(v), licht: ['armL', 'armR'], eind: 0, een: true, film: [[a, 1700], [a, 600], [b, 700], [b, 700]] };
  }
  // 4. Heup naar de wand: met je heup erin reik je hoger
  {
    const x = 150, a = { n: [114, 82], hp: [110, 125], hL: [146, 54], hR: [144, 58], vL: [146, 160], vR: [146, 154] };
    const reik = van(a, { hR: [145, 48] }), draai = van(a, { n: [133, 68], hp: [134, 111], hR: [145, 50] }), raak = van(draai, { hR: [145, 23] });
    B.t4 = { techniek: true, zij: true, vb: '40 4 150 166', achter: zijwand(x, 170, 0) + bobbel(148, 55, 0) + bobbel(148, 22, 0) + bobbel(149, 162, 0, 6), eind: 5, film: [[a, 500], [reik, 900], [a, 200], [a, 800], [draai, 600], [raak, 1500], [raak, 800]],
      extra: (j, i) => `<path class="maat" d="M${(j.hp[0] + 9).toFixed(1)} ${j.hp[1].toFixed(1)}H146"/>` + (i === 1 ? kruisje(172, 22) : i === 5 ? vinkje(172, 22) : '') };
  }
  // 5. Voeten vasthouden op steil
  {
    const G = 35, r = G * Math.PI / 180, op = (t, uit = 0) => [172 - t * Math.sin(r) - uit * Math.cos(r), 172 - t * Math.cos(r) + uit * Math.sin(r)];
    const v = [op(42, 3), op(50, 3)], h = [op(168, 3), op(161, 3), op(183, 3)];
    const a = { hp: op(91, 17), n: op(133, 26), hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { hp: op(97, 13), n: op(141, 22), hR: h[2] });
    B.t5 = { techniek: true, zij: true, vb: '18 -4 178 178', achter: zijwand(172, 172, G) + mat + [op(168), op(183), op(160)].map(q => bobbel(q[0], q[1], G)).join('') + [op(41), op(50)].map(q => bobbel(q[0], q[1], G, 5)).join(''), licht: ['beenL', 'beenR'], eind: 3, film: [[a, 900], [a, 900], [b, 1200], [b, 900]],
      extra: j => ring([(j.vL[0] + j.vR[0]) / 2, (j.vL[1] + j.vR[1]) / 2], 1, 14) };
  }
  // 6. Vrij been als tegengewicht: weg van de kant waar je heen reikt
  {
    const h = [[88, 42], [112, 44], [151, 22]], v = [[80, 150], [104, 151]];
    const a = { n: [100, 80], hp: [100, 122], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { vL: [52, 128], hp: [104, 110], n: [107, 67] }), c = van(b, { hp: [108, 101], n: [116, 58], vL: [51, 122], hR: h[2] });
    B.t6 = { techniek: true, vb: '14 0 166 166', achter: paneel + handen(h) + treden(v), licht: ['beenL'], eind: 3, film: [[a, 700], [a, 800], [b, 800], [c, 1400], [c, 900]] };
  }
  // 7. Route lezen: vanaf de grond alles aanwijzen
  {
    const g = [[118, 124], [142, 94], [116, 64], [146, 36], [124, 6]], s = [61, 66];
    const naar = q => { const d = Math.hypot(q[0] - s[0], q[1] - s[1]); return [s[0] + (q[0] - s[0]) / d * 45, s[1] + (q[1] - s[1]) / d * 45]; };
    const a = { n: [48, 66], hp: [48, 109], hL: [33, 110], vL: [41, 163], vR: [56, 163] }, stap = g.flatMap((q, i) => [[van(a, { hR: naar(q), kop: [3, -i * 0.8] }), 550], [van(a, { hR: naar(q), kop: [3, -i * 0.8] }), 450]]);
    B.t7 = { techniek: true, vb: '6 -14 176 190', achter: paneel + mat + g.map((q, i) => greep(q[0], q[1], 1.15, i)).join(''), licht: ['armR'], een: true, eind: 9, film: [...stap, [stap[9][0], 1500]],
      extra: (j, i) => { const n = Math.min(5, Math.floor(i / 2) + 1); return (i < 10 ? ring(g[n - 1], 1, 16) : `<path class="lijnroute" d="M${g.map(q => q.join(' ')).join('L')}"/>`) + g.slice(0, n).map((q, k) => `<text class="nr" x="${q[0]}" y="${q[1] + 5}">${k + 1}</text>`).join(''); } };
  }
  // 8. Hoge voeten: je been duwt je omhoog
  {
    const h = [[82, 34], [120, 30], [127, -25]], v = [[84, 152], [116, 150], [134, 104]];
    const a = { n: [101, 72], hp: [101, 115], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { vR: v[2], n: [99, 72] }), c = van(a, { vR: v[2], hp: [122, 64], n: [113, 22], hR: h[2], vL: [101, 116] });
    B.t8 = { techniek: true, vb: '4 -42 194 208', achter: paneel + handen(h) + treden(v), licht: ['beenR'], eind: 3, film: [[a, 700], [a, 900], [b, 900], [c, 1300], [c, 1000]] };
  }
  // 9. Rustweek
  {
    const a = { hp: [116, 155], n: [127, 114], hL: [89, 131], hR: [84, 135], vL: [70, 158], vR: [62, 158] }, b = van(a, { n: [127.5, 111.5], hL: [89, 130], hR: [84, 134] });
    B.t9 = { techniek: true, zij: true, kijk: -1, kant: { aL: -1, aR: -1, bL: 1, bR: 1 }, vb: '20 62 150 122', achter: zijwand(140, 170, 0) + mat + '<g class="fles"><rect x="34" y="143" width="11" height="20" rx="3"/><rect x="37" y="138" width="5" height="6" rx="1"/></g>', een: true, eind: 0, film: [[a, 1900], [b, 2100]] };
  }
  // 10. Hiel en teen: de hiel trekt mee, zodat een hand los kan
  {
    const h = [[84, 40], [118, 44], [135, 11]], v = [[88, 151], [118, 150]], H = [153, 82];
    const a = { n: [101, 80], hp: [101, 122], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { hp: [105, 111], n: [100, 68], vR: H }), c = van(b, { hp: [111, 98], n: [107, 55], hR: h[2] });
    B.t10 = { techniek: true, vb: '14 -10 170 176', achter: paneel + handen(h) + treden(v) + greep(154, 88, 1.3, 1), licht: ['beenR'], eind: 3, film: [[a, 700], [a, 1000], [b, 900], [c, 1400], [c, 900]],
      extra: (j, i, f) => { const t = i === 0 ? 0 : i === 1 ? f : i === 4 ? 1 - f : 1, r = -1.15 * t; return `<path class="teen" d="M${j.vR[0].toFixed(1)} ${j.vR[1].toFixed(1)}l${(13 * Math.cos(r) * (0.3 + 0.7 * t)).toFixed(1)} ${(13 * Math.sin(r)).toFixed(1)}"/>`; } };
  }
  // 11. Vaart gebruiken: eerst zakken, dan afzetten
  {
    const h = [[86, 40], [116, 40], [123, 9]], v = [[82, 150], [120, 150]];
    const a = { n: [101, 76], hp: [101, 119], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, laag = van(a, { n: [101, 84], hp: [101, 128] }), top = van(a, { n: [106, 53], hp: [103, 96], hR: h[2] });
    B.t11 = { techniek: true, vb: '16 -12 170 178', achter: paneel + handen(h) + treden(v), licht: ['beenL', 'beenR'], eind: 2, film: [[a, 600], [laag, 330, 'vlot'], [top, 1100], [top, 900]] };
  }
  // 12. Rustpunten: één arm gestrekt, de andere losschudden
  {
    const h = [[88, 30], [120, 36]], v = [[86, 152], [128, 150]];
    const a = { n: [101, 72], hp: [103, 115], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, los = van(a, { n: [103, 76], hp: [107, 119], hR: [127, 118] }), L = van(los, { hR: [121, 119] }), R = van(los, { hR: [133, 113] });
    const schud = Array.from({ length: 8 }, (_, i) => [i % 2 ? L : R, 170]);
    B.t12 = { techniek: true, vb: '16 0 170 166', achter: paneel + greep(88, 29, 1.3, 0) + greep(120, 35, 1.1, 1) + treden(v), licht: ['armR'], een: true, eind: 2, film: [[a, 500], [a, 700], [los, 250], ...schud, [los, 900], [los, 700]] };
  }
  // 13. Eindproject: elke poging iets verder
  {
    const h = [[84, 50], [114, 43], [90, 13], [118, -17], [104, -45]], v = [[84, 150], [118, 148], [120, 121], [89, 108]];
    const sta = { n: [100, 66], hp: [100, 109], hL: [84, 111], hR: [116, 111], vL: [91, 163], vR: [109, 163] };
    const s1 = { n: [99, 84], hp: [99, 127], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, s2 = van(s1, { n: [102, 54], hp: [102, 97], hL: h[2], vR: v[2] }), s3 = van(s2, { n: [105, 27], hp: [104, 70], hR: h[3], vL: v[3] }), s4 = van(s3, { n: [104, -2], hp: [104, 41], hL: [97, -44], hR: [111, -44], vL: [89, 84], vR: [118, 90] });
    const val = van(sta, { n: [97, 101], hp: [99, 143], hL: [90, 116], hR: [105, 116], kop: [0, 2] });
    B.t13 = { techniek: true, vb: '-10 -64 220 242', achter: paneel + mat + handen(h.slice(0, 4)) + greep(104, -46, 1.7, 2) + treden([...v, [89, 79], [118, 85]]), een: true, eind: 9,
      film: [[sta, 600], [s1, 550], [s2, 350], [s2, 330, 'val'], [val, 500], [val, 450], [sta, 500], [s1, 450], [s2, 600], [s3, 550], [s4, 1500], [s4, 900]], extra: (j, i) => (i === 10 ? ring(h[4], 1, 20) : '') };
  }
})();
