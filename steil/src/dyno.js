// ---------- Dyno ----------
// De mascotte: een gekko met klimschoenen en een halsdoek. Alle tekeningen komen uit code, er zitten geen plaatjes in de app.
// Hij staat op een skelet van gewrichten. `lijf` rekent ellebogen, knieën en kop uit, `delen` geeft per onderdeel een vorm terug.
const Dyno = (() => {
  const f = n => (Math.round(n * 10) / 10), P = a => `${f(a[0])} ${f(a[1])}`;
  const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], min = (a, b) => [a[0] - b[0], a[1] - b[1]], len = a => Math.hypot(a[0], a[1]) || 0.001, een = a => { const l = len(a); return [a[0] / l, a[1] / l]; }, tussen = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const draai = (q, h) => [q[0] * Math.cos(h) - q[1] * Math.sin(h), q[0] * Math.sin(h) + q[1] * Math.cos(h)];
  const cirkel = (q, r) => `M${f(q[0] - r)} ${f(q[1])}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
  const ovaal = (q, rx, ry, h = 0) => { const a = plus(q, draai([rx, 0], h)), b = plus(q, draai([-rx, 0], h)), g = f(h * 180 / Math.PI); return `M${P(a)}A${f(rx)} ${f(ry)} ${g} 1 1 ${P(b)}A${f(rx)} ${f(ry)} ${g} 1 1 ${P(a)}Z`; };
  // van cirkel naar cirkel, met de raaklijnen ertussen
  function lid(a, b, ra, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01, h = Math.atan2(dy, dx);
    if (d <= Math.abs(ra - rb) + 0.1) return cirkel(ra > rb ? a : b, Math.max(ra, rb));
    const k = Math.acos((ra - rb) / d), p = (c, r, g) => [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)], breed = k > Math.PI / 2;
    return `M${P(p(a, ra, h + k))}L${P(p(b, rb, h + k))}A${f(rb)} ${f(rb)} 0 ${breed ? 1 : 0} 0 ${P(p(b, rb, h - k))}L${P(p(a, ra, h - k))}A${f(ra)} ${f(ra)} 0 ${breed ? 0 : 1} 0 ${P(p(a, ra, h + k))}Z`;
  }
  const rond = pt => { const n = pt.length, k = i => pt[(i + n) % n]; let d = `M${P(k(0))}`; for (let i = 0; i < n; i++) { const a = k(i - 1), b = k(i), c = k(i + 1), e = k(i + 2); d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`; } return d + 'Z'; };
  // een vloeiende slang door punten, met een dikte per punt (staart)
  function slang(pt, r) {
    const n = pt.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const t = een(min(pt[Math.min(n - 1, i + 1)], pt[Math.max(0, i - 1)])), w = [-t[1], t[0]]; L.push(plus(pt[i], w, r[i])); R.push(plus(pt[i], w, -r[i])); }
    const lijn = q => { let d = ''; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], e = q[Math.min(q.length - 1, i + 2)]; d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`; } return d; };
    const e = r[n - 1]; return `M${P(L[0])}${lijn(L)}A${f(e)} ${f(e)} 0 0 0 ${P(R[n - 1])}${lijn(R.slice().reverse())}Z`;
  }
  // pad in eigen assen: verplaatst, gedraaid, eventueel gespiegeld
  const zet = (q, h, s = 1, g = 1) => ([x, y]) => plus(q, draai([x * s * g, y * g], h));
  const pad = (m, d) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => P(m([+x, +y])));

  const ARM = [6.8, 5.5, 4.5], BEEN = [9.2, 6.9, 5.2], MAAT = { voor: 1.2, zij: 1.14, rug: 1.16 };
  const arm = (s, e, h) => lid(s, e, ARM[0], ARM[1]) + lid(e, h, ARM[1], ARM[2]);
  const been = (p, k, v) => lid(p, k, BEEN[0], BEEN[1]) + lid(k, v, BEEN[1], BEEN[2]);
  const hand = (e, h, spreid = 1) => { const a = Math.atan2(h[1] - e[1], h[0] - e[0]), m = plus(h, [Math.cos(a), Math.sin(a)], 1.5); return cirkel(m, 4.6) + [-0.95, -0.32, 0.32, 0.95].map(g => { const u = a + g * spreid, t = plus(m, [Math.cos(u), Math.sin(u)], 6.1); return lid(m, t, 2, 2.5); }).join(''); };

  // ---- skelet. e: { hp heup, n nek, hL hR handen, vL vR voeten, kop? }. Armen en benen blijven altijd even lang
  const ARMLENGTE = 23, BEENLENGTE = 28;
  const knik = (a, c, l, kant) => { const dx = c[0] - a[0], dy = c[1] - a[1], w = Math.min(Math.hypot(dx, dy) || 0.01, 2 * l - 0.01), h = Math.atan2(dy, dx) + kant * Math.acos(w / (2 * l)); return [a[0] + l * Math.cos(h), a[1] + l * Math.sin(h)]; };
  function lijf(e, zij, kant) {
    const K = Object.assign(zij ? { aL: 1, aR: 1, bL: -1, bR: -1 } : { aL: -1, aR: 1, bL: 1, bR: -1 }, kant);
    const lang = Math.hypot(e.n[0] - e.hp[0], e.n[1] - e.hp[1]) || 1, u = [(e.n[0] - e.hp[0]) / lang, (e.n[1] - e.hp[1]) / lang], w = [-u[1], u[0]], kop = e.kop || [0, 0], hals = zij ? 23 : 24;
    const naast = (q, b) => [q[0] + w[0] * b, q[1] + w[1] * b], j = Object.assign({}, e, { k: [e.n[0] + u[0] * hals + kop[0], e.n[1] + u[1] * hals + kop[1]] });
    if (!zij) Object.assign(j, { sL: naast(e.n, -13), sR: naast(e.n, 13), pL: naast(e.hp, -7), pR: naast(e.hp, 7) });
    const sL = j.sL || e.n, sR = j.sR || e.n, pL = j.pL || e.hp, pR = j.pR || e.hp;
    return Object.assign(j, { eL: knik(sL, e.hL, ARMLENGTE, K.aL), eR: knik(sR, e.hR, ARMLENGTE, K.aR), kL: knik(pL, e.vL, BEENLENGTE, K.bL), kR: knik(pR, e.vR, BEENLENGTE, K.bR) });
  }
  // de staart in rust: vanaf de heup in een richting (radialen), met een krul aan het eind
  const staartlijn = (j, richting, krul = 0.16) => { const r = [j.hp.slice()]; let h = richting; for (let i = 1; i < 8; i++) { h += krul * (i < 4 ? 0.6 : 1.5); r.push([r[i - 1][0] + Math.cos(h) * 7.5, r[i - 1][1] + Math.sin(h) * 7.5]); } return r; };

  // schoen van opzij (neus naar +x) en van achter
  const SCHOEN = { bol: 'M-8 -8 C-8.5 -11 3.5 -11 4.5 -7 C6.5 -3.5 15 -3.5 18 1 C20 5 17.5 7.5 14 7.5 L-5 7.5 C-9.5 7.5 -8.5 -2 -8 -8 Z', zool: 'M-7.5 3.5 C2 5 12 5.5 19 3.2 C19.5 6.5 17 8.6 13.5 8.6 L-4.5 8.6 C-7.5 8.6 -8 6 -7.5 3.5 Z', band: 'M-1 -9.5 L5.8 -5.2 L3.2 -1.2 L-3.6 -5.4 Z' };
  const SCHOEN_A = { bol: 'M-7 -6.5 C-7.4 -9.8 7.4 -9.8 7 -6.5 C8.8 -1 8.6 7.6 4.6 9.6 C2 10.8 -2 10.8 -4.6 9.6 C-8.6 7.6 -8.8 -1 -7 -6.5 Z', zool: 'M-7.9 3.6 C-3 6 3 6 7.9 3.6 C7.8 7.6 6.2 9.4 4.6 9.9 C2 11.2 -2 11.2 -4.6 9.9 C-6.2 9.4 -7.8 7.6 -7.9 3.6 Z', band: 'M-7.6 -4.2 C-3 -2.2 3 -2.2 7.6 -4.2 L8 -0.6 C3 1.4 -3 1.4 -8 -0.6 Z' };

  // ---- hoofden: elk een lijst [onderdeel, pad]. Oorsprong is het midden van de kop
  const KOP = {
    voor: { bol: 'M0 -12.5 C8 -13.5 17 -12 20 -3.5 C22.5 5 16 15 0 15 C-16 15 -22.5 5 -20 -3.5 C-17 -12 -8 -13.5 0 -12.5 Z', snuit: 'M-19.5 4 C-13 0.5 -6 -0.8 0 -0.8 C6 -0.8 13 0.5 19.5 4 C17.5 12 10 15 0 15 C-10 15 -17.5 12 -19.5 4 Z', oog: [[-11.5, -10.5], [11.5, -10.5]], ooglid: 8.6, wit: 6.7, pupil: 4 },
    zij: { bol: 'M-14.5 2 C-17 -8 -8.5 -14.5 0 -14 C7 -13.5 11 -9.5 17 -6.5 C23.5 -3.5 25.5 2 22 6 C18 10.5 8 11.5 0 11.5 C-8 11.5 -13 9.5 -14.5 2 Z', snuit: 'M23.5 2.5 C15 5.5 4 6.5 -9.5 4.5 C-9 9.5 -5 11.5 1 11.5 C9 11.5 18 10.5 22 6 C23 5 23.5 3.7 23.5 2.5 Z', oog: [[3.5, -9]], ooglid: 8.4, wit: 6.6, pupil: 3.9 },
    rug: { bol: 'M0 -15.5 C8 -16 14.5 -12 17 -4 C19 4 13 13.5 0 13.5 C-13 13.5 -19 4 -17 -4 C-14.5 -12 -8 -16 0 -15.5 Z', oog: [[-12.6, -8.6], [12.6, -8.6]], ooglid: 7.6, wit: 5.9, pupil: 3.4 },
  };

  // j: gewrichten { k, n, hp, sL, sR, eL, hL, eR, hR, pL, pR, kL, vL, kR, vR }, staart: [punten]
  // o: { zicht: 'rug'|'zij'|'voor', kijk: 1|-1, blik: [x, y], dicht: 0..1, mond, licht: [] , voetL, voetR }
  function delen(j, o = {}) {
    const zicht = o.zicht || 'rug', zij = zicht === 'zij', kijk = o.kijk || 1, uit = [], er = (naam, kl, d) => uit.push([naam, kl, d]);
    const sL = j.sL || j.n, sR = j.sR || j.n, pL = j.pL || j.hp, pR = j.pR || j.hp, licht = o.licht || [];
    const op = een(min(j.n, j.hp)), ruggraat = Math.atan2(op[0], -op[1]);
    const schoen = (naam, k, v, ver, r) => {
      const h = Math.atan2(v[1] - k[1], v[0] - k[0]) * 180 / Math.PI - 90, S = zij ? SCHOEN : SCHOEN_A;
      const g = zij ? (r != null ? r : h + 90 - 90 * kijk + (kijk < 0 ? -180 : 0)) : h * 0.75, m = zet(v, g * Math.PI / 180, zij ? kijk : 1, 1.06), kl = ver ? ' ver' : '';
      er(naam, 'd-schoen' + kl, pad(m, S.bol)); er(naam + 'z', 'd-zool' + kl, pad(m, S.zool)); er(naam + 'b', 'd-riem' + kl, pad(m, S.band));
    };
    const st = j.staart, dik = [7.4, 7.2, 6.6, 5.8, 4.8, 3.7, 2.6, 1.6];
    const staart = () => { if (!st) return; er('staart', 'd-huid ver', slang(st, dik)); er('staartv', 'd-vlek', [2, 4, 6].map(i => ovaal(st[i], dik[i] * 0.95, 1.7, Math.atan2(st[i + 1][1] - st[i][1], st[i + 1][0] - st[i][0]) + Math.PI / 2)).join('')); };
    const l = len(min(j.n, j.hp)), w = [-op[1], op[0]], pt = (q, t, b) => [q[0] + op[0] * t + w[0] * b, q[1] + op[1] * t + w[1] * b];
    const halo = (naam, d) => er(naam + 'h', 'd-halo', d);
    const doek = () => { // halsdoek met een knoop. o.slip: hoeken van de twee slippen (ze wapperen na)
      const m = plus(j.n, op, 5), b = zij ? 9.4 : 11.6, sl = o.slip || [0.35, -0.2];
      const lap = (q, h, L, B) => { const e = [Math.cos(h), Math.sin(h)], z = [-e[1], e[0]], t = plus(q, e, L); return `M${P(plus(q, z, 1.6))}Q${P(plus(plus(q, e, L * 0.5), z, B * 1.2))} ${P(plus(t, z, B))}L${P(plus(t, e, -L * 0.18))}L${P(plus(t, z, -B))}Q${P(plus(plus(q, e, L * 0.5), z, -B * 1.1))} ${P(plus(q, z, -1.6))}Z`; };
      const neer = Math.atan2(-op[1], -op[0]);
      const knoop = zij ? pt(m, 0.5, -b * kijk) : pt(m, 0, 0);
      if (zij) { er('slip1', 'd-doek2', lap(knoop, neer + (0.85 + sl[0]) * kijk, 17, 3.3)); er('slip2', 'd-doek', lap(knoop, neer + (0.35 + sl[1]) * kijk, 15, 3.3)); }
      er('doek', 'd-doek', rond([pt(m, 3.4, -b), pt(m, 4.6, 0), pt(m, 3.4, b), pt(m, -2.8, b * 0.98), pt(m, zij ? -4.2 : -5, 0), pt(m, -2.8, -b * 0.98)]));
      if (zicht === 'voor') er('punt', 'd-doek', rond([pt(m, 0, -10.4), pt(m, 1, 0), pt(m, 0, 10.4), pt(m, -8, 5.4), pt(m, -14.5, 0), pt(m, -8, -5.4)]));
      if (zicht === 'rug') { er('slip1', 'd-doek2', lap(knoop, neer + 0.42 + sl[0], 17, 3.3)); er('slip2', 'd-doek2', lap(knoop, neer - 0.42 + sl[1], 15, 3.3)); er('knoop', 'd-doek', ovaal(knoop, 4.2, 3.4, ruggraat)); }
      if (zij) { er('punt', 'd-doek', rond([pt(m, 1, 3 * kijk), pt(m, 1, 9.6 * kijk), pt(m, -9.5, 11 * kijk), pt(m, -4.5, 4 * kijk)])); er('knoop', 'd-doek2', ovaal(knoop, 2.6, 3.4, ruggraat)); }
    };

    if (zij) {
      staart();
      er('armR', 'd-huid ver', arm(sR, j.eR, j.hR)); er('handR', 'd-huid ver', hand(j.eR, j.hR, 0.8));
      if (licht.includes('beenR')) halo('beenR', been(pR, j.kR, j.vR)); er('beenR', 'd-huid ver', been(pR, j.kR, j.vR)); schoen('sR', j.kR, j.vR, true, o.voetR);
      if (licht.includes('beenL')) halo('beenL', been(pL, j.kL, j.vL));
      er('beenL', 'd-huid', been(pL, j.kL, j.vL)); schoen('sL', j.kL, j.vL, false, o.voetL);
      const buik = kijk;
      er('romp', 'd-huid', rond([pt(j.n, 7, -7 * buik), pt(j.n, 7, 6 * buik), pt(j.n, -6, 11 * buik), pt(j.hp, l * 0.42, 12.2 * buik), pt(j.hp, 4, 10.5 * buik), pt(j.hp, -8, 5 * buik), pt(j.hp, -8.5, -4 * buik), pt(j.hp, 2, -9.5 * buik), pt(j.hp, l * 0.45, -8.4 * buik), pt(j.n, -5, -9.4 * buik)]));
      er('buik', 'd-buik', rond([pt(j.n, 1, 7 * buik), pt(j.n, -7, 11 * buik), pt(j.hp, l * 0.42, 12.2 * buik), pt(j.hp, 5, 10.4 * buik), pt(j.hp, -3, 6.5 * buik), pt(j.hp, 5, 5 * buik), pt(j.hp, l * 0.42, 5 * buik), pt(j.n, -8, 5 * buik)]));
      er('vlek', 'd-vlek', ovaal(pt(j.n, -9, -5 * buik), 2.4, 3.2, ruggraat) + ovaal(pt(j.hp, l * 0.52, -4.4 * buik), 2.7, 3.7, ruggraat) + ovaal(pt(j.hp, l * 0.24, -5.6 * buik), 2.2, 3, ruggraat));
    } else {
      const achter = zicht === 'rug';
      staart();
      for (const [n, s, e, h] of [['armL', sL, j.eL, j.hL], ['armR', sR, j.eR, j.hR]]) { if (licht.includes(n)) halo(n, arm(s, e, h)); er(n, 'd-huid', arm(s, e, h)); er('hand' + n.slice(3), 'd-huid', hand(e, h)); }
      for (const [n, p, k, v] of [['beenL', pL, j.kL, j.vL], ['beenR', pR, j.kR, j.vR]]) { if (licht.includes(n)) halo(n, been(p, k, v)); er(n, 'd-huid', been(p, k, v)); schoen('s' + n.slice(4), k, v, false); }
      const kant = (S, H, z) => [pt(j.n, 9, 5.5 * z), pt([(S[0] + j.n[0]) / 2, (S[1] + j.n[1]) / 2], 7.6, 3 * z), pt(S, 3.6, 4.6 * z), pt([S[0] + (H[0] - S[0]) * 0.3, S[1] + (H[1] - S[1]) * 0.3], 0, 5.4 * z), pt(j.hp, l * 0.5, 14.6 * z), pt(j.hp, l * 0.2, 16.2 * z), pt(H, -1.5, 8.4 * z), pt(H, -8.5, 2.6 * z)];
      const zL = ((sL[0] - j.n[0]) * w[0] + (sL[1] - j.n[1]) * w[1]) >= 0 ? 1 : -1;
      er('romp', 'd-huid', rond([...kant(sL, pL, zL), ...kant(sR, pR, -zL).reverse()]));
      if (achter) er('vlek', 'd-vlek', ovaal(pt(j.n, -7, 1), 3.2, 3.9, ruggraat) + ovaal(pt(j.hp, l * 0.58, -4.6), 2.5, 3.1, ruggraat) + ovaal(pt(j.hp, l * 0.52, 5), 2.7, 3.4, ruggraat) + ovaal(pt(j.hp, l * 0.25, -1.2), 3, 3.6, ruggraat));
      else er('buik', 'd-buik', rond([pt(j.n, 1, 0), pt(j.n, -5, 6.4), pt(j.hp, l * 0.5, 9.6), pt(j.hp, l * 0.2, 11.4), pt(j.hp, -2, 8.6), pt(j.hp, -7, 0), pt(j.hp, -2, -8.6), pt(j.hp, l * 0.2, -11.4), pt(j.hp, l * 0.5, -9.6), pt(j.n, -5, -6.4)]));
    }
    doek();
    if (zij) { if (licht.includes('armL')) halo('armL', arm(sL, j.eL, j.hL)); const A = arm(sL, j.eL, j.hL), H = hand(j.eL, j.hL); er('armLr', 'd-rand', A + H); er('armL', 'd-huid', A + H); er('schouder', 'd-huid', lid(plus(sL, een(min(sL, j.eL)), 1.5), tussen(sL, j.eL, 0.3), 6.6, 6)); }
    // kop
    const schuin = Math.atan2(j.k[0] - j.n[0], -(j.k[1] - j.n[1])), K = KOP[zicht], hoek = o.kop != null ? o.kop * Math.PI / 180 : zij ? schuin * 0.42 : schuin, G = MAAT[zicht], m = zet(j.k, hoek, zij ? kijk : 1, G), b = o.blik || [0, 0], dicht = o.dicht || 0;
    const ogen = achterop => K.oog.forEach((q, i) => {
      const c = m(q), n = 'oog' + i; er(n + 'l', 'd-huid', cirkel(c, K.ooglid * G)); er(n + 'w', 'd-wit', ovaal(c, K.wit * G, K.wit * G * Math.max(0.06, 1 - dicht), hoek));
      const p = m([q[0] + b[0] * 2.4 + (zicht === 'rug' ? Math.sign(q[0]) * 0.8 : zij ? 1.2 : 0), q[1] + b[1] * 2.2 + (zicht === 'rug' ? -1.4 : 0)]); if (dicht < 0.75) { er(n + 'p', 'd-pupil', ovaal(p, K.pupil * G, K.pupil * G * (1 - dicht * 0.7), hoek)); er(n + 'g', 'd-glans', cirkel(plus(p, [1.4, -1.6]), 1.5)); } else { er(n + 'p', 'd-streep', `M${P(m([q[0] - 4.6, q[1] + 0.6]))}Q${P(m([q[0], q[1] + 3.6]))} ${P(m([q[0] + 4.6, q[1] + 0.6]))}`); er(n + 'g', 'd-glans', 'M0 0'); }
    });
    if (zicht === 'rug') { ogen(); er('kop', 'd-huid', pad(m, K.bol)); er('kopv', 'd-vlek', ovaal(m([0.5, -5]), 3.4, 2.8, hoek) + ovaal(m([-6.5, 2]), 2.6, 2.2, hoek) + ovaal(m([6.8, 3]), 2.4, 2, hoek)); }
    else {
      er('kop', 'd-huid', pad(m, K.bol)); er('snuit', 'd-buik', pad(m, K.snuit)); ogen();
      const mond = o.mond || 'blij', M = zij
        ? { blij: ['d-lijn', 'M22.5 3 C16 5.8 9 6.2 4.5 3.2'], open: ['d-mond', 'M22 3.2 C15 5.5 9 5.5 5 3.6 C6 9.5 12 11 17 9 C20 7.6 21.5 5.6 22 3.2 Z'], kracht: ['d-lijn', 'M22 4 C16 4.6 11 5 7 5'], sip: ['d-lijn', 'M22 5.5 C16 3.5 11 4 7.5 6.5'] }
        : { blij: ['d-lijn', 'M-9.5 5 C-6 10.5 6 10.5 9.5 5'], open: ['d-mond', 'M-9.5 4.5 C-4 6.5 4 6.5 9.5 4.5 C9 11.5 4.5 13.5 0 13.5 C-4.5 13.5 -9 11.5 -9.5 4.5 Z'], kracht: ['d-lijn', 'M-7 7 C-3 5.8 3 5.8 7 7'], sip: ['d-lijn', 'M-7 9 C-4 5.5 4 5.5 7 9'] };
      er('mond', M[mond][0], pad(m, M[mond][1]));
      er('wang', 'd-wang', zij ? ovaal(m([-1.5, 5.5]), 3.2, 2, hoek) : ovaal(m([-14.5, 6]), 3.2, 2.1, hoek) + ovaal(m([14.5, 6]), 3.2, 2.1, hoek));
      er('neus', 'd-neus', zij ? cirkel(m([20, -1.8]), 0.9) : cirkel(m([-2.7, 1.6]), 0.95) + cirkel(m([2.7, 1.6]), 0.95));
    }
    // op een wand valt een schaduw: hetzelfde silhouet, een stukje opgeschoven
    if (o.schaduw) uit.unshift(['schaduw', 'd-schaduw', uit.filter(([n]) => /^(staart|arm.|hand.|been.|s[LR]|romp|kop)$/.test(n)).map(x => x[2]).join('')]);
    return uit;
  }
  return { delen, lijf, staartlijn, lid, rond, slang, cirkel, ovaal, plus, min, een, tussen, draai, f, P };
})();
