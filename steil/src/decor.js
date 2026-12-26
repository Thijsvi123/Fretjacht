// ---------- Decor ----------
// Alles om Dyno heen: grepen, wanden, matten, stangen en pijlen. De kleuren staan in stijl.css.
const Decor = (() => {
  const { f, P } = Dyno;
  // ---- grepen van voren: een schaduwrand, het vlak, een glans en een bout
  const GREEP = [
    ['M-15.5 1C-17-7-9-11 0-10.5C9-11 17-7 15.5 1C14.5 8.5 7 10 0 9.5C-7 10-14.5 8.5-15.5 1Z', 'M-9-4C-5-7 5-7 9-4'],
    ['M-13-4C-11-12-2-12.5 4-10.5S16-5 14.5 3S5 11.5-3 10S-15.5 5-13-4Z', 'M-8-4.5C-5-8 0-8 4-6.5'],
    ['M-7-12C0-15.5 8-12 8.5-3S8.5 13 0 13.5S-9.5 8-9-1S-10-10-7-12Z', 'M-4-8C-1-10.5 3-9.5 4.5-6'],
    ['M-15-2.5C-15-7-10-7.5 0-7.5S15-7 15-2.5S11 6.5 0 6.5S-15 3.5-15-2.5Z', 'M-9.5-3.5H8'],
  ].map(x => x.map(d => d.replace(/(\.\d)00/g, '$1')));
  const greep = (x, y, o = {}) => { const [d, l] = GREEP[(o.n || 0) % 4]; return `<g class="g g-${o.k || 'roze'}" transform="translate(${f(x)} ${f(y)}) rotate(${o.r || 0}) scale(${o.s || 1})"><path class="g-rand" d="${d}" transform="translate(0 3)"/><path class="g-vlak" d="${d}"/><path class="g-glans" d="${l}"/><circle class="g-bout" cy="1.5" r="2"/></g>`; };
  // ---- de wand van voren: platen met boutgaten, ruim buiten beeld zodat ze het hele vak vullen
  const gaten = Array.from({ length: 25 * 15 }, (_, i) => { const x = -260 + (i % 25) * 30, y = -160 + Math.floor(i / 25) * 30; return `M${x - 1.7} ${y}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0`; }).join('');
  const wand = `<rect class="hout" x="-420" y="-320" width="1100" height="1000"/><path class="naad" d="M-125-320V680M85-320V680M295-320V680M-420 65H680M-420-145H680M-420 275H680"/><path class="gat" d="${gaten}"/>`;
  // ---- de wand van opzij: een plaat met lagen. (bx, by) is de voet, G de overhang in graden
  function zijwand(bx, by, G, o = {}) {
    const r = G * Math.PI / 180, op = (t, u = 0) => [bx - t * Math.sin(r) - u * Math.cos(r), by - t * Math.cos(r) + u * Math.sin(r)], D = o.dik || 26, L = o.lang || 640, Z = o.onder != null ? o.onder : 160;
    return { op, svg: `<g transform="translate(${f(bx)} ${f(by)}) rotate(${-G})"><rect class="hout" x="0" y="${-L}" width="${D}" height="${L + Z}"/><rect class="hout2" x="${f(D * 0.42)}" y="${-L}" width="${f(D * 0.2)}" height="${L + Z}"/><rect class="hout3" x="${f(D * 0.8)}" y="${-L}" width="${f(D * 0.2)}" height="${L + Z}"/></g>` };
  }
  // greep van opzij: een halve bobbel aan de klimkant
  const bobbel = (q, G, b, h, k = 'roze') => `<g class="g g-${k}" transform="translate(${P(q)}) rotate(${f(-G)})"><path class="g-rand" d="M1 ${f(-h)}C${f(-b * 0.75)} ${f(-h)} ${f(-b)} ${f(-h * 0.6)} ${f(-b)} 0S${f(-b * 0.75)} ${f(h)} 1 ${f(h)}Z"/><path class="g-vlak" d="M1 ${f(-h)}C${f(-b * 0.75)} ${f(-h)} ${f(-b)} ${f(-h * 0.6)} ${f(-b)} 0C${f(-b * 0.8)} ${f(h * 0.5)} ${f(-b * 0.3)} ${f(h * 0.55)} 1 ${f(h * 0.5)}Z"/></g>`;
  // ---- vloer, mat en spullen
  const mat = y => `<rect class="mat" x="-420" y="${y}" width="1100" height="240"/><rect class="mat2" x="-420" y="${y}" width="1100" height="7"/>`;
  const vloer = y => `<rect class="vloer" x="-420" y="${y}" width="1100" height="240"/>`;
  const wolken = `<circle class="wolk" cx="16" cy="40" r="62"/><circle class="wolk" cx="196" cy="132" r="84"/>`;
  const stang = (x1, x2, y) => `<path class="staal" d="M${x1} ${y}H${x2}"/><path class="staal2" d="M${x1} ${y - 1.6}H${x2}"/>`;
  const paal = (x, y1, y2) => `<path class="staal" d="M${x} ${y1}V${y2}"/><path class="staal2" d="M${x - 1.6} ${y1}V${y2}"/>`;
  const bank = (x, y, b, h) => `<path class="poot" d="M${x + 9} ${y + 4}V${y + h}M${x + b - 9} ${y + 4}V${y + h}"/><rect class="zit" x="${x}" y="${y}" width="${b}" height="9" rx="4.5"/>`;
  const halter = ([x, y]) => `<g transform="translate(${f(x)} ${f(y)})"><path class="staal" d="M-12 4H12"/><rect class="schijf" x="-18" y="-4" width="8" height="16" rx="3"/><rect class="schijf" x="10" y="-4" width="8" height="16" rx="3"/></g>`;
  const fles = ([x, y], r) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)})"><rect class="dop" x="-3" y="-21" width="6" height="6" rx="1.5"/><rect class="fles" x="-5.5" y="-16" width="11" height="24" rx="4"/><rect class="etiket" x="-5.5" y="-8" width="11" height="6"/></g>`;
  // ---- aanwijzingen
  const n1 = x => x.toFixed(1);
  const pijl = (x1, y1, x2, y2, kl = 'pijl') => { const h = Math.atan2(y2 - y1, x2 - x1), k = 9, p = a => `${n1(x2 - k * Math.cos(h + a))} ${n1(y2 - k * Math.sin(h + a))}`; return `<path class="${kl}" d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}M${p(0.7)}L${n1(x2)} ${n1(y2)}L${p(-0.7)}"/>`; };
  const boog = (cx, cy, r, van0, tot, kl = 'pijl', plat = 1) => { // ronde pijl, hoeken in graden met de klok mee
    const pt = g => { const h = g * Math.PI / 180; return [cx + r * Math.cos(h), cy + r * plat * Math.sin(h)]; }, N = 24, l = Array.from({ length: N + 1 }, (_, i) => pt(van0 + (tot - van0) * i / N)), e = l[N], v = l[N - 2], h = Math.atan2(e[1] - v[1], e[0] - v[0]), k = 9;
    const p = a => `${n1(e[0] - k * Math.cos(h + a))} ${n1(e[1] - k * Math.sin(h + a))}`;
    return `<path class="${kl}" d="M${l.map(q => `${n1(q[0])} ${n1(q[1])}`).join('L')}M${p(0.7)}L${n1(e[0])} ${n1(e[1])}L${p(-0.7)}"/>`;
  };
  const ring = (q, t, r = 15) => `<circle class="ring" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(r + 2.5 * Math.sin((t || 0) / 160))}"/>`;
  const vinkje = (x, y, s = 1) => `<g class="teken goed-t" transform="translate(${x} ${y}) scale(${s})"><circle r="12"/><path d="M-5.5 .5L-1.7 4.5L5.5-4"/></g>`.replace('1.7', '1.7').replace('4.5', '4.5').replace('5.5', '5.5');
  const kruisje = (x, y, s = 1) => `<g class="teken fout-t" transform="translate(${x} ${y}) scale(${s})"><circle r="12"/><path d="M-4.2-4.2L4.2 4.2M4.2-4.2L-4.2 4.2"/></g>`;
  return { greep, wand, zijwand, bobbel, mat, vloer, wolken, stang, paal, bank, halter, fles, pijl, boog, ring, vinkje, kruisje };
})();
