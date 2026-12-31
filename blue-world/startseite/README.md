# Die Spielauswahl auf lerex.org

Eine schlichte Liste, getrennt nach Spielen und Programmen. Eine Rubrik ohne Einträge erscheint nicht.

```
index.html, projekte.js, bilder/, icon.png             die Auswahl
spiele/blue-world/                                     Blue World
spiele/strich-und-tor/                                 Strich und Tor, liegt im Repository Games
spiele/tierhof/                                        Mein Tierhof, liegt im Repository Games
spiele/friseursalon/                                   Friseursalon, liegt im Repository Games
spiele/<name>/                                         weitere Spiele
programme/<name>/                                      Programme
```

## Etwas Neues dazustellen

1. Das neue Spiel als fertigen Ordner mit eigener `index.html` nach `spiele/<name>/` legen, ein Programm nach
   `programme/<name>/`. Kleinbuchstaben und Bindestriche, keine Umlaute.
2. Ein Bild, am besten 1200 x 620, nach `bilder/` legen.
3. In `projekte.js` einen Eintrag ergänzen. Was hineingehört, steht dort oben.
4. In `index.html` die Zahl hinter `projekte.js?v=` um eins erhöhen.

Alle Spiele teilen sich den Speicher des Browsers. Jedes braucht deshalb einen eigenen Namen für seinen
Spielstand, zum Beispiel `mein-spiel-save`. `blue-world`, `strich-und-tor`, `tierhof-save` und `friseursalon` sind vergeben.

Steht der Fortschritt unter `lerex:<ordnername>` im `localStorage`, zeigt ihn die Auswahl auf dem Knopf.

`packen.sh <ziel>` baut die Auswahl und Blue World in einen leeren Ordner. Andere Spiele packt er nicht mit, ihre Ordner auf
lerex.org bleiben beim Hochladen einfach liegen.
