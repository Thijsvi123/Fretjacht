# Steil

Trainen voor boulderen in dertien weken: klimmen, techniek en drie krachtoefeningen. De klimwand op het beginscherm wordt elke week drie graden steiler en krijgt een greep bij elke training die je doet.

Open op je telefoon: https://thijsvi123.github.io/Fretjacht/steil/ en zet hem op je beginscherm. Open hem daarna alleen via het icoon, want op een iPhone delen Safari en het icoon hun gegevens niet.

Alles wat je invult blijft op je telefoon. In deze map staat alleen de code.

## Wat hij doet

- **Vandaag** zegt wat je doet, of dat je rust hebt. Voor elke training vraagt hij hoe je vingers, ellebogen en schouders voelen.
- **Tijdens de training** loopt hij de onderdelen langs: sets tellen, een rusttimer, techniek met een thema per week en routes loggen per poging. Je kunt pauzeren en later verder.
- **Week** toont wat er gepland staat. Kan een dag niet, dan schuift de rest mee.
- **Voortgang** toont je zwaarste route, je maxima per testdag, je gewicht en een logboek.
- **Instellingen**: rusttijden, geluid, trillen, gitaarles op donderdag, dipstation, een back-up en een kopie van je laatste weken om in een chat te plakken.

## De regels

Alle regels staan in `src/regels.js`, los van het scherm.

- Dinsdag en zondag klimmen en kracht, vanaf week 6 ook donderdag voor de lol. Testdagen aan het begin en op zondag in week 4, 8 en 13. Week 9 is een rustweek met de helft.
- Alle sets gehaald: volgende keer 1 herhaling erbij, of 2 als je er nog 3 of meer over had. Was je op, dan blijft het doel gelijk.
- Bovengrens gehaald: een zwaardere stap met minder herhalingen. Twee keer op rij niet gehaald: een stap terug.
- Niveau omhoog: drie routes boven je niveau in je laatste vier klimtrainingen, en niet vaker dan eens per drie trainingen.
- Dinsdag gemist: donderdag klimmen, of thuis als je dan gitaarles hebt. Een gemiste training wordt nooit een dubbele.
- Twee weken niet geklommen: een week met de helft. Gevoelig: grote grepen op rechte wanden. Scherpe pijn of zwelling: klimmen staat uit tot je zegt dat het weer goed is, en dan begin je kort.

Het zijn vuistregels. De app kan niet zien of er iets mis is.

## Ontwikkelen

De bron staat in `src/`. `python3 steil/build.py` maakt er `index.html` en `sw.js` van. De versie is een som van de inhoud: verandert er iets, dan haalt de telefoon bij de volgende keer openen de nieuwe versie op en vraagt hij om te vernieuwen.

- `node steil/tests/regels.test.js`: de regels, met vier nagebootste klimmers die de dertien weken doorlopen (`--toon` laat hun trainingen zien)
- `python3 steil/tests/e2e.py`: de hele app op telefoonformaat, ook zonder internet en met een nieuwe versie. Heeft Playwright en Chrome nodig. `SCHEME=dark` voor de donkere modus, `SHOTS=<map>` voor schermafbeeldingen.
- `python3 steil/src/icoon.py`: tekent de iconen opnieuw

De tekeningen maakt de app zelf: `src/tekening.js` tekent het poppetje en de klimwand, `src/techniek.js` heeft per weekthema een filmpje van een paar houdingen. Het blauwe deel is waar je op let.

Het lettertype is Archivo (SIL Open Font License, zie `archivo-LICENTIE.txt`).
