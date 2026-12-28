// ---------- Teksten ----------
// Vaste woorden: set, keer, moeilijk, gehaald, nog niet, techniek, schema, pijn, overhang, poging.
// De losse technieken. t1 tot en met t12 in techniek.js zijn de films erbij. let: het ene ding waar je op let. 'goed' sluit aan op "Goed als", 'vraag' krijg je na afloop.
// klim: hoe je iets oefent, staat er niets dan geldt OEFEN
const OEFEN = 'Klim twee makkelijke routes een paar keer, steeds iets netter.';
const TECHNIEK = {
  1: { titel: 'Stille voeten', let: 'Kijk naar je voet tot hij staat.', doe: 'Kijk naar je voet tot hij staat. Hoor je hem landen? Doe de pas over.', goed: 'je een hele route klimt zonder je voeten te horen.' },
  2: { titel: 'Precies op je tenen', let: 'Sta op de punt van je schoen.', doe: 'Zet de punt van je schoen op de tree, niet je middenvoet.', goed: 'je op je tenen kunt draaien zonder je voet te verzetten.' },
  3: { titel: 'Gestrekte armen', let: 'Hang aan gestrekte armen.', doe: 'Hang aan gestrekte armen zodra je nadenkt of uitrust.', goed: 'je armen pas buigen als je beweegt.' },
  4: { titel: 'Heup naar de wand', let: 'Draai eerst je heup naar de wand.', doe: 'Pak je iets met rechts? Draai eerst je rechterheup naar de wand. En andersom.', extra: 'Zo kom je verder met minder kracht.', goed: 'de greep dichterbij lijkt dan toen je er recht voor hing.' },
  5: { titel: 'Voeten vast op een overhang', kort: 'voeten die blijven staan', let: 'Trek met je tenen aan de tree.', doe: 'Trek met je tenen aan de tree en span je buik en billen aan.', goed: 'je voeten blijven staan terwijl je een hand verplaatst.' },
  6: { titel: 'Been als tegengewicht', let: 'Ver opzij? Strek je andere been.', doe: 'Moet je ver naar rechts? Strek je linkerbeen naar links. En andersom.', extra: 'Klimmers noemen dit flaggen.', goed: 'je niet meer wegdraait van de wand.' },
  7: { titel: 'Route lezen', let: 'Wijs eerst elke hand en voet aan.', doe: 'Wijs vanaf de grond aan waar elke hand en voet komt. Klim daarna precies zo.', goed: 'je onderweg niet hoeft te stoppen om te zoeken.' },
  8: { titel: 'Hoge voeten', let: 'Zet elke voet één tree hoger.', doe: 'Zet elke voet één tree hoger dan makkelijk voelt.', goed: 'je benen het werk doen en je armen weinig.' },
  10: { titel: 'Hiel als haak', let: 'Haak je hiel op een grote greep.', doe: 'Haak je hiel op een grote greep en trek rustig steeds iets harder.', letop: 'Voel je iets in je knieholte? Haal je hiel eraf.', goed: 'je een hand kunt loslaten terwijl je hiel je vasthoudt.' },
  11: { titel: 'Vaart gebruiken', let: 'Zet af met je benen.', doe: 'Zet af met je benen en pak de greep als je op je hoogst bent.', goed: 'je hand stil op de greep landt.' },
  12: { titel: 'Rustpunten', let: 'Zoek in elke route één rustplek.', doe: 'Zoek in elke route één plek waar je een arm kunt losschudden.', goed: 'je weer rustig ademt voordat je verder klimt.' },
};
// Waar je twee weken aan werkt: één of twee technieken die bij elkaar horen (tech). kort: wat het is, in één zin.
// een: bij twee technieken let je de eerste week per route op één ding. mee: waar je bij iets moeilijks ook aan denkt
const LES = {
  voeten: { titel: 'Voetenwerk', tech: [1, 2], kort: 'Stille voeten, precies op je tenen.', let: 'Zet je voet stil neer, op je tenen.', een: 'Bij de eerste route let je op stille voeten, bij de tweede op je tenen.', mee: 'stille voeten', goed: 'je een hele route klimt zonder je voeten te horen.', vraag: 'Zette je je voeten stil en precies neer?' },
  hangen: { titel: 'Hangen en draaien', tech: [3, 4], kort: 'Gestrekte armen, en je heup naar de wand.', let: 'Armen gestrekt, heup naar de wand.', een: 'Bij de eerste route let je op gestrekte armen, bij de tweede op je heup.', mee: 'gestrekte armen', goed: 'je pas trekt als je heup al naar de wand staat.', vraag: 'Klom je met gestrekte armen en je heup naar de wand?' },
  overhang: { titel: 'Vast op een overhang', tech: [5, 6], waar: ' op een overhang', kort: 'Voeten die blijven staan, en je been als tegengewicht.', let: 'Voeten vast, vrije been gestrekt.', een: 'Bij de eerste route let je op je voeten, bij de tweede op je vrije been.', mee: 'vaste voeten', goed: 'je voeten blijven staan en je niet wegdraait.', vraag: 'Bleven je voeten staan?' },
  hoog: { titel: 'Hoge voeten', tech: [8], mee: 'hoge voeten', vraag: 'Deden je benen het meeste werk?' },
  vaart: { titel: 'Vaart gebruiken', tech: [11], mee: 'je afzet', vraag: 'Landde je hand stil op de greep?' },
  minst: { titel: 'Nog een keer', beeld: 't6', klim: 'De techniek die tot dan toe het minst goed ging.', let: 'Steil kiest hem voor je.', kort: 'De techniek die tot dan toe het minst goed ging. Steil kiest hem voor je.' },
  rust: { titel: 'Rustweek', kaart: 'Rustig klimmen', beeld: 't9', klim: 'Klim rustig, alleen makkelijke routes.', let: 'Kies een techniek die je leuk vindt.', doe: 'Klim alleen makkelijke routes. Kies zelf een techniek die je leuk vindt.', goed: 'je fris naar huis gaat.', vraag: 'Ging je fris naar huis?', midden: 'Een beetje' },
  project: { titel: 'Eindproject', beeld: 't13', klim: 'Kies een route die in week 1 onmogelijk leek. Neem veel rust.', let: 'Oefen hem stukje voor stukje.', doe: 'Kies een route die in week 1 onmogelijk leek. Oefen hem stukje voor stukje.', goed: 'je elke poging iets verder komt.', vraag: 'Kwam je steeds iets verder?', midden: 'Een beetje' },
  // deze stonden eerst los in het schema
  lezen: { titel: 'Route lezen', tech: [7] }, hiel: { titel: 'Hiel als haak', tech: [10] }, rustpunt: { titel: 'Rustpunten', tech: [12] },
};
for (const L of Object.values(LES)) if (L.tech && L.tech.length === 1) for (const [k, v] of Object.entries(TECHNIEK[L.tech[0]])) if (L[k] == null) L[k] = v;
const EXTRA = [10, 12]; // voor de donderdag
const FILMEN = 'en kijk hem meteen terug. Doe je het zoals Dyno? Je telefoon kan tegen je tas staan.';

const OEFENINGEN = {
  pull: {
    naam: 'Pull-ups', beeld: 'pull', waarvoor: 'Rug en armen',
    doe: ['Begin met gestrekte armen.', 'Trek je ellebogen naar je broekzakken tot je kin boven de stang is.', 'Zak rustig terug.'],
    zakken: { naam: 'Pull-ups, alleen omlaag', beeld: 'pullzak', doe: ['Spring omhoog tot je kin boven de stang is.', 'Kom in vier tellen naar beneden.', 'Ga pas weer omhoog als je armen gestrekt zijn.'] },
    test: ['Begin met gestrekte armen.', 'Kin boven de stang.', 'Stop als het niet meer netjes gaat.', 'Nul mag ook.'],
  },
  dip: {
    naam: 'Dips', beeld: 'dip', waarvoor: 'Borst en achterkant van je armen',
    doe: ['Houd je schouders laag, weg van je oren.', 'Leun iets naar voren.', 'Zak tot je ellebogen 90 graden buigen en duw jezelf weer op.'],
    zakken: { naam: 'Dips, alleen omlaag', beeld: 'dipzak', doe: ['Stap of spring omhoog tot je armen gestrekt zijn.', 'Zak in vier tellen naar beneden.', 'Zet je voeten neer en stap weer omhoog.'] },
    letop: 'Pijn voor in je schouder? Stop en doe die dag push-ups. Gebruik vaste stangen en geen ringen.', kort: 'Pijn voor in je schouder? Stop.',
    test: ['Zak tot je ellebogen 90 graden buigen.', 'Stop als het niet meer netjes gaat.', 'Nul mag ook.'],
  },
  push: {
    naam: 'Push-ups met je voeten omhoog', beeld: 'push', waarvoor: 'Borst en achterkant van je armen',
    doe: ['Zet je voeten op een bankje of stoel.', 'Houd je lichaam recht als een plank.', 'Zak tot je neus bijna de grond raakt en duw jezelf op.'],
    letop: 'Te zwaar? Zet je voeten dan lager.',
    test: ['Zet je voeten op een bankje.', 'Stop als het niet meer netjes gaat.'],
  },
  split: {
    naam: 'Split squats', beeld: 'split1', waarvoor: 'Benen en billen',
    doe: ['Zet een grote stap.', 'Zak in twee tellen recht naar beneden.', 'Druk jezelf op met je hele voorste voet.'],
    stappen: {
      stap1: { kort: 'achterste voet op de grond', hoe: 'Makkelijk', beeld: 'split1' },
      stap2: { kort: 'achterste voet op een bankje', hoe: 'Moeilijker', beeld: 'split2' },
      stap3: { kort: 'op een bankje, met gewichten in je handen', hoe: 'Het moeilijkst', beeld: 'split3' },
    },
    letop: 'Doe eerst alles met één been, dan het andere.',
  },
};
// de weg terug als opdrukken pijn deed
const DIPTERUG = ['Zet je voeten op een krukje of gebruik een band, zodat je minder gewicht drukt.', 'Doe alleen de bovenste helft. Trek je schouders laag voordat je drukt.', 'Ga pas dieper als het ook de dag erna geen pijn doet.'];
// na week 13: de beweging van een muscle-up in stappen
const MUSCLESTAPPEN = [
  { titel: 'Hoge pull-ups', kort: 'Je borst tegen de stang', beeld: 'mhoog', doe: 'Trek snel en hoog, tot je borst de stang raakt.', hoeveel: '4 sets van 3, met veel rust.', goed: 'je borst vijf keer achter elkaar de stang raakt.' },
  { titel: 'Dips op één stang', kort: 'Drukken boven de stang', beeld: 'mdip', doe: 'Steun boven de stang, met de stang tegen je buik. Zak een stukje en druk je weer op.', hoeveel: '3 sets van 5. Begin aan een lage stang, waar je zo op kunt stappen.', goed: 'je er vijf zonder pijn doet.' },
  { titel: 'Rustig terug', kort: 'De hele beweging omlaag', beeld: 'mzak', doe: 'Stap via een kist tot boven de stang. Zak in vijf tellen, over de stang heen, tot je hangt.', hoeveel: '4 keer één, met veel rust.', goed: 'je nergens valt, ook niet als je over de stang gaat.' },
  { titel: 'Met een sprong', kort: 'Je benen helpen mee', beeld: 'mspring', doe: 'Spring van een kist, trek door en breng je borst snel over de stang.', hoeveel: '5 keer één. Zet elke week iets minder hard af.', goed: 'je bijna niet meer hoeft af te zetten. Dan probeer je hem zonder.' },
];
const kortNaam = oef => OEFENINGEN[oef].naam.replace(' met je voeten omhoog', '');

// film, groot, klein, titel en uitleg als je erop tikt
const OPWARMEN = [
  ['touw', '2 minuten', 'touwtje of trap', 'Warm worden', 'Touwtjespringen, de trap op en af, of rondjes door de hal.', 'Goed als je het warm hebt.'],
  ['handen', '10 keer', 'open en dicht', 'Handen', 'Maak een vuist. Doe je vingers daarna zo wijd mogelijk open.'],
  ['polsen', '10 keer', 'polsen rond', 'Polsen', 'Draai rustige rondjes met je vuisten.'],
  ['armen', '10 per arm', 'grote rondjes', 'Armen', 'Maak grote, rustige rondjes met een gestrekte arm.'],
  ['schouder', '5 keer', 'schouders omlaag', 'Schouders', 'Hang aan een stang met gestrekte armen. Trek alleen je schouders omlaag, weg van je oren.', 'Goed als je een stukje omhoog komt zonder je armen te buigen.'],
  ['squat', '10 keer', 'diep zakken', 'Benen', 'Zak diep door je knieën en kom rustig omhoog.'],
  ['stap', '5 per been', 'grote stap', 'Heupen', 'Zet een grote stap naar voren, zak recht omlaag en stap terug.'],
  ['makkelijk', '4 routes', 'heel makkelijk', 'Makkelijke routes', 'Klim vier heel makkelijke routes, rustig en netjes.'],
];
const OPWARMEN_THUIS = [
  ['touw', '2 minuten', 'bewegen', 'Warm worden', 'Tot je het warm hebt.'],
  ['armen', '10 per arm', 'grote rondjes', 'Armen', 'Maak grote, rustige rondjes met een gestrekte arm.'],
  ['polsen', '10 keer', 'polsen rond', 'Polsen', 'Draai rustige rondjes met je vuisten.'],
  ['squat', '10 keer', 'diep zakken', 'Benen', 'Zak diep door je knieën en kom rustig omhoog.'],
  ['push', '10 keer', 'push-ups', 'Push-ups', 'Gewone push-ups, met je voeten op de grond.'],
];

// tien keer vallen op je eerste testdag, van laag naar hoog
const VALLEN = [
  ['Drie keer vanuit stand', 'Ga op de mat staan. Zak door je knieën en rol door op je rug.'],
  ['Vier keer van een meter hoog', 'Klim twee grepen omhoog. Kijk of de mat vrij is en stap achteruit van de wand.'],
  ['Drie keer van halverwege', 'Alleen als vallen van een meter goed voelde. Anders oefen je dat nog een keer.'],
];
const VALREGELS = ['Land op twee voeten met gebogen knieën en rol door op je rug.', 'Kruis je armen voor je borst en zet nooit een hand achter je neer.', 'Kijk voordat je begint of je landingsplek vrij is.', 'Klim naar beneden als dat kan.'];

// ---- getallen en sets
const inWoord = n => ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht'][n] || String(n);
const getal = n => String(Math.round(n * 10) / 10).replace('.', ',');
const setsKort = (k, n) => (n > 1 ? `${n} sets van ${k.herh}` : `${k.herh} keer`);
// wat er nog bij hoort: alleen omlaag, kilo's, per been
const setsBij = (oef, k) => (oef === 'split' ? (k.modus === 'stap3' ? `${getal(k.kg)} kilo per hand` : '') : k.modus === 'zakken' ? 'alleen omlaag' : k.kg ? `met ${getal(k.kg)} kilo extra` : '');
// op de kaart van een training is weinig plek
const setsKlein = (oef, k) => (oef === 'split' ? (k.modus === 'stap3' ? `2 × ${getal(k.kg)} kilo` : 'per been') : k.modus === 'zakken' ? 'alleen omlaag' : k.kg ? `+${getal(k.kg)} kilo` : '');
const setsUitleg = (k, n, oef) => (n > 1 ? `Doe er ${k.herh}${oef === 'split' ? ' per been' : ''}, rust even, en dat ${inWoord(n)} keer.` : `Eén keer ${k.herh} achter elkaar${oef === 'split' ? ' per been' : ''}.`);
// er valt een set af, maar je doet er per set meer: anders lijkt 2 sets van 3 een fout
const setMinder = (was, nWas, wordt, nWordt) => (nWordt < nWas && wordt.herh > was.herh ? `Een set minder, maar per set ${inWoord(wordt.herh - was.herh)} meer.` : '');

// ---- de kaart van een blok: titel, hoelang ongeveer, wat je doet en waar je op let.
// o: { week, soort, les, wanden, zwak, oranje, eerste, cijfer, duw, vallen }
// welke twee routes. Weet Steil je zwakste type (zwak), dan staat die voorop
const tweeRoutes = ([a, b], zwak) => (a === b ? `, ${TYPE[a].op}` : zwak ? `: eerst ${TYPE[a].een}, dan ${TYPE[b].een}` : `: ${TYPE[a].een} en ${TYPE[b].een}`);
function blokTekst(id, o = {}) {
  const l = o.les || {}, t = LES[l.id] || LES.voeten, waar = t.waar || '', thuis = ['thuis', 'krachtthuis'].includes(o.soort);
  const routes = `${l.stap === 2 ? 'Twee iets moeilijkere routes' : 'Klim twee makkelijke routes'}${waar}`, oefen = o.oranje ? 'Klim rustig. Alleen grote grepen, op een rechte wand.' : t.klim || (l.stap === 2 && !waar ? `${routes}, weer een paar keer.` : waar ? `${routes}, een paar keer.` : OEFEN);
  return {
    warm: () => (thuis ? { titel: 'Opwarmen', duur: '5 min', zin: 'Tot je het warm hebt.' } : { titel: 'Opwarmen', duur: o.vallen ? '20 min' : '10 min', zin: o.vallen ? 'Vier heel makkelijke routes, en tien keer vallen.' : 'En vier heel makkelijke routes.', let: o.soort === 'kort' && t.mee ? `Denk aan ${t.mee}.` : l.terug && ['vol', 'kort', 'test'].includes(o.soort) ? `Herhaal: ${TECHNIEK[l.terug].kort || TECHNIEK[l.terug].titel.toLowerCase()}.` : '', terug: l.terug }),
    techniek: () => ({ titel: t.kaart || t.titel, duur: o.week === 13 ? 'uurtje' : 'half uur', zin: l.film && !o.oranje ? `${routes}${waar ? '' : l.stap === 2 ? ', weer een paar keer' : ' een paar keer'}. Film één poging.` : oefen, kaal: oefen, let: t.let }),
    hard: () => ({ titel: 'Iets moeilijks', duur: '20 min', zin: `Twee routes die net niet lukken${tweeRoutes(o.wanden || ['recht', 'steil'], o.zwak)}.`, let: l.stap === 2 && t.mee ? `Denk ook nu aan ${t.mee}.` : 'Neem veel rust tussendoor.', mee: l.stap === 2 && t.mee ? `Denk ook nu aan ${t.mee}.` : '' }),
    vrij: () => ({ titel: 'Klimmen', duur: o.soort === 'kort' ? '25 min' : 'uurtje', zin: o.oranje ? 'Klim rustig. Alleen grote grepen, op een rechte wand.' : 'Klim waar je zin in hebt.' }),
    kracht: () => ({ titel: 'Kracht', duur: o.soort === 'krachtthuis' ? '10 min' : o.soort === 'kort' || o.half ? 'kwartier' : thuis ? '20 min' : 'half uur' }),
    pulltest: () => ({ titel: 'Pull-ups', duur: '5 min', zin: 'Zoveel als je netjes achter elkaar kunt.' }),
    klimtest: () => (o.eerste ? { titel: 'Steeds iets moeilijker', duur: '45 min', zin: 'Klim steeds een cijfer hoger, tot het niet meer lukt.', let: 'Onthoud je hoogste cijfer.' } : { titel: `Drie routes van een ${o.cijfer}`, duur: 'half uur', zin: 'Een rechte wand, een overhang en een slab.', let: 'Tel je pogingen.' }),
    krachttest: () => ({ titel: o.duw === 'push' ? 'Push-ups en benen' : 'Dips en benen', duur: 'kwartier', zin: `Zoveel ${o.duw === 'push' ? 'push-ups' : 'dips'} als je netjes kunt. Dan split squats: welke haal je 8 keer per been?` }),
  }[id]();
}
// ---- de vragen na afloop. Links is nog niet, rechts is gelukt
const VRAAG = {
  techniek: id => ({ vraag: LES[id].vraag, kies: ['Nog niet', LES[id].midden || 'Soms', 'Ja'] }),
  hard: () => ({ vraag: 'Haalde je iets wat eerst niet lukte?', kies: ['Nog niet', 'Bijna', 'Ja'] }),
  kracht: () => ({ vraag: 'Haalde je al je sets?', kies: ['Niet alles', 'Ja', 'Makkelijk'] }),
};
const UITKOMST = { minder: 'niet alles', ja: 'gehaald', makkelijk: 'makkelijk' };
const MOEILIJKTIPS = ['Kijk eerst waar je handen en voeten komen.', 'Rust een paar minuten tussen je pogingen.', 'Verander bij elke poging één ding.', 'Na een poging of vijf kies je een andere route.'];

const eiwit = kg => [1.6, 1.9].map(f => Math.round(f * kg / 5) * 5); // gram per dag
const ETEN_DAG = [
  ['Ontbijt', '300 gram kwark, 80 gram muesli, een banaan en een handje noten'],
  ['Lunch', 'Vier boterhammen met kip, ei of kaas, en een glas melk'],
  ['Avond', 'Gewoon mee-eten, met ongeveer 150 gram vlees, vis of peulvruchten en een extra schep rijst, pasta of aardappels'],
  ['Voor het slapen', '250 gram kwark, of twee boterhammen met pindakaas en een glas melk'],
];

const STOPLICHT = {
  groen: { naam: 'Goed', wat: 'Geen last, of wat spierpijn', kop: 'Train gewoon door', doen: [] },
  oranje: { naam: 'Gevoelig', wat: 'Gevoelig of stijf op één plek', kop: 'Doe rustig aan', doen: ['Alleen grote grepen op een rechte wand. Sla oefeningen over die je op die plek voelt.', 'Wordt het erger? Stop.', 'Na twee rustige weken niet weg? Ga naar een fysiotherapeut.'], nu: 'Je klimt rustig tot het weg is: alleen grote grepen op een rechte wand. Oefeningen voor die plek vallen weg. Wordt het erger? Stop.' },
  rood: { naam: 'Niet goed', wat: 'Scherpe pijn, zwelling, of je voelde iets knappen', kop: 'Stop met klimmen', doen: ['Laat een fysiotherapeut of huisarts ernaar kijken.'], nu: 'Laat een fysiotherapeut of huisarts ernaar kijken.' },
};
const PLEKKEN = { vingers: 'Vingers', ellebogen: 'Ellebogen', schouders: 'Schouders', benen: 'Benen of enkels' };

const SOORTEN = {
  test: { naam: 'Testdag', kop: ['Testdag'], kort: 'testdag' },
  vol: { naam: 'Klimmen en kracht', kop: ['Klimmen', 'en kracht'], kort: 'klimmen en kracht' },
  lol: { naam: 'Klimmen voor de lol', kop: ['Klimmen', 'voor de lol'], kort: 'klimmen voor de lol' },
  kort: { naam: 'Korte training', kop: ['Korte', 'training'], kort: 'korte training' },
  thuis: { naam: 'Kracht thuis', kop: ['Kracht', 'thuis'], kort: 'kracht thuis' },
  krachtthuis: { naam: 'Kracht thuis', kop: ['Kracht', 'thuis'], kort: 'kracht thuis' },
};

// ---- de types boulders. tech: de technieken die er het meest helpen
const TYPE = {
  recht: { naam: 'Rechte wand', een: 'een rechte wand', op: 'op een rechte wand', zin: 'De wand staat recht omhoog.', tech: [4, 3, 12] },
  steil: { naam: 'Overhang', een: 'een overhang', op: 'op een overhang', zin: 'De wand hangt naar je toe.', tech: [5, 6, 10] },
  slab: { naam: 'Slab', een: 'een slab', op: 'op een slab', zin: 'De wand helt van je af.', tech: [1, 2, 8] },
  dyn: { naam: 'Dynamisch', een: 'een dynamische', op: 'met een sprong', zin: 'Je moet springen of vaart maken.', tech: [11, 7] },
};
const GEHAALD = 'Gehaald is: twee handen op de bovenste greep.';
const NIVEAU_UITLEG = ['Elke route heeft een cijfer. 1 is het makkelijkst, 10 het moeilijkst.', 'Zie je alleen kleuren? Op een bord in de hal staat welke kleur bij welk cijfer hoort.'];
