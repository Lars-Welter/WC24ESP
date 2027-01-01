# Aufbau und Erweiterung

**Deutsch** · [English](TECHNICAL.en.md)

Blue World läuft ohne Bibliotheken und ohne Bauschritt. `index.html` lädt die Skripte in dieser
Reihenfolge als einfache Skripte, sie teilen sich einen Namensraum.

| Datei | Inhalt |
| --- | --- |
| `english2.js`, `english.js` | alle Texte auf Englisch und die Umschaltung der Sprache |
| `welt.js`, `welt2.js`, `welt3.js`, `welt4.js` | Welten, Waffen, Preise und der Baukasten für Teil 1 bis 4, dazu Kleidung, Reittiere und Power-ups |
| `malen.js` | Werkzeuge zum Malen: Licht und Schatten, Zwischenspeicher für Bilder, Augen, Fell, Lars |
| `landschaft.js` | die 40 Landschaften, Himmel, Boden, Höhlen, Innenräume, Luft und Fallen |
| `figuren.js`, `figuren2.js`, `figuren3.js`, `figuren4.js` | Zeichnungen: Blue Blys, Monster, Bosse, Waffen, Reittiere |
| `musik.js`, `musik2.js`, `musik3.js`, `musik4.js` | Lieder als Notentext und die Übersetzung in Töne |
| `ton.js` | Abspielen von Musik und Geräuschen, Tontest |
| `regeln2.js`, `regeln3.js`, `regeln4.js` | Regeln für Teil 2 bis 4: Schwimmen und Luft, Tore, Fallen, Power-ups, Reiten, Gegner, Bossangriffe, Laser, Aufwinde |
| `leben.js` | Falltüren, Geheimgänge, Räume, Tiere, Feen, Figuren, Diebe und Hinterhalte in allen Leveln |
| `album.js` | Karten, Schwierigkeit |
| `dorf.js` | Hasendorf, Häuser, Aufgaben, die Seite „Mehr“ |
| `minispiele.js` | Hühner fangen, Tanzen, Wettrennen |
| `zuzweit.js` | Lotte Langohr, zweite Tastatur und Gamepads |
| `bauen.js` | Level des Tages, Baukasten, Codes und Links für eigene Level |
| `launen.js` | besondere Tage, Namen und Launen der Wächter, Mutproben, die Rätseleule, mehr Sprüche |
| `zugaben.js` | Postkarten, Hebelkammern, Hasenkinder, Zwillinge, Hüte, Jahreszeiten und die Fundkiste |
| `spielarten.js` | Bossparade, Spiegelwelt, Angeln, Raubzüge und Geisterrennen |
| `begleiter.js` | Eier und Begleiter: was sie können, wie sie folgen, die Seite zum Aussuchen |
| `keller.js` | Opas endloser Keller und das Pokalregal |
| `film.js`, `film4.js` | die Filme, die Reisen zwischen den Welten und das Kino |
| `spiel.js` | Spielregeln, Eingabe, Menüs, Spielstand |
| `stil.css` | Aussehen der Menüs |

## Wie ein Level entsteht

`makeLevel(n)` baut ein Level aus Bausteinen wie `gap`, `stairs`, `axes` oder `hall`. Der Zufall ist
an die Levelnummer gebunden. Jedes Level sieht deshalb bei allen gleich aus. Wer am Baukasten etwas
ändert, ändert damit auch bestehende Level.

Gebaut werden je Welt zehn Tage, gespielt werden fünf davon. `DAYS` in `welt.js` nennt für jede Welt die drei
mittleren: Hebelkammer, Hasenkind und ein besonderer Tag. Dazu kommen immer der erste Tag und der Boss. `PATH`
enthält alle 200 Level des Weges mit ihrer inneren Nummer von 1 bis 400. Spielstände, Codes und Links benutzen die
innere Nummer, angezeigt wird `levelNo(n)`. `nextLevel(n)` liefert das nächste Level des Weges.

Ein Feld ist 32 Punkte groß, ein Level 14 Felder hoch. `g` enthält für jede Spalte die Höhe des
Bodens, `roof` die der Decke. `PIT` steht für einen Abgrund.

In Teil 2 hat jeder der zehn Tage einer Welt einen eigenen Plan (`PLAN`): draußen, drinnen, welche
Bausteine und wie lang. Tag 3 stellt zum Beispiel eine Wache mit Tor auf, Tag 7 ist dunkel, Tag 8 ist
voller Truhen.

Danach legt `addLife(L, n)` aus `leben.js` alles Lebendige darüber. Das hat einen eigenen Zufall,
deshalb bleiben Boden, Münzen und Fallen eines Levels gleich, wenn man hier etwas ändert. Geheime
Räume hängen als zusätzliche Spalten rechts hinter dem Level (`L.rooms`). `G.room` sagt, ob Lars
gerade in einem steckt.

`zugaben.js` würfelt noch einmal für sich, welches Level eine Hebelkammer, ein Hasenkind oder Zwillinge bekommt
(`planOf`). Auch das ändert am Boden nichts.

Eine Welt mit `sea: true` liegt unter Wasser. Dort übernimmt `swim` statt der Schwerkraft, und `stepAir` zählt die Luft.
Räume hinter Falltüren sind trocken (`wet()` ist dann falsch).

## Andere Spielarten

Bossparade, Raubzug, Rennen, Level des Tages und eigene Level laufen als `job`: ein Objekt mit Level (`make`),
Ausrüstung (`kit`), eigenem Schritt (`step`), Anzeige (`over`) und Ende (`end`). `play(n, job)` startet es, und
`giveBack` gibt danach die echte Ausrüstung zurück. Der Keller nutzt dazu `mode` (eigene Schwierigkeit je Stock),
`dead` (was nach der letzten Niederlage passiert) und `pal` (Begleiter erlaubt). Jeder Stock entsteht in `kelPlan` aus
einer Zufallszahl und der Nummer des Stocks; der Korb liegt unter `blue-world-keller` im `localStorage`. In der Spiegelwelt drehen sich nur Bild und Tasten um.

## Der Ablauf

Das Spiel rechnet in festen Schritten von 1/120 Sekunde (`step`) und zeichnet danach ein Bild
(`paint`). So verhält es sich auf langsamen und schnellen Geräten gleich.

## Etwas hinzufügen

**Eine Waffe:** Eintrag in `WEAPONS` anhängen und in `ARMS` zeichnen, mit der Spitze nach oben.
Neue Waffen gehören ans Ende der Liste, denn die Spielstände merken sich die Position.

**Ein besonderer Tag:** Eintrag in `QUIRKS`, Wirkung in `addQuirk` oder mit `dayIs(...)` an der passenden Stelle.
Die Level selbst ändern sich dabei nicht.

**Ein Rätsel:** Zeile in `QUIZ` mit Frage, richtiger und zwei falschen Antworten, für Deutsch und Englisch
getrennt.

**Ein Gegner:** Werte in `KIND2` (Leben, Breite, Höhe, Münzen), Verhalten in `FOE_STEP`, Zeichnung in
`FOES2`. Danach den Namen bei einer Welt unter `foes` eintragen.

Die Waffen in `WEAPONS` werden mit der Position stärker. Laden, Wechselknopf und Verbesserungen verlassen sich darauf.
`save.lift` merkt sich zu jeder verbesserten Waffe, so stark wie welche Waffe der Liste sie jetzt ist. `arm()` liefert
die Waffe mit dem passenden Schaden.

**Ein Spruch:** Kurze Rufe stehen in `CALLS`, Leveltitel in `MOTTOS_1` und `MOTTOS`, die Sätze nach dem
Sieg in `FREED`. `vary` mischt eine Liste wie einen Kartenstapel: Nichts kommt doppelt, bevor alles
einmal dran war.

**Eine Figur:** Name, Ort und Sprüche in `FOLK`, Zeichnung in `FOLK_ART`. Tiere stehen in `PETS`,
`PET_TALK` und `PET_ART`, Feen in `FAIRIES`.

**Ein Haus:** Eintrag am Ende von `HOUSES`, Zeichnung in `HOUSE_ART`.

**Ein Teil für den Baukasten:** Eintrag am Ende von `BLOCKS`. Die Position ist Teil der Levelcodes.

**Eine Zeichnung:** `part(c, name, x0, y0, x1, y1, fn)` aus `malen.js` malt ein Bild einmal, gibt ihm Licht
und Schatten und nimmt es danach aus dem Zwischenspeicher. Der Name muss alles enthalten, wovon das Bild
abhängt, zum Beispiel die Farbe. Was sich ständig bewegt, läuft durch `soft`. Beide lassen Licht und
Schatten weg, wenn `FINE` auf 0 steht. Das ist die einfache Grafik.

**Ein Film:** Die Filme stehen in `FILMS`. Jede Szene hat einen Satz (`say`), eine Mindestlänge in
Sekunden (`min`), Geräusche (`snd`) und eine Zeichnung `draw(c, t)`. `trip(w)` baut die Reise in eine
Welt, der Spruch des Bosses steht in `TAUNT`. Eine Sprechblase kommt mit `says` dazu. Sie braucht die Stelle
über dem Kopf der Figur, den Rest erledigt sie selbst.

**Ein Text:** Er steht auf Deutsch dort, wo er gebraucht wird. Die englische Fassung kommt in
`english.js` in die Liste `ENGLISH`, links Deutsch, rechts Englisch. Steht etwas Veränderliches darin,
bekommt es eine Klammer: `{n}`, `{m}` und `{k}` sind Zahlen, alle anderen sind Texte, die selbst
übersetzt werden. Fehlt ein Eintrag, erscheint der deutsche Text.

**Ein Hut:** Eintrag am Ende von `HUTS` mit Name, Satz, Preis und Zeichnung. Die Position steht im Code des Spielstands,
und mehr als 16 Hüte passen dort nicht hinein.

**Eine Hebelkammer:** Zeile in `RIDDLES`. `lev` sagt je Hebel, wo er steht und welche Gitter er öffnet. `gearNext` sucht
den Lösungsweg und liefert auch den Tipp.

**Ein Raubzug:** Zeile in `RAIDS` mit Level, Name und Satz.

**Ein Lied:** Der Notentext ist oben in `musik.js` erklärt. Jede Welt hat zwei Lieder, die sich von
Level zu Level abwechseln.

## Online stellen

Auf lerex.org steht vorn die Spielauswahl aus `startseite/`, das Spiel liegt dahinter in `spiele/blue-world/`.
`startseite/packen.sh` baut beides zusammen. Wie ein weiteres Spiel dazukommt, steht in `startseite/README.md`.

Das Spiel läuft auch allein: alle Dateien in einen Ordner auf dem Webspace laden, `docs`, `startseite` und die
beiden `README` werden dort nicht gebraucht. Die Datei `.htaccess` gilt nur für Apache. Sie leitet `www` und die frühere Adresse
`/blue-world/` auf die Hauptadresse, denn der Browser merkt sich den Spielstand je Adresse.

Bei jeder neuen Fassung in `index.html` die Zahl hinter `?v=` erhöhen. Sonst mischt ein Browser alte
und neue Dateien aus seinem Zwischenspeicher.

## Spielstand

Er liegt im `localStorage` unter `blue-world-save`. Beim Laden prüft `cleanSave` jeden Wert. Stände ohne das Feld
`cut` stammen aus der Zeit mit zehn Leveln je Welt und werden umgerechnet. Eine Kopie des alten Stands bleibt unter
`blue-world-400` liegen.

Der Code enthält Level, Münzen, Ausrüstung, Schwierigkeit, Hasendorf und die Zahl der Sterne. Er hat
16 Zeichen in Teil 1, 24 in Teil 2 und 28, sobald Teil 3, Häuser oder eine andere Schwierigkeit dazukommen, und 36 ab Teil 4 oder mit Hüten.
Verbesserte Waffen hängen dahinter, je zwei in vier weiteren Zeichen, und zählen in der Prüfsumme mit.
Ältere Codes gelten weiter. Codes seit der Kürzung haben eine andere Prüfzahl (`SHORT`), daran erkennt das Spiel,
ob die Sterne für zehn oder für fünf Level je Welt gezählt sind.
Eine Prüfsumme erkennt Tippfehler. Buchstaben, die wie Ziffern aussehen, kommen
nicht vor.

Album, Fundkiste, Geheimgänge und eigene Level stehen nicht im Code. Eigene Level liegen unter `blue-world-levels`, die besten
Rennen unter `blue-world-races`,
die Sprache unter `blue-world-lang`, die gewählte Grafik unter `blue-world-grafik`.

Der Aufruf `window.claude` betrifft nur die Fassung auf claude.ai. Überall sonst wird er übersprungen.
