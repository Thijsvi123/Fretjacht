// ---------- Klimmer, grepen en wand ----------
// Bouwstenen van alle tekeningen: alles is SVG uit code, er zitten geen plaatjes in de app.
const Teken = (() => {
  const f = n => (Math.round(n * 10) / 10).toString();
  const P = a => `${f(a[0])} ${f(a[1])}`;
  // gesloten, ronde vorm door een rij punten (Catmull-Rom)
  const rond = (pt, s = 1) => {
    const n = pt.length, k = i => pt[(i + n) % n];
    let d = `M${P(k(0))}`;
    for (let i = 0; i < n; i++) {
      const a = k(i - 1), b = k(i), c = k(i + 1), e = k(i + 2);
      d += `C${P([b[0] + (c[0] - a[0]) / 6 * s, b[1] + (c[1] - a[1]) / 6 * s])} ${P([c[0] - (e[0] - b[0]) / 6 * s, c[1] - (e[1] - b[1]) / 6 * s])} ${P(c)}`;
    }
    return d + 'Z';
  };
  // grepen van voren, ongeveer 60 breed rond het midden
  const VORM = {
    bak: [[-31, -3], [-22, -18], [-2, -20], [20, -21], [33, -7], [27, 11], [8, 19], [-14, 21], [-29, 12]],
    bol: [[-26, -8], [-12, -25], [12, -25], [27, -8], [25, 14], [8, 26], [-13, 25], [-27, 10]],
    lat: [[-36, -5], [-24, -13], [2, -11], [26, -14], [37, -4], [28, 8], [4, 9], [-22, 12], [-36, 5]],
    peer: [[-14, -30], [6, -32], [17, -18], [16, 0], [25, 14], [16, 30], [-6, 33], [-23, 22], [-18, 4], [-21, -14]],
    maan: [[-34, 2], [-26, -16], [-6, -23], [16, -20], [33, -4], [30, 14], [20, 15], [10, 4], [-6, 1], [-18, 8], [-27, 14]],
    vin: [[-28, 14], [-24, -4], [-6, -22], [14, -27], [27, -16], [22, 0], [28, 12], [14, 22], [-10, 20]],
  };
  // k: kleurnaam (koraal, geel, mint, roze, wit)
  function greep(vorm, x, y, o = {}) {
    const s = o.s || 1, k = o.k || 'koraal', d = rond(VORM[vorm]), dik = o.dik == null ? 5 : o.dik, r = o.r || 0;
    const bout = o.bout === false ? '' : `<circle class="bout" cx="${o.bx || 0}" cy="${o.by || 0}" r="${f(3.6 / Math.sqrt(s))}"/>`;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${s})" class="gr k-${k}">` +
      (o.schaduw === false ? '' : `<path class="slag" transform="rotate(${-r}) translate(${f(dik * 1.3 / s)} ${f(dik * 1.6 / s)}) rotate(${r})" d="${d}"/>`) +
      `<path class="g-diep" d="${d}"/><path class="g-vlak" transform="translate(-2 -3) scale(.91 .87)" d="${d}"/><path class="g-licht" transform="translate(-7 -8) scale(.5 .38)" d="${d}"/>${bout}</g>`;
  }
  // houding: zelfde gewrichten als tekening.js (k hoofd, n nek, hp heup, sL sR, eL hL eR hR, kL vL kR vR, soms pL pR)
  function figuur(j, o = {}) {
    const zij = !!o.zij, L = o.licht || [], c = (deel, basis) => `${basis}${L.includes(deel) ? ' let-op-deel' : ''}`;
    const sL = j.sL || j.n, sR = j.sR || j.n, pL = j.pL || [j.hp[0] - (zij ? 0 : 6), j.hp[1]], pR = j.pR || [j.hp[0] + (zij ? 0 : 6), j.hp[1]];
    const lid = (a, b, d) => `M${P(a)}L${P(b)}L${P(d)}`, M = (o.mouw || 0.5);
    const mouw = (s, e) => `M${P(s)}L${P([s[0] + (e[0] - s[0]) * M, s[1] + (e[1] - s[1]) * M])}`;
    const schoen = (k, v, soort, r) => {
      const h = Math.atan2(v[1] - k[1], v[0] - k[0]) * 180 / Math.PI - 90;
      if (o.bloot) return `<g transform="translate(${P(v)}) rotate(${f(r || 0)})" class="kschoen bloot ${soort}"><path d="M-5-5C2-6 10-3 12 1C13 4 11 5 8 5H-3C-7 5-7-5-5-5Z"/></g>`;
      if (!zij) return `<g transform="translate(${P(v)}) rotate(${f(h * 0.6)})" class="kschoen ${soort}"><path d="M-6.5-6C-6.5-10 6.5-10 6.5-6C7.5 0 6 9 0 10C-6 9-7.5 0-6.5-6Z"/></g>`;
      const kijk = o.kijk || 1, wijst = r != null ? r : h + 90 - 90 * kijk + (kijk < 0 ? -180 : 0); // haaks op het scheenbeen
      return `<g transform="translate(${P(v)}) rotate(${f(wijst)}) scale(${kijk} 1)" class="kschoen ${soort}"><path d="M-7.5-5.5C-7-9 2-9 3.5-6C6-3.5 13-3 14.5 1.5C15.5 5.5 13 6.5 10 6.5H-4C-8 6.5-8-1-7.5-5.5Z"/></g>`;
    };
    const hoek = o.kop != null ? o.kop : Math.atan2(j.k[0] - j.n[0], -(j.k[1] - j.n[1])) * 180 / Math.PI;
    const romp = zij ? `<path class="romp zij" d="M${P(j.n)}L${P(j.hp)}"/>` : `<path class="romp" d="M${P(sL)}L${P(sR)}L${P(pR)}L${P(pL)}Z"/>`;
    const hoofd = `<g transform="translate(${P(j.k)}) rotate(${f(hoek)})"><circle class="hoofd" r="11.3"/><path class="muts" d="M-12-1C-13.5-18.5 13.5-18.5 12-1Z"/><rect class="muts-rand" x="-13" y="-4.8" width="26" height="7" rx="3.2"/></g>`;
    const zak = zij || !o.zak ? '' : `<g transform="translate(${P([(pL[0] + pR[0]) / 2, (pL[1] + pR[1]) / 2 + 2])})"><path class="pofzak" d="M-7.5-5H7.5L6.4 7C5.4 11.6-5.4 11.6-6.4 7Z"/><path class="pofrand" d="M-7.6-5H7.6"/></g>`;
    const hand = (h, x) => `<circle class="hand ${x}" cx="${f(h[0])}" cy="${f(h[1])}" r="5.4"/>`;
    const ver = zij ? ' ver' : '', vr = o.voetR, vl = o.voetL;
    return `<g class="fig">` +
      (zij ? `<path class="${c('armR', 'arm ver')}" d="${lid(sR, j.eR, j.hR)}"/>${hand(j.hR, 'ver')}<path class="mouw ver" d="${mouw(sR, j.eR)}"/>` : '') +
      `<path class="${c('beenR', 'been' + ver)}" d="${lid(pR, j.kR, j.vR)}"/>${schoen(j.kR, j.vR, zij ? 'ver' : '', vr)}` +
      `<path class="${c('beenL', 'been')}" d="${lid(pL, j.kL, j.vL)}"/>${schoen(j.kL, j.vL, '', vl)}` +
      `<path class="nek" d="M${P(j.n)}L${P(j.k)}"/>${romp}` +
      (zij ? '' : `<path class="${c('armR', 'arm')}" d="${lid(sR, j.eR, j.hR)}"/><path class="mouw" d="${mouw(sR, j.eR)}"/>${hand(j.hR, '')}`) +
      (o.hoofdVoor ? '' : hoofd) +
      `<path class="${c('armL', 'arm')}" d="${lid(sL, j.eL, j.hL)}"/><path class="mouw" d="${mouw(sL, j.eL)}"/>${hand(j.hL, '')}${zak}${o.hoofdVoor ? hoofd : ''}</g>`;
  }
  // slagschaduw: dezelfde vorm nog een keer, in één kleur, naar rechtsonder
  const slag = (svg, x = 9, y = 12) => `<g class="slagfig" transform="translate(${x} ${y})">${svg}</g>`;
  const metSchaduw = (svg, x, y) => slag(svg, x, y) + svg;

  // voor Tekening.film: j is de houding, b de film uit BEELD (zij, licht, techniek, kijk, voetL, voetR)
  const poppetje = (j, b) => { const g = figuur(j, { zij: b.zij, licht: b.licht, kijk: b.kijk, voetL: b.voetL, voetR: b.voetR, zak: /paneel/.test(b.achter || '') }); return b.zij ? g : metSchaduw(g, 7, 10); };

  // de wand van opzij: brede lagen multiplex, zoals op het icoon. (bx, by) is de voet, G de overhang in graden
  function zijwand(bx, by, G, o = {}) {
    const r = G * Math.PI / 180, op = (t, u = 0) => [bx - t * Math.sin(r) - u * Math.cos(r), by - t * Math.cos(r) + u * Math.sin(r)], b = o.laag || 17, n = o.n || 24;
    let s = '';
    for (let i = 0; i < n; i++) s += `<rect class="laag${i % 2}" x="${f(i * b)}" y="-1400" width="${f(b + 0.6)}" height="1500"/>`;
    return { op, svg: `<g transform="translate(${f(bx)} ${f(by)}) rotate(${-G})">${s}</g>` };
  }
  // greep van opzij, half achter de wand
  const bobbel = (q, G, rx, ry, k) => `<g transform="translate(${P(q)}) rotate(${-G})" class="k-${k}"><ellipse class="g-diep" rx="${rx}" ry="${ry}"/><ellipse class="g-vlak" cx="${f(-rx * 0.02)}" cy="${f(-ry * 0.13)}" rx="${f(rx * 0.95)}" ry="${f(ry * 0.84)}"/></g>`;

  // de knop als greep: b breed, h hoog
  function knopvorm(b, h) {
    const p = [[0, .52], [.028, .2], [.11, .055], [.3, .075], [.5, .02], [.72, .06], [.885, .03], [.972, .19], [1, .5], [.976, .82], [.89, .975], [.7, .93], [.5, .985], [.28, .935], [.115, .985], [.026, .84]];
    return rond(p.map(([x, y]) => [x * b, y * h]), 1);
  }
  function knop(b, h, k = 'koraal') {
    const d = knopvorm(b, h), bout = x => `<g transform="translate(${x} ${f(h * 0.47)})"><circle class="boutring" r="7.5"/><path class="inbus" d="M0-4.2L3.7-2.1V2.1L0 4.2L-3.7 2.1V-2.1Z"/></g>`;
    return `<svg class="knopgreep k-${k}" viewBox="0 0 ${b} ${h}" aria-hidden="true"><path class="slag" transform="translate(5 9)" d="${d}"/><path class="g-diep" d="${d}"/><path class="g-vlak" transform="translate(${f(b * .006)} 0) scale(.988 .9)" d="${d}"/><path class="g-rand" d="M${f(b * .06)} ${f(h * .25)}C${f(b * .09)} ${f(h * .13)} ${f(b * .16)} ${f(h * .13)} ${f(b * .3)} ${f(h * .16)}"/>${b < 140 ? '' : bout(f(b * .085)) + bout(f(b * .915))}</svg>`;
  }
  // een klimschoen, hangend aan zijn hiellus: (0, 0) is waar hij hangt
  const hangschoen = (x, y, r, k = 'koraal') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r})" class="k-${k}"><path class="lus" d="M-3 17C-6 6-3 0 0 0C3 0 6 6 4 17"/><path class="g-diep" d="M-9 14C-12 24-12 32-8 41C-6 50-7 58-1 64C5 68 11 63 11 56C11 46 15 38 15 30C15 22 12 16 7 14C2 12-4 12-9 14Z"/><path class="g-vlak" d="M-5 15C-7 25-7 32-4 41C-1 50-2 57 2 61C7 64 11 61 11 55C11 46 15 38 15 30C15 22 12 16 7 14C3 12.5-1 13-5 15Z"/><path class="zool" d="M-9.5 15C-12.5 25-12 33-8.500 41C-6 50-7 58-1 64C4 67.500 10 64 11 58C6 60 3 57 2 51C1 43-4 38-4.5 30C-5 24-5 19-4 15C-6 14-8 14-9.5 15Z"/><path class="band" d="M-1 31L15 27"/></g>`;
  return { rond, VORM, greep, figuur, poppetje, slag, metSchaduw, zijwand, bobbel, knop, knopvorm, hangschoen, f, P };
})();
