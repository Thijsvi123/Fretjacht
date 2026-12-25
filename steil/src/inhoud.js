// ---------- Teksten ----------
// Vaste woorden: set, keer, niveau, moeilijk, gehaald, nog niet, techniek, schema, pijn, overhang.
// 'goed' sluit aan op "Goed als".
const THEMAS = [
  { titel: 'Stille voeten', doe: 'Kijk naar je voet tot hij staat. Hoor je hem landen? Doe de pas over.', goed: 'je een hele route klimt zonder je voeten te horen.' },
  { titel: 'Precies op je tenen', doe: 'Zet de punt van je schoen op de tree, niet je middenvoet.', goed: 'je op je tenen kunt draaien zonder je voet te verzetten.' },
  { titel: 'Gestrekte armen', doe: 'Hang aan gestrekte armen zodra je nadenkt of uitrust.', goed: 'je armen pas buigen als je beweegt.' },
  { titel: 'Heup naar de wand', doe: 'Pak je iets met rechts? Draai eerst je rechterheup naar de wand. En andersom.', extra: 'Zo kom je verder met minder kracht.', goed: 'de greep dichterbij lijkt dan toen je er recht voor hing.' },
  { titel: 'Voeten vast op een overhang', doe: 'Trek met je tenen aan de tree en span je buik en billen aan.', goed: 'je voeten blijven staan terwijl je een hand verplaatst.' },
  { titel: 'Been als tegengewicht', doe: 'Moet je ver naar rechts? Strek je linkerbeen naar links. En andersom.', extra: 'Klimmers noemen dit flaggen.', goed: 'je niet meer wegdraait van de wand.' },
  { titel: 'Route lezen', doe: 'Wijs vanaf de grond aan waar elke hand en voet komt. Klim daarna precies zo.', goed: 'je onderweg niet hoeft te stoppen om te zoeken.' },
  { titel: 'Hoge voeten', doe: 'Zet elke voet één tree hoger dan makkelijk voelt.', goed: 'je benen het werk doen en je armen weinig.' },
  { titel: 'Rustweek', doe: 'Klim alleen makkelijke routes. Kies zelf een techniek die je leuk vindt.', goed: 'je fris naar huis gaat.' },
  { titel: 'Hiel als haak', doe: 'Haak je hiel op een grote greep en trek rustig steeds iets harder.', letop: 'Voel je iets in je knieholte? Haal je hiel eraf.', goed: 'je een hand kunt loslaten terwijl je hiel je vasthoudt.' },
  { titel: 'Vaart gebruiken', doe: 'Zet af met je benen en pak de greep als je op je hoogst bent.', goed: 'je hand stil op de greep landt.' },
  { titel: 'Rustpunten', doe: 'Zoek in elke route één plek waar je een arm kunt losschudden.', goed: 'je weer rustig ademt voordat je verder klimt.' },
  { titel: 'Eindproject', doe: 'Kies een route die in week 1 onmogelijk leek. Oefen hem stukje voor stukje.', goed: 'je elke poging iets verder komt.' },
];
const themaNr = week => Math.max(1, Math.min(13, week || 1));
const thema = week => THEMAS[themaNr(week) - 1];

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
  ['makkelijk', '4 routes', 'van niveau 1', 'Makkelijke routes', 'Klim vier heel makkelijke routes, rustig en netjes. Niveau 1 is het cijfer 1 bij de route.'],
];
const OPWARMEN_THUIS = [
  ['touw', '2 minuten', 'bewegen', 'Warm worden', 'Tot je het warm hebt.'],
  ['armen', '10 per arm', 'grote rondjes', 'Armen', 'Maak grote, rustige rondjes met een gestrekte arm.'],
  ['polsen', '10 keer', 'polsen rond', 'Polsen', 'Draai rustige rondjes met je vuisten.'],
  ['squat', '10 keer', 'diep zakken', 'Benen', 'Zak diep door je knieën en kom rustig omhoog.'],
  ['push', '10 keer', 'push-ups', 'Push-ups', 'Gewone push-ups, met je voeten op de grond.'],
];

const VALLEN = [
  { keer: 3, t: 'Val 3 keer vanuit stand', s: 'Ga op de mat staan. Zak door je knieën en rol door op je rug.' },
  { keer: 4, t: 'Val 4 keer van een meter hoog', s: 'Klim twee grepen omhoog. Kijk of de mat vrij is en stap achteruit van de wand.' },
  { keer: 3, t: 'Val 3 keer van halverwege', s: 'Alleen als vallen van een meter goed voelde. Anders oefen je dat nog een keer.' },
];
const VALREGELS = ['Land op twee voeten met gebogen knieën en rol door op je rug.', 'Kruis je armen voor je borst en zet nooit een hand achter je neer.', 'Kijk voordat je begint of je landingsplek vrij is.', 'Klim naar beneden als dat kan.'];

// ---- getallen en sets
const inWoord = n => ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht'][n] || String(n);
const getal = n => String(Math.round(n * 10) / 10).replace('.', ',');
const setsKort = (k, n) => (n > 1 ? `${n} sets van ${k.herh}` : `${k.herh} keer`);
// wat er nog bij hoort: alleen omlaag, kilo's, per been
const setsBij = (oef, k) => (oef === 'split' ? (k.modus === 'stap3' ? `${getal(k.kg)} kilo per hand` : '') : k.modus === 'zakken' ? 'alleen omlaag' : k.kg ? `met ${getal(k.kg)} kilo extra` : '');
const setsUitleg = (k, n, oef) => (n > 1 ? `Doe er ${k.herh}${oef === 'split' ? ' per been' : ''}, rust even, en dat ${inWoord(n)} keer.` : `Eén keer ${k.herh} achter elkaar${oef === 'split' ? ' per been' : ''}.`);
// er valt een set af, maar je doet er per set meer: anders lijkt 2 sets van 3 een fout
const setMinder = (was, nWas, wordt, nWordt) => (nWordt < nWas && wordt.herh > was.herh ? `Een set minder, maar per set ${inWoord(wordt.herh - was.herh)} meer.` : '');

// ---- je niveau. t is de telling van de testdag: { 3: { ja: 1, nee: 2 } }
const niveauKop = n => (n >= 10 ? 'Je haalt niveau 10.' : `Je haalt niveau ${n} en gaat ${n + 1} oefenen.`);
function niveauWaarom(t, n) {
  const ja = x => (t && t[x] ? t[x].ja : 0);
  if (!ja(n)) return 'Voelt dat niet goed, kies dan zelf een ander niveau.';
  if (ja(n) < 2) return `Van ${n} haalde je er één. Daar begin je.`;
  return `Je niveau is het hoogste cijfer waarvan je er twee haalt.${ja(n + 1) ? ` Van ${n + 1} lukte er al ${inWoord(ja(n + 1))}.` : ''}`;
}
// ---- einde van een training: een feit in plaats van een schouderklop
function eindKop(gehaald, totaal) {
  if (!totaal) return ['Kracht gedaan', ''];
  if (!gehaald) return [`${totaal} ${totaal === 1 ? 'route' : 'routes'} geprobeerd`, 'Nog geen gehaald. Dat hoort erbij: ze zijn een niveau hoger dan jij klimt.'];
  if (gehaald === totaal) return [`${totaal} ${totaal === 1 ? 'route' : 'routes'} gehaald`, ''];
  return [`${gehaald} van ${totaal} routes gehaald`, 'Precies goed. Ze horen moeilijk te zijn.'];
}
const TIPS = ['Kijk eerst waar je handen en voeten komen.', 'Bedenk wat er misging en verander één ding.', 'Zet je voeten eens anders neer.', 'Kijk nog eens vanaf de grond waar je kunt rusten.', 'Dit is je laatste poging, daarna kies je een andere route.'];

// welke wanden kies je? r komt uit Regels.routes
function wandenZin(r) {
  const steil = r.wanden.filter(w => w === 'steil').length, rest = r.aantal - steil;
  return `${['Nul', 'Eén', 'Twee', 'Drie', 'Vier'][steil]} op een overhang met grote grepen, ${inWoord(rest)} op een rechte wand${r.wanden.includes('slab') ? ' of slab' : ''}.${r.voeten ? ' Let daar vooral op je voeten.' : ''}`;
}

const eiwit = kg => [1.6, 1.9].map(f => Math.round(f * kg / 5) * 5); // gram per dag
const ETEN_DAG = [
  ['Ontbijt', '300 gram kwark, 80 gram muesli, een banaan en een handje noten'],
  ['Lunch', 'Vier boterhammen met kip, ei of kaas, en een glas melk'],
  ['Avond', 'Gewoon mee-eten, met ongeveer 150 gram vlees, vis of peulvruchten en een extra schep rijst, pasta of aardappels'],
  ['Voor het slapen', '250 gram kwark, of twee boterhammen met pindakaas en een glas melk'],
];

const STOPLICHT = {
  groen: { naam: 'Goed', wat: 'Geen last, of wat spierpijn', kop: 'Train gewoon door', doen: [] },
  oranje: { naam: 'Gevoelig', wat: 'Gevoelig of stijf op één plek', kop: 'Doe rustig aan', doen: ['Alleen grote grepen op een rechte wand. Sla oefeningen over die je op die plek voelt.', 'Wordt het erger? Stop.', 'Na twee rustige weken niet weg? Ga naar een fysiotherapeut.'], nu: 'Vandaag alleen grote grepen op een rechte wand. Oefeningen voor die plek vallen weg. Wordt het erger? Stop.' },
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

const GEHAALD = 'Gehaald is: twee handen op de bovenste greep.';
const NIVEAU_UITLEG = ['Het niveau is het cijfer bij de route. 1 is het makkelijkst, 10 het moeilijkst.', 'Zie je alleen kleuren? Op een bord in de hal staat welke kleur bij welk niveau hoort.'];
