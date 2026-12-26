# Steil

Beter boulderen in dertien weken: klimmen, techniek en drie krachtoefeningen, elke dinsdag en zondag. De klimwand in de app hangt elke week drie graden verder over.

Dyno, een gekko met een halsdoek, doet elke oefening voor en rust met je mee.

Open op je telefoon: https://thijsvi123.github.io/Fretjacht/steil/ en zet hem op je beginscherm. Open hem daarna alleen via het icoon, want op een iPhone delen Safari en het icoon hun gegevens niet.

Alles wat je invult blijft op je telefoon. In deze map staat alleen de code.

## Wat hij doet

- **Vandaag** zegt wat je doet, of dat je rust hebt. Een training staat er in drie gekleurde blokken: warm worden, klimmen en kracht, met links hoelang het duurt. Tik op een onderdeel en je ziet hoe het moet.
- **Tijdens de training** staat er één ding op het scherm. Het onderste kwart is de knop, zodat je hem met krijt aan je handen raakt. In je rust loopt een ring leeg. Is je rust om, dan kleurt het hele scherm groen, zodat je het van een afstand ziet. Elke tik kun je op het volgende scherm terugdraaien. Pauzeren kan ook.
- **De testdag** zoekt route voor route je niveau: twee gehaald is een niveau hoger, twee gemist is klaar.
- **Schema** toont de dertien weken als een route die steeds steiler wordt, en van elke week alle zeven dagen. Kan een dag niet, dan schuift de rest mee.
- **Voortgang** toont je klimniveau, wat je op elke testdag haalde, je gewicht en een lijst van al je trainingen.
- **Uitleg** zit bij elk onderdeel, en bij elkaar onder Schema. Daar staat ook wat je doet als er iets pijn doet.
- **Instellingen**: rusttijden, geluid, trillen, een vaste vrije donderdag om de week, dipstation, een back-up en een kopie als tekst. Na elke testdag vraagt hij zelf of je een back-up wilt bewaren.

## De regels

Alle regels staan in `src/regels.js`, los van het scherm.

- Dinsdag en zondag klimmen en kracht, vanaf week 6 ook donderdag voor de lol. Testdagen aan het begin en op zondag in week 4, 8 en 13. Week 9 is een rustweek met de helft.
- Alle sets gehaald: volgende keer 1 herhaling erbij, of 2 als je er nog 3 of meer over had. Was je op, dan blijft het doel gelijk.
- Bovengrens gehaald: een zwaardere stap met minder herhalingen. Twee keer op rij niet gehaald: een stap terug.
- Moeilijke routes: in week 1 tot en met 4 twee op een overhang en twee op een rechte wand of slab, om nauwkeurig te leren staan. Daarna drie van de vier op een overhang.
- Niveau omhoog: drie routes boven je niveau in je laatste vier klimtrainingen, en niet vaker dan eens per drie trainingen.
- Dinsdag gemist: donderdag klimmen, of thuis als je dan niet kunt. Een gemiste training wordt nooit een dubbele.
- Twee weken niet geklommen: een week met de helft. Gevoelig: grote grepen op rechte wanden. Scherpe pijn of zwelling: klimmen staat uit tot je zegt dat het weer goed is, en dan begin je kort.

Het zijn vuistregels. De app kan niet zien of er iets mis is.

## Ontwikkelen

De bron staat in `src/`. `python3 steil/build.py` maakt er `index.html` en `sw.js` van. De versie is een som van de inhoud: verandert er iets, dan haalt de telefoon bij de volgende keer openen de nieuwe versie op en vraagt hij om te vernieuwen.

- `node steil/tests/regels.test.js`: de regels, met vier nagebootste klimmers die de dertien weken doorlopen (`--toon` laat hun trainingen zien)
- `python3 steil/tests/e2e.py`: de hele app op telefoonformaat, ook zonder internet en met een nieuwe versie. Heeft Playwright en Chrome nodig. `SCHEME=dark` voor de donkere modus, `SHOTS=<map>` voor schermafbeeldingen.
- `python3 steil/src/icoon.py`: tekent de iconen opnieuw

De tekeningen maakt de app zelf, er zit geen plaatje in:

- `src/dyno.js` tekent Dyno: uit een paar punten (heup, nek, handen en voeten) rekent hij de ellebogen, knieën, kop en staart uit.
- `src/leven.js` laat hem bewegen. Houdingen lopen in elkaar over; zijn staart en halsdoek zwaaien na, hij ademt, knippert en kijkt rond.
- `src/decor.js` tekent de wand, de grepen, de mat en de stangen.
- `src/tekening.js`, `src/techniek.js` en `src/opwarm.js` hebben de filmpjes. Het deel met een blauwe rand is waar je op let.
- `src/plaatje.js` zet ze samen: de wand van deze week, het raam in je rust, de ladder op je testdag.
- `src/feest.js` heeft de confetti en de getallen die optellen.

Hoe het eruitziet staat in `src/stijl.css`. Blauw is de app zelf en de knop waarmee je verdergaat, groen is gelukt. Oranje, paars en roze horen bij warm worden, klimmen en kracht. Alles wat je kunt indrukken heeft een dikke onderrand en zakt in als je erop tikt. Staat 'verminder beweging' aan op je telefoon, dan staat alles stil.

Het lettertype is Gabarito (SIL Open Font License, zie `gabarito-LICENTIE.txt`).
