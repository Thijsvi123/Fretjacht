// ---------- Tekeningen ----------
// Eén klimmer van gewrichten, die tussen houdingen beweegt. Hoe hij eruitziet, staat in figuur.js.
const Tekening = (() => {
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // houding: k hoofd, n nek, hp heup, sL sR schouders (mogen ontbreken), eL hL eR hR armen, kL vL kR vR benen
  const meng = (a, b, t) => { const o = {}; for (const g of Object.keys(a)) { const c = b[g] || a[g]; o[g] = [a[g][0] + (c[0] - a[g][0]) * t, a[g][1] + (c[1] - a[g][1]) * t]; } return o; };
  const zacht = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const VERLOOP = { zacht, vlot: t => 1 - Math.pow(1 - t, 3), val: t => t * t, recht: t => t };

  // Bij de techniekfilms staan alleen handen, voeten, heup en nek vast. Ellebogen en knieën rekent dit uit,
  // zodat armen en benen altijd even lang blijven.
  const ARM = 23, BEEN = 28;
  const knik = (a, c, l, kant) => {
    const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 0.01, 2 * l - 0.01), h = Math.atan2(dy, dx) + kant * Math.acos(d / (2 * l));
    return [a[0] + l * Math.cos(h), a[1] + l * Math.sin(h)];
  };
  function lijf(e, zij, kant) { // e: { hp, n, hL, hR, vL, vR, kop? } ; zij: van opzij, anders op de rug gezien
    const K = Object.assign(zij ? { aL: 1, aR: 1, bL: -1, bR: -1 } : { aL: -1, aR: 1, bL: 1, bR: -1 }, kant);
    const l = Math.hypot(e.n[0] - e.hp[0], e.n[1] - e.hp[1]) || 1, u = [(e.n[0] - e.hp[0]) / l, (e.n[1] - e.hp[1]) / l], w = [-u[1], u[0]], kop = e.kop || [0, 0];
    const naast = (q, b) => [q[0] + w[0] * b, q[1] + w[1] * b], j = Object.assign({}, e, { k: [e.n[0] + u[0] * 18 + kop[0], e.n[1] + u[1] * 18 + kop[1]] });
    if (!zij) Object.assign(j, { sL: naast(e.n, -13), sR: naast(e.n, 13), pL: naast(e.hp, -6), pR: naast(e.hp, 6) });
    const sL = j.sL || e.n, sR = j.sR || e.n, pL = j.pL || e.hp, pR = j.pR || e.hp;
    return Object.assign(j, { eL: knik(sL, e.hL, ARM, K.aL), eR: knik(sR, e.hR, ARM, K.aR), kL: knik(pL, e.vL, BEEN, K.bL), kR: knik(pR, e.vR, BEEN, K.bR) });
  }

  // ---- houdingen
  const hang = { hL: [70, 22], hR: [130, 22], eL: [75, 46], eR: [125, 46], sL: [85, 71], sR: [115, 71], k: [100, 55], n: [100, 71], hp: [100, 118], kL: [92, 146], kR: [108, 146], vL: [94, 174], vR: [110, 172] };
  const boven = { hL: [70, 22], hR: [130, 22], eL: [61, 52], eR: [139, 52], sL: [85, 42], sR: [115, 42], k: [100, 11], n: [100, 40], hp: [100, 88], kL: [92, 115], kR: [108, 115], vL: [95, 143], vR: [111, 141] };
  const dipOp = { hL: [62, 94], hR: [138, 94], eL: [66, 72], eR: [134, 72], sL: [83, 51], sR: [117, 51], k: [100, 31], n: [100, 51], hp: [100, 100], kL: [93, 127], kR: [107, 127], vL: [98, 152], vR: [111, 150] };
  const dipNeer = { hL: [62, 94], hR: [138, 94], eL: [45, 75], eR: [155, 75], sL: [81, 80], sR: [119, 80], k: [100, 60], n: [100, 80], hp: [100, 129], kL: [92, 153], kR: [108, 153], vL: [98, 175], vR: [112, 173] };
  const pushOp = { hL: [56, 157], eL: [58, 132], hR: [66, 157], eR: [66, 132], k: [45, 95], n: [62, 107], hp: [110, 109], kL: [138, 108], vL: [164, 104], kR: [139, 111], vR: [167, 107] };
  const pushNeer = { hL: [56, 157], eL: [84, 137], hR: [66, 157], eR: [90, 141], k: [38, 137], n: [57, 142], hp: [107, 126], kL: [136, 116], vL: [164, 104], kR: [137, 119], vR: [167, 107] };
  const split1Op = { k: [97, 38], n: [96, 60], hp: [98, 106], kL: [75, 135], vL: [68, 169], kR: [121, 135], vR: [139, 163], eL: [89, 84], hL: [95, 105], eR: [105, 84], hR: [103, 106] };
  const split1Neer = { k: [97, 69], n: [96, 91], hp: [98, 137], kL: [63, 136], vL: [68, 169], kR: [118, 163], vR: [144, 158], eL: [89, 115], hL: [95, 136], eR: [105, 115], hR: [103, 137] };
  const split2Op = { k: [93, 34], n: [92, 56], hp: [96, 102], kL: [77, 135], vL: [72, 169], kR: [126, 125], vR: [152, 125], eL: [85, 80], hL: [90, 103], eR: [100, 80], hR: [99, 104] };
  const split2Neer = { k: [93, 67], n: [92, 89], hp: [96, 135], kL: [63, 137], vL: [72, 169], kR: [121, 161], vR: [152, 125], eL: [85, 113], hL: [90, 136], eR: [100, 113], hR: [99, 137] };
  const val1 = { k: [112, 44], n: [108, 65], hp: [104, 106], kL: [118, 124], vL: [110, 142], kR: [114, 126], vR: [104, 143], eL: [122, 80], hL: [134, 68], eR: [118, 82], hR: [130, 74] };
  const val2 = { k: [116, 84], n: [108, 104], hp: [92, 136], kL: [120, 136], vL: [108, 158], kR: [116, 138], vR: [102, 158], eL: [118, 122], hL: [106, 114], eR: [114, 124], hR: [104, 118] };
  const val3 = { k: [24, 134], n: [44, 144], hp: [84, 148], kL: [100, 118], vL: [122, 130], kR: [96, 120], vR: [118, 134], eL: [60, 124], hL: [56, 138], eR: [62, 128], hR: [52, 134] };

  const stang = '<path class="ding" d="M34 22H166"/>', grond = y => `<path class="grond" d="M8 ${y}H192"/>`;
  const mat = y => `<rect class="matje" x="-400" y="${y}" width="1000" height="90"/><path class="grond" d="M-400 ${y}H600"/>`;
  const bank = (x, y, b, h) => `<path class="bank" d="M${x} ${y}H${x + b}M${x + 8} ${y}V${y + h}M${x + b - 8} ${y}V${y + h}"/>`;
  const halter = ([x, y]) => `<g class="halter" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-13 4H13"/><rect x="-17" y="-3" width="7" height="14" rx="2.5"/><rect x="10" y="-3" width="7" height="14" rx="2.5"/></g>`;

  // film: [houding, milliseconden tot de volgende]. zij: van opzij, kijk -1: naar links, voetR 0: die voet staat plat
  const BEELD = {
    pull: { vb: '20 -6 160 192', achter: stang, film: [[hang, 950], [boven, 250], [boven, 1300], [hang, 450]] },
    pullzak: { vb: '20 -6 160 192', achter: stang, film: [[hang, 380], [boven, 350], [boven, 4000], [hang, 600]] },
    dip: { vb: '20 8 160 184', achter: '<path class="ding" d="M62 98V188M138 98V188"/>', film: [[dipOp, 1300], [dipNeer, 200], [dipNeer, 900], [dipOp, 350]] },
    dipzak: { vb: '20 8 160 184', achter: '<path class="ding" d="M62 98V188M138 98V188"/>', film: [[dipOp, 4000], [dipNeer, 700], [dipNeer, 420], [dipOp, 300]] },
    push: { kijk: -1, vb: '14 60 180 108', achter: grond(162) + bank(146, 111, 44, 51), zij: true, film: [[pushOp, 1200], [pushNeer, 150], [pushNeer, 850], [pushOp, 300]] },
    split1: { kijk: -1, voetL: 0, vb: '30 20 140 160', achter: grond(175), zij: true, film: [[split1Op, 1500], [split1Neer, 200], [split1Neer, 900], [split1Op, 300]] },
    split2: { kijk: -1, voetL: 0, voetR: 0, vb: '30 16 150 164', achter: grond(175) + bank(134, 131, 44, 44), zij: true, film: [[split2Op, 1500], [split2Neer, 200], [split2Neer, 900], [split2Op, 300]] },
    split3: { kijk: -1, voetL: 0, voetR: 0, vb: '30 16 150 164', achter: grond(175) + bank(134, 131, 44, 44), voor: j => halter(j.hL), zij: true, film: [[split2Op, 1500], [split2Neer, 200], [split2Neer, 900], [split2Op, 300]] },
    vallen: { vb: '4 26 176 158', achter: `${Teken.zijwand(150, 163, 0, { dik: 11, lang: 200, onder: 12 }).svg}${mat(163)}`, zij: true, film: [[val1, 300], [val2, 60], [val2, 480], [val3, 1300], [val3, 500], [val1, 700]] },
  };

  const bouw = (b, e) => (b.techniek ? lijf(e, b.zij, b.kant) : e);
  // i: welk stuk van de film, f: hoe ver in dat stuk
  const inhoud = (b, e, i, f) => { if (b.teken) return b.teken(i, f); const j = bouw(b, e); return Teken.poppetje(j, b) + (b.voor ? b.voor(j) : '') + (b.extra ? b.extra(j, i, f) : ''); };
  const doek = (b, binnen, alt) => `<svg viewBox="${b.vb}" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}>${b.achter || ''}<g class="beweegt">${binnen}</g></svg>`;
  const eind = b => (b.eind != null ? b.eind : Math.floor(b.film.length / 2));
  // één stilstaand beeld, als tekst
  const stil = (naam, i, alt) => { const b = BEELD[naam], n = i != null ? i : eind(b); return doek(b, inhoud(b, b.film[n][0], n, 0), alt); };
  function film(naam, alt) {
    const b = BEELD[naam], doos = document.createElement('div');
    doos.className = 'film';
    if (rustig()) { // stilstaand: begin en eind naast elkaar
      doos.innerHTML = b.een ? stil(naam, null, alt) : stil(naam, 0, alt) + stil(naam);
      if (!b.een) doos.classList.add('stil');
      return doos;
    }
    doos.innerHTML = doek(b, inhoud(b, b.film[0][0], 0, 0), alt);
    const g = doos.querySelector('.beweegt'), totaal = b.film.reduce((s, f) => s + f[1], 0);
    let begin = null;
    const stap = nu => {
      if (!doos.isConnected) { if (begin !== null) return; requestAnimationFrame(stap); return; }
      requestAnimationFrame(stap);
      if (doos.closest('.stilgezet')) return; // onder de rusttimer hoeft niets te bewegen
      if (begin === null) begin = nu;
      let t = (nu - begin) % totaal, i = 0;
      while (t >= b.film[i][1]) { t -= b.film[i][1]; i++; }
      const f = (VERLOOP[b.film[i][2]] || zacht)(t / b.film[i][1]);
      g.innerHTML = inhoud(b, b.teken ? null : meng(b.film[i][0], b.film[(i + 1) % b.film.length][0], f), i, f);
    };
    requestAnimationFrame(stap);
    return doos;
  }

  // elke week hangt de wand drie graden verder over
  const graden = week => (week < 1 ? 8 : 8 + (Math.min(week, 13) - 1) * 3);
  return { film, stil, graden, rustig, BEELD, lijf, mat };
})();
