# Steil

Beter boulderen in dertien weken: klimmen, techniek en drie krachtoefeningen, elke dinsdag en zondag. De klimwand in de app hangt elke week drie graden verder over.

Dyno, een gekko met een halsdoek, doet elke oefening voor.

Open op je telefoon: https://thijsvi123.github.io/Fretjacht/steil/ en zet hem op je beginscherm. Open hem daarna alleen via het icoon, want op een iPhone delen Safari en het icoon hun gegevens niet.

Alles wat je invult blijft op je telefoon. In deze map staat alleen de code.

## Wat hij doet

- **Vandaag** zegt wat je doet, of dat je rust hebt. Een training is één blad met vier blokken: opwarmen, een techniek, iets moeilijks en kracht. Alles past in één keer in beeld. Je leest het, legt je telefoon weg en gaat klimmen: geen klok, geen stappen, geen geluid. Tik op een blok voor de uitleg.
- **Route gelukt?** Dan noteer je hem in twee tikken: open het lijstje en kies het type (rechte wand, overhang, slab of dynamisch). Bij elk type staat het cijfer van je vorige route van dat type al klaar. Was het een ander cijfer, dan tik je dat eerst aan. Dyno juicht even en je klimt weer verder. Wat je noteert, vraagt hij na afloop niet meer.
- **Na afloop** tik je op Klaar en beantwoord je een paar vragen: hoe ging de techniek, lukte er iets nieuws, haalde je je sets en hoe voelen je vingers. Vergeten? Dan vraagt hij er de dagen erna één keer naar.
- **De testdag**: zoveel pull-ups en dips als je kunt, en drie routes met steeds hetzelfde cijfer. Je telt hoeveel pogingen je nodig hebt.
- **Schema** toont de dertien weken als een route die steeds steiler wordt, en van elke week alle zeven dagen. Kan een dag niet, dan schuift de rest mee.
- **Voortgang** begint met je wand: voor elke klimtraining een greep, en de kleur zegt hoe netjes je klom. Daaronder waar je goed in bent: per type route het hoogste cijfer dat je haalde, je sterkste type en het type waar het meest te winnen valt, met de technieken die daar helpen. Dan je technieken, met hoe vaak je ze oefende en hoe het de laatste keer ging, je testdagen en je trainingen. Je niveau staat onderaan, als houvast bij het kiezen van een route.
- **Op weg naar een muscle-up**: in Voortgang zie je hoe ver je pull-ups en dips zijn. Na week 13 leer je de beweging in vier stappen.
- **Uitleg** staat bij elkaar onder Schema. Daar staat ook wat je doet als er iets pijn doet.
- **Instellingen**: een vaste vrije donderdag om de week, dipstation, trillen, een back-up en een kopie als tekst. Na elke testdag vraagt hij zelf of je een back-up wilt bewaren.

## De aanpak

Klimtrainers laten beginners vooral leren bewegen: makkelijke routes een paar keer klimmen en steeds iets netter, op alle soorten wanden. Moeilijke routes horen erbij, want daar worden je vingers sterk van, maar kort en met veel rust. Vooruitgang is ook dat je minder pogingen nodig hebt. Daarom kies je routes op gevoel en niet op het cijfer.

Aan elke techniek werk je twee weken, want een beweging blijft pas zitten als je hem vaak herhaalt. De eerste week klim je makkelijke routes, de tweede iets moeilijkere, en dan denk je er ook bij je moeilijke routes aan. Wat je al geoefend hebt, komt terug in de vier routes van je opwarming. De laatste training van een techniek film je één poging. Elke route lees je eerst vanaf de grond, vanaf de eerste training.

## De regels

Alle regels staan in `src/regels.js`, los van het scherm.

- Dinsdag en zondag klimmen en kracht, vanaf week 6 ook donderdag voor de lol. Testdagen aan het begin en op zondag in week 4, 8 en 13. Week 9 is een rustweek: niets moeilijks en de helft van de sets.
- Eerst klimmen, dan kracht. Een half uur techniek, 20 minuten iets moeilijks.
- Techniek: voetenwerk (week 1 en 2), hangen en draaien (3 en 4), vast op een overhang (5 en 6), hoge voeten (7 en 8), rust (9), vaart gebruiken (10 en 11), wat tot dan toe het minst ging (12) en je eindproject (13). De tweede week worden de routes iets moeilijker, als het de vorige keer minstens soms lukte. Na een pauze of met iets gevoeligs blijft het makkelijk.
- Vanaf week 3 herhaal je in je opwarming elke training een techniek die je eerder oefende. Hiel als haak en rustpunten zijn extraatjes voor de donderdag.
- Kracht: haalde je alles, dan komt er de volgende keer 1 herhaling bij, en 2 als het makkelijk ging. Bovengrens gehaald: een zwaardere stap met minder herhalingen. Twee keer op rij niet alles gehaald: een stap terug.
- Je sterkste en zwakste type: het hoogste cijfer telt, en bij hetzelfde cijfer wat je vaker haalde. Pas bij minstens drie routes van twee types volgt er een oordeel. De drie routes van een testdag tellen mee.
- Iets moeilijks: in week 1 tot en met 4 één overhang en één rechte wand of slab, om nauwkeurig te leren staan. Daarna drie van de vier op een overhang. Weet Steil wat je zwakste type is, dan begin je daar elke training mee en is de tweede route een overhang. Haal je de andere types in, dan verandert het vanzelf mee. In week 13 is je eindproject het moeilijke werk.
- Het cijfer op een testdag gaat pas omhoog als je alle drie de routes in één keer haalt. Je kunt het zelf aanpassen.
- Doet opdrukken bij dips pijn, dan ga je alleen omlaag en test je push-ups. Gaat het weer, dan begin je met 2 dips per set.
- Een muscle-up begint bij 10 pull-ups en 8 dips achter elkaar, zonder pijn. Dat is een vuistregel: bronnen noemen 8 tot 15 pull-ups en 5 tot 15 dips.
- Dinsdag gemist: donderdag klimmen, of thuis als je dan niet kunt. Een gemiste training wordt nooit een dubbele.
- Twee weken niet geklommen: eerst een rustige week. Gevoelig: alleen grote grepen op een rechte wand, tot je zegt dat het weer goed is. Scherpe pijn of zwelling: klimmen staat uit, en daarna begin je kort.

Het zijn vuistregels. De app kan niet zien of er iets mis is.

## Ontwikkelen

De bron staat in `src/`. `python3 steil/build.py` maakt er `index.html` en `sw.js` van. De versie is een som van de inhoud: verandert er iets, dan haalt de telefoon bij de volgende keer openen de nieuwe versie op en vraagt hij om te vernieuwen.

- `src/app.js` heeft Vandaag, `src/training.js` het noteren en de vragen na afloop en `src/rest.js` Schema, Voortgang en de instellingen.
- `node steil/tests/regels.test.js`: de regels, met vier nagebootste klimmers die de dertien weken doorlopen (`--toon` laat hun trainingen zien)
- `python3 steil/tests/e2e.py`: de hele app op telefoonformaat, ook zonder internet en met een nieuwe versie. Heeft Playwright en Chrome nodig. `SCHEME=dark` voor de donkere modus, `SHOTS=<map>` voor schermafbeeldingen.
- `python3 steil/src/icoon.py`: tekent de iconen opnieuw

De tekeningen maakt de app zelf, er zit geen plaatje in:

- `src/dyno.js` tekent Dyno: uit een paar punten (heup, nek, handen en voeten) rekent hij de ellebogen, knieën, kop en staart uit.
- `src/leven.js` laat hem bewegen. Houdingen lopen in elkaar over; zijn staart en halsdoek zwaaien na, hij ademt, knippert en kijkt rond.
- `src/decor.js` tekent de wand, de grepen, de mat en de stangen.
- `src/tekening.js`, `src/techniek.js` en `src/opwarm.js` hebben de filmpjes. Het deel met een blauwe rand is waar je op let.
- `src/plaatje.js` zet ze samen: de wand van deze week, de mat op een rustdag en je eigen wand met grepen.
- `src/feest.js` heeft de confetti.

Hoe het eruitziet staat in `src/stijl.css`. Blauw is de app zelf en de knop waarmee je verdergaat, groen is gelukt. Oranje, paars, blauw en roze horen bij opwarmen, techniek, iets moeilijks en kracht. Alles wat je kunt indrukken heeft een dikke onderrand en zakt in als je erop tikt. Staat 'verminder beweging' aan op je telefoon, dan staat alles stil.

Het lettertype is Gabarito (SIL Open Font License, zie `gabarito-LICENTIE.txt`).
