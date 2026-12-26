// ---------- Klimmer, grepen en wand ----------
// Bouwstenen van alle tekeningen: lijntekeningen uit code, er zitten geen plaatjes in de app.
// Elk deel wordt twee keer getekend: eerst als dikke lijn, dan als vlak eroverheen. Zo blijft alleen de omtrek over.
const Teken = (() => {
  const f = n => (Math.round(n * 10) / 10).toString();
  const P = a => `${f(a[0])} ${f(a[1])}`;
  // gesloten, ronde vorm door een rij punten (Catmull-Rom)
  const rond = pt => {
    const n = pt.length, k = i => pt[(i + n) % n];
    let d = `M${P(k(0))}`;
    for (let i = 0; i < n; i++) {
      const a = k(i - 1), b = k(i), c = k(i + 1), e = k(i + 2);
      d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`;
    }
    return d + 'Z';
  };
  // een ledemaat: van een cirkel (straal ra) naar een cirkel (straal rb), met de raaklijnen ertussen
  function lid(a, b, ra, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01, h = Math.atan2(dy, dx);
    if (d <= Math.abs(ra - rb) + 0.1) { const m = ra > rb ? a : b, r = f(Math.max(ra, rb)); return `M${f(m[0] - r)} ${f(m[1])}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`; }
    const k = Math.acos((ra - rb) / d), p = (c, r, g) => [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)], breed = k > Math.PI / 2;
    return `M${P(p(a, ra, h + k))}L${P(p(b, rb, h + k))}A${f(rb)} ${f(rb)} 0 ${breed ? 1 : 0} 0 ${P(p(b, rb, h - k))}L${P(p(a, ra, h - k))}A${f(ra)} ${f(ra)} 0 ${breed ? 0 : 1} 0 ${P(p(a, ra, h + k))}Z`;
  }
  const pad = d => `<path d="${d}"/>`;
  const laag = (s, kl = '') => `<g class="omtrek ${kl}">${s}</g><g class="vulling ${kl}">${s}</g>`;

  // houding: zelfde gewrichten als tekening.js (k hoofd, n nek, hp heup, sL sR, eL hL eR hR, kL vL kR vR, soms pL pR)
  function figuur(j, o = {}) {
    const zij = !!o.zij, licht = o.licht || [], kijk = o.kijk || 1;
    const sL = j.sL || j.n, sR = j.sR || j.n, pL = j.pL || [j.hp[0] - (zij ? 0 : 6), j.hp[1]], pR = j.pR || [j.hp[0] + (zij ? 0 : 6), j.hp[1]];
    const arm = (s, e, h) => pad(lid(s, e, 5.8, 4.2) + lid(e, h, 4.4, 2.9) + lid(h, h, 3.8, 3.8));
    const been = (p, k, v) => pad(lid(p, k, 7.8, 5.2) + lid(k, v, 5.5, 3.3));
    const schoen = (k, v, ver, r) => {
      const h = Math.atan2(v[1] - k[1], v[0] - k[0]) * 180 / Math.PI - 90, kl = `schoen${ver ? ' ver' : ''}${o.bloot ? ' bloot' : ''}`;
      if (!zij && !o.bloot) return `<path class="${kl}" transform="translate(${P(v)}) rotate(${f(h * 0.6)})" d="M-4.8-6C-5.2-8.4 5.2-8.4 4.8-6C5.8-1 5.2 8.8 0 9.6C-5.2 8.8-5.8-1-4.8-6Z"/>`;
      const w = o.bloot ? r || 0 : r != null ? r : h + 90 - 90 * kijk + (kijk < 0 ? -180 : 0); // haaks op het scheenbeen
      return `<path class="${kl}" transform="translate(${P(v)}) rotate(${f(w)}) scale(${o.bloot ? 1 : kijk} 1)" d="M-5.6-5.8C-5.3-7.8 2.2-7.8 3.2-5.2C5.2-2.6 12.6-2 14.6 1.2C15.8 4.2 14 5.6 11.4 5.6H-3.6C-6.8 5.6-6.2-1-5.6-5.8Z"/>`;
    };
    // romp op de rug gezien: nek, schouders, taille en heup als één vloeiende lijn
    const l = Math.hypot(j.n[0] - j.hp[0], j.n[1] - j.hp[1]) || 1, u = [(j.n[0] - j.hp[0]) / l, (j.n[1] - j.hp[1]) / l], w = [-u[1], u[0]];
    const op = (q, t, b) => [q[0] + u[0] * t + w[0] * b, q[1] + u[1] * t + w[1] * b];
    const kant = (S, H) => {
      const z = (S[0] - j.n[0]) * w[0] + (S[1] - j.n[1]) * w[1] >= 0 ? 1 : -1;
      return [op(j.n, 11, 3.6 * z), op([(S[0] + j.n[0]) / 2, (S[1] + j.n[1]) / 2], 6.8, 1.5 * z), op(S, 3.8, 2.8 * z), op([S[0] + (H[0] - S[0]) * 0.3, S[1] + (H[1] - S[1]) * 0.3], 0, 4.4 * z), op(j.hp, l * 0.36, 10.4 * z), op(H, 0, 6 * z), op(H, -6.5, 2 * z)];
    };
    const romp = pad(zij ? lid(j.n, j.hp, 8.8, 8.2) : rond([...kant(sL, pL), ...kant(sR, pR).reverse()]));
    const hoek = o.kop != null ? o.kop : Math.atan2(j.k[0] - j.n[0], -(j.k[1] - j.n[1])) * 180 / Math.PI;
    const hoofd = `${pad(lid(j.n, j.k, 4.6, 3.8))}<ellipse transform="translate(${P(j.k)}) rotate(${f(hoek)})" cy="-1" rx="8.6" ry="10.2"/>`;
    const haar = `<path class="haar" transform="translate(${P(j.k)}) rotate(${f(hoek)}) scale(${zij ? kijk : 1} 1)" d="${zij ? 'M-8.4 2.5C-11-13 8-15.5 9.3-4.5C6-6.5 2.5-5.5 0.5-2C-1 1.5-4.5 5.5-8.4 2.5Z' : 'M-8.8 1.5C-10.5-15.5 10.5-15.5 8.8 1.5C5.5 5.5-5.5 5.5-8.8 1.5Z'}"/>`;
    const nu = d => licht.includes(d), vr = o.voetR, vl = o.voetL;
    // bij de schouder loopt de arm door in de romp: daar hoort geen lijn
    const voor = (d, s, e, h) => laag(arm(s, e, h), nu(d) ? 'nu' : '') + (nu(d) ? '' : `<g class="vulling${zij ? ' gum' : ''}">${pad(zij ? lid(s, [s[0] + (e[0] - s[0]) * 0.2, s[1] + (e[1] - s[1]) * 0.2], 5.8, 5.2) : lid(s, [s[0] + (j.n[0] - s[0]) * 0.55 - u[0] * 3, s[1] + (j.n[1] - s[1]) * 0.55 - u[1] * 3], 5.2, 5))}</g>`);
    const benen = [['beenL', pL, j.kL, j.vL], ...(zij ? [] : [['beenR', pR, j.kR, j.vR]])];
    const kopje = laag(hoofd) + haar;
    return `<g class="fig">${zij ? `<g class="achteraan">${laag(arm(sR, j.eR, j.hR), nu('armR') ? 'nu' : 'ver')}${laag(been(pR, j.kR, j.vR), nu('beenR') ? 'nu' : 'ver')}${schoen(j.kR, j.vR, !nu('beenR'), vr)}</g>` : ''}` +
      laag((o.hoofdVoor ? '' : hoofd) + benen.filter(b => !nu(b[0])).map(b => been(b[1], b[2], b[3])).join('') + romp) + benen.filter(b => nu(b[0])).map(b => laag(been(b[1], b[2], b[3]), 'nu')).join('') +
      (o.hoofdVoor ? '' : haar) + schoen(j.kL, j.vL, false, vl) + (zij ? '' : schoen(j.kR, j.vR, false, vr) + voor('armR', sR, j.eR, j.hR)) + voor('armL', sL, j.eL, j.hL) + (o.hoofdVoor ? kopje : '') + '</g>';
  }

  // voor Tekening.film: j is de houding, b de film uit BEELD (zij, licht, kijk, voetL, voetR)
  const poppetje = (j, b) => figuur(j, { zij: b.zij, licht: b.licht, kijk: b.kijk, voetL: b.voetL, voetR: b.voetR });

  // de wand van opzij: een plaat met een arcering. (bx, by) is de voet, G de overhang in graden, onder: hoe ver hij doorloopt onder de voet
  function zijwand(bx, by, G, o = {}) {
    const r = G * Math.PI / 180, op = (t, u = 0) => [bx - t * Math.sin(r) - u * Math.cos(r), by - t * Math.cos(r) + u * Math.sin(r)], D = o.dik || 14, L = o.lang || 640, s = o.stap || 9, Z = o.onder != null ? o.onder : 160;
    let a = ''; for (let y = Z; y > -L; y -= s) a += `M0 ${f(y)}L${f(D)} ${f(y - D)}`;
    return { op, svg: `<g class="wand" transform="translate(${f(bx)} ${f(by)}) rotate(${-G})"><rect class="wandvlak" x="0" y="${-L}" width="${D}" height="${L + Z}"/><path class="arcering" d="${a}"/><path class="achterkant" d="M${D} ${Z}V${-L}"/><path class="voorkant" d="M0 ${Z}V${-L}"/></g>` };
  }
  // greep van opzij: een halve bobbel aan de klimkant. q is het punt op de wand
  const bobbel = (q, G, b, h, kl = '') => `<path class="greep ${kl}" transform="translate(${P(q)}) rotate(${f(-G)})" d="M0 ${f(-h)}C${f(-b * 0.7)} ${f(-h)} ${f(-b)} ${f(-h * 0.55)} ${f(-b)} 0S${f(-b * 0.7)} ${f(h)} 0 ${f(h)}Z"/>`;
  return { rond, lid, figuur, poppetje, zijwand, bobbel, f, P };
})();
