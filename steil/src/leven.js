// ---------- Leven ----------
// Laat Dyno bewegen. Houdingen lopen in elkaar over, en staart, halsdoek, kop en ogen gaan uit zichzelf mee.
const Leven = (() => {
  const g = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t, klem = (x, a, b) => Math.max(a, Math.min(b, x));
  // hoe een beweging verloopt
  const V = {
    zacht: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), vlot: t => 1 - Math.pow(1 - t, 3), traag: t => t * t * t, val: t => t * t, recht: t => t, sinus: t => 0.5 - 0.5 * Math.cos(Math.PI * t),
    veer: t => (t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * Math.cos(9.5 * t)), voorbij: t => { const c = 1.55, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; },
  };
  // houding tussen twee houdingen: elk punt en elk los getal schuift mee, een woord springt halverwege om
  const meng = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const y = b[k] === undefined ? a[k] : b[k], x = a[k] === undefined ? y : a[k]; o[k] = Array.isArray(y) ? [lerp(x[0], y[0], t), lerp(x[1], y[1], t)] : typeof y === 'number' ? lerp(x, y, t) : t < 0.5 ? x : y; } return o; };
  // waar in de film ben je? film: [[houding, ms tot de volgende, verloop], ...]
  const duur = film => film.reduce((s, x) => s + x[1], 0);
  function opTijd(film, ms) { const som = duur(film); let t = ((ms % som) + som) % som, i = 0; while (t >= film[i][1]) { t -= film[i][1]; i++; } const f = t / film[i][1]; return { i, f, e: meng(film[i][0], film[(i + 1) % film.length][0], (V[film[i][2]] || V.zacht)(f)) }; }

  // één levende figuur. b: { zicht, kijk, kant, staart: [hoek in graden, krul], voetL, voetR, licht, mond }
  function figuur(b) {
    const zij = b.zicht === 'zij', kijk = b.kijk || 1;
    const s = { t: Math.random() * 9, st: null, sv: null, slip: [0.3, -0.2], slv: [0, 0], n: null, nv: [0, 0], knip: 1.4 + Math.random() * 2, blik: [0, 0], blikDoel: [0, 0], blikT: 1, kh: null, khv: 0, j: null };
    function stap(e, dt, o = {}) {
      s.t += dt; const adem = Math.sin(s.t * 2.2) * (e.adem != null ? e.adem : 0.6);
      const j = s.j = Dyno.lijf(Object.assign({}, e, { n: [e.n[0], e.n[1] - adem] }), zij, e.kant || b.kant);
      const v = s.n && dt ? [(j.n[0] - s.n[0]) / dt, (j.n[1] - s.n[1]) / dt] : [0, 0]; s.n = j.n.slice(); s.nv = [lerp(s.nv[0], v[0], 0.35), lerp(s.nv[1], v[1], 0.35)];
      // de slippen van de halsdoek wapperen achter de nek aan
      [0, 1].forEach(i => { const doel = (zij ? klem(s.nv[1] * 0.012, -0.9, 1.1) + klem(s.nv[0] * kijk * 0.006, -0.8, 0.8) : klem(-s.nv[0] * 0.008, -0.9, 0.9) + (i ? -1 : 1) * klem(s.nv[1] * 0.006, -0.25, 0.9)) + Math.sin(s.t * 1.9 + i * 1.3) * 0.07; s.slv[i] += ((doel - s.slip[i]) * 90 - s.slv[i] * 9) * dt; s.slip[i] += s.slv[i] * dt; });
      // de staart is een ketting die naar zijn ruststand veert
      const [h0, kr] = e.staart || b.staart || [70, 0.12], R = Dyno.staartlijn(j, (h0 + Math.sin(s.t * 1.7) * 7) * g, kr + Math.sin(s.t * 1.7 - 1.1) * 0.03);
      if (!s.st || !dt) { s.st = R.map(q => q.slice()); s.sv = R.map(() => [0, 0]); }
      else { s.st[0] = R[0]; for (let i = 1; i < R.length; i++) { const K = 210 - i * 19; for (const a of [0, 1]) { s.sv[i][a] += ((R[i][a] - s.st[i][a]) * K - s.sv[i][a] * 13) * dt; s.st[i][a] += s.sv[i][a] * dt; } const p = s.st[i - 1], q = s.st[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 0.01; s.st[i] = [p[0] + dx / l * 7.5, p[1] + dy / l * 7.5]; } }
      j.staart = s.st;
      // knipperen en rondkijken
      s.knip -= dt; if (s.knip < 0) s.knip = 2.2 + Math.random() * 3.2;
      const kn = dt && s.knip < 0.16 ? 1 - Math.abs(s.knip - 0.08) / 0.08 : 0;
      s.blikT -= dt; if (s.blikT < 0) { s.blikT = 1.2 + Math.random() * 2.4; s.blikDoel = Math.random() < 0.45 ? [0, 0] : [Math.random() * 1.6 - 0.8, Math.random() - 0.5]; }
      const bd = o.blik || e.blik || (b.staar ? [0, 0] : s.blikDoel), kb = dt ? 1 - Math.exp(-dt * 14) : 1; s.blik = [lerp(s.blik[0], bd[0], kb), lerp(s.blik[1], bd[1], kb)];
      // de kop draait net iets later mee
      const schuin = Math.atan2(j.k[0] - j.n[0], -(j.k[1] - j.n[1])) / g, doel = e.hoofd != null ? e.hoofd : zij ? schuin * 0.42 : schuin;
      if (s.kh == null || !dt) s.kh = doel; else { s.khv += ((doel - s.kh) * 150 - s.khv * 17) * dt; s.kh += s.khv * dt; }
      return Dyno.delen(j, { zicht: b.zicht, kijk, blik: s.blik, dicht: Math.max(kn, e.dicht || 0), mond: e.mond || b.mond, licht: o.licht || b.licht, voetL: e.voetL != null ? e.voetL : b.voetL, voetR: e.voetR != null ? e.voetR : b.voetR, slip: s.slip, kop: s.kh, schaduw: b.schaduw });
    }
    return { stap, s };
  }
  const alsTekst = delen => delen.map(([n, k, d]) => `<path class="${k}" d="${d}"/>`).join('');
  // teken in een <g>: de paden worden één keer gemaakt, daarna verandert alleen hun vorm
  function doek(el) { let els = null, oud = []; return delen => { if (!els || els.length !== delen.length) { el.innerHTML = alsTekst(delen); els = [...el.children]; oud = delen.map(d => [d[1], d[2]]); return; } delen.forEach(([n, k, d], i) => { if (oud[i][1] !== d) { els[i].setAttribute('d', d); oud[i][1] = d; } if (oud[i][0] !== k) { els[i].setAttribute('class', k); oud[i][0] = k; } }); }; }

  let laatst = 0; document.addEventListener('pointerdown', () => { laatst = performance.now(); }, { passive: true, capture: true });
  const aangeraakt = () => laatst;
  // ---- één klok voor alles wat beweegt. Geeft een functie false terug, dan is hij klaar
  const lijst = new Set(); let loopt = false, vorig = 0;
  function tik(nu) { const dt = klem((nu - vorig) / 1000, 0, 0.05); vorig = nu; for (const f of [...lijst]) if (f(nu, dt) === false) lijst.delete(f); if (lijst.size) requestAnimationFrame(tik); else loopt = false; }
  const klok = f => { lijst.add(f); if (!loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(tik); } return () => lijst.delete(f); };
  return { V, aangeraakt, meng, duur, opTijd, figuur, alsTekst, doek, klok, lerp, klem };
})();
