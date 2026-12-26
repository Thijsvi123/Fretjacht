// ---------- Films ----------
// Elke oefening is een film: een rij houdingen die in elkaar overlopen. Hoe Dyno eruitziet staat in dyno.js,
// hoe hij beweegt in leven.js en wat er om hem heen staat in decor.js.
const Tekening = (() => {
  const C = Decor, rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const van = (a, b) => Object.assign({}, a, b);

  // ---- houdingen. hp heup, n nek, hL hR handen, vL vR voeten
  const hang = { n: [100, 74], hp: [100, 118], hL: [67, 25], hR: [133, 25], vL: [94, 172], vR: [108, 170] };
  const span = van(hang, { n: [100, 69], hp: [100, 113], vL: [93, 167], vR: [110, 164] }), boven = van(hang, { n: [100, 41], hp: [101, 85], vL: [95, 139], vR: [111, 134] });
  const dipOp = { hL: [61, 100], hR: [139, 100], n: [100, 62], hp: [100, 106], vL: [95, 158], vR: [110, 154] }, dipNeer = van(dipOp, { n: [100, 88], hp: [100, 132], vL: [95, 180], vR: [111, 176] });
  // muscle-up: de stang hangt op 92
  const mHang = van(hang, { n: [100, 141], hp: [100, 185], hL: [66, 92], hR: [134, 92], vL: [94, 239], vR: [108, 237] }), mSpan = van(mHang, { n: [100, 135], hp: [100, 179], vL: [92, 232], vR: [111, 229] }), mBorst = van(mHang, { n: [100, 91], hp: [101, 135], vL: [95, 188], vR: [111, 183], mond: 'kracht' });
  const mOver = van(mHang, { n: [100, 72], hp: [101, 116], vL: [95, 169], vR: [111, 164], mond: 'kracht' }), mSteun = van(mHang, { n: [100, 53], hp: [100, 97], vL: [95, 150], vR: [110, 146], mond: 'blij' });
  const mGrond = van(mHang, { n: [100, 136], hp: [100, 178], vL: [90, 224], vR: [112, 224] }), mBuig = van(mGrond, { n: [100, 143], hp: [100, 190] });
  const pushOp = { n: [62, 108], hp: [106, 111], hL: [55, 157], hR: [65, 157], vL: [160, 106], vR: [163, 108], hoofd: -12, staart: [-22, 0.13] }, pushNeer = van(pushOp, { n: [58, 141], hp: [104, 127], hoofd: -14, mond: 'kracht', staart: [-34, 0.15] });
  const armenlang = { aL: -1, aR: -1, bL: 1, bR: 1 };
  const s1op = { n: [94, 62], hp: [97, 106], hL: [94, 109], hR: [101, 108], vL: [68, 167], vR: [139, 161], staart: [-14, -0.08] }, s1neer = van(s1op, { n: [93, 92], hp: [96, 136], hL: [92, 139], hR: [101, 139], vR: [141, 156], staart: [-24, -0.1], mond: 'kracht' });
  const s2op = { n: [90, 58], hp: [95, 102], hL: [88, 105], hR: [97, 105], vL: [72, 167], vR: [152, 124], staart: [18, -0.18] }, s2neer = van(s2op, { n: [89, 90], hp: [94, 134], hL: [87, 137], hR: [97, 138], staart: [-30, -0.1], mond: 'kracht' });
  // vallen: loslaten, landen op twee voeten, doorrollen op je rug
  const v0 = { n: [122, 52], hp: [112, 93], hL: [147, 40], hR: [146, 62], vL: [146, 118], vR: [146, 104], staart: [120, 0.1], hoofd: 10 };
  const v1 = { n: [106, 66], hp: [99, 108], hL: [128, 66], hR: [124, 74], vL: [112, 150], vR: [104, 152], staart: [160, 0.16], hoofd: 6, mond: 'open' };
  const v2 = { n: [110, 104], hp: [90, 134], hL: [120, 122], hR: [114, 128], vL: [112, 158], vR: [104, 158], staart: [190, 0.12], hoofd: 8, mond: 'kracht' };
  const v3 = { n: [50, 146], hp: [92, 148], hL: [62, 128], hR: [66, 134], vL: [128, 124], vR: [122, 130], staart: [14, -0.12], hoofd: -58, mond: 'blij' };
  // van voren
  const sta = { n: [100, 81], hp: [100, 125], hL: [74, 126], hR: [126, 126], vL: [89, 179], vR: [111, 179], staart: [36, -0.14] };
  const buk = van(sta, { n: [100, 98], hp: [100, 141], hL: [68, 136], hR: [132, 136], staart: [16, 0.1] }), hoog = van(sta, { n: [100, 50], hp: [100, 95], hL: [62, 16], hR: [138, 16], vL: [80, 138], vR: [120, 138], mond: 'open', staart: [70, -0.2] }), land = van(sta, { n: [100, 95], hp: [100, 138], hL: [58, 62], hR: [142, 62], mond: 'open' }), jaa = van(sta, { hL: [63, 40], hR: [137, 40], mond: 'open' });
  const zwaai = van(sta, { hR: [134, 47], hL: [72, 122], mond: 'open', hoofd: 4 }), flex = van(sta, { hL: [57, 66], hR: [143, 66], mond: 'blij' }), klaarstaan = van(sta, { n: [100, 90], hp: [100, 133], hL: [72, 104], hR: [128, 104] });
  // zitten op de mat, met een fles water
  const zit = { n: [84, 104], hp: [80, 148], hL: [116, 128], hR: [112, 132], vL: [134, 156], vR: [126, 156], hoofd: 2, fles: 8, staart: [172, 0.16], voetL: 0, voetR: 0 }, drink = van(zit, { hL: [116, 92], hoofd: -26, fles: -118, n: [82, 104], dicht: 1, mond: 'kracht' });
  // slapen op je buik
  const slaap = { n: [118, 147], hp: [74, 150], hL: [146, 156], hR: [141, 157], vL: [20, 157], vR: [26, 158], kop: [-3, 9], hoofd: 4, dicht: 1, staart: [200, -0.22], adem: 1.5, voetL: 38, voetR: 38 };

  const aL = { aL: 1, aR: -1 }, zitKant = { aL: -1, aR: -1, bL: -1, bR: -1 };
  // film: [houding, milliseconden tot de volgende, verloop]. k: de kleur van het vak. eind: het beeld voor als niets mag bewegen
  const BEELD = {
    pull: { zicht: 'rug', kant: { aL: -1, aR: 1 }, staart: [72, -0.12], k: 'lucht', vb: '16 -22 168 214', achter: C.wolken + C.stang(26, 174, 24), eind: 3, film: [[hang, 520, 'sinus'], [span, 160, 'sinus'], [span, 620, 'vlot'], [boven, 420, 'sinus'], [van(boven, { n: [100, 42.5] }), 1300, 'sinus'], [hang, 300, 'sinus']] },
    pullzak: { zicht: 'rug', kant: { aL: -1, aR: 1 }, staart: [72, -0.12], k: 'lucht', vb: '16 -22 168 214', achter: C.wolken + C.stang(26, 174, 24), eind: 2, film: [[hang, 340, 'vlot'], [boven, 260, 'sinus'], [boven, 4000, 'recht'], [hang, 700, 'sinus']] },
    dip: { zicht: 'rug', kant: { aL: 1, aR: -1 }, staart: [70, -0.12], k: 'lucht', vb: '16 8 168 200', achter: C.wolken + C.paal(61, 104, 260) + C.paal(139, 104, 260), eind: 1, film: [[dipOp, 1250, 'sinus'], [dipNeer, 160, 'sinus'], [dipNeer, 760, 'vlot'], [dipOp, 420, 'sinus']] },
    dipzak: { zicht: 'rug', kant: { aL: 1, aR: -1 }, staart: [70, -0.12], k: 'lucht', vb: '16 8 168 200', achter: C.wolken + C.paal(61, 104, 260) + C.paal(139, 104, 260), eind: 1, film: [[dipOp, 4000, 'recht'], [dipNeer, 700, 'sinus'], [dipNeer, 420, 'vlot'], [dipOp, 500, 'sinus']] },
    ...(() => { const basis = { zicht: 'rug', kant: { aL: -1, aR: 1 }, staart: [72, -0.12], k: 'lucht', vb: '0 -6 200 254', achter: C.wolken + C.stang(18, 182, 91) }; return {
      muscle: { ...basis, eind: 4, film: [[mHang, 620, 'sinus'], [mSpan, 170, 'sinus'], [mSpan, 420, 'vlot'], [mBorst, 230, 'recht'], [mOver, 640, 'sinus'], [mSteun, 1100, 'sinus'], [mSteun, 900, 'sinus'], [mBorst, 700, 'sinus']] },
      mhoog: { ...basis, eind: 3, film: [[mHang, 560, 'sinus'], [mSpan, 160, 'sinus'], [mSpan, 440, 'vlot'], [mBorst, 420, 'sinus'], [mBorst, 1100, 'sinus']] },
      mdip: { ...basis, eind: 0, film: [[mSteun, 1200, 'sinus'], [mOver, 260, 'sinus'], [mOver, 720, 'vlot'], [mSteun, 420, 'sinus']] },
      mzak: { ...basis, eind: 1, film: [[mSteun, 500, 'sinus'], [mSteun, 1700, 'recht'], [mOver, 1300, 'recht'], [mBorst, 2000, 'recht'], [mHang, 700, 'sinus'], [mHang, 700, 'sinus']] },
      mspring: { ...basis, achter: basis.achter + C.bank(63, 230, 74, 40), eind: 3, film: [[mGrond, 420, 'sinus'], [mBuig, 200, 'sinus'], [mBuig, 380, 'vlot'], [mBorst, 200, 'recht'], [mOver, 560, 'sinus'], [mSteun, 1100, 'sinus'], [mSteun, 900, 'sinus']] },
    }; })(),
    push: { zicht: 'zij', kijk: -1, kant: { aL: 1, aR: 1, bL: 1, bR: 1 }, k: 'lucht', vb: '6 40 188 136', achter: C.wolken + C.vloer(162) + C.bank(144, 112, 48, 51), eind: 1, film: [[pushOp, 1150, 'sinus'], [pushNeer, 140, 'sinus'], [pushNeer, 720, 'vlot'], [pushOp, 320, 'sinus']] },
    split1: { zicht: 'zij', kijk: -1, voetL: 0, kant: armenlang, k: 'lucht', vb: '20 14 160 174', achter: C.wolken + C.vloer(176), eind: 1, film: [[s1op, 1500, 'sinus'], [s1neer, 200, 'sinus'], [s1neer, 850, 'vlot'], [s1op, 320, 'sinus']] },
    split2: { zicht: 'zij', kijk: -1, voetL: 0, voetR: 0, kant: armenlang, k: 'lucht', vb: '20 10 166 178', achter: C.wolken + C.vloer(176) + C.bank(132, 133, 48, 44), eind: 1, film: [[s2op, 1500, 'sinus'], [s2neer, 200, 'sinus'], [s2neer, 850, 'vlot'], [s2op, 320, 'sinus']] },
    split3: { zicht: 'zij', kijk: -1, voetL: 0, voetR: 0, kant: armenlang, k: 'lucht', vb: '20 10 166 178', achter: C.wolken + C.vloer(176) + C.bank(132, 133, 48, 44), voor: j => C.halter(j.hL), eind: 1, film: [[s2op, 1500, 'sinus'], [s2neer, 200, 'sinus'], [s2neer, 850, 'vlot'], [s2op, 320, 'sinus']] },
    vallen: { zicht: 'zij', k: 'lucht', vb: '2 0 190 174', achter: C.wolken + C.zijwand(152, 164, 0, { dik: 24, lang: 260, onder: 12 }).svg + C.bobbel([152, 40], 0, 15, 8) + C.bobbel([152, 64], 0, 15, 8, 'geel') + C.bobbel([152, 121], 0, 12, 6) + C.bobbel([152, 106], 0, 12, 6, 'geel') + C.mat(164), eind: 5, film: [[v0, 700, 'sinus'], [v0, 260, 'traag'], [v1, 230, 'val'], [v2, 120, 'vlot'], [v2, 560, 'zacht'], [v3, 1500, 'sinus'], [v3, 200], [v0, 10]] },

    // ---- Dyno zelf
    hallo: { zicht: 'voor', kant: { aL: 1, aR: 1 }, k: 'geen', vb: '40 14 120 178', eind: 1, film: [[sta, 1700, 'sinus'], [zwaai, 190, 'sinus'], [van(zwaai, { hR: [152, 57] }), 190, 'sinus'], [zwaai, 190, 'sinus'], [van(zwaai, { hR: [152, 57] }), 190, 'sinus'], [zwaai, 190, 'sinus'], [van(zwaai, { hR: [152, 57] }), 190, 'sinus'], [zwaai, 420, 'sinus'], [sta, 2600, 'sinus']] },
    dans: { zicht: 'voor', kant: aL, k: 'geen', vb: '26 -8 148 200', eind: 0, film: [[van(jaa, { n: [94, 86], hp: [101, 130], hL: [52, 52], hR: [128, 34] }), 330, 'sinus'], [van(jaa, { n: [100, 78], hp: [100, 122] }), 260, 'sinus'], [van(jaa, { n: [106, 86], hp: [99, 130], hL: [72, 34], hR: [148, 52] }), 330, 'sinus'], [buk, 230, 'vlot'], [hoog, 270, 'val'], [land, 190, 'vlot']] },
    flex: { zicht: 'voor', kant: { aL: -1, aR: 1 }, k: 'geen', vb: '34 14 132 178', eind: 0, film: [[flex, 900, 'sinus'], [van(flex, { hL: [63, 60], hR: [137, 60], n: [100, 79], mond: 'blij', dicht: 0.15 }), 300, 'sinus'], [flex, 260, 'sinus'], [van(flex, { hL: [63, 60], hR: [137, 60], n: [100, 79], mond: 'blij', dicht: 0.15 }), 620, 'sinus'], [flex, 1700, 'sinus']] },
    sip: { zicht: 'voor', kant: aL, k: 'geen', vb: '40 14 120 178', eind: 0, film: [[van(sta, { n: [100, 92], hp: [100, 133], hL: [84, 138], hR: [116, 138], mond: 'sip', dicht: 0.2, blik: [0, 0.7], staart: [40, 0.14] }), 1500, 'sinus'], [van(sta, { n: [100, 94], hp: [100, 134], hL: [84, 140], hR: [116, 140], mond: 'sip', dicht: 0.3, blik: [-0.4, 0.8], staart: [36, 0.14] }), 1500, 'sinus']] },
    rust: { zicht: 'zij', kant: zitKant, k: 'geen', vb: '14 44 158 122', voor: (j, i, f, e) => C.fles([j.hL[0] + 2, j.hL[1] - 3], e.fles), eind: 0, film: [[zit, 2600, 'sinus'], [van(zit, { hoofd: -4 }), 520, 'zacht'], [drink, 1100, 'sinus'], [van(drink, { hoofd: -30, fles: -128 }), 520, 'zacht'], [zit, 700, 'sinus']] },
    slaap: { zicht: 'zij', k: 'geen', vb: '6 70 176 100', kant: { aL: 1, aR: 1, bL: -1, bR: -1 }, eind: 0, film: [[slaap, 2000, 'sinus'], [van(slaap, { n: [116, 144.5] }), 2000, 'sinus']] },
    denkt: { zicht: 'voor', kant: { aL: 1, aR: -1 }, k: 'geen', vb: '40 14 120 178', eind: 0, film: [[van(sta, { hR: [109, 71], mond: 'kracht', blik: [0.8, -0.8], hoofd: 5 }), 1800, 'sinus'], [van(sta, { hR: [111, 73], mond: 'kracht', blik: [-0.7, -0.8], hoofd: -3 }), 1800, 'sinus']] },
    // gezichten bij "hoe voel je je?"
    blij: { zicht: 'voor', kant: aL, k: 'geen', vb: '66 24 68 72', eind: 0, film: [[van(sta, { mond: 'blij' }), 1800, 'sinus'], [van(sta, { mond: 'open' }), 1400, 'sinus']] },
    twijfel: { zicht: 'voor', kant: aL, k: 'geen', vb: '66 24 68 72', eind: 0, film: [[van(sta, { mond: 'kracht', blik: [0.8, -0.3], hoofd: 6 }), 1600, 'sinus'], [van(sta, { mond: 'kracht', blik: [-0.8, -0.2], hoofd: -5, dicht: 0.18 }), 1600, 'sinus']] },
    au: { zicht: 'voor', kant: aL, k: 'geen', vb: '66 24 68 72', eind: 0, film: [[van(sta, { mond: 'sip', dicht: 0.35, blik: [0, 0.6], hoofd: -4 }), 1700, 'sinus'], [van(sta, { mond: 'sip', dicht: 0.6, blik: [0, 0.8], hoofd: 4 }), 1700, 'sinus']] },
  };

  // ---- een film in een vak
  function beeldje(b, i) { if (b.teken) return b.teken(i, 0, 0); const fig = Leven.figuur(b), e = b.pose ? b.pose(0) : b.film[i][0], d = fig.stap(e, 0, { blik: b.naar ? naarBlik(b, e) : null }); return Leven.alsTekst(d) + (b.voor ? b.voor(fig.s.j, i, 0, e, 0) : ''); }
  // kijkt hij ergens naar? dan draaien zijn ogen mee
  const naarBlik = (b, e) => { const q = e[b.naar], k = e.n, dx = q[0] - k[0], dy = q[1] - (k[1] - 24), l = Math.hypot(dx, dy) || 1; return [Leven.klem(dx / l * 1.1, -1, 1), Leven.klem(dy / l * 1.1, -1, 1)]; };
  const doek = (b, binnen, alt) => `<svg viewBox="${b.vb}"${b.par ? ` preserveAspectRatio="${b.par}"` : ''} ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}>${b.achter || ''}<g class="dyno">${binnen}</g><g class="erbij"></g></svg>`;
  const eind = b => (b.eind != null ? b.eind : b.film ? Math.floor(b.film.length / 2) : 0);
  // één stilstaand beeld, als tekst
  const stil = (naam, i, alt) => { const b = BEELD[naam]; return doek(b, beeldje(b, i != null ? i : eind(b)), alt); };
  // o.langzaam: minder beelden per seconde, voor kleine vakjes
  function film(naam, alt, o = {}) {
    const doos = document.createElement('div'), b = BEELD[naam];
    doos.className = `film k-${b.k || 'lucht'}`;
    if (rustig()) { // stilstaand. Bij een oefening staan begin en eind naast elkaar
      const een = b.een || b.pose || ['geen', 'raam'].includes(b.k);
      doos.innerHTML = een ? stil(naam, null, alt) : stil(naam, 0, alt) + stil(naam);
      if (!een) doos.classList.add('stil');
      return doos;
    }
    doos.innerHTML = doek(b, '', alt); doos.dataset.film = naam;
    const g = doos.querySelector('.dyno'), bij = doos.querySelector('.erbij'), fig = b.teken ? null : Leven.figuur(b), zet = b.teken ? null : Leven.doek(g); let t = 0, bijOud, schuifOud, sla = 0, was = false, wacht = 0;
    const beeld = dt => {
      const { i, f, e } = b.pose ? { i: 0, f: 0, e: b.pose(t) } : Leven.opTijd(b.film, t);
      if (b.teken) { g.innerHTML = b.teken(i, f, t); return; }
      zet(fig.stap(e, dt, { blik: b.naar ? naarBlik(b, e) : null }));
      if (b.voor) { const s = b.voor(fig.s.j, i, f, e, t); if (s !== bijOud) { bij.innerHTML = s; bijOud = s; } }
      if (b.schuif) { const s = b.schuif(t); if (s !== schuifOud) { doos.querySelector('.schuif').setAttribute('transform', s); schuifOud = s; } }
    };
    beeld(0);
    Leven.klok((nu, dt) => {
      if (!doos.isConnected) return !was && (wacht += dt) < 3; // nog niet in beeld: even wachten. Weer weg: klaar
      was = true;
      sla += dt; if ((o.langzaam || nu - Leven.aangeraakt() > 30000) && sla < 0.03) return; // in een klein vak, of ligt de telefoon even: minder beelden per seconde
      const stap = Math.min(sla, 0.05); t += stap * 1000; sla = 0;
      beeld(stap);
    });
    return doos;
  }

  // elke week hangt de wand drie graden verder over
  const graden = week => (week < 1 ? 8 : 8 + (Math.min(week, 13) - 1) * 3);
  return { film, stil, graden, rustig, BEELD };
})();
