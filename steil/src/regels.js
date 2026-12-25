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
    sessies: [], bezig: null, gewicht: [], dagen: {}, blok: null, terug: false, oranjeSinds: null, tipOp: null, backupOp: null,
    inst: { geluid: true, trillen: true, rust: 90, rustRoute: 150 },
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

  // ---- hoeveel sets
  const SETS = {
    pull: { wennen: 2, opbouwen: 3, doorpakken: 3 },
    dip: { wennen: 3, opbouwen: 3, doorpakken: 4 },
    push: { wennen: 3, opbouwen: 3, doorpakken: 4 },
    split: { wennen: 3, opbouwen: 3, doorpakken: 4 },
  };
  function aantalSets(oef, k, week, o = {}) {
    if (o.soort === 'kort') return 2;
    if (o.soort === 'thuis' || o.soort === 'krachtthuis') return 3;
    const f = fase(week), basis = SETS[oef][f === 'rust' ? 'opbouwen' : f === 'klaar' ? 'doorpakken' : SETS[oef][f] ? f : 'wennen'];
    const extra = oef === 'pull' && k && k.modus === 'gewoon' && k.herh <= 2 ? 1 : 0;
    if (f === 'rust' || o.half) return Math.max(1, Math.round((basis + extra) / 2));
    return basis + extra;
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
  const heeftKracht = s => ['dip', 'push', 'split'].some(o => s.kracht && s.kracht[o] && s.kracht[o].sets.length);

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
  function plan(st, dag) {
    const w = weekNr(st, dag), wd = weekdag(dag), keuze = (st.dagen[dag] || {}).keuze;
    const uit = o => Object.assign({ soort: 'rust', week: w, fase: fase(w), half: false }, o);
    if (st.blok) return uit({ soort: 'blok' });
    if (!st.basis) {
      if (dag < st.start) return uit({ soort: 'wacht' });
      if (dag === st.start || [DI, DO, ZO].includes(wd)) return uit(keuze === 'niet' ? { reden: 'kan-niet' } : { soort: 'test' });
      return uit({ soort: 'wacht' });
    }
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
    if (soort === 'test' && half === 'pauze') { soort = 'vol'; reden = 'test-later'; } // niet voluit testen in je eerste week terug
    if (keuze === 'niet') return uit({ reden: 'kan-niet', half });
    if (st.terug && ['vol', 'lol', 'test'].includes(soort)) return uit({ soort: 'kort', reden: 'terug', half });
    if (keuze && soort !== 'test') soort = keuze;
    return uit({ soort, reden, half, open: soort === 'rust' || soort === 'lol' ? openKracht(st, dag) : [] });
  }
  function volgende(st, dag, max = 21) {
    for (let i = 1; i <= max; i++) { const d = plus(dag, i), p = plan(st, d); if (['test', 'vol', 'lol', 'kort', 'thuis'].includes(p.soort)) return { dag: d, plan: p }; }
    return null;
  }

  // wat staat er op de komende dagen, als je alles doet wat gepland is? Geeft { dag: plan }.
  const TRAINT = ['test', 'vol', 'lol', 'kort', 'thuis'];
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

  // ---- onderdelen van een training
  const klacht = (check, ...plekken) => !!check && check.kleur === 'oranje' && plekken.some(p => (check.waar || []).includes(p));
  function onderdelen(st, soort, o = {}) {
    const c = o.check, eerste = !klaar(st).some(s => s.soort === 'test');
    const pullUit = klacht(c, 'vingers', 'ellebogen', 'schouders'), duwUit = klacht(c, 'schouders'), beenUit = klacht(c, 'benen');
    const duw = st.dipstation === false ? 'push' : 'dip';
    let l;
    if (soort === 'test') l = ['warm', ...(eerste ? ['vallen'] : []), 'pullmax', 'klimtest', 'dipmax', 'splittest'];
    else if (soort === 'vol') l = ['warm', 'pull', 'techniek', 'hard', duw, 'split'];
    else if (soort === 'kort') l = ['warm', 'vrij', duw, 'split'];
    else if (soort === 'lol') l = ['warm', 'vrij', ...(o.open || []).map(x => (x === 'dip' ? duw : x))];
    else if (soort === 'thuis') l = ['warmthuis', 'pull', 'push', 'split'];
    else if (soort === 'krachtthuis') l = ['warmthuis', ...(o.open || ['dip', 'split']).map(x => (x === 'dip' ? 'push' : x))];
    else l = [];
    return l.filter(x => !(pullUit && (x === 'pull' || x === 'pullmax')) && !(duwUit && ['dip', 'push', 'dipmax'].includes(x)) && !(beenUit && ['split', 'splittest', 'vallen'].includes(x)));
  }
  // De moeilijke routes, in de volgorde waarin je ze klimt. Week 1 tot en met 4: om en om een overhang en een rechte
  // wand of slab, want daar leer je nauwkeurig staan. Je begint op de rechte wand, als je nog fris bent. Daarna vooral overhang.
  const VOETENWEKEN = 4;
  const routes = (st, o = {}) => {
    const aantal = o.half ? 2 : 4, voeten = (o.week || 1) <= VOETENWEKEN;
    return { aantal, pogingen: o.half ? 3 : 5, voeten, wanden: voeten ? ['recht', 'steil', 'slab', 'steil'].slice(0, aantal) : o.half ? ['steil', 'recht'] : ['steil', 'steil', 'steil', 'recht'] };
  };
  // welke wand is nu aan de beurt? Koos je zelf een andere, dan blijft de rest van de rij staan
  function volgendeWand(wanden, gedaan) {
    const over = wanden.slice(); for (const w of gedaan) { const i = over.indexOf(w); if (i >= 0) over.splice(i, 1); }
    return over[0] || 'recht';
  }
  const zwaarNiveau = (st, check) => klem((st.klimniveau || 1) + (check && check.kleur === 'oranje' ? 0 : 1), 1, 10);
  const techniekNiveau = st => klem((st.klimniveau || 1) - 1, 1, 10);

  // ---- klimniveau
  function niveauUitTest(tellingen) { // { niveau: { ja, nee } }
    const n = Object.keys(tellingen).map(Number).sort((a, b) => b - a);
    return n.find(x => tellingen[x].ja >= 2) || n.find(x => tellingen[x].ja >= 1) || 1;
  }
  // je niveau bepalen, route voor route: twee gehaald is een niveau omhoog, twee gemist is klaar.
  // Niveau 1 telt mee, want die routes klom je bij het opwarmen. wat: 'ja', 'nee' of 'sprong' (te makkelijk)
  const niveauBegin = () => ({ n: 2, t: { 1: { ja: 2, nee: 0 } }, rij: { 1: ['ja', 'ja'] }, over: [], terug: false, klaar: false });
  function niveauStap(k0, wat) {
    const k = JSON.parse(JSON.stringify(k0)), n = k.n;
    if (wat === 'sprong') { if (n < 10) { k.over.push(n); k.n = n + 1; } return k; }
    const x = k.t[n] = k.t[n] || { ja: 0, nee: 0 };
    x[wat]++; (k.rij[n] = k.rij[n] || []).push(wat);
    if (x.ja >= 2) { if (k.terug || n >= 10) k.klaar = true; else k.n = n + 1; }
    else if (x.nee >= 2) { // sloeg je het niveau eronder over? Dan doe je dat alsnog
      const o = k.over.includes(n - 1) && !k.t[n - 1] ? n - 1 : 0;
      if (o) { k.n = o; k.terug = true; } else k.klaar = true;
    }
    return k;
  }
  // drie routes boven je niveau gehaald in de laatste vier klimtrainingen: een niveau erbij.
  // Niet binnen drie trainingen, want je vingers moeten meekomen. Een testdag telt niet mee
  function niveauVoortgang(st) {
    const nu = st.klimniveau || 1;
    const sinds = klaar(st).filter(s => s.soort === 'test' || s.niveauOp).map(s => s.datum).sort().pop() || '';
    const recent = klaar(st).filter(s => klimt(s) && s.soort !== 'test' && s.datum > sinds).slice(-4);
    return { trainingen: recent.length, hoger: recent.flatMap(s => s.routes || []).filter(r => r.gehaald && r.niveau > nu).length };
  }
  function nieuwNiveau(st) { const v = niveauVoortgang(st), nu = st.klimniveau || 1; return v.trainingen >= 3 && v.hoger >= 3 ? nu + 1 : nu; }

  // ---- een training afronden: geeft de nieuwe staat en wat er veranderde
  function rondAf(st0, s0, vandaag) {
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
      if (t.klim && Object.keys(t.klim).length) st.klimniveau = eerst ? niveauUitTest(t.klim) : Math.max(st.klimniveau || 1, niveauUitTest(t.klim));
      vulAan(st);
    } else if (s.kracht) {
      for (const oef of ['pull', 'dip', 'push', 'split']) {
        const u = s.kracht[oef];
        if (!u || !u.sets.length || !st.kracht[oef] || u.extra) continue;
        const vast = fase(week) === 'rust' ? 'rustweek' : s.half ? 'pauze' : s.soort === 'kort' ? 'kort' : s.check && s.check.kleur === 'oranje' ? 'oranje' : u.sets.length < u.aantal && u.sets.every(n => n >= st.kracht[oef].herh) ? 'gestopt' : nieuweSet(oef, week) ? 'nieuwe-set' : null;
        const r = naOefening(oef, st.kracht[oef], u.sets, u.aantal, u.reserve, vast);
        nieuws.push({ oef, was: st.kracht[oef], wordt: r.k, reden: r.reden });
        st.kracht[oef] = r.k;
      }
    }
    if (s.check) {
      if (s.check.kleur === 'oranje') st.oranjeSinds = st.oranjeSinds || s.datum;
      else if (s.check.kleur === 'groen') st.oranjeSinds = null;
    }
    if (st.terug && klimt(s)) st.terug = false;
    st.sessies.push(s);
    st.sessies.sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : (a.begin || 0) - (b.begin || 0)));
    if (klimt(s) && s.soort !== 'test') {
      const nw = nieuwNiveau(st);
      if (nw > (st.klimniveau || 1)) { st.klimniveau = nw; st.sessies.find(x => x.id === s.id).niveauOp = true; nieuws.push({ niveau: nw }); }
    }
    st.bezig = null;
    return { st, nieuws };
  }
  // doelen voor oefeningen die niet getest zijn, zodat er altijd iets te doen is
  function vulAan(st) {
    const k = st.kracht;
    if (!k.pull) k.pull = vanMax.pull(3);
    if (!k.dip) k.dip = vanMax.dip(3);
    if (!k.push) k.push = { modus: 'gewoon', herh: 10, kg: 0 };
    if (!k.split) k.split = { modus: 'stap1', herh: 8, kg: 0 };
    if (!st.klimniveau) st.klimniveau = 2;
    return st;
  }

  // ---- klachten en gewicht
  const oranjeTeLang = (st, dag) => !!st.oranjeSinds && verschil(st.oranjeSinds, dag) >= 14;
  function gewichtTip(st, dag) { // drie weken lang niet zwaarder geworden
    const g = st.gewicht, gem = l => l.reduce((s, x) => s + x.kg, 0) / l.length;
    const nu = g.filter(x => verschil(x.datum, dag) <= 10 && x.datum <= dag), toen = g.filter(x => { const d = verschil(x.datum, dag); return d >= 18 && d <= 35; });
    if (!nu.length || !toen.length) return false;
    if (st.tipOp && verschil(st.tipOp, dag) < 21) return false;
    return gem(nu) - gem(toen) < 0.3;
  }

  return { iso, datum, plus, verschil, weekdag, maandag, DI, WO, DO, ZO, WEKEN, TESTWEKEN, NIVEAUS, FASEN, nieuw, fase, weekNr, vanMax, grens, zwaarder, lichter, beste, naOefening, aantalSets, pushErbij, nieuweSet, volgendeWand, klimt, opDag, laatsteKlim, heeftKracht, gitaarles, basisNa, vooruit, testZondag, testNodig, afgerond, rooster, gemistDinsdag, openKracht, plan, volgende, onderdelen, routes, zwaarNiveau, techniekNiveau, niveauUitTest, niveauBegin, niveauStap, niveauVoortgang, nieuwNiveau, rondAf, vulAan, oranjeTeLang, gewichtTip };
})();
if (typeof module !== 'undefined') module.exports = Regels;
