// ---------- Trainingsregels ----------
// Zuivere functies zonder scherm of opslag, zodat tests/regels.test.js ze kan doorrekenen.
const Regels = (() => {
  // ---- datums als 'JJJJ-MM-DD', altijd in lokale tijd (12 uur 's middags, dus geen last van zomertijd)
  const twee = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${twee(d.getMonth() + 1)}-${twee(d.getDate())}`;
  const datum = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12);
  const plus = (s, n) => { const d = datum(s); d.setDate(d.getDate() + n); return iso(d); };
  const verschil = (a, b) => Math.round((datum(b) - datum(a)) / 86400000);
  const weekdag = s => (datum(s).getDay() + 6) % 7; // 0 = maandag, 6 = zondag
  const maandag = s => plus(s, -weekdag(s));
  const DI = 1, WO = 2, DO = 3, ZO = 6;

  const WEKEN = 13;
  const TESTWEKEN = [4, 8, 13]; // op zondag; de eerste testdag is de start
  const NIVEAUS = { 1: '2a tot 3c', 2: '4a tot 5a', 3: '5a tot 5b', 4: '5b tot 5c', 5: '5c tot 6a', 6: '6a tot 6b', 7: '6b tot 6c', 8: '6c tot 7a', 9: '7a tot 7b', 10: '7b tot 8a' };

  const nieuw = vandaag => ({
    v: 1, gemaakt: vandaag, start: '2026-12-27', basis: null, gitaar: null, dipstation: null, klimniveau: null,
    kracht: { pull: null, dip: null, push: null, split: null },
    sessies: [], bezig: null, gewicht: [], dagen: {}, blok: null, klacht: null, terug: false, tipOp: null, backupOp: null,
    inst: { trillen: true },
  });

  const fase = w => (w < 1 ? 'start' : w <= 4 ? 'wennen' : w <= 8 ? 'opbouwen' : w === 9 ? 'rust' : w <= WEKEN ? 'doorpakken' : 'klaar');
  const FASEN = { start: 'Start', wennen: 'Wennen', opbouwen: 'Opbouwen', rust: 'Rustweek', doorpakken: 'Doorpakken', klaar: 'Klaar' };
  const weekNr = (st, dag) => (st.basis ? Math.floor(verschil(st.basis, dag) / 7) + 1 : 0);

  // ---- kracht: van testuitslag naar doel
  const klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const vanMax = {
    pull: m => (m <= 2 ? { modus: 'zakken', herh: 3, kg: 0 } : m <= 4 ? { modus: 'gewoon', herh: 2, kg: 0 } : m <= 9 ? { modus: 'gewoon', herh: m - 2, kg: 0 } : { modus: 'gewicht', herh: 6, kg: 2.5 }),
    dip: m => (m <= 2 ? { modus: 'zakken', herh: 4, kg: 0 } : m <= 5 ? { modus: 'gewoon', herh: m - 1, kg: 0 } : { modus: 'gewoon', herh: klem(m - 2, 4, 10), kg: 0 }),
    push: m => ({ modus: 'gewoon', herh: klem(m - 3, 5, 12), kg: 0 }),
  };
  // per oefening: grenzen, en wat de volgende stap is als je de bovengrens haalt
  const GRENS = {
    pull: { zakken: [3, 5], gewoon: [1, 8], gewicht: [6, 8] },
    dip: { zakken: [3, 6], gewoon: [2, 12], gewicht: [6, 10] },
    push: { gewoon: [5, 15], gewicht: [8, 15] },
    split: { stap1: [8, 12], stap2: [8, 12], stap3: [8, 12] },
  };
  const grens = (oef, k) => GRENS[oef][k.modus];
  function zwaarder(oef, k) {
    if (oef === 'split') {
      if (k.modus === 'stap1') return { modus: 'stap2', herh: 8, kg: 0 };
      if (k.modus === 'stap2') return { modus: 'stap3', herh: 8, kg: 5 };
      return { modus: 'stap3', herh: 8, kg: k.kg + 2.5 };
    }
    if (k.modus === 'zakken') return Object.assign({}, k); // bij zakken wacht je op de testdag
    if (oef === 'push') return { modus: 'gewicht', herh: 8, kg: k.kg + (k.kg ? 2.5 : 5) };
    return { modus: 'gewicht', herh: 6, kg: k.kg + 2.5 };
  }
  function lichter(oef, k) {
    const [laag, hoog] = grens(oef, k);
    if (k.herh > laag) return Object.assign({}, k, { herh: k.herh - 1 });
    if (oef === 'split') {
      if (k.modus === 'stap3') return k.kg > 5 ? { modus: 'stap3', herh: hoog, kg: k.kg - 2.5 } : { modus: 'stap2', herh: hoog, kg: 0 };
      if (k.modus === 'stap2') return { modus: 'stap1', herh: hoog, kg: 0 };
      return Object.assign({}, k);
    }
    if (k.modus === 'gewicht') {
      const eerste = oef === 'push' ? 5 : 2.5;
      if (k.kg > eerste) return { modus: 'gewicht', herh: hoog, kg: k.kg - 2.5 };
      return { modus: 'gewoon', herh: GRENS[oef].gewoon[1], kg: 0 };
    }
    return Object.assign({}, k);
  }
  const RANG = { zakken: 0, gewoon: 1, stap1: 1, stap2: 2, gewicht: 3, stap3: 3 };
  const punten = k => RANG[k.modus] * 1000 + k.kg * 20 + k.herh;
  const beste = (a, b) => (!a ? b : !b ? a : punten(b) > punten(a) ? b : a);

  // na een oefening: wat wordt het doel de volgende keer?
  // reserve: 'geen' | 'paar' | 'veel' (hoeveel had je er nog gekund)
  function naOefening(oef, k, sets, aantal, reserve, vast) {
    const gehaald = sets.length >= aantal && sets.every(n => n >= k.herh);
    const uit = (nw, reden) => ({ k: Object.assign({ mis: 0 }, nw), gehaald, reden });
    if (vast) return uit(Object.assign({}, k, { mis: k.mis || 0 }), vast);
    if (!gehaald) {
      const mis = (k.mis || 0) + 1;
      if (mis >= 2) return uit(lichter(oef, k), 'terug');
      return { k: Object.assign({}, k, { mis }), gehaald, reden: 'nogeens' };
    }
    if (reserve === 'geen') return uit(k, 'gelijk');
    const hoog = grens(oef, k)[1];
    if (k.herh >= hoog) return k.modus === 'zakken' ? uit(k, 'testdag') : uit(zwaarder(oef, k), 'zwaarder');
    return uit(Object.assign({}, k, { herh: Math.min(hoog, k.herh + (reserve === 'veel' ? 2 : 1)) }), 'meer');
  }
  // Na afloop zeg je per oefening hoe het ging: 'minder', 'ja' of 'makkelijk'. Trainingen van voor die tijd hebben nog getelde sets
  const deed = u => !!u && (u.uitkomst ? true : !!(u.sets && u.sets.length));
  const naUitkomst = (oef, k, u, vast) => naOefening(oef, k, u.uitkomst === 'minder' ? [] : Array(u.aantal).fill(k.herh), u.aantal, u.uitkomst === 'makkelijk' ? 'veel' : 'paar', vast);

  // ---- hoeveel sets
  const SETS = {
    pull: { wennen: 2, opbouwen: 3, doorpakken: 3 },
    dip: { wennen: 3, opbouwen: 3, doorpakken: 4 },
    push: { wennen: 3, opbouwen: 3, doorpakken: 4 },
    split: { wennen: 3, opbouwen: 3, doorpakken: 4 },
  };
  function aantalSets(oef, k, week, o = {}) {
    if (o.soort === 'kort') return 2;
    if (o.soort === 'thuis' || o.soort === 'krachtthuis') return fase(week) === 'rust' || o.half ? 2 : 3;
    const f = fase(week), basis = SETS[oef][f === 'rust' ? 'opbouwen' : f === 'klaar' ? 'doorpakken' : SETS[oef][f] ? f : 'wennen'];
    const extra = oef === 'pull' && k && k.modus === 'gewoon' && k.herh <= 2 ? 1 : 0;
    if (f === 'rust' || o.half) return Math.max(1, Math.round((basis + extra) / 2));
    return basis + extra;
  }
  // Doet opdrukken pijn in je schouders, dan ga je bij dips alleen omlaag en test je push-ups. Gaat het weer, dan begin je met twee per set
  const testDuw = st => (st.dipstation === false || st.dipPijn ? 'push' : 'dip');
  function zetDipPijn(st, aan) {
    st.dipPijn = aan; const k = st.kracht;
    if (aan && k.dip) k.dip = { modus: 'zakken', herh: 4, kg: 0 }; else if (!aan && k.dip && k.dip.modus === 'zakken') k.dip = { modus: 'gewoon', herh: 2, kg: 0 };
    return st;
  }
  // ---- op weg naar een muscle-up: eerst genoeg kracht, en opdrukken zonder pijn. Je laatste testdag telt
  const MUSCLE = { pull: 10, dip: 8 };
  function muscle(st) {
    const laatst = veld => { const l = klaar(st).filter(s => s.test && s.test[veld] != null); return l.length ? l[l.length - 1].test[veld] : null; }, pull = laatst('pull'), dip = laatst('dip');
    return { pull, dip, sterk: !st.dipPijn && pull >= MUSCLE.pull && dip >= MUSCLE.dip };
  }
  // push-ups na de dips, zolang je er nog weinig haalt
  const pushErbij = (k, o = {}) => (!k || o.half || o.soort === 'kort' ? 0 : k.modus === 'zakken' ? 2 : k.modus === 'gewoon' && k.herh < 6 ? 1 : 0);
  // in de week dat er een set bij komt, blijven de herhalingen gelijk
  const nieuweSet = (oef, week) => (oef === 'pull' && week === 5) || (oef !== 'pull' && week === 10);

  // ---- sessies terugzoeken
  const klaar = st => st.sessies;
  const klimt = s => ['vol', 'kort', 'lol', 'test'].includes(s.soort);
  const opDag = (st, dag) => klaar(st).filter(s => s.datum === dag);
  const laatsteKlim = (st, voor) => klaar(st).filter(s => klimt(s) && s.datum < voor).map(s => s.datum).sort().pop() || null;
  const heeftKracht = s => ['dip', 'push', 'split'].some(o => s.kracht && deed(s.kracht[o]));

  const gitaarles = (st, dag) => (st.gitaar === 'nooit' ? false : st.gitaar ? verschil(st.gitaar, dag) % 14 === 0 : null); // null = onbekend
  // week 1 begint op de maandag van de week waarin je test; test je op vrijdag of later, dan op de maandag erna
  const basisNa = dag => (weekdag(dag) >= 4 ? plus(dag, 7 - weekdag(dag)) : maandag(dag));
  const testZondag = (st, w) => plus(st.basis, w * 7 - 1);
  function testNodig(st, dag) {
    if (!st.basis) return true;
    for (const w of [...TESTWEKEN].reverse()) {
      const z = testZondag(st, w);
      if (dag >= z) return !klaar(st).some(s => s.soort === 'test' && s.datum >= z);
    }
    return false;
  }
  const afgerond = (st, dag) => !!st.basis && weekNr(st, dag) >= WEKEN && klaar(st).some(s => s.soort === 'test' && s.datum >= testZondag(st, WEKEN));

  // het kale rooster, los van wat je echt deed: voor het weekoverzicht
  function rooster(st, dag) {
    const wd = weekdag(dag), w = weekNr(st, dag);
    if (!st.basis) return dag === st.start ? 'test' : 'rust';
    if (w < 1) return 'rust';
    if (w > WEKEN) return 'rust';
    if (wd === ZO) return TESTWEKEN.includes(w) ? 'test' : 'vol';
    if (wd === DI) return 'vol';
    if (wd === DO && w >= 6 && w !== 9 && gitaarles(st, dag) !== true) return 'lol';
    return 'rust';
  }

  const gemistDinsdag = (st, dag) => { // woensdag of donderdag: is er dinsdag niet geklommen?
    const di = plus(maandag(dag), DI);
    if (!st.basis || di < st.basis || weekNr(st, di) > WEKEN) return false;
    const testdag = klaar(st).find(s => s.soort === 'test');
    if (testdag && di <= testdag.datum) return false;
    return !klaar(st).some(s => klimt(s) && s.datum >= di && s.datum < dag) && !klaar(st).some(s => s.soort === 'thuis' && s.datum >= di && s.datum < dag);
  };
  // dinsdag wel geklommen, maar (een deel van) de kracht overgeslagen
  function openKracht(st, dag) {
    const wd = weekdag(dag);
    if (wd !== WO && wd !== DO) return [];
    const di = plus(maandag(dag), DI), s = opDag(st, di).find(x => ['vol', 'kort'].includes(x.soort));
    if (!s) return [];
    if (klaar(st).some(x => x.datum > di && x.datum <= dag && heeftKracht(x))) return [];
    return [...new Set((s.over || []).map(o => (o === 'push' ? 'dip' : o)).filter(o => o === 'dip' || o === 'split'))];
  }

  // wat doe je op deze dag?
  const TRAINT = ['test', 'vol', 'lol', 'kort', 'thuis', 'krachtthuis'];
  function plan(st, dag) {
    const w = weekNr(st, dag), wd = weekdag(dag), keuze = (st.dagen[dag] || {}).keuze, zelf = TRAINT.includes(keuze) ? keuze : null;
    const uit = o => Object.assign({ soort: 'rust', week: w, fase: fase(w), half: false }, o);
    if (st.blok) return uit({ soort: 'blok' });
    if (!st.basis) {
      if (dag < st.start) return uit({ soort: 'wacht' });
      if (dag === st.start || [DI, DO, ZO].includes(wd)) return uit(keuze === 'niet' ? { reden: 'kan-niet' } : { soort: 'test' });
      return uit({ soort: 'wacht' });
    }
    if (zelf && (w < 1 || w > WEKEN || afgerond(st, dag))) return uit({ soort: zelf, reden: 'zelf' });
    if (afgerond(st, dag)) return uit({ soort: 'klaar' });
    if (w < 1) return uit({}); // eerder getest dan gepland: rust tot week 1
    const vorige = laatsteKlim(st, dag);
    const pauze = !!vorige && (verschil(vorige, dag) >= 14 || klaar(st).some(s => s.half === 'pauze' && s.datum < dag && verschil(s.datum, dag) < 7));
    const half = fase(w) === 'rust' ? 'rustweek' : pauze ? 'pauze' : false;
    let soort = 'rust', reden = null;
    if (w > WEKEN) { if ([DI, DO, ZO].includes(wd)) soort = 'test'; } // laatste testdag gemist: die staat nog open
    else if (wd === DI || wd === ZO) soort = testNodig(st, dag) ? 'test' : 'vol';
    else if (wd === DO) {
      const les = gitaarles(st, dag);
      if (gemistDinsdag(st, dag)) { reden = 'dinsdag-gemist'; soort = les === true ? 'thuis' : 'vol'; if (soort === 'vol' && testNodig(st, dag)) soort = 'test'; }
      else if (w >= 6 && w !== 9 && les !== true) { soort = 'lol'; if (les === null) reden = 'gitaarles-onbekend'; }
    }
    if (soort === 'test' && (half === 'pauze' || st.klacht)) { soort = 'vol'; reden = 'test-later'; } // niet voluit testen in je eerste week terug, of als er iets gevoelig is
    if (keuze === 'niet') return uit({ reden: 'kan-niet', half });
    if (st.terug && ['vol', 'lol', 'test'].includes(soort)) return uit({ soort: 'kort', reden: 'terug', half });
    if (zelf && soort !== 'test' && soort !== zelf) { soort = zelf; reden = 'zelf'; }
    return uit({ soort, reden, half, open: ['rust', 'lol', 'krachtthuis'].includes(soort) ? openKracht(st, dag) : [] });
  }
  function volgende(st, dag, max = 21) {
    for (let i = 1; i <= max; i++) { const d = plus(dag, i), p = plan(st, d); if (TRAINT.includes(p.soort)) return { dag: d, plan: p }; }
    return null;
  }

  // wat staat er op de komende dagen, als je alles doet wat gepland is? Geeft { dag: plan }.
  function vooruit(st0, van, tot) {
    const st = JSON.parse(JSON.stringify(st0)), uit = {};
    for (let d = van; d <= tot; d = plus(d, 1)) {
      const p = uit[d] = plan(st, d);
      if (!TRAINT.includes(p.soort) || opDag(st, d).length) continue;
      if (p.soort === 'test' && !st.basis) st.basis = basisNa(d);
      if (p.reden === 'terug') st.terug = false;
      st.sessies.push({ id: 'straks', datum: d, soort: p.soort, half: p.half, kracht: {}, routes: [], over: [] });
    }
    return uit;
  }
  // Je telefoon ligt in je tas, dus invullen schiet er weleens bij in. Is de vorige training niet ingevuld, dan vraagt Steil er
  // de dagen erna naar. Zei je dat je niet ging, dan niet meer.
  function vergeten(st, dag) {
    if (st.blok || st.bezig) return null;
    const laatste = klaar(st).map(s => s.datum).sort().pop() || '';
    for (let i = 1; i <= 3; i++) {
      const d = plus(dag, -i); if (d <= laatste || d < (st.basis || st.start) || (st.dagen[d] || {}).keuze === 'niet') return null;
      const p = plan(st, d); if (['test', 'vol', 'kort', 'thuis'].includes(p.soort)) return { dag: d, plan: p };
    }
    return null;
  }

  // ---- onderdelen van een training
  const check = st => (st.klacht ? { kleur: 'oranje', waar: st.klacht.waar || [] } : { kleur: 'groen' });
  // Een training is een paar blokken, in de volgorde waarin je ze doet: eerst klimmen, dan kracht.
  // Doe je rustig aan (rustweek, net terug, iets gevoelig), dan valt het moeilijke klimmen weg. In week 13 is je eindproject het moeilijke werk
  function blokken(st, soort, o = {}) {
    const c = o.check || check(st), eerste = !klaar(st).some(s => s.soort === 'test'), rustig = o.half || c.kleur === 'oranje', duw = st.dipstation === false ? 'push' : 'dip';
    const last = (...plekken) => c.kleur === 'oranje' && plekken.some(p => (c.waar || []).includes(p));
    const pullUit = last('vingers', 'ellebogen', 'schouders'), duwUit = last('schouders'), beenUit = last('benen');
    const extra = pushErbij(st.kracht.dip, { soort, half: o.half }) && duw === 'dip' ? ['pushextra'] : [];
    const thuis = (o.open && o.open.length ? o.open : ['dip', 'split']).map(x => (x === 'dip' ? 'push' : x));
    const l = {
      test: [['warm', 'warm', ...(eerste ? ['vallen'] : [])], ['pulltest', 'pullmax'], ['klimtest', 'klimtest'], ['krachttest', 'dipmax', 'splittest']],
      vol: [['warm', 'warm'], ['techniek', 'techniek'], ...(rustig || o.week === WEKEN ? [] : [['hard', 'hard']]), ['kracht', 'pull', duw, ...extra, 'split']],
      kort: [['warm', 'warm'], ['vrij', 'vrij'], ['kracht', duw, 'split']],
      lol: [['warm', 'warm'], ['vrij', 'vrij'], ['kracht', ...(o.open || []).map(x => (x === 'dip' ? duw : x))]],
      thuis: [['warm', 'warmthuis'], ['kracht', 'pull', 'push', 'split']],
      krachtthuis: [['warm', 'warmthuis'], ['kracht', ...thuis]],
    }[soort] || [];
    return l.map(([id, ...delen]) => ({ id, delen: delen.filter(x => !(pullUit && (x === 'pull' || x === 'pullmax')) && !(duwUit && ['dip', 'push', 'pushextra', 'dipmax'].includes(x)) && !(beenUit && ['split', 'splittest', 'vallen'].includes(x))) })).filter(b => b.delen.length);
  }
  // Op welke wanden probeer je iets moeilijks? Week 1 tot en met 4 één overhang en één rechte wand of slab, want daar leer je
  // nauwkeurig staan. Je begint op de rechte wand, als je nog fris bent. Daarna drie van de vier routes in een week op een overhang.
  const VOETENWEKEN = 4;
  // Weet Steil wat je zwakste type is, dan is de eerste route elke training van dat type. De tweede blijft een overhang
  const wanden = (week, dag, zwak) => {
    const zo = weekdag(dag) === ZO, gewoon = week <= VOETENWEKEN ? [zo ? 'slab' : 'recht', 'steil'] : zo ? [week % 2 ? 'recht' : 'slab', 'steil'] : ['steil', 'steil'];
    return !zwak ? gewoon : [zwak, zwak !== 'steil' ? 'steil' : gewoon.find(w => w !== 'steil') || 'steil'];
  };

  // ---- het cijfer bij een route. Het is een houvast bij het kiezen, geen doel.
  // Op een testdag klim je steeds drie routes met hetzelfde cijfer en tel je je pogingen: 1, 2, 3 (of meer) of 0 (niet gehaald).
  // Lukken ze alle drie in één keer, dan pak je de volgende keer een cijfer hoger
  const TESTWANDEN = ['recht', 'steil', 'slab'];
  const cijferNaTest = (n, pogingen) => (TESTWANDEN.every(w => pogingen[w] === 1) ? klem(n + 1, 1, 10) : n);
  function niveauUitTest(tellingen) { // { niveau: { ja, nee } }, van testdagen waarop je nog per route telde
    const n = Object.keys(tellingen).map(Number).sort((a, b) => b - a);
    return n.find(x => tellingen[x].ja >= 2) || n.find(x => tellingen[x].ja >= 1) || 1;
  }

  // ---- per type boulder: hoe ver kom je?
  const TYPES = ['recht', 'steil', 'slab', 'dyn'];
  // alles wat je haalde waarvan het type bekend is: wat je noteerde, en de routes van je testdagen
  const behaald = st => klaar(st).flatMap(s => [...(s.gehaald || []).map(x => ({ t: x.t, c: x.c, dag: s.datum })), ...(s.test && s.test.wanden ? TESTWANDEN.filter(w => s.test.wanden[w]).map(w => ({ t: w, c: s.test.cijfer, dag: s.datum })) : [])]);
  // Het sterkste type eerst: het hoogste cijfer dat je haalde, en bij hetzelfde cijfer wat je vaker haalde.
  // Pogingen zeggen hier weinig, want je kiest zelf routes die net niet lukken
  function types(st) {
    const l = behaald(st), rij = TYPES.map(t => { const x = l.filter(y => y.t === t), top = Math.max(0, ...x.map(y => y.c)); return { t, aantal: x.length, top, keer: x.filter(y => y.c === top).length }; });
    return rij.sort((a, b) => b.top - a.top || b.keer - a.keer || TYPES.indexOf(a.t) - TYPES.indexOf(b.t));
  }
  // pas vergelijken als het iets zegt: van elk type minstens drie routes, en een verschil in cijfer
  function vergelijk(rij) {
    const g = rij.filter(x => x.aantal >= 3), a = g[0], z = g[g.length - 1];
    return g.length > 1 && a.top > z.top ? { sterk: a.t, zwak: z.t } : null;
  }
  const zwakste = st => (vergelijk(types(st)) || {}).zwak || null;
  // welke cijfers je kunt aantikken: van een onder je laagste type tot een boven je sterkste, minstens vijf en hooguit zes
  function cijferrij(l) {
    let a = Math.max(1, Math.min(...l) - 1), b = Math.min(10, Math.max(...l) + 1);
    while (b - a < 4) { if (a > 1) a--; if (b - a < 4 && b < 10) b++; }
    return [Math.max(a, b - 5), b];
  }

  // ---- iets gevoelig of pijn. c: { kleur, waar }
  function meldKlacht(st, c, dag) {
    if (c.kleur === 'rood') { st.blok = { sinds: dag, waar: c.waar }; st.klacht = null; }
    else st.klacht = c.kleur === 'oranje' ? { waar: c.waar, sinds: (st.klacht || {}).sinds || dag } : null;
    return st;
  }

  // ---- een training afronden: geeft de nieuwe staat en wat er veranderde
  function rondAf(st0, s0) {
    const st = JSON.parse(JSON.stringify(st0)), s = JSON.parse(JSON.stringify(s0)), nieuws = [];
    s.klaar = true;
    const week = weekNr(st, s.datum);
    if (s.soort === 'test') {
      const t = s.test || {}, eerst = !st.basis;
      if (eerst) st.basis = basisNa(s.datum);
      if (t.pull != null) st.kracht.pull = eerst ? vanMax.pull(t.pull) : beste(st.kracht.pull, vanMax.pull(t.pull));
      if (t.dip != null) st.kracht.dip = eerst ? vanMax.dip(t.dip) : beste(st.kracht.dip, vanMax.dip(t.dip));
      if (t.push != null) st.kracht.push = eerst ? vanMax.push(t.push) : beste(st.kracht.push, vanMax.push(t.push));
      if (t.split) st.kracht.split = eerst ? { modus: t.split, herh: 8, kg: 0 } : beste(st.kracht.split, { modus: t.split, herh: 8, kg: 0 });
      if (t.wanden) st.klimniveau = cijferNaTest(t.cijfer, t.wanden);
      else if (t.cijfer) st.klimniveau = t.cijfer;
      else if (t.klim && Object.keys(t.klim).length) st.klimniveau = Math.max(eerst ? 1 : st.klimniveau || 1, niveauUitTest(t.klim));
      vulAan(st);
    } else if (s.kracht) {
      for (const oef of ['pull', 'dip', 'push', 'split']) {
        const u = s.kracht[oef];
        if (!u || !u.uitkomst || !st.kracht[oef]) continue;
        const vast = fase(week) === 'rust' ? 'rustweek' : s.half ? 'pauze' : s.soort === 'kort' ? 'kort' : s.check && s.check.kleur === 'oranje' ? 'oranje' : nieuweSet(oef, week) ? 'nieuwe-set' : null;
        const r = naUitkomst(oef, st.kracht[oef], u, vast);
        nieuws.push({ oef, was: st.kracht[oef], wordt: r.k, reden: r.reden });
        st.kracht[oef] = r.k;
      }
    }
    if (st.terug && klimt(s)) st.terug = false;
    if (s.na) meldKlacht(st, s.na, s.datum);
    st.sessies.push(s);
    st.sessies.sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : (a.begin || 0) - (b.begin || 0)));
    st.bezig = null;
    return { st, nieuws };
  }
  // doelen voor oefeningen die niet getest zijn, zodat er altijd iets te doen is
  function vulAan(st) {
    const k = st.kracht;
    if (!k.pull) k.pull = vanMax.pull(3);
    if (!k.dip) k.dip = vanMax.dip(st.dipPijn ? 0 : 3);
    if (!k.push) k.push = { modus: 'gewoon', herh: 10, kg: 0 };
    if (!k.split) k.split = { modus: 'stap1', herh: 8, kg: 0 };
    if (!st.klimniveau) st.klimniveau = 2;
    return st;
  }

  // ---- techniek: elk onderwerp krijgt twee weken. De eerste week op makkelijke routes, de tweede op iets moeilijkere.
  // Wat je al geoefend hebt, komt terug in je opwarmroutes. In week 12, en na week 13, is het onderwerp aan de beurt dat het minst ging
  const LESSEN = ['voeten', 'voeten', 'hangen', 'hangen', 'overhang', 'overhang', 'hoog', 'hoog', 'rust', 'vaart', 'vaart', 'minst', 'project'];
  const LESTECH = { voeten: [1, 2], hangen: [3, 4], overhang: [5, 6], hoog: [8], vaart: [11] };
  const TERUG = { 3: [1, 2], 4: [1, 2], 5: [3, 4], 6: [1, 2], 7: [5, 6], 8: [3, 4], 9: [8, 1], 10: [8, 5], 11: [6, 3], 12: [11, 4], 13: [11, 8] }; // [dinsdag, zondag]
  // eerst was er elke week een andere techniek. Zulke trainingen hebben alleen een weeknummer
  const VROEGER = ['voeten', 'voeten', 'hangen', 'hangen', 'overhang', 'overhang', 'lezen', 'hoog', 'rust', 'hiel', 'vaart', 'rustpunt', 'project'];
  const inPlan = w => Math.max(1, Math.min(WEKEN, w || 1)), lesVan = x => x.les || VROEGER[inPlan(x.week) - 1];
  const geoefend = (st, dag) => klaar(st).filter(s => s.techniek && s.techniek.hoe != null && s.datum < dag).sort((a, b) => (a.datum < b.datum ? -1 : 1));
  // nooit gedaan gaat voor, dan wat de laatste drie keer het minst goed ging, dan wat het langst geleden is. Geeft ook waarom hij het werd
  function minst(st, dag) {
    const l = geoefend(st, dag);
    const [a, b] = Object.keys(LESTECH).map(id => { const h = l.filter(s => lesVan(s.techniek) === id).slice(-3); return { id, hoe: h.length ? h.reduce((n, s) => n + s.techniek.hoe, 0) / h.length : -1, op: h.length ? h[h.length - 1].datum : '' }; })
      .sort((a, b) => a.hoe - b.hoe || (a.op < b.op ? -1 : a.op > b.op ? 1 : 0));
    return { id: a.id, om: a.hoe < 0 ? 'nieuw' : a.hoe < b.hoe ? 'minst' : 'lang' };
  }
  // vooruit: een week die nog moet komen, dan laat hij zien hoe het gaat als je alles volgt
  function les(st, week, dag, vooruit = false) {
    const na = week > WEKEN, w = na ? 12 : inPlan(week), vast = LESSEN[w - 1], kies = vast === 'minst' ? minst(st, maandag(dag)) : { id: vast }, { id } = kies, leer = LESTECH[id] || [], l = geoefend(st, dag);
    const eerder = l.filter(s => lesVan(s.techniek) === id), tweede = leer.length > 0 && (vast === 'minst' || LESSEN[w - 2] === vast);
    const kan = [...new Set([...l.map(s => lesVan(s.techniek)), ...(vooruit ? LESSEN.slice(0, w - 1) : [])].flatMap(x => LESTECH[x] || []))].filter(t => !leer.includes(t)).sort((a, b) => a - b), wil = na ? kan[klaar(st).length % kan.length] : (TERUG[w] || [])[weekdag(dag) === ZO ? 1 : 0];
    return {
      id, om: kies.om, stap: tweede && (eerder.length ? eerder[eerder.length - 1].techniek.hoe > 0 : vooruit) ? 2 : 1, // ging het nog niet, dan blijf je op makkelijke routes
      film: tweede && !na && (weekdag(dag) === ZO || TESTWEKEN.includes(w)), // de laatste training van een onderwerp: laat je filmen
      terug: !TERUG[w] || !kan.length ? null : kan.includes(wil) ? wil : kan[0],
    };
  }

  // ---- klachten en gewicht
  const oranjeTeLang = (st, dag) => !!st.klacht && verschil(st.klacht.sinds, dag) >= 14;
  function gewichtTip(st, dag) { // drie weken lang niet zwaarder geworden
    const g = st.gewicht, gem = l => l.reduce((s, x) => s + x.kg, 0) / l.length;
    const nu = g.filter(x => verschil(x.datum, dag) <= 10 && x.datum <= dag), toen = g.filter(x => { const d = verschil(x.datum, dag); return d >= 18 && d <= 35; });
    if (!nu.length || !toen.length) return false;
    if (st.tipOp && verschil(st.tipOp, dag) < 21) return false;
    return gem(nu) - gem(toen) < 0.3;
  }

  return { iso, datum, plus, verschil, weekdag, maandag, DI, WO, DO, ZO, WEKEN, TESTWEKEN, TESTWANDEN, NIVEAUS, FASEN, TRAINT, nieuw, fase, weekNr, vanMax, grens, zwaarder, lichter, beste, naOefening, naUitkomst, deed, aantalSets, pushErbij, nieuweSet, klimt, opDag, laatsteKlim, heeftKracht, gitaarles, basisNa, vooruit, vergeten, testZondag, testNodig, afgerond, rooster, gemistDinsdag, openKracht, plan, volgende, check, blokken, wanden, cijferNaTest, niveauUitTest, meldKlacht, TYPES, behaald, types, vergelijk, zwakste, cijferrij, testDuw, zetDipPijn, MUSCLE, muscle, LESSEN, LESTECH, lesVan, les, rondAf, vulAan, oranjeTeLang, gewichtTip };
})();
if (typeof module !== 'undefined') module.exports = Regels;
