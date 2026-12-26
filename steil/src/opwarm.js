// ---------- Tekeningen bij het opwarmen ----------
// Acht korte films voor het opwarmen, en flaggen zonder en met.
(() => {
  const B = Tekening.BEELD, van = (a, b) => Object.assign({}, a, b), n1 = x => x.toFixed(1);
  // ---- bouwstenen
  const pijl = (x1, y1, x2, y2, kl = 'pijl') => { // rechte pijl
    const h = Math.atan2(y2 - y1, x2 - x1), k = 8, p = a => `${n1(x2 - k * Math.cos(h + a))} ${n1(y2 - k * Math.sin(h + a))}`;
    return `<path class="${kl}" d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}M${p(0.65)}L${n1(x2)} ${n1(y2)}L${p(-0.65)}"/>`;
  };
  const boog = (cx, cy, r, van0, tot, kl = 'pijl', plat = 1) => { // ronde pijl, hoeken in graden met de klok mee
    const pt = g => { const h = g * Math.PI / 180; return [cx + r * Math.cos(h), cy + r * plat * Math.sin(h)]; };
    const N = 24, l = Array.from({ length: N + 1 }, (_, i) => pt(van0 + (tot - van0) * i / N)), e = l[N], v = l[N - 2], h = Math.atan2(e[1] - v[1], e[0] - v[0]), k = 8;
    const p = a => `${n1(e[0] - k * Math.cos(h + a))} ${n1(e[1] - k * Math.sin(h + a))}`;
    return `<path class="${kl}" d="M${l.map(q => `${n1(q[0])} ${n1(q[1])}`).join('L')}M${p(0.65)}L${n1(e[0])} ${n1(e[1])}L${p(-0.65)}"/>`;
  };
  const VORM = ['M-10-2C-9-8-3-8 1-7S11-5 11 1S4 7-2 6S-11 4-10-2Z', 'M-9 1C-11-5-4-8 2-7S10-3 9 3S0 8-5 6S-8 4-9 1Z', 'M-11 0C-10-6-2-6 3-7S12-2 10 3S2 6-4 6S-12 5-11 0Z'];
  const greep = (x, y, s = 1, n = 0, kl = 'greep') => `<path class="${kl}" transform="translate(${x} ${y}) scale(${s})" d="${VORM[n % 3]}"/>`;
  const gaten = Array.from({ length: 21 * 9 }, (_, i) => `<circle class="boutgat" cx="${-200 + (i % 21) * 30}" cy="${-68 + Math.floor(i / 21) * 30}" r="1.6"/>`).join('');
  const paneel = gaten;
  const vloer = y => `<path class="grond" d="M-200 ${y}H360"/>`;

  // ---- opwarmen
  { // touwtjespringen
    const g = { n: [80, 66], hp: [80, 110], hL: [47, 98], hR: [113, 98], vL: [74, 164], vR: [86, 164] }, l = { n: [80, 57], hp: [80, 101], hL: [47, 91], hR: [113, 91], vL: [73, 152], vR: [87, 152] };
    B.touw = { techniek: true, kant: { aL: 1, aR: -1 }, vb: '0 0 160 176', achter: vloer(171), eind: 1, een: true, film: [[l, 300], [g, 300]],
      extra: (j, i, f) => { const c = Math.cos((i + f) * Math.PI), y = j.hL[1] + (c > 0 ? 104 : 118) * c; return `<path class="touw" d="M${n1(j.hL[0])} ${n1(j.hL[1])}C${n1(j.hL[0] - 34)} ${n1(y)} ${n1(j.hR[0] + 34)} ${n1(y)} ${n1(j.hR[0])} ${n1(j.hR[1])}"/>`; } };
  }
  // een hand: open is 0 (vuist) tot 1 (wijd open)
  const hand = (x, y, open, s = 1, sp = 1) => {
    const v = [[-12, -26, -17, 24], [-4, -29, -6, 29], [4, -29, 6, 28], [12, -25, 18, 21]];
    const vingers = v.map(([vx, vy, g, l]) => { const h = (g * open - 90) * Math.PI / 180, L = 3 + l * open; return `M${vx} ${vy}L${n1(vx + L * Math.cos(h))} ${n1(vy + L * Math.sin(h))}`; }).join('');
    const d = open, duim = `M-13-12L${n1(-13 - 17 * d + 6 * (1 - d))} ${n1(-12 - 13 * d - 4 * (1 - d))}`;
    const d1 = `<path class="s16" d="M0 0V60"/><rect x="-17" y="-32" width="34" height="38" rx="12"/><path class="s9" d="${vingers}${duim}"/>`;
    return `<g class="hand" transform="translate(${x} ${y}) scale(${s * sp} ${s})"><g class="buiten">${d1}</g><g class="binnen">${d1}</g></g>`;
  };
  B.handen = { vb: '0 0 160 176', een: true, eind: 0, film: [[{}, 500], [{}, 350], [{}, 350], [{}, 350]],
    teken: (i, f) => { const o = [1, 1 - f, 0, f][i]; return hand(42, 112, o, 1.05, -1) + hand(118, 112, o, 1.05, 1); } };
  B.polsen = { vb: '0 0 160 176', een: true, eind: 0, film: [[{}, 1100], [{}, 1100]],
    teken: (i, f) => { const h = (i + f) * Math.PI, dx = 13 * Math.cos(h - 0.6), g = 20 * Math.cos(h - 0.6);
      const vuist = `<path class="s16" d="M80 128V200"/><g transform="translate(${n1(80 + dx * 0.25)} 122) rotate(${n1(g)})"><rect x="-19" y="-46" width="38" height="46" rx="15"/><path class="s9" d="M-12-42V-47M-4-44V-50M4-44V-50M12-42V-46"/></g>`;
      return `<g class="hand"><g class="buiten">${vuist}</g><g class="binnen">${vuist}</g></g>` + boog(80, 98, 54, -160, 118, 'pijl', 0.6); } };
  { // armcirkels, van opzij
    const a = { n: [76, 72], hp: [74, 116], hL: [76, 28], hR: [66, 115], vL: [78, 170], vR: [70, 170] }, op = g => { const h = g * Math.PI / 180; return [76 + 45.9 * Math.cos(h), 72 + 45.9 * Math.sin(h)]; };
    const st = Array.from({ length: 7 }, (_, i) => [van(a, { hL: op(205 + i * 360 / 7) }), 230]);
    B.armen = { techniek: true, zij: true, voetL: 0, voetR: 0, vb: '0 0 160 176', achter: vloer(176), licht: ['armL'], een: true, eind: 2, film: st.map(x => [...x, 'recht']), extra: () => boog(76, 72, 60, -20, 250) };
  }
  { // hangen met gestrekte armen, alleen de schouders zakken
    const lag = { hL: [50, 14], hR: [110, 14], eL: [55, 38], eR: [105, 38], sL: [62, 61], sR: [98, 61], k: [80, 57], n: [80, 70], hp: [80, 114], kL: [73, 140], kR: [87, 140], vL: [74, 166], vR: [88, 164] };
    const hoog = van(lag, { k: [80, 37], n: [80, 61], hp: [80, 104], kL: [73, 130], kR: [87, 130], vL: [74, 156], vR: [88, 154] });
    B.schouder = { vb: '0 0 160 176', achter: '<path class="ding" d="M18 14H142"/>', een: true, eind: 1, film: [[lag, 700], [hoog, 200], [hoog, 900], [lag, 450]],
      extra: () => pijl(34, 56, 34, 92) + pijl(126, 56, 126, 92) };
  }
  { // diep zakken
    const op = { n: [78, 66], hp: [76, 110], hL: [122, 70], hR: [120, 74], vL: [80, 164], vR: [74, 164] }, neer = { n: [84, 92], hp: [56, 127], hL: [129, 86], hR: [127, 90], vL: [80, 164], vR: [74, 164] };
    B.squat = { techniek: true, zij: true, voetL: 0, voetR: 0, vb: '0 0 160 176', achter: vloer(171), een: true, eind: 1, film: [[op, 800], [neer, 150], [neer, 500], [op, 300]] };
  }
  { // grote stap naar voren
    const sta = { n: [66, 66], hp: [66, 110], hL: [67, 109], hR: [65, 109], vL: [68, 164], vR: [64, 164] }, stap = { n: [82, 90], hp: [80, 134], hL: [83, 133], hR: [81, 133], vL: [112, 164], vR: [42, 156] };
    B.stap = { techniek: true, zij: true, voetL: 0, vb: '0 0 160 176', achter: vloer(171), een: true, eind: 1, film: [[sta, 700], [stap, 200], [stap, 600], [sta, 400]] };
  }
  { // een makkelijke route: grote grepen, met het cijfer erbij
    const h = [[74, 34], [116, 40]], v = [[76, 146], [114, 148]], a = { n: [95, 74], hp: [95, 116], hL: h[0], hR: h[1], vL: v[0], vR: v[1] };
    B.makkelijk = { techniek: true, vb: '0 0 160 176', een: true, eind: 0, film: [[a, 2000], [a, 2000]],
      achter: paneel + greep(74, 33, 1.5, 0) + greep(116, 39, 1.5, 1) + greep(76, 153, 1.05, 2) + greep(114, 155, 1.05, 0) + '<g class="bord"><rect x="16" y="128" width="32" height="32" rx="9"/><text x="32" y="152">1</text></g>' };
  }

  { // vallen in één plaatje: van de wand, zakken, doorrollen
    const v = B.vallen, rol = v.film[3][0];
    B.val = van(v, { een: true, eind: 0, film: [[rol, 2000], [rol, 2000]], extra: () => boog(128, 124, 64, -76, -152, 'pijl') });
  }

  // ---- flaggen: zonder draai je weg, met blijf je hangen. Reikt naar rechts, linkerbeen naar links.
  {
    const h = [[64, 48], [92, 50], [134, 26]], v = [[62, 152], [86, 154]], treden = v.map(([x, y], i) => greep(x, y + 5, 0.7, i)).join(''), handen = h.map(([x, y], i) => greep(x, y - 1, 1.12, i)).join('');
    const a = { n: [80, 86], hp: [80, 126], hL: h[0], hR: h[1], vL: v[0], vR: v[1] };
    // zonder: het linkerbeen bungelt, je heup zwaait naar rechts en je hand haalt het niet
    const reik = van(a, { n: [90, 74], hp: [90, 116], hR: [122, 42], vL: [66, 150] }), weg = van(a, { n: [100, 80], hp: [112, 121], hR: [150, 92], vL: [130, 171], kop: [4, 2] });
    const vb = '7 0 160 184';
    B.zonder = { techniek: true, vb, achter: paneel + handen + treden, licht: ['beenL'], een: true, eind: 0, film: [[weg, 1500], [weg, 700], [a, 700], [reik, 420]], extra: (j, i) => (i === 0 || i === 3 ? boog(90, 82, 68, -52, -8, 'pijl-fout') : '') };
    // met: het been gaat eerst naar links, dan pas de hand
    const been = van(a, { vL: [30, 134], hp: [88, 116], n: [90, 74] }), raak = van(a, { vL: [28, 126], hp: [92, 108], n: [98, 65], hR: h[2] });
    B.met = { techniek: true, vb, achter: paneel + handen + treden, licht: ['beenL'], een: true, eind: 0, film: [[raak, 1500], [raak, 700], [a, 700], [been, 700]], extra: (j, i) => (i === 0 || i === 3 ? pijl(50, 164, 18, 164) : '') };
  }
})();
