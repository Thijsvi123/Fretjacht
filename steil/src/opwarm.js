// ---------- Films bij het opwarmen, het klimmen en het vallen ----------
(() => {
  const B = Tekening.BEELD, C = Decor, van = (a, b) => Object.assign({}, a, b), n1 = x => x.toFixed(1);
  { // touwtjespringen
    const g = { n: [80, 74], hp: [80, 118], hL: [44, 104], hR: [116, 104], vL: [73, 170], vR: [87, 170], staart: [40, -0.14] }, l = { n: [80, 60], hp: [80, 104], hL: [44, 95], hR: [116, 95], vL: [71, 151], vR: [89, 151], mond: 'open', staart: [60, -0.2] };
    B.touw = { zicht: 'voor', kant: { aL: 1, aR: -1 }, k: 'lucht', vb: '-6 -12 172 200', achter: C.wolken + C.vloer(178), eind: 0, een: true, film: [[l, 290, 'val'], [g, 290, 'vlot']],
      voor: (j, i, f) => { const c = Math.cos((i + f) * Math.PI), y = j.hL[1] + (c > 0 ? 112 : 124) * c; return `<path class="touw" d="M${n1(j.hL[0])} ${n1(j.hL[1])}C${n1(j.hL[0] - 38)} ${n1(y)} ${n1(j.hR[0] + 38)} ${n1(y)} ${n1(j.hR[0])} ${n1(j.hR[1])}"/>`; } };
  }
  // een hand van dichtbij: open is 0 (vuist) tot 1 (wijd open)
  const L = Dyno.lid, hand = (x, y, open, s = 1, sp = 1) => {
    const v = [[-13, -24, -24, 27], [-4.5, -29, -8, 33], [5, -29, 8, 32], [14, -23, 24, 26]];
    const vingers = v.map(([vx, vy, g, l]) => { const h = (g * open - 90) * Math.PI / 180, lang = 5 + l * open, t = [vx + lang * Math.cos(h), vy + lang * Math.sin(h)]; return L([vx, vy + 8], t, 6.4, 5.6) + Dyno.cirkel(t, 5.8 + 2.4 * open); }).join('');
    const d = open, td = [-15 - 19 * d + 9 * (1 - d), -8 - 13 * d - 6 * (1 - d)], duim = L([-11, -6], td, 7, 5.8) + Dyno.cirkel(td, 5.8 + 2 * open);
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s * sp} ${s})"><path class="d-huid ver" d="${L([0, 4], [0, 92], 12, 14)}"/>${[vingers, duim, Dyno.rond([[-18, -22], [0, -29], [18, -21], [19, -2], [10, 9], [-10, 9], [-19, -2]])].map(d => `<path class="d-huid" d="${d}"/>`).join('')}<path class="d-buik" d="${Dyno.ovaal([0, -9], 10.5, 9.5)}"/></g>`;
  };
  B.handen = { k: 'lucht', vb: '0 10 160 160', een: true, eind: 0, achter: C.wolken, film: [[{}, 620], [{}, 300], [{}, 320], [{}, 340]], teken: (i, f) => { const z = Leven.V, o = [1, 1 - z.zacht(f), 0, z.voorbij(f)][i]; return hand(43, 108, o, 0.98, -1) + hand(117, 108, o, 0.98, 1); } };
  B.polsen = { k: 'lucht', vb: '0 6 160 160', een: true, eind: 0, achter: C.wolken, film: [[{}, 1000, 'recht'], [{}, 1000, 'recht']],
    teken: (i, f) => { const h = (i + f) * Math.PI, g = 24 * Math.cos(h - 0.6), y = 5 * Math.sin(h - 0.6); return `<path class="d-huid ver" d="${L([80, 118], [80, 220], 13, 15)}"/><g transform="translate(${n1(80 + 5 * Math.cos(h - 0.6))} ${n1(114 + y)}) rotate(${n1(g)})"><path class="d-huid" d="${Dyno.rond([[-20, -38], [-7, -46], [8, -46], [21, -37], [22, -14], [11, 2], [-11, 2], [-22, -14]])}"/><path class="d-knokkel" d="M-11-43V-29M0-46V-31M11-43V-29"/><path class="d-huid ver" d="${L([-14, -12], [6, -15], 7, 6)}"/></g>` + C.boog(80, 86, 60, -165, 118, 'pijl', 0.52); } };
  { // armcirkels, van opzij
    const a = { n: [76, 76], hp: [74, 120], hL: [76, 32], hR: [68, 119], vL: [80, 173], vR: [71, 173], hoofd: 0 }, op = g => { const h = g * Math.PI / 180; return [76 + 45.9 * Math.cos(h), 76 + 45.9 * Math.sin(h)]; };
    B.armen = { zicht: 'zij', voetL: 0, voetR: 0, staart: [150, 0.14], k: 'lucht', vb: '-10 -8 172 200', achter: C.wolken + C.vloer(182), licht: ['armL'], een: true, eind: 2, film: Array.from({ length: 8 }, (_, i) => [van(a, { hL: op(205 + i * 45) }), 215, 'recht']), voor: () => C.boog(76, 76, 66, -20, 250) };
  }
  { // hangen met gestrekte armen, alleen de schouders zakken
    const lag = { n: [80, 72], hp: [80, 116], hL: [48, 18], hR: [112, 18], vL: [74, 170], vR: [88, 168] }, hoog = van(lag, { n: [80, 61], hp: [80, 105], vL: [74, 159], vR: [88, 157] });
    B.schouder = { zicht: 'rug', kant: { aL: -1, aR: 1 }, staart: [72, -0.12], k: 'lucht', vb: '-6 -16 172 212', achter: C.wolken + C.stang(10, 150, 17), een: true, eind: 1, film: [[lag, 750, 'sinus'], [hoog, 200, 'sinus'], [hoog, 950, 'sinus'], [lag, 500, 'sinus']], voor: () => C.pijl(27, 62, 27, 104) + C.pijl(133, 62, 133, 104) };
  }
  { // diep zakken
    const op = { n: [78, 72], hp: [74, 116], hL: [122, 76], hR: [120, 80], vL: [81, 169], vR: [74, 169], hoofd: 2, staart: [158, 0.14] }, neer = { n: [84, 96], hp: [54, 130], hL: [128, 90], hR: [126, 94], vL: [81, 169], vR: [74, 169], hoofd: 6, mond: 'kracht', staart: [176, 0.12] };
    B.squat = { zicht: 'zij', voetL: 0, voetR: 0, k: 'lucht', vb: '-10 14 172 176', achter: C.wolken + C.vloer(178), een: true, eind: 1, film: [[op, 850, 'sinus'], [neer, 170, 'sinus'], [neer, 520, 'vlot'], [op, 300, 'sinus']] };
  }
  { // grote stap naar voren
    const staat = { n: [62, 72], hp: [62, 116], hL: [66, 116], hR: [60, 116], vL: [66, 169], vR: [60, 169], hoofd: 2, staart: [158, 0.14] }, stap = { n: [80, 95], hp: [78, 139], hL: [84, 139], hR: [79, 139], vL: [112, 169], vR: [38, 160], hoofd: 2, mond: 'kracht', staart: [186, 0.14] };
    B.stap = { zicht: 'zij', voetL: 0, k: 'lucht', vb: '-16 10 172 180', achter: C.wolken + C.vloer(178), een: true, eind: 1, film: [[staat, 750, 'zacht'], [stap, 200, 'sinus'], [stap, 620, 'zacht'], [staat, 420, 'sinus']] };
  }
  { // een makkelijke route: grote grepen, met het cijfer erbij
    const h = [[72, 34], [118, 38], [74, 2]], v = [[76, 148], [115, 150], [118, 116]], a = { n: [95, 74], hp: [95, 117], hL: h[0], hR: h[1], vL: v[0], vR: v[1] }, b = van(a, { n: [94, 52], hp: [96, 96], hL: h[2], vR: v[2] });
    B.makkelijk = { zicht: 'rug', schaduw: true, k: 'hout', staart: [80, 0.12], vb: '-6 -26 178 206', een: true, eind: 0, film: [[a, 1300, 'sinus'], [a, 800, 'zacht'], [b, 1100, 'sinus'], [b, 800, 'zacht']],
      achter: C.wand + C.greep(72, 32, { n: 0, s: 1.4 }) + C.greep(118, 36, { n: 1, s: 1.4 }) + C.greep(74, 0, { n: 1, s: 1.4 }) + C.greep(76, 156, { n: 3, s: 1.05 }) + C.greep(115, 158, { n: 3, s: 1.05 }) + C.greep(118, 124, { n: 3, s: 1.05 }) + '<g class="bord"><rect x="12" y="122" width="36" height="36" rx="11"/><text x="30" y="148">1</text></g>' };
  }
  // vallen in één plaatje: doorrollen op je rug
  B.val = van(B.vallen, { een: true, eind: 0, film: [[B.vallen.film[5][0], 2000, 'sinus'], [B.vallen.film[5][0], 2000, 'sinus']], voor: () => C.boog(122, 116, 62, -62, -150, 'pijl') });

  // ---- flaggen: zonder draai je weg, met blijf je hangen. Reikt naar rechts, linkerbeen naar links
  {
    const h = [[62, 46], [94, 48], [136, 22]], v = [[62, 153], [87, 155]], basis = { zicht: 'rug', schaduw: true, k: 'hout', vb: '-6 -14 180 206', achter: C.wand + h.map(([x, y], i) => C.greep(x, y - 1, { n: i, s: 1.1 })).join('') + v.map(([x, y]) => C.greep(x, y + 6, { n: 3, s: 0.75 })).join(''), licht: ['beenL'], een: true, eind: 0 };
    const a = { n: [80, 86], hp: [80, 127], hL: h[0], hR: h[1], vL: v[0], vR: v[1] };
    const reik = van(a, { n: [90, 74], hp: [90, 116], hR: [124, 40], vL: [66, 150] }), weg = van(a, { n: [100, 80], hp: [112, 122], hR: [152, 92], vL: [130, 172], kop: [4, 2] });
    B.zonder = van(basis, { staart: [40, -0.14], film: [[weg, 1500, 'sinus'], [weg, 700, 'zacht'], [a, 700, 'zacht'], [reik, 400, 'val']], voor: (j, i) => (i === 0 || i === 3 ? C.boog(90, 82, 72, -46, -4, 'pijl-fout') : '') });
    const been = van(a, { vL: [28, 135], hp: [88, 116], n: [90, 74] }), raak = van(a, { vL: [26, 127], hp: [92, 108], n: [98, 65], hR: h[2] });
    B.met = van(basis, { staart: [60, -0.12], film: [[raak, 1600, 'sinus'], [raak, 700, 'zacht'], [a, 700, 'zacht'], [been, 700, 'zacht']], voor: (j, i) => (i === 0 || i === 3 ? C.pijl(48, 172, 12, 172) : '') });
  }
})();
