// ---------- Teksten ----------
const THEMAS = [
  { titel: 'Stille voeten', doe: 'Kijk naar je voet tot hij staat. Hoor je hem landen, dan doe je de pas over.', goed: 'Je klimt een hele route zonder dat je je voeten hoort.' },
  { titel: 'Precies op je tenen', doe: 'Zet de punt van je schoen op de tree, niet je middenvoet.', goed: 'Je kunt op je tenen draaien zonder je voet te verzetten.' },
  { titel: 'Gestrekte armen', doe: 'Hang aan gestrekte armen zodra je nadenkt of uitrust.', goed: 'Je armen buigen pas op het moment dat je beweegt.' },
  { titel: 'Heup naar de wand', doe: 'Draai de heup van je reikende arm naar de wand voordat je reikt. Zo kom je verder met minder kracht.', goed: 'De greep voelt dichterbij dan toen je er recht voor hing.' },
  { titel: 'Voeten vasthouden op steil', doe: 'Trek met je tenen aan de tree en span je buik en billen aan. Kies deze week een licht overhangende wand.', goed: 'Je voeten blijven staan terwijl je een hand verplaatst.' },
  { titel: 'Vrij been als tegengewicht', doe: 'Strek je vrije been opzij, weg van de kant waar je heen reikt. Klimmers noemen dit flaggen.', goed: 'Je draait niet meer weg van de wand.' },
  { titel: 'Route lezen', doe: 'Wijs vanaf de grond elke hand en voet aan en klim hem daarna precies zo.', goed: 'Je hoeft onderweg niet te stoppen om te zoeken.' },
  { titel: 'Hoge voeten', doe: 'Zet elke voet één tree hoger dan makkelijk voelt.', goed: 'Je duwt jezelf omhoog met je benen en je armen doen weinig.' },
  { titel: 'Rustweek', doe: 'Klim alleen makkelijke routes, met je favoriete thema.', goed: 'Je gaat fris naar huis.' },
  { titel: 'Hiel en teen', doe: 'Haak je hiel op een grote greep en bouw de druk rustig op. Voel je iets in je knieholte, haal je hiel er dan af.', goed: 'Je kunt een hand loslaten terwijl je hiel je vasthoudt.' },
  { titel: 'Vaart gebruiken', doe: 'Zet af met je benen en pak de greep op het hoogste punt van je beweging.', goed: 'Je hand landt stil op de greep.' },
  { titel: 'Rustpunten', doe: 'Zoek in elke route één plek waar je een arm kunt losschudden.', goed: 'Je ademt weer rustig voordat je verder klimt.' },
  { titel: 'Eindproject', doe: 'Kies een route die in week 1 onmogelijk leek en werk hem stukje voor stukje af.', goed: 'Elke poging kom je iets verder.' },
];
const themaNr = week => Math.max(1, Math.min(13, week || 1));
const thema = week => THEMAS[themaNr(week) - 1];

const OEFENINGEN = {
  pull: {
    naam: 'Pull-ups', een: 'pull-up', beeld: 'pull', waarvoor: 'Rug en armen',
    doe: ['Begin met gestrekte armen.', 'Trek je ellebogen naar je broekzakken tot je kin boven de stang is.', 'Zak rustig terug.'],
    zakken: { naam: 'Pull-ups, alleen zakken', beeld: 'pullzak', doe: ['Spring omhoog tot je kin boven de stang is.', 'Kom in vier tellen naar beneden.', 'Ga pas weer omhoog als je armen gestrekt zijn.'] },
    letop: 'Doe ze na het opwarmen, als je nog fris bent.',
  },
  dip: {
    naam: 'Dips', een: 'dip', beeld: 'dip', waarvoor: 'Borst en triceps',
    doe: ['Houd je schouders laag, weg van je oren.', 'Leun iets naar voren.', 'Zak tot je bovenarmen ongeveer evenwijdig aan de grond zijn en duw jezelf weer op.'],
    zakken: { naam: 'Dips, alleen zakken', beeld: 'dipzak', doe: ['Stap of spring omhoog tot je armen gestrekt zijn.', 'Zak in drie tot vijf tellen naar beneden.', 'Zet je voeten neer en stap weer omhoog.'] },
    letop: 'Pijn voor in je schouder? Stop en doe die dag push-ups. Gebruik vaste stangen en geen ringen.',
  },
  push: {
    naam: 'Push-ups met je voeten omhoog', een: 'push-up', beeld: 'push', waarvoor: 'Borst en triceps',
    doe: ['Zet je voeten op een bankje of stoel.', 'Houd je lichaam recht als een plank.', 'Zak tot je neus bijna de grond raakt en duw jezelf op.'],
    letop: 'Te zwaar? Zet je voeten dan lager.',
  },
  split: {
    naam: 'Split squats', een: 'split squat', beeld: 'split1', waarvoor: 'Benen en billen',
    doe: ['Zet een grote stap.', 'Zak in twee tellen recht naar beneden.', 'Druk jezelf op met je hele voorste voet.'],
    stappen: {
      stap1: { kort: 'achterste voet op de grond', beeld: 'split1' },
      stap2: { kort: 'achterste voet op een bankje', beeld: 'split2' },
      stap3: { kort: 'op een bankje, met dumbbells', beeld: 'split3' },
    },
    letop: 'Doe eerst alle herhalingen met één been en wissel dan.',
  },
};

const OPWARMEN = [
  { t: 'Twee minuten bewegen', s: 'Tot je warm bent: touwtje, trap of rondjes door de hal.' },
  { t: 'Handen en polsen', s: 'Tien keer wijd open en dicht, dan je polsen tien keer rond.' },
  { t: 'Schouders', s: 'Tien grote armcirkels per kant. Hang vijf keer aan een stang en trek alleen je schouderbladen omlaag.' },
  { t: 'Heupen en benen', s: 'Tien diepe squats, dan vijf uitvalspassen per been.' },
  { t: 'Vier heel makkelijke routes', s: 'Niveau 1, rustig en netjes.' },
];
const OPWARMEN_THUIS = [
  { t: 'Twee minuten bewegen', s: 'Tot je warm bent.' },
  { t: 'Schouders en polsen', s: 'Tien grote armcirkels per kant, dan je polsen tien keer rond.' },
  { t: 'Benen', s: 'Tien diepe squats en tien gewone push-ups.' },
];

const VALLEN = [
  { tot: 3, t: 'Vanuit stand', s: 'Ga op de mat staan, zak door je knieën en rol naar achteren op je rug.' },
  { tot: 7, t: 'Van een meter hoog', s: 'Klim twee grepen omhoog en stap achteruit van de wand.' },
  { tot: 10, t: 'Van halverwege', s: 'Alleen als het vorige goed voelde. Anders oefen je de vorige hoogte nog een keer.' },
];
const VALREGELS = ['Land op twee voeten met gebogen knieën en rol door op je rug.', 'Kruis je armen voor je borst en zet nooit een hand achter je neer.', 'Kijk voordat je begint of je landingsplek vrij is.', 'Klim naar beneden als dat kan.'];

const ETEN = {
  regels: [
    ['Eiwit', '135 tot 160 gram per dag. Meer dan 1,6 gram per kilo lichaamsgewicht levert gemiddeld geen extra spier op.'],
    ['Energie', '250 tot 300 kilocalorieën per dag meer dan je gewend bent.'],
    ['Tempo', 'Ongeveer 1 kilo per maand erbij.'],
    ['Slaap', 'Rond de acht uur.'],
  ],
  dag: [
    ['Ontbijt', '300 gram kwark, 80 gram muesli, een banaan en een handje noten'],
    ['Lunch', 'Vier boterhammen met kip, ei of kaas, en een glas melk'],
    ['Avond', 'Gewoon mee-eten, met ongeveer 150 gram vlees, vis of peulvruchten en een extra schep rijst, pasta of aardappels'],
    ['Voor het slapen', '250 gram kwark, of twee boterhammen met pindakaas en een glas melk'],
  ],
};

const STOPLICHT = {
  groen: { naam: 'Goed', wat: 'Niets, of wat stijf', doen: 'Gewoon trainen.' },
  oranje: { naam: 'Gevoelig', wat: 'Gevoelig of stijf op één plek', doen: 'Grote grepen op rechte wanden, en de oefeningen die je daar voelt vallen weg.' },
  rood: { naam: 'Niet goed', wat: 'Scherpe pijn, zwelling of een knap gevoeld', doen: 'Vandaag niet klimmen. Laat een fysiotherapeut of huisarts ernaar kijken.' },
};
const PLEKKEN = { vingers: 'Vingers', ellebogen: 'Ellebogen', schouders: 'Schouders', benen: 'Benen of enkels' };

const SOORTEN = {
  test: { naam: 'Testdag', duur: '1 uur 45', kort: 'testdag' },
  vol: { naam: 'Klimmen en kracht', duur: '1 uur 45', kort: 'klimmen en kracht' },
  lol: { naam: 'Klimmen voor de lol', duur: '60 tot 75 min', kort: 'klimmen voor de lol' },
  kort: { naam: 'Korte training', duur: '45 min', kort: 'korte training' },
  thuis: { naam: 'Kracht thuis', duur: '25 min', kort: 'kracht thuis' },
  krachtthuis: { naam: 'Kracht thuis', duur: '15 min', kort: 'kracht thuis' },
};
