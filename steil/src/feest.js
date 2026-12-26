// ---------- Feest ----------
// Confetti, getallen die optellen en vakken die binnenkomen. Staat 'minder beweging' aan, dan blijft alles stil.
const Feest = (() => {
  const KLEUR = ['#FF5F92', '#FFC933', '#34CF7E', '#4B86FF', '#9A6BFF', '#FF9A3D'];
  let doek = null, c, snippers = [], bezig = false;
  function open() {
    if (!doek || !doek.isConnected) { doek = document.createElement('canvas'); doek.className = 'confetti'; doek.setAttribute('aria-hidden', 'true'); document.body.append(doek); }
    const d = Math.min(2, devicePixelRatio || 1); if (doek.width !== Math.round(innerWidth * d)) { doek.width = Math.round(innerWidth * d); doek.height = Math.round(innerHeight * d); }
    c = doek.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    if (bezig) return; bezig = true;
    Leven.klok((nu, dt) => {
      c.clearRect(0, 0, innerWidth, innerHeight);
      snippers = snippers.filter(s => s.y < innerHeight + 30 && (s.leeft -= dt) > 0);
      for (const s of snippers) {
        s.vy += 980 * dt; const rem = Math.exp(-dt * s.rem); s.vx *= rem; s.vy *= s.vy > 0 ? Math.exp(-dt * s.rem * 1.6) : rem; s.x += (s.vx + Math.sin(s.t += dt * 5) * 26) * dt; s.y += s.vy * dt; s.h += s.vh * dt; s.k += s.vk * dt;
        c.save(); c.translate(s.x, s.y); c.rotate(s.h); c.scale(1, Math.cos(s.k)); c.globalAlpha = Math.min(1, s.leeft * 3); c.fillStyle = s.kleur;
        if (s.rond) { c.beginPath(); c.arc(0, 0, s.g * 0.5, 0, 7); c.fill(); } else { c.beginPath(); c.roundRect(-s.g / 2, -s.g * 0.32, s.g, s.g * 0.64, 2); c.fill(); }
        c.restore();
      }
      if (snippers.length) return; bezig = false; doek.remove(); return false;
    });
  }
  // n snippers vanaf (x, y), in de richting hoek (graden, 0 is naar rechts en 90 omhoog)
  function strooi(n, x, y, o = {}) {
    if (Tekening.rustig()) return;
    for (let i = 0; i < n; i++) { const h = ((o.hoek != null ? o.hoek : 90) + (Math.random() - 0.5) * (o.breed || 80)) * Math.PI / 180, v = (o.kracht || 620) * (0.45 + Math.random() * 0.65); snippers.push({ x, y, vx: Math.cos(h) * v, vy: -Math.sin(h) * v, h: Math.random() * 6, vh: (Math.random() - 0.5) * 12, k: Math.random() * 6, vk: 5 + Math.random() * 9, g: 8 + Math.random() * 6, rem: 0.9 + Math.random() * 1.1, t: Math.random() * 6, rond: Math.random() < 0.28, leeft: 2.6 + Math.random() * 1.4, kleur: KLEUR[Math.floor(Math.random() * KLEUR.length)] }); }
    open();
  }
  const uit = (e, n, o) => { const r = e.getBoundingClientRect(); strooi(n, r.left + r.width / 2, r.top + r.height / 2, o); };
  const groot = () => { const b = innerWidth, l = innerHeight; strooi(60, -8, l * 0.62, { hoek: 62, breed: 42, kracht: 1150 }); strooi(60, b + 8, l * 0.62, { hoek: 118, breed: 42, kracht: 1150 }); };
  // een getal telt op
  function tel(e, naar, o = {}) {
    const zet = o.zet || (x => String(Math.round(x))); if (Tekening.rustig() || !naar) { e.textContent = zet(naar); return; }
    let t = -(o.wacht || 0); e.textContent = zet(0); let was = false, stil = 0;
    Leven.klok((nu, dt) => { if (!e.isConnected) return !was && (stil += dt) < 3; was = true; t += dt * 1000; const q = Leven.klem(t / (o.ms || 900), 0, 1); e.textContent = zet(naar * Leven.V.vlot(q)); return q < 1 ? undefined : false; });
  }
  // de vakken van een nieuw scherm komen één voor één binnen
  const binnen = el => { el.classList.add('binnen'); [...el.querySelectorAll('.pop, .blok, .regels > *, .week, .stop, .acht > *, .cijfers > *, .zes > li, .tien > *, .tegel, .delen > li, .kaart')].slice(0, 24).forEach((x, i) => x.style.setProperty('--i', i)); };
  // tik Dyno aan, dan veert hij op
  document.addEventListener('click', e => { const f = e.target.closest && e.target.closest('.tafereel .film, .prent .film, .tekstvak > .film, .vel-in > .film'); if (!f) return; f.classList.remove('aai'); void f.offsetWidth; f.classList.add('aai'); Tril.speel(); });
  return { strooi, uit, groot, tel, binnen };
})();
