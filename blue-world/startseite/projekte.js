"use strict";
// Die Einträge auf lerex.org. Ein neues Spiel oder Programm braucht nur einen neuen Eintrag hier:
//
//   ordner:   Ordner auf dem Webspace, zum Beispiel "spiele/mein-spiel/" oder "programme/mein-programm/"
//   name:     Überschrift des Eintrags
//   art:      "Spiel" oder "Programm"
//   text:     ein, zwei Sätze. en: dasselbe auf Englisch
//   bild:     Bild im Ordner "bilder", am besten 1200 x 620
//   stand:    (freiwillig) Name, unter dem das Programm im Browser seinen Stand sichert
//
// Schreibt ein Spiel seinen Fortschritt nach localStorage unter "lerex:" + Ordnername, zum Beispiel
// "lerex:blue-world" = "Level 37", steht er mit auf dem Knopf.
const PROJEKTE = [
	{
		ordner: "spiele/blue-world/", name: "Blue World", art: "Spiel", bild: "blue-world.jpg", stand: "blue-world-save",
		text: "Jump-and-Run mit 200 Leveln. Lars kämpft gegen Flamm Grudo, sammelt Münzen, kauft Waffen und baut ein Dorf auf.",
		en: "A platform game with 200 levels. Lars fights Flamm Grudo, collects coins, buys weapons and builds a village.",
	},
	{
		ordner: "spiele/strich-und-tor/", name: "Strich und Tor", art: "Spiel", bild: "strich-und-tor.jpg", stand: "strich-und-tor",
		text: "Fußball, sieben gegen sieben. Zeichne Pässe, Flanken und Schüsse mit dem Finger, gewinne das Turnier und kaufe neue Frisuren.",
		en: "Football, seven a side. Draw passes, crosses and shots with your finger, win the cup and buy new hairstyles. In German.",
	},
	{
		ordner: "spiele/tierhof/", name: "Mein Tierhof", art: "Spiel", bild: "tierhof.jpg", stand: "tierhof-save",
		text: "Sechs Tiere pflegen, füttern und verkleiden, über 20 Minispiele, Tierbabys, Stickeralbum und eine eigene Tierarztpraxis. Ab 7 Jahren.",
		en: "Care for six animals, play more than 20 mini games, raise baby animals, collect stickers and run your own vet practice. From age 7. In German.",
	},
	{
		ordner: "spiele/friseursalon/", name: "Friseursalon", art: "Spiel", bild: "friseursalon.jpg", stand: "friseursalon",
		text: "Immer neue Kunden mit neuen Wünschen. Waschen, schneiden, färben, locken und flechten, und auch die Bärte kommen dran.",
		en: "New customers with new wishes all the time. Wash, cut, dye, curl and braid their hair, and trim the beards too. In German.",
	},
];
