// ---------- Films bij de techniek van elke week ----------
// Het deel met een blauwe rand is waar je op let.
(() => {
  const B = Tekening.BEELD, C = Decor, van = (a, b) => Object.assign({}, a, b), wand = { zicht: 'rug', schaduw: true, k: 'hout', techniek: true, staart: [78, 0.12] };
  const handen = (l, k = 'roze') => l.map(([x, y], i) => C.greep(x, y - 1, { k, n: i, s: 1.05 })).join(''), treden = (l, k = 'roze') => l.map(([x, y], i) => C.greep(x, y + 6, { k, n: 3, s: 0.72, r: i % 2 ? 6 : -5 })).join('');
  const maak = (n, o) => { B[n] = van(wand, o); };

  // 1. Stille voeten: zijn blik blijft op zijn voet tot die staat
  {
    const h = [[78, 28], [124, 32]], v = [[78, 150], [121, 152], [133, 114]];
    const a = { n: [101, 70], hp: [101, 113], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, op = van(a, { vR: [136, 100], n: [100, 68] }), neer = van(op, { vR: v[2] });
    maak('t1', { vb: '18 -10 164 184', achter: C.wand + handen(h) + treden(v), licht: ['beenR'], naar: 'vR', eind: 3, film: [[a, 900, 'sinus'], [a, 850, 'zacht'], [op, 900, 'zacht'], [neer, 900, 'sinus'], [neer, 700, 'sinus'], [neer, 800, 'zacht']], voor: (j, i, f, e, t) => (i >= 3 && i < 5 ? C.ring([j.vR[0], j.vR[1] + 2], t, 17) : '') });
  }
  // 2. Precies op je tenen: links je middenvoet, rechts de punt
  {
    const D = Dyno, been = D.lid([-6, -14], [-20, -120], 13, 17), schoen = 'M-19-17C-20-25 5-26 8-16C13-8 34-7 41 4C46 13 40 19 31 19L-13 19C-24 19-22-3-19-17Z', zool = 'M-19 8C6 12 28 13 44 8C45 16 39 22 30 22L-12 22C-20 22-20 15-19 8Z';
    const voet = (x, y, hoek, ax) => `<g transform="translate(${x} ${y}) rotate(${hoek.toFixed(1)} ${ax} 20)"><path class="d-huid" d="${been}"/><path class="d-schoen" d="${schoen}"/><path class="d-zool" d="${zool}"/><path class="d-riem" d="M-3-22L13-12L7-2L-9-13Z"/></g>`;
    B.t2 = { vb: '0 0 200 160', k: 'hout', een: true, eind: 0, film: [[{}, 1500], [{}, 1500]],
      achter: `${C.wand}<rect class="tussen" x="97.5" y="-200" width="5" height="700"/><g class="g g-roze"><path class="g-rand" d="M26 126H74C84 126 86 134 78 139C66 146 36 146 24 139C15 134 16 126 26 126Z"/><path class="g-vlak" d="M26 120H74C84 120 86 128 78 133C66 140 36 140 24 133C15 128 16 120 26 120Z"/><path class="g-rand" d="M142 126H188C198 126 200 134 192 139C180 146 152 146 140 139C131 134 132 126 142 126Z"/><path class="g-vlak" d="M142 120H188C198 120 200 128 192 133C180 140 152 140 140 133C131 128 132 120 142 120Z"/></g>`,
      teken: (i, f) => { const z = Leven.V.sinus(i ? 1 - f : f); return voet(40, 98, 0, 10) + voet(136, 99, 4 + 17 * z, 38) + C.kruisje(20, 20, 1.15) + C.vinkje(120, 20, 1.15); } };
  }
  // 3. Gestrekte armen: hangen aan je botten, buigen alleen om te bewegen
  {
    const h = [[78, 34], [126, 35], [129, 0]], v = [[76, 149], [127, 147]];
    const a = { n: [101, 80], hp: [101, 124], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { n: [107, 50], hp: [104, 94], hR: h[2] });
    maak('t3', { vb: '14 -28 176 198', achter: C.wand + handen(h) + treden(v), licht: ['armL', 'armR'], eind: 0, een: true, film: [[a, 1700, 'sinus'], [a, 650, 'zacht'], [b, 800, 'sinus'], [b, 750, 'zacht']] });
  }
  // 4. Heup naar de wand: met je heup erin reik je hoger
  {
    const x = 152, zij = { zicht: 'zij', k: 'lucht', staart: [110, 0.12], vb: '34 -14 156 188' }, a = { n: [112, 84], hp: [106, 126], hL: [146, 56], hR: [144, 60], vL: [144, 162], vR: [144, 156], hoofd: -12 };
    const reik = van(a, { hR: [144, 50], hoofd: -22, mond: 'kracht' }), draai = van(a, { n: [133, 68], hp: [135, 111], hR: [145, 52], hoofd: -18 }), raak = van(draai, { hR: [146, 22], mond: 'open' });
    B.t4 = Object.assign({}, zij, { techniek: true, achter: C.wolken + C.zijwand(x, 190, 0).svg + C.bobbel([x, 56], 0, 15, 8) + C.bobbel([x, 21], 0, 15, 8, 'geel') + C.bobbel([x, 166], 0, 13, 6), eind: 5, film: [[a, 500, 'sinus'], [reik, 1000, 'sinus'], [a, 260, 'sinus'], [a, 850, 'zacht'], [draai, 560, 'zacht'], [raak, 1600, 'sinus'], [raak, 800, 'zacht']],
      voor: (j, i) => (i === 1 ? C.kruisje(168, -0.5) : i === 5 ? C.vinkje(168, -0.5) : '') });
  }
  // 5. Voeten vasthouden op steil
  {
    const G = 35, w = C.zijwand(176, 172, G, { dik: 26, lang: 420, onder: 30 }), op = w.op, v = [op(38, 6), op(50, 6)], h = [op(166, 6), op(158, 6), op(186, 6)];
    const a = { hp: op(90, 19), n: op(132, 28), hL: h[0], hR: h[1], vL: v[0], vR: v[1], hoofd: -34 }, b = van(a, { hp: op(97, 15), n: op(141, 23), hR: h[2], hoofd: -40 });
    B.t5 = { zicht: 'zij', techniek: true, k: 'lucht', staart: [100, 0.1], vb: '6 -14 190 194', achter: C.wolken + w.svg + [op(168), op(158), op(188)].map((q, i) => C.bobbel(q, G, 14, 7.5, i === 2 ? 'geel' : 'roze')).join('') + [op(36), op(49)].map(q => C.bobbel(q, G, 11, 5.5)).join('') + C.mat(174), licht: ['beenL', 'beenR'], eind: 3, film: [[a, 1000, 'sinus'], [a, 900, 'zacht'], [b, 1300, 'sinus'], [b, 900, 'zacht']], voor: (j, i, f, e, t) => C.ring([(j.vL[0] + j.vR[0]) / 2, (j.vL[1] + j.vR[1]) / 2], t, 21) };
  }
  // 6. Been als tegengewicht: weg van de kant waar je heen reikt
  {
    const h = [[86, 40], [112, 42], [153, 18]], v = [[80, 151], [105, 152]];
    const a = { n: [100, 80], hp: [100, 122], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { vL: [50, 130], hp: [104, 110], n: [107, 67] }), c = van(b, { hp: [108, 102], n: [116, 59], vL: [48, 123], hR: h[2] });
    maak('t6', { vb: '8 -14 178 188', achter: C.wand + handen(h) + treden(v), licht: ['beenL'], staart: [60, -0.12], eind: 3, film: [[a, 800, 'sinus'], [a, 850, 'zacht'], [b, 750, 'zacht'], [c, 1500, 'sinus'], [c, 900, 'zacht']] });
  }
  // 7. Route lezen: vanaf de grond alles aanwijzen
  {
    const g = [[122, 126], [146, 94], [118, 62], [150, 32], [126, 0]], s = [63, 72];
    const naar = q => { const d = Math.hypot(q[0] - s[0], q[1] - s[1]); return [s[0] + (q[0] - s[0]) / d * 45, s[1] + (q[1] - s[1]) / d * 45]; };
    const a = { n: [50, 72], hp: [50, 116], hL: [32, 116], vL: [42, 168], vR: [58, 168] }, stap = g.flatMap((q, i) => { const p = van(a, { hR: naar(q), wijs: q }); return [[p, 480, 'zacht'], [p, 480, 'sinus']]; }).map((x, i, l) => (i % 2 ? [x[0], 520, 'zacht'] : [x[0], 420, 'sinus']));
    maak('t7', { vb: '2 -30 190 216', achter: C.wand + C.mat(172) + g.map((q, i) => C.greep(q[0], q[1], { k: 'roze', n: i, s: 1.12 })).join(''), licht: ['armR'], naar: 'wijs', staart: [130, 0.14], een: true, eind: 9, film: [...stap, [stap[9][0], 1700, 'sinus']],
      voor: (j, i, f, e, t) => { const n = Math.min(5, Math.floor(i / 2) + 1); return (i < 10 ? C.ring(g[n - 1], t, 20) : `<path class="lijnroute" d="M${g.map(q => q.join(' ')).join('L')}"/>`) + g.slice(0, n).map((q, k) => `<circle class="nrvlak" cx="${q[0]}" cy="${q[1]}" r="8.5"/><text class="nr" x="${q[0]}" y="${q[1] + 4.6}">${k + 1}</text>`).join(''); } });
  }
  // 8. Hoge voeten: je been duwt je omhoog
  {
    const h = [[80, 32], [122, 28], [129, -28]], v = [[84, 153], [117, 151], [136, 102]];
    const a = { n: [101, 73], hp: [101, 116], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { vR: v[2], n: [99, 73] }), c = van(a, { vR: v[2], hp: [122, 62], n: [113, 20], hR: h[2], vL: [101, 114] });
    maak('t8', { vb: '4 -54 194 230', achter: C.wand + handen(h) + treden(v), licht: ['beenR'], eind: 3, film: [[a, 800, 'sinus'], [a, 850, 'zacht'], [b, 900, 'zacht'], [c, 1400, 'sinus'], [c, 1000, 'zacht']] });
  }
  // 9. Rustweek: zitten en drinken
  B.t9 = van(B.rust, { k: 'lucht', techniek: true, een: true, vb: '-6 30 190 150', achter: C.wolken + C.zijwand(172, 164, 0, { dik: 24, lang: 260, onder: 12 }).svg + C.bobbel([172, 60], 0, 14, 7.5) + C.bobbel([172, 96], 0, 14, 7.5, 'geel') + C.mat(163) });
  // 10. Hiel als haak: de hiel trekt mee, zodat een hand los kan
  {
    const h = [[82, 38], [118, 42], [137, 8]], v = [[88, 152], [119, 151]], H = [154, 80];
    const a = { n: [101, 80], hp: [101, 122], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { hp: [105, 111], n: [100, 68], vR: H }), c = van(b, { hp: [111, 99], n: [107, 56], hR: h[2] });
    maak('t10', { vb: '10 -24 182 198', achter: C.wand + handen(h) + treden(v) + C.greep(157, 88, { k: 'geel', n: 1, s: 1.35 }), licht: ['beenR'], eind: 3, film: [[a, 800, 'sinus'], [a, 1000, 'zacht'], [b, 950, 'zacht'], [c, 1500, 'sinus'], [c, 900, 'zacht']], voor: (j, i, f, e, t) => (i === 2 || i === 3 ? C.ring([j.vR[0] + 1, j.vR[1] + 1], t, 18) : '') });
  }
  // 11. Vaart gebruiken: eerst zakken, dan afzetten
  {
    const h = [[84, 40], [118, 40], [125, 4]], v = [[82, 151], [121, 151]];
    const a = { n: [101, 76], hp: [101, 119], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, laag = van(a, { n: [101, 85], hp: [101, 129] }), top = van(a, { n: [106, 52], hp: [103, 95], hR: h[2] });
    maak('t11', { vb: '12 -28 178 200', achter: C.wand + handen(h) + treden(v), licht: ['beenL', 'beenR'], eind: 2, film: [[a, 700, 'sinus'], [laag, 340, 'vlot'], [top, 1200, 'sinus'], [top, 900, 'zacht']] });
  }
  // 12. Rustpunten: één arm gestrekt, de andere losschudden
  {
    const h = [[86, 30], [122, 34]], v = [[86, 153], [129, 151]];
    const a = { n: [101, 73], hp: [103, 116], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, los = van(a, { n: [103, 77], hp: [107, 120], hR: [131, 118] }), L = van(los, { hR: [124, 121] }), Rr = van(los, { hR: [138, 113] });
    maak('t12', { vb: '12 -12 178 186', achter: C.wand + handen(h) + treden(v), licht: ['armR'], een: true, eind: 2, film: [[a, 700, 'sinus'], [a, 650, 'zacht'], [los, 250, 'sinus'], ...Array.from({ length: 10 }, (_, i) => [i % 2 ? L : Rr, 150, 'sinus']), [los, 900, 'sinus'], [los, 700, 'zacht']] });
  }
  // 13. Eindproject: elke poging iets verder
  {
    const h = [[82, 48], [116, 42], [88, 10], [120, -20], [104, -50]], v = [[84, 151], [119, 149], [121, 121], [88, 107]];
    const staat = { n: [100, 70], hp: [100, 114], hL: [80, 116], hR: [120, 116], vL: [91, 167], vR: [109, 167] };
    const s1 = { n: [99, 84], hp: [99, 127], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, s2 = van(s1, { n: [102, 54], hp: [102, 97], hL: h[2], vR: v[2] }), s3 = van(s2, { n: [105, 26], hp: [104, 69], hR: h[3], vL: v[3] }), s4 = van(s3, { n: [104, -4], hp: [104, 39], hL: [95, -48], hR: [113, -48], vL: [88, 82], vR: [120, 89] });
    const val = van(staat, { n: [97, 102], hp: [99, 145], hL: [84, 112], hR: [112, 112] });
    maak('t13', { vb: '-18 -78 236 268', achter: C.wand + C.mat(172) + handen(h.slice(0, 4)) + C.greep(104, -50, { k: 'geel', n: 0, s: 1.7 }) + treden([...v, [88, 78], [120, 85]]), een: true, eind: 9,
      film: [[staat, 700, 'zacht'], [s1, 600, 'zacht'], [s2, 400, 'sinus'], [s2, 330, 'val'], [val, 460, 'vlot'], [val, 420, 'zacht'], [staat, 500, 'zacht'], [s1, 480, 'zacht'], [s2, 600, 'zacht'], [s3, 560, 'zacht'], [s4, 1700, 'sinus'], [s4, 900, 'val']], voor: (j, i, f, e, t) => (i === 10 ? C.ring([104, -50], t, 27) : '') });
  }
  // Het type dynamisch: springen naar een grote greep, met handen en voeten los
  {
    const h = [[58, 80], [88, 76]], v = [[60, 168], [94, 166]], doel = [138, 2];
    const a = { n: [74, 112], hp: [76, 150], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, laag = van(a, { n: [70, 118], hp: [71, 157] }), lucht = { n: [108, 66], hp: [96, 107], hL: [108, 20], hR: [139, 24], vL: [68, 138], vR: [104, 152] }, vast = { n: [138, 50], hp: [139, 94], hL: [126, 3], hR: [150, 3], vL: [122, 137], vR: [154, 137] }, zwaai = van(vast, { hp: [148, 92], vL: [142, 134], vR: [172, 126] });
    maak('sprong', { vb: '16 -30 176 212', achter: C.wand + handen(h) + C.greep(doel[0], doel[1], { k: 'geel', n: 0, s: 1.7 }) + treden(v), een: true, eind: 2, voor: (j, i, f) => (i === 2 || (i === 1 && f > 0.55) ? '<path class="vaart" d="M42 112L34 132M52 148L46 164M80 158L74 176"/>' : ''),
      film: [[a, 800, 'sinus'], [laag, 340, 'vlot'], [lucht, 330, 'sinus'], [vast, 240, 'val'], [zwaai, 420, 'sinus'], [vast, 480, 'sinus'], [vast, 1300, 'zacht']] });
  }
})();
