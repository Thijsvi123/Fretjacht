// ---------- Week ----------
let weekKijk = null;
function gitaarVraag() {
  const d = []; for (let i = 0; d.length < 2; i++) { const x = R.plus(vandaag(), i); if (R.weekdag(x) === R.DO) d.push(x); }
  const zet = x => () => { st.gitaar = x; bewaar(); teken(); };
  const chip = (x, t, aan) => h('button', { type: 'button', class: 'chip', 'aria-pressed': aan ? 'true' : 'false', onclick: zet(x) }, t);
  return h('div', { class: 'vraagje' }, h('p', { text: 'Op welke donderdag heb je gitaarles? Daarna rekent de app om de week verder en houdt hij die avonden vrij.' }), h('div', { class: 'chips' }, d.map(x => chip(x, datumKort(x), R.gitaarles(st, x) === true)), chip('nooit', 'Geen les', st.gitaar === 'nooit')));
}
function vWeek() {
  const dag = vandaag(), nu = Math.max(st.basis ? 1 : 0, Math.min(13, R.weekNr(st, dag))), w = weekKijk == null ? nu : weekKijk;
  const ma = st.basis ? R.plus(st.basis, (w - 1) * 7) : R.maandag(dag > st.start ? dag : st.start), dagen = Array.from({ length: 7 }, (_, i) => R.plus(ma, i));
  const straks = dagen[6] >= dag ? R.vooruit(st, dag, dagen[6]) : {};
  const rij = d => {
    const s = R.opDag(st, d), keuze = (st.dagen[d] || {}).keuze, soort = d < dag ? R.rooster(st, d) : straks[d].soort;
    let wat = 'Rust', staat = '', kan = false;
    if (s.length) { wat = SOORTEN[s[s.length - 1].soort].naam; staat = 'gedaan'; }
    else if (keuze === 'niet') { wat = 'Kan niet'; staat = 'niet'; kan = d >= dag; }
    else if (soort !== 'rust' && SOORTEN[soort]) { wat = SOORTEN[soort].naam; staat = d < dag ? 'gemist' : 'komt'; kan = d >= dag; }
    else if (R.gitaarles(st, d) === true) wat = 'Gitaarles';
    const doe = () => { if (keuze === 'niet') { delete st.dagen[d]; bewaar(); teken(); } else vel(hoofd(datumLang(d)), h('p', { text: `Er staat ${SOORTEN[soort].kort} gepland.` }), dicht => knop('Kan niet op deze dag', () => { st.dagen[d] = { keuze: 'niet' }; bewaar(); dicht(); teken(); }, 'groot'), dicht => (d === dag ? null : knop('Vraag iemand mee', () => { dicht(); meevragen(d, soort); }, 'groot rand'))); };
    const kids = [h('span', { class: 'wd', text: DAGEN[R.weekdag(d)].slice(0, 2) }), h('span', { class: 'dt', text: +d.slice(8, 10) }), h('span', { class: 'wt', text: wat }), h('span', { class: 'sg', text: staat === 'gedaan' ? 'gedaan' : staat === 'gemist' ? 'niet gedaan' : keuze === 'niet' && kan ? 'kan toch' : '' })];
    return h('li', { class: `${staat} ${d === dag ? 'nu' : ''}` }, kan ? h('button', { type: 'button', onclick: doe }, kids) : h('div', {}, kids));
  };
  const th = thema(w), f = R.fase(w);
  const alle = h('ol', { class: 'weken' }, THEMAS.map((t, i) => { const n = i + 1, van = st.basis ? R.plus(st.basis, i * 7) : R.plus(R.plus(st.start, 1), i * 7), eerste = i === 0 || R.fase(n) !== R.fase(i); return [eerste ? h('li', { class: 'fasekop' }, h('b', { text: R.FASEN[R.fase(n)] })) : null, h('li', { class: n === w && st.basis ? 'nu' : '' }, h('button', { type: 'button', onclick: () => { if (!st.basis) return; weekKijk = n; teken(); scrollTo(0, 0); }, disabled: !st.basis }, h('span', { class: 'niv', text: n }), h('span', {}, h('b', { text: t.titel }), h('small', { text: `vanaf ${datumKort(van)}${R.TESTWEKEN.includes(n) ? ', testdag op zondag' : ''}` }))))]; }));
  return h('main', { class: 'gewoon' }, h('div', { class: 'weekkop' }, st.basis ? h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Vorige week', disabled: w <= 1, onclick: () => { weekKijk = w - 1; teken(); } }, icoon('terug')) : null, h('div', {}, h('h1', { text: st.basis ? `Week ${w}` : 'Je eerste week' }), h('p', { class: 'fase', text: st.basis ? `${R.FASEN[f]}, ${datumKort(ma)} tot ${datumKort(dagen[6])}` : 'Het schema begint na je testdag' })), st.basis ? h('button', { class: 'rondknop', type: 'button', 'aria-label': 'Volgende week', disabled: w >= 13, onclick: () => { weekKijk = w + 1; teken(); } }, icoon('verder')) : null),
    st.basis ? h('button', { class: 'themavak', type: 'button', onclick: () => themaVel(w) }, h('span', {}, h('b', { text: th.titel }), h('small', { text: th.doe })), icoon('verder')) : null,
    h('ul', { class: 'dagen' }, dagen.map(rij)), st.gitaar == null ? gitaarVraag() : null, h('h2', { text: 'Alle weken' }), alle);
}

// ---------- Voortgang ----------
// één lijn, begin- en eindwaarde erbij; tik op een punt voor datum en waarde. Met trap: een record dat blijft staan tot het volgende.
function lijn(punten, o = {}) {
  const B = 320, H = 116, li = 14, re = 44, bo = 22, on = 24, ys = punten.map(p => p.y), x0 = R.datum(punten[0].x).getTime(), x1 = R.datum(punten[punten.length - 1].x).getTime();
  let lo = Math.min(...ys), hi = Math.max(...ys); if (o.vanaf0) lo = 0; if (hi - lo < (o.minBereik || 1)) { const m = (hi + lo) / 2, r = (o.minBereik || 1) / 2; lo = o.vanaf0 ? 0 : m - r; hi = Math.max(hi, m + r); }
  const X = p => li + (x1 === x0 ? (B - li - re) / 2 : (R.datum(p.x).getTime() - x0) / (x1 - x0) * (B - li - re)), Y = p => bo + (1 - (p.y - lo) / (hi - lo)) * (H - bo - on);
  const eind = punten[punten.length - 1], fmt = v => getal(v) + (o.eenheid ? ' ' + o.eenheid : ''), uit = h('p', { class: 'lijn-uit', 'aria-live': 'polite', text: punten.length > 1 ? `${datumKort(punten[0].x)} tot ${datumKort(eind.x)}` : datumKort(eind.x) });
  const svg = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${o.naam}: van ${fmt(punten[0].y)} naar ${fmt(eind.y)}"><path class="basis" d="M${li} ${H - on + 6}H${B - re}"/>${punten.length > 1 ? `<path class="lijntje" d="M${punten.map((p, i) => (o.trap && i ? `H${X(p).toFixed(1)}V${Y(p).toFixed(1)}` : `${i ? 'L' : ''}${X(p).toFixed(1)} ${Y(p).toFixed(1)}`)).join('')}"/>` : ''}${punten.map((p, i) => `<circle class="punt${i === punten.length - 1 ? ' laatst' : ''}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${i === punten.length - 1 ? 5 : 4}"/>`).join('')}${punten.length > 1 ? `<text x="${X(punten[0]).toFixed(1)}" y="${(Y(punten[0]) - 10).toFixed(1)}" class="waarde begin">${getal(punten[0].y)}</text>` : ''}<text x="${(X(eind) + 11).toFixed(1)}" y="${(Y(eind) + 6).toFixed(1)}" class="waarde eind">${getal(eind.y)}</text>${punten.map((p, i) => `<circle class="raak" data-i="${i}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="16"/>`).join('')}</svg>`;
  const e = h('div', { class: 'lijn', html: svg });
  e.addEventListener('click', ev => { const c = ev.target.closest('.raak'); if (!c) return; const p = punten[+c.dataset.i]; uit.textContent = `${datumKort(p.x)}: ${fmt(p.y)}`; });
  return [e, uit];
}
function vVoortgang() {
  const tests = st.sessies.filter(s => s.soort === 'test'), n = st.sessies.length, dag = vandaag(), k = st.kracht, w = R.weekNr(st, dag);
  const vak = (titel, nu, punten, o) => h('section', { class: 'grafiek' }, h('div', { class: 'titelrij' }, h('h2', { text: titel }), nu ? h('span', { text: nu }) : null), punten.length > 1 ? lijn(punten, Object.assign({ naam: titel }, o)) : punten.length ? h('p', { class: 'leeg' }, h('b', { text: `${o.voor || ''}${getal(punten[0].y)}${o.eenheid ? ' ' + o.eenheid : ''}` }), ` op ${datumKort(punten[0].x)}`) : h('p', { class: 'leeg', text: o.leeg }));
  const reeks = veld => tests.filter(s => s.test && s.test[veld] != null).map(s => ({ x: s.datum, y: s.test[veld] }));
  const klim = []; let top = 0, laatst = null; // je zwaarste route tot nu toe: alleen een punt als er een niveau bij komt
  for (const s of st.sessies) { const m = Math.max(0, ...(s.routes || []).filter(r => r.gehaald).map(r => r.niveau)); if (R.klimt(s)) laatst = s.datum; if (m > top) { top = m; if (klim.length && klim[klim.length - 1].x === s.datum) klim.pop(); klim.push({ x: s.datum, y: m }); } }
  if (klim.length && laatst > klim[klim.length - 1].x) klim.push({ x: laatst, y: top });
  const nu = oef => (k[oef] ? `nu ${doelTekst(oef, k[oef], R.aantalSets(oef, k[oef], Math.max(1, w)))}` : null);
  const gehaald = st.sessies.flatMap(s => s.routes || []).filter(r => r.gehaald).length;
  const duw = st.dipstation === false ? 'push' : 'dip';
  return h('main', { class: 'gewoon' }, h('h1', { text: 'Voortgang' }), h('p', { class: 'sub', text: n ? `${n} ${n === 1 ? 'training' : 'trainingen'}, ${gehaald} ${gehaald === 1 ? 'route' : 'routes'} gehaald.` : 'Na je testdag zie je hier waar je begint.' }),
    vak('Zwaarste route', st.klimniveau ? `je klimt op niveau ${st.klimniveau}` : null, klim, { leeg: 'Het hoogste niveau dat je haalt.', voor: 'niveau ', trap: true, minBereik: 3 }),
    vak('Pull-ups', nu('pull'), reeks('pull'), { leeg: 'Je maximum op elke testdag.', vanaf0: true, minBereik: 5 }),
    vak(duw === 'dip' ? 'Dips' : 'Push-ups', nu(duw), reeks(duw), { leeg: 'Je maximum op elke testdag.', vanaf0: true, minBereik: 5 }),
    h('section', { class: 'grafiek' }, h('div', { class: 'titelrij' }, h('h2', { text: 'Split squats' }), k.split ? h('span', { text: nu('split') }) : null), h('p', { class: 'leeg', text: k.split ? hoofd(OEFENINGEN.split.stappen[k.split.modus].kort) + '.' : 'Van je voet op de grond, naar een bankje, naar dumbbells.' })),
    vak('Gewicht', null, st.gewicht.map(g => ({ x: g.datum, y: g.kg })), { leeg: 'Op maandag kun je je gewicht invullen.', eenheid: 'kilo', minBereik: 3 }),
    n ? [h('h2', { text: 'Logboek' }), h('ul', { class: 'logboek' }, [...st.sessies].reverse().map(s => h('li', {}, h('button', { type: 'button', onclick: () => logVel(s) }, h('span', { text: datumKort(s.datum) }), h('b', { text: SOORTEN[s.soort].naam }), icoon('verder')))))] : null,
    h('div', { class: 'linkjes' }, linkje('Kopieer voor Claude', () => Kopie.claude()), linkje('Bewaar een back-up', () => Kopie.bewaar())));
}
function logRegels(s) {
  const l = [];
  if (s.check && s.check.kleur !== 'groen') l.push(['Klacht', `${STOPLICHT[s.check.kleur].naam.toLowerCase()}: ${opsom((s.check.waar || []).map(x => PLEKKEN[x].toLowerCase()))}`]);
  if (s.test) { const t = s.test; if (t.pull != null) l.push(['Pull-ups', `maximaal ${t.pull}`]); if (t.dip != null) l.push(['Dips', `maximaal ${t.dip}`]); if (t.push != null) l.push(['Push-ups', `maximaal ${t.push}`]); if (t.split) l.push(['Split squats', OEFENINGEN.split.stappen[t.split].kort]); }
  for (const [oef, u] of Object.entries(s.kracht || {})) l.push([oef === 'pushextra' ? 'Push-ups erna' : OEFENINGEN[oef].naam.replace(' met je voeten omhoog', ''), u.sets.join(', ') + (u.doel && u.doel.kg ? ` met ${getal(u.doel.kg)} kilo` : '') + (u.doel && u.doel.modus === 'zakken' ? ' keer zakken' : '')]);
  const r = s.routes || [];
  if (r.length) { const per = {}; r.forEach(x => { const o = per[x.niveau] = per[x.niveau] || [0, 0]; o[1]++; if (x.gehaald) o[0]++; }); l.push(['Routes', Object.entries(per).map(([n, [a, b]]) => `niveau ${n}: ${a} van ${b}`).join(', ')]); }
  if (s.over && s.over.length) l.push(['Overgeslagen', opsom([...new Set(s.over.map(d => DEEL[d][0].toLowerCase()))])]);
  return l;
}
const logVel = s => vel(hoofd(datumLang(s.datum)), h('p', { text: SOORTEN[s.soort].naam }), h('ul', { class: 'delen' }, logRegels(s).map(([a, b]) => h('li', {}, h('span', { text: a }), h('b', { text: b })))), dicht => h('div', { class: 'linkjes' }, linkje('Verwijder deze training', () => { dicht(); vel('Training verwijderen?', h('p', { text: 'Je doelen en je niveau blijven zoals ze nu zijn.' }), d2 => knop('Verwijder', () => { st.sessies = st.sessies.filter(x => x.id !== s.id); bewaar(); d2(); teken(); }, 'groot gevaar'), d2 => knop('Toch niet', d2, 'groot rand')); })));

// ---------- Uitleg ----------
function vUitleg() {
  const rij = (titel, sub, f) => h('li', {}, h('button', { type: 'button', onclick: f }, h('span', {}, h('b', { text: titel }), sub ? h('small', { text: sub }) : null), icoon('verder')));
  return h('main', { class: 'gewoon' }, kopTerug('Uitleg', 'vandaag'), h('h2', { text: 'Kracht' }),
    h('ul', { class: 'lijst' }, rij('Pull-ups', 'Rug en armen', () => uitlegVel('pull', st.kracht.pull)), rij('Dips', 'Borst en triceps', () => uitlegVel('dip', st.kracht.dip)), rij('Push-ups met je voeten omhoog', 'Voor thuis, of als er geen dipstation is', () => uitlegVel('push')), rij('Split squats', 'Benen en billen', () => vel('Split squats', Object.values(OEFENINGEN.split.stappen).map((s, i) => [h('h3', { text: `Stap ${i + 1}: ${s.kort}` }), Tekening.film(s.beeld, s.kort)]), h('ol', { class: 'stappen' }, OEFENINGEN.split.doe.map(x => h('li', { text: x })))))),
    h('h2', { text: 'Veilig klimmen' }), h('ul', { class: 'lijst' }, rij('Vallen', 'Zo land je', () => vel('Zo val je', Tekening.film('vallen', 'Zo land je en rol je door'), h('ul', { class: 'stappen' }, VALREGELS.map(x => h('li', { text: x }))))), rij('Klachten', 'Wanneer je rustig aan doet en wanneer je stopt', () => vel('Klachten', Object.values(STOPLICHT).map(s => h('div', { class: 'blokje' }, h('h3', { text: s.naam }), h('p', { text: `${s.wat}. ${s.doen}` }))), h('p', { class: 'let-op', text: 'Is het na twee rustige weken niet weg, ga dan ook naar een fysiotherapeut. Dit zijn vuistregels: de app kan niet zien wat er mis is.' }), h('p', { text: 'In deze dertien weken geen hangboard, Kilterboard of Moonboard en geen kleine randjes op steil. Je vingers hebben tijd nodig.' })))),
    h('h2', { text: 'Spier opbouwen' }), h('ul', { class: 'lijst' }, rij('Eten en slapen', 'Ongeveer 1 kilo per maand erbij', () => vel('Eten en slapen', h('ul', { class: 'delen hoog' }, ETEN.regels.map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b })))), h('h3', { text: 'Een dag die op ruwweg 150 gram eiwit uitkomt' }), h('ul', { class: 'delen hoog' }, ETEN.dag.map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))))),
    h('h2', { text: 'Techniek per week' }), h('ul', { class: 'lijst' }, THEMAS.map((t, i) => rij(`${i + 1}. ${t.titel}`, null, () => themaVel(i + 1)))));
}

// ---------- Instellingen en kopieën ----------
function vInstellingen() {
  const schakel = (naam, veld) => h('label', { class: 'schakel' }, h('span', { text: naam }), h('input', { type: 'checkbox', role: 'switch', checked: st.inst[veld], onchange: e => { st.inst[veld] = e.target.checked; bewaar(); if (e.target.checked && veld === 'geluid') { Geluid.wek(); Geluid.piep(); } } }));
  const rust = (naam, veld, stap) => { const u = h('output', { text: mmss(st.inst[veld]) }), zet = d => () => { st.inst[veld] = Math.max(30, Math.min(300, st.inst[veld] + d)); u.textContent = mmss(st.inst[veld]); bewaar(); }; return h('div', { class: 'schakel' }, h('span', { text: naam }), h('span', { class: 'mini' }, h('button', { type: 'button', 'aria-label': 'Korter', onclick: zet(-stap) }, '−'), u, h('button', { type: 'button', 'aria-label': 'Langer', onclick: zet(stap) }, '+'))); };
  const dip = (v, t) => h('button', { type: 'button', class: 'chip', 'aria-pressed': st.dipstation === v ? 'true' : 'false', onclick: () => { st.dipstation = v; bewaar(); teken(); } }, t);
  return h('main', { class: 'gewoon' }, kopTerug('Instellingen', 'vandaag'),
    h('h2', { text: 'Rusttijd' }), rust('Tussen sets', 'rust', 15), rust('Tussen pogingen', 'rustRoute', 30), schakel('Geluid als je rust voorbij is', 'geluid'), schakel('Trillen', 'trillen'),
    h('h2', { text: 'Donderdag' }), gitaarVraag(),
    h('h2', { text: 'Dipstation in de hal' }), h('div', { class: 'chips' }, dip(true, 'Ja'), dip(false, 'Nee, push-ups')),
    h('h2', { text: 'Je gegevens' }), h('p', { class: 'sub', text: `Alles staat alleen op deze telefoon.${st.backupOp ? ` Laatste back-up: ${datumLang(st.backupOp)}.` : ' Bewaar af en toe een back-up, bijvoorbeeld in iCloud Drive.'}` }),
    knop('Bewaar een back-up', () => Kopie.bewaar(), 'groot rand'), knop('Zet een back-up terug', () => Kopie.kies(), 'groot rand'), knop('Kopieer voor Claude', () => Kopie.claude(), 'groot rand'),
    h('div', { class: 'linkjes' }, linkje('Alles wissen', () => vel('Alles wissen?', h('p', { text: 'Je trainingen, je doelen en je gewicht gaan weg. Zonder back-up krijg je ze niet terug.' }), dicht => knop('Wis alles', () => { dicht(); Opslag.st = st = R.nieuw(vandaag()); bewaar(); ga('vandaag'); }, 'groot gevaar'), dicht => knop('Toch niet', dicht, 'groot rand')))),
    h('p', { class: 'versie', text: `Steil, versie ${document.documentElement.dataset.versie || 'test'}` }));
}
const Kopie = {
  async bewaar() {
    const naam = `steil-${vandaag()}.json`, tekst = JSON.stringify({ app: 'steil', v: 1, bewaard: new Date().toISOString(), staat: Object.assign({}, st, { bezig: null }) });
    let gedeeld = false; // op de telefoon via het deelmenu, anders als download
    try {
      const f = new File([tekst], naam, { type: 'application/json' });
      if (navigator.canShare && matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Back-up van Steil' }); gedeeld = true; }
    } catch (e) { if (e && e.name === 'AbortError') return; } // deelmenu dichtgedaan: niets bewaard
    if (!gedeeld) { const u = URL.createObjectURL(new Blob([tekst], { type: 'application/json' })), a = h('a', { href: u, download: naam }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); }
    st.backupOp = vandaag(); bewaar(); meld(gedeeld ? 'Back-up gemaakt.' : `Back-up gemaakt: ${naam}`); if (scherm.naam === 'instellingen') teken();
  },
  kies() { const i = h('input', { type: 'file', accept: '.json,application/json', class: 'weg' }); i.addEventListener('change', async () => { const f = i.files[0]; i.remove(); if (f) { let j = null; try { j = JSON.parse(await f.text()); } catch (e) {} this.terug(j); } }); document.body.append(i); i.click(); },
  terug(j) {
    if (!j || j.app !== 'steil' || !Opslag.geldig(j.staat)) { meld('Dit is geen back-up van Steil. Kies een bestand dat begint met steil-.'); return; }
    const d = j.bewaard ? datumLang(R.iso(new Date(j.bewaard))) : 'onbekende datum', a = st.sessies.length, b = j.staat.sessies.length;
    vel('Back-up terugzetten?', h('p', { text: `De back-up is van ${d} en heeft ${b} ${b === 1 ? 'training' : 'trainingen'}. Op deze telefoon staan er nu ${a}. Die worden vervangen.` }), dicht => knop('Zet terug', () => { Opslag.st = st = Opslag.vul(j.staat); bewaar(); dicht(); ga('vandaag'); meld('Back-up teruggezet.'); }, 'groot'), dicht => knop('Toch niet', dicht, 'groot rand'));
  },
  tekst() {
    const d = vandaag(), w = R.weekNr(st, d), k = st.kracht, r = [`Stand van Steil op ${datumLang(d)} ${d.slice(0, 4)}${w >= 1 ? `, week ${w} van 13 (${R.FASEN[R.fase(w)].toLowerCase()})` : ', nog voor de start'}.`];
    if (st.klimniveau) r.push(`Klimniveau: ${st.klimniveau} (${R.NIVEAUS[st.klimniveau]}).`);
    for (const o of ['pull', 'dip', 'push', 'split']) if (k[o]) r.push(`${OEFENINGEN[o].naam}: doel ${doelTekst(o, k[o], R.aantalSets(o, k[o], Math.max(1, w)))}${o === 'split' ? `, ${OEFENINGEN.split.stappen[k[o].modus].kort}` : ''}.`);
    if (st.blok) r.push(`Klimt niet sinds ${st.blok.sinds} door ${opsom(st.blok.waar || [])}.`); else if (st.oranjeSinds) r.push(`Gevoelig sinds ${st.oranjeSinds}.`);
    if (st.gewicht.length) r.push(`Gewicht: ${st.gewicht.slice(-10).map(g => `${datumKort(g.datum)} ${getal(g.kg)}`).join('; ')}.`);
    if (st.sessies.length) r.push('', 'Laatste trainingen:', ...st.sessies.slice(-10).map(s => `- ${datumLang(s.datum)}, ${SOORTEN[s.soort].kort}: ${logRegels(s).map(([a, b]) => `${a.toLowerCase()} ${b}`).join('; ') || 'niets ingevuld'}`));
    return r.join('\n');
  },
  claude() {
    const t = this.tekst(), toon = () => vel('Kopieer voor Claude', h('p', { text: 'Kopieer deze tekst en plak hem in een chat.' }), h('textarea', { readonly: true, rows: 10, class: 'kopietekst', onfocus: e => e.target.select() }, t));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => meld('Gekopieerd. Plak het in een chat met Claude.'), toon); else toon();
  },
};

// ---------- Eerst op je beginscherm (iPhone) ----------
// Het icoon en Safari delen hun gegevens niet, dus op een iPhone begin je pas als hij op je beginscherm staat.
const alsApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const moetInstalleren = () => Tril.ios && !alsApp() && !st.sessies.length && !st.bezig && !tochHier();
const tochHier = () => { try { return !!sessionStorage.getItem('steil.toch'); } catch (e) { return false; } };
function vInstalleer() {
  const safari = /Safari\//.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  const stap = (t, s) => h('li', {}, h('b', { text: t }), h('span', { text: s }));
  return h('main', { class: 'vandaag' }, wandNu(vandaag()), h('div', { class: 'inhoud' }, h('h1', { text: 'Zet Steil eerst op je beginscherm' }), h('p', { class: 'sub', text: 'Dan werkt hij zonder internet en blijven je trainingen bewaard.' }),
    h('ol', { class: 'installeer' }, safari ? null : stap('Open deze pagina in Safari', 'In een andere app lukt het soms niet.'), stap('Tik op het deelknopje', 'Het vierkant met een pijl omhoog. Zie je het niet, tik dan eerst op de drie puntjes.'), stap('Kies “Zet op beginscherm”', 'Scrol een stukje naar beneden als je het niet ziet staan.'), stap('Open Steil via het icoon', 'En daarna altijd via het icoon, want Safari en het icoon delen hun gegevens niet.')),
    h('div', { class: 'linkjes' }, linkje('Toch hier openen', () => { try { sessionStorage.setItem('steil.toch', '1'); } catch (e) {} ga('vandaag'); }))));
}

// ---------- Start ----------
const SCHERMEN = { vandaag: vVandaag, check: vCheck, sessie: vSessie, klaar: vKlaar, week: vWeek, voortgang: vVoortgang, uitleg: vUitleg, instellingen: vInstellingen, installeer: vInstalleer };
function start() {
  Opslag.laad(); st = Opslag.st;
  let dagNu = vandaag();
  if (moetInstalleren()) scherm = { naam: 'installeer' };
  else if (st.bezig && st.bezig.datum === dagNu) { scherm = { naam: 'sessie' }; Scherm.aan(); }
  teken();
  document.addEventListener('pointerdown', () => { if (st.bezig) Geluid.wek(); }, { passive: true });
  addEventListener('error', e => meld(`Er ging iets mis: ${e.message}`));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (st.bezig && scherm.naam === 'sessie') { Scherm.aan(); if (st.bezig.rust && Rust.over() <= 0) Rust.weg(true); }
    if (vandaag() !== dagNu) { dagNu = vandaag(); weekKijk = null; if (scherm.naam !== 'sessie') teken(); }
  });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update().catch(() => {})).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !st.bezig) { const e = h('div', { class: 'meld nieuw', role: 'status' }, 'Er is een nieuwe versie.', h('button', { type: 'button', text: 'Vernieuw', onclick: () => location.reload() })); document.body.append(e); } });
  }
}
start();
