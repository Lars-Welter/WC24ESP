# Aufbau und Erweiterung

Blue World läuft ohne Bibliotheken und ohne Bauschritt. `index.html` lädt die Skripte in dieser
Reihenfolge als einfache Skripte, sie teilen sich einen Namensraum.

| Datei | Inhalt |
| --- | --- |
| `welt.js` | Welten 1 bis 10, Waffen, Preise und der Baukasten für Level 1 bis 100 |
| `welt2.js` | Welten 11 bis 20, neue Waffen, Kleidung, Reittiere, Power-ups und der Baukasten für Level 101 bis 200 |
| `figuren.js` | Zeichnungen: Lars, Blue Blys, Monster, Waffen, Landschaften |
| `figuren2.js` | Zeichnungen für Teil 2: Kleidung, Reittiere, Dämonen, Gebäude, Fallen |
| `musik.js`, `musik2.js` | Lieder als Notentext und die Übersetzung in Töne |
| `ton.js` | Abspielen von Musik und Geräuschen, Tontest |
| `regeln2.js` | Regeln für Teil 2: Decken, Tore, Fallen, Power-ups, Reiten, neue Gegner und Bossangriffe |
| `leben.js` | Falltüren, Geheimgänge, Räume, Tiere, Feen, Figuren, Diebe und Hinterhalte in allen Leveln |
| `spiel.js` | Spielregeln, Eingabe, Menüs, Spielstand |
| `stil.css` | Aussehen der Menüs |

## Wie ein Level entsteht

`makeLevel(n)` baut ein Level aus Bausteinen wie `gap`, `stairs`, `axes` oder `hall`. Der Zufall ist
an die Levelnummer gebunden. Level 57 sieht deshalb bei allen gleich aus. Wer am Baukasten etwas
ändert, ändert damit auch bestehende Level.

Ein Feld ist 32 Punkte groß, ein Level 14 Felder hoch. `g` enthält für jede Spalte die Höhe des
Bodens, `roof` die der Decke. `PIT` steht für einen Abgrund.

In Teil 2 hat jeder der zehn Tage einer Welt einen eigenen Plan (`PLAN`): draußen, drinnen, welche
Bausteine und wie lang. Tag 3 stellt zum Beispiel eine Wache mit Tor auf, Tag 7 ist dunkel, Tag 8 ist
voller Truhen.

Danach legt `addLife(L, n)` aus `leben.js` alles Lebendige darüber. Das hat einen eigenen Zufall,
deshalb bleiben Boden, Münzen und Fallen eines Levels gleich, wenn man hier etwas ändert. Geheime
Räume hängen als zusätzliche Spalten rechts hinter dem Level (`L.rooms`). `G.room` sagt, ob Lars
gerade in einem steckt.

## Der Ablauf

Das Spiel rechnet in festen Schritten von 1/120 Sekunde (`step`) und zeichnet danach ein Bild
(`paint`). So verhält es sich auf langsamen und schnellen Geräten gleich.

## Etwas hinzufügen

**Eine Waffe:** Eintrag in `WEAPONS` anhängen und in `ARMS` zeichnen, mit der Spitze nach oben.
Neue Waffen gehören ans Ende der Liste, denn die Spielstände merken sich die Position.

**Ein Gegner:** Werte in `KIND2` (Leben, Breite, Höhe, Münzen), Verhalten in `FOE_STEP`, Zeichnung in
`FOES2`. Danach den Namen bei einer Welt unter `foes` eintragen.

Die Waffen in `WEAPONS` werden mit der Position stärker. Laden und Wechselknopf verlassen sich darauf.

**Ein Spruch:** Kurze Rufe stehen in `CALLS`, Leveltitel in `MOTTOS_1` und `MOTTOS`, die Sätze nach dem
Sieg in `FREED`. `vary` mischt eine Liste wie einen Kartenstapel: Nichts kommt doppelt, bevor alles
einmal dran war.

**Eine Figur:** Name, Ort und Sprüche in `FOLK`, Zeichnung in `FOLK_ART`. Tiere stehen in `PETS`,
`PET_TALK` und `PET_ART`, Feen in `FAIRIES`.

**Ein Lied:** Der Notentext ist oben in `musik.js` erklärt. Jede Welt hat zwei Lieder, die sich von
Level zu Level abwechseln.

## Online stellen

Alle Dateien in einen Ordner auf dem Webspace laden, `docs` und `README.md` werden dort nicht
gebraucht. Die Datei `.htaccess` gilt nur für Apache. Sie leitet `www` und die frühere Adresse
`/blue-world/` auf die Hauptadresse, denn der Browser merkt sich den Spielstand je Adresse.

Bei jeder neuen Fassung in `index.html` die Zahl hinter `?v=` erhöhen. Sonst mischt ein Browser alte
und neue Dateien aus seinem Zwischenspeicher.

## Spielstand

Er liegt im `localStorage` unter `blue-world-save`. Beim Laden prüft `cleanSave` jeden Wert.

Der Code enthält Level, Münzen, Ausrüstung und die Zahl der Sterne. Er hat 16 Zeichen in Teil 1 und
24 Zeichen in Teil 2. Eine Prüfsumme erkennt Tippfehler. Buchstaben, die wie Ziffern aussehen, kommen
nicht vor.

Der Aufruf `window.claude` betrifft nur die Fassung auf claude.ai. Überall sonst wird er übersprungen.
