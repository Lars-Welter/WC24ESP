"use strict";
// Blue World, part 4: under water. Worlds 31 to 40, weapons, clothes, a mount, titles and
// new parts for the generator in welt2.js. No drawing in here.

// sea: Lars swims, needs air and wears a glass helmet. grav is not used while swimming.
WORLDS.push(
	{ name: "Sonnenriff", boss: "Klaus von Kneif", atk: ["charge", "bubbles", "leap", "pinch"], in: "cave", decor: "reef", sun: "#fff6c4", sea: true, minion: "krabbe",
		story: "Hasendorf hat nasse Füße: Das Meer steigt und steigt! Jemand da unten ist furchtbar beleidigt. Lars holt tief Luft. Halte Sprung gedrückt, dann schwimmt er nach oben. Und achte auf die Luftblasen!",
		sky: ["#8fe8ff", "#1f8fd8"], hills: ["#5fc0e4", "#3f9fd4", "#2f7fc0"], top: "#ffe0a8", body: "#e89a8a", dark: "#a8566a", wall: ["#b86a7c", "#94505f"], pool: ["#8ff0ff", "#2f7fd0", "#0a2a6a"],
		foes: ["krabbe", "qualle", "beisser", "kugel"] },
	{ name: "Seegraswald", boss: "Diva Serafina", atk: ["orbs", "swim", "zaps", "bubbles"], in: "cave", decor: "kelp", sun: "#f0ffd0", sea: true, minion: "beisser",
		story: "Im Seegraswald wächst alles nach oben und wackelt dabei. Diva Serafina singt hier jeden Abend. Die Pflanzen wackeln nicht vor Freude.",
		sky: ["#a4f0d0", "#1f8f94"], hills: ["#4fb8a4", "#349a8c", "#227a74"], top: "#8fe07a", body: "#3f8a7a", dark: "#1f5458", wall: ["#2f6e68", "#235854"], pool: ["#b8ffe0", "#2fa08a", "#0a3a3e"],
		foes: ["beisser", "schild", "qualle", "tinte", "krabbe"] },
	{ name: "Quallenbucht", boss: "Tante Quabbel", atk: ["summon", "swim", "zaps", "rain"], in: "cave", decor: "jelly", sun: "#ffd8f4", sea: true, night: true, minion: "qualle",
		story: "Tausend Quallen, und jede will dir etwas erzählen. Tante Quabbel redet am meisten. Wer sie unterbricht, bekommt eine gewischt.",
		sky: ["#2a2f8a", "#a45ad0"], hills: ["#6a4ab8", "#54389c", "#3e2a7c"], top: "#ff9ed8", body: "#6a48a8", dark: "#3a2868", wall: ["#4e3686", "#3c2a6c"], pool: ["#ffc8f4", "#b04ad0", "#2e0f5a"],
		foes: ["qualle", "tinte", "aal", "kugel", "beisser"] },
	{ name: "Schiffsfriedhof", boss: "Käpt'n Gräte", atk: ["blades", "charge", "rain", "volley"], in: "station", decor: "wreck", sun: "#e8f4d8", sea: true, minion: "beisser",
		story: "Hier liegen alle Schiffe, deren Kapitän gesagt hat: Ich kenne die Abkürzung. Käpt'n Gräte kennt sie immer noch. Er sucht nur gerade die Karte.",
		sky: ["#8ab8b8", "#2f5f7a"], hills: ["#5a8a94", "#46727e", "#345a68"], top: "#c8a870", body: "#7a5a44", dark: "#463228", wall: ["#5c4436", "#48352a"], pool: ["#c8f0d8", "#3f8a8a", "#0f3040"],
		foes: ["saege", "krabbe", "ghost", "beisser", "aal"] },
	{ name: "Perlental", boss: "Madame Klapp", atk: ["orbs", "leap", "bubbles", "quake"], in: "temple", decor: "pearl", sun: "#fff0fb", sea: true, minion: "kugel",
		story: "Im Perlental ist alles vornehm. Man klopft an, bevor man eine Muschel öffnet. Madame Klapp macht trotzdem immer zu, und zwar mit Schwung.",
		sky: ["#ffe4f4", "#6ab0e4"], hills: ["#b8c8f0", "#94aae0", "#7890cc"], top: "#fff4fb", body: "#a894d0", dark: "#66589c", wall: ["#8474b4", "#6c5e9a"], pool: ["#ffffff", "#c8a8f0", "#4a3a90"],
		foes: ["schild", "kugel", "krabbe", "tinte", "saege"] },
	{ name: "Blubberberge", boss: "Baron Stachelback", atk: ["thorns", "swim", "pillars", "thorns"], in: "cave", decor: "vent", sun: "#ffd8a0", sea: true, minion: "kugel",
		story: "Aus diesen Bergen kommt heißes Wasser mit Blubb. Die Fische nennen es Wellness. Baron Stachelback nennt es: mein Bad, raus hier!",
		sky: ["#e08a5a", "#2a4a7a"], hills: ["#7a5a74", "#60455e", "#46344a"], top: "#ff9a5a", body: "#5e4458", dark: "#32243a", wall: ["#4e3a4e", "#3c2c3e"], pool: ["#ffe08a", "#ff7a2a", "#6a1a2a"],
		foes: ["kugel", "aal", "saege", "krabbe", "golem"] },
	{ name: "Eismeer", boss: "Walter Walross", atk: ["charge", "quake", "rain", "swim"], in: "cave", decor: "berg", sun: "#ffffff", sea: true, minion: "schild",
		story: "Oben Eis, unten Eis, dazwischen Lars. Walter Walross trainiert hier für die Meisterschaft im Bauchrutschen. Er ist der einzige Teilnehmer und trotzdem nervös.",
		sky: ["#e4faff", "#4aa0dc"], hills: ["#b4e0f4", "#8cc8ea", "#64acdc"], top: "#ffffff", body: "#7ab8e0", dark: "#3a74a8", wall: ["#4a8abc", "#3a749f"], pool: ["#ffffff", "#8fd0ff", "#2a5aa8"],
		foes: ["schild", "saege", "beisser", "qualle", "tinte"] },
	{ name: "Unterstadt", boss: "Hausmeister Hai", atk: ["swim", "blades", "charge", "bubbles"], in: "station", decor: "down", sun: "#d8fff4", sea: true, night: true, minion: "beisser",
		story: "Unterstadt ist die größte Stadt unter Wasser. Es gibt Ampeln, Aufzüge und sehr feuchte Keller. Hausmeister Hai hat gerade gewischt. Alles. Seit vierzig Jahren.",
		sky: ["#0f2f5a", "#2f9aa8"], hills: ["#2f6f8a", "#245a74", "#1a465e"], top: "#6ae4d0", body: "#3a5a7c", dark: "#1f3450", wall: ["#2c4866", "#223a54"], pool: ["#c8ffb0", "#3fc07a", "#0f4a4a"],
		foes: ["saege", "turret", "aal", "tinte", "krabbe", "schild"] },
	{ name: "Tiefseegraben", boss: "Frau Laterna", atk: ["orbs", "blink", "swim", "zaps", "thorns"], in: "cave", decor: "deep", sun: "#8fd0ff", sea: true, night: true, minion: "aal",
		story: "Hier unten ist es so dunkel, dass die Fische ihre eigenen Lampen mitbringen. Folge nie einem Licht, das kichert.",
		sky: ["#020818", "#12305e"], hills: ["#142a52", "#0e2042", "#0a1732"], top: "#4a7ae0", body: "#1c2e5c", dark: "#0c1634", wall: ["#16264c", "#101c3a"], pool: ["#a8c8ff", "#3a4ad0", "#0a0a3a"],
		foes: ["aal", "tinte", "qualle", "saege", "kugel", "golem"] },
	{ name: "Krakenburg", boss: "Kunibert Krake", atk: ["arms", "ink", "swim", "bubbles", "arms", "suck", "thorns", "summon"], in: "castle", decor: "kraken", sun: "#ffe0f0", sea: true, minion: "tinte",
		story: "Da sitzt er: Kunibert Krake, acht Arme, neun Kissen und keine Einladung zum großen Fest. Nur weil Rudi einen Brief verschlampt hat! Das wird jetzt geklärt.",
		sky: ["#3a1a5a", "#c04a8a"], hills: ["#7a3a80", "#602c6a", "#482052"], top: "#ff8ab0", body: "#5e2f6c", dark: "#341a42", wall: ["#4c2858", "#3a1e46"], pool: ["#ffc0e8", "#c03a9a", "#3a0a4a"],
		foes: ["tinte", "saege", "aal", "krabbe", "schild", "kugel", "turret"] },
);
const PART4 = 301;

WEAPONS.push(
	{ name: "Schwertfisch", text: "Er hat zugestimmt. Glaubt Lars. Schneidet Wellen und Käse", price: 250000, dmg: 9400, cd: 0.27, reach: 94 },
	{ name: "Blubberkanone", text: "Schießt Seifenblasen, die es ernst meinen. Drei auf einmal", price: 290000, dmg: 6200, cd: 0.24, reach: 62, shot: { v: 470, n: 3, kind: "bubble", dmg: 4200 } },
	{ name: "Dreizack der sieben Meere", text: "Pikst dreimal gleichzeitig. Beim Essen darf Lars ihn nicht benutzen", price: 340000, dmg: 17000, cd: 0.3, reach: 112, shot: { v: 560, n: 1, kind: "bolt", pierce: true, dmg: 7600 } },
);
CLOTHES.push(
	{ name: "Taucheranzug", text: "Die Luft reicht fast doppelt so lange. Quietscht beim Gehen", price: 90000 },
	{ name: "Haikostüm", text: "Schwimmt viel schneller, und kleine Fische halten Abstand", price: 150000 },
);
MOUNTS.push({ name: "Seepferdchen", text: "Hat alle Abzeichen. Schwimmt schnell und klettert durchs Wasser wie ein Aufzug", price: 120000 });
RIDES.push("seahorse");
Object.assign(POWERS, { seahorse: ["Seepferdchen!", 0] });

[
	["Nasse Füße", "Im grünen Dickicht", "Willkommen in der Glibberbucht", "Alle Mann von Bord", "Bitte nicht klopfen", "Heiße Quellen", "Kalte Dusche", "Nächster Halt: Unterstadt", "Licht an, Licht aus", "Vor dem Tor der Krakenburg"],
	["Höhle mit Meerblick", "Wurzelwerk", "Wo es leuchtet", "Im Bauch der Rostigen Rita", "Haus der tausend Muscheln", "Im Schornstein", "Unter der Eisdecke", "Tiefgarage", "Ganz unten links", "Kuniberts Vorratskammer"],
	["Krabbenparade", "Die Graswache", "Quallenalarm", "Meuterei!", "Die Perlenwache", "Stachlige Gesellschaft", "Schnauzbart-Patrouille", "Feierabendverkehr", "Augen im Dunkeln", "Acht Wachen für acht Arme"],
	["Wettschwimmen", "Mit der Strömung", "Schaumschläger", "Volle Kraft voraus", "Galopp im Glitzer", "Blubb und weg", "Auf dem Eisbergexpress", "Rohrpost", "Der schnellste Weg nach unten", "Endspurt mit Flosse"],
	["Vorsicht, Seeigel", "Verheddert", "Fass mich nicht an!", "Kanonen und andere Unfälle", "Zuklappen verboten", "Zu heiß gebadet", "Ausgerutscht unter Wasser", "Alarm im Keller", "Die Falle kichert", "Kuniberts Klingeldraht"],
	["Auf und ab", "Über den Wipfeln", "Schweben mit Tante Quabbel", "Mastspitze", "Perlen im Wind", "Blasen steigen auf", "Zwischen den Schollen", "Hochhaus mit Flut", "Kein Boden in Sicht", "Die Türme der Burg"],
	["Schattenriff", "Nacht im Seegras", "Stromausfall in der Bucht", "Unter Deck", "Die schwarze Perle", "Rauch und Ruß", "Dunkles Eis", "Sperrstunde", "Hier wohnt niemand. Hallo?", "Tinte überall"],
	["Schatz am Riff", "Im Gras verloren", "Leuchtende Beute", "Käpt'n Grätes Truhe", "Lauter Perlen", "Goldrausch mit Blubb", "Tiefgekühltes Gold", "Fundbüro Unterstadt", "Was einmal hinunterfiel", "Kuniberts Sammlung"],
	["Großer Fischmarkt", "Aufstand im Seegras", "Alle Quallen auf einmal", "Die letzte Schlacht der Rostigen Rita", "Es klappt nicht, es klappert", "Kochendes Wasser", "Rutschpartie", "Hausordnung? Welche Hausordnung?", "Die Tiefe schlägt zurück", "Der Sturm auf die Krakenburg"],
].forEach((l, day) => MOTTOS[day].push(...l));

// More parts for makeLevel2. o: its tools; h is read and set through o.h.
const SEA_KEYS = ["mines", "flows", "clams", "whirls", "vents"];
const PARTS4 = {
	// open water with coins in a wave
	swim(o) { o.clear(9); const x = o.g.length, k = 15; o.flat(k); for (let i = 1; i < k - 1; i++) o.coin(x + i, o.h - 4 - Math.round(2 * Math.sin(i * 0.75))); o.foe(x + 5, o.h); o.foe(x + 11, o.h); if (o.rnd() < o.hard * 0.6) o.foe(x + 8, o.h); },
	// towers of coral: over them or right against them
	towers(o) { o.steady(); o.clear(9); const H = o.h; for (let i = 0, k = 2 + (o.hard > 0.7 ? 1 : 0); i < k; i++) { const up = 3 + Math.floor(o.rnd() * 3); o.h = Math.max(5, H - up); const x = o.g.length; o.flat(2); o.coin(x, o.h - 1); o.coin(x + 1, o.h - 1); if (o.rnd() < 0.4) o.L.spikes.push({ x: x * T, y: o.h * T, w: 2 * T }); o.h = H; o.flat(6); o.row(x + 3, 4, H - 1); if (o.rnd() < 0.6) o.foe(x + 5, H); } },
	mines(o) { o.clear(9); const x = o.g.length, k = 3 + (o.hard > 0.75 ? 1 : 0); o.flat(4 + k * 4); for (let i = 0; i < k; i++) { o.L.mines.push({ x: (x + 4 + i * 4) * T, y: (o.h - (i % 2 ? 2.4 : 4.8)) * T, base: o.h * T, amp: (1 + o.hard) * 0.75 * T, sp: 1.1 + o.hard * 0.5, off: i * 1.9 }); o.coin(x + 5 + i * 4, o.h - 2); o.coin(x + 6 + i * 4, o.h - 4); } },
	// a current: ahead and full of coins, down on spikes, or straight into the face
	stream(o) {
		o.steady(); o.clear(9); const x = o.g.length, u = Math.floor(o.rnd() * 3), F = (a, b, fx, fy) => o.L.flows.push({ x0: (x + a) * T, x1: (x + b) * T, y0: (o.h - 8) * T, y1: o.h * T, fx, fy }); o.flat(20);
		if (u === 0) { F(2, 18, 230, 0); o.row(x + 3, 14, o.h - 3); o.row(x + 5, 10, o.h - 5); o.foe(x + 13, o.h); }
		else if (u === 1) { F(4, 9, 0, 210); F(12, 17, 0, 210); for (const c of [5, 13]) o.L.spikes.push({ x: (x + c) * T, y: o.h * T, w: 3 * T }); o.row(x + 4, 5, o.h - 5); o.row(x + 12, 5, o.h - 5); }
		else { F(3, 17, -118, 0); o.row(x + 4, 12, o.h - 1); o.foe(x + 12, o.h); }
	},
	clams(o) { o.clear(8); const x = o.g.length; o.flat(16); for (let i = 0; i < 3; i++) { o.L.clams.push({ x: (x + 3.5 + i * 4.5) * T, y: o.h * T, off: i * 1.1, full: true }); o.row(x + 5 + Math.round(i * 4.5), 2, o.h - 1); } if (o.rnd() < 0.7) o.foe(x + 9, o.h); },
	// nothing below but teeth
	abyss(o) { o.steady(); o.clear(9); const x = o.g.length, k = 9 + Math.floor(o.rnd() * 4); o.pit(k); for (let i = 1; i < k - 1; i++) o.coin(x + i, o.h - 2 - Math.round(1.6 * Math.sin(i * 0.9))); if (o.hard > 0.7 || o.rnd() < 0.5) o.L.flows.push({ x0: (x + 3) * T, x1: (x + k - 3) * T, y0: (o.h - 8) * T, y1: 14 * T, fx: 0, fy: 120 }); o.L.mines.push({ x: (x + k / 2) * T, y: (o.h - 3.4) * T, base: 0, amp: 1.5 * T, sp: 1.2, off: x }); o.flat(5); if (o.rnd() < 0.6) o.foe(x + k + 3, o.h); },
	whirl(o) { o.steady(); o.clear(9); const x = o.g.length; o.flat(17); for (const [c, r] of o.hard > 0.8 ? [[4.5, 5.2], [12, 2.6]] : [[8, 3.8]]) o.L.whirls.push({ x: (x + c) * T, y: (o.h - r) * T, r: 3.1 * T }); o.row(x + 2, 13, o.h - 1); o.row(x + 4, 9, o.h - 7); o.foe(x + 14, o.h); },
	// anchors that swing from the ceiling or from an old mast
	pipe(o) { o.steady(); o.clear(6); const x = o.g.length; for (const d of [0, 1, 2, 1, 0, -1]) { const H = o.h; o.h = Math.max(8, Math.min(12, H - d)); const c = o.g.length; o.flat(3); o.coin(c + 1, o.h - 2); o.h = H; } o.foe(x + 8, o.g[x + 8]); if (o.rnd() < 0.6) o.foe(x + 15, o.g[x + 15]); },
};
const OUT4 = ["swim", "swim", "towers", "mines", "stream", "clams", "abyss", "whirl", "patrol", "crates", "pipe", "towers"];
const TRAPS4 = { cave: ["mines", "spikes", "whirl", "clams", "drips"], station: ["axes", "fences_", "darts", "mines", "stamps"], temple: ["clams", "stamps", "darts", "axes", "whirl"], castle: ["axes", "stamps", "fences_", "mines", "darts"] };
PARTS4.fences_ = (o) => PARTS3.lasers(o);
const plan4 = (kind) => {
	const TR = TRAPS4[kind], IN = ["patrol", "swim", "pipe", "stream", "abyss", "clams", "treasure", "towers", ...TR, ...TR], DEEP = ["abyss", "abyss", "stream", "mines", "towers", "whirl"];
	return [
		[[0, OUT4, 70], [1, IN, 55], [0, OUT4, 35]],
		[[0, OUT4, 14], [1, IN, 145], [0, OUT4, 16]],
		[[0, OUT4, 34], [1, ["hall", "patrol", "pipe"], 80], [0, OUT4, 20], [1, ["hall", ...TR], 45]],
		[[0, ["stream", "swim", "stream", "towers", "abyss", "mines", "crates"], 185]],
		[[1, TR.concat("pipe", "stream"), 85], [0, OUT4, 25], [1, TR.concat("whirl", "abyss"), 65]],
		[[0, DEEP, 100], [1, ["towers", "stream", "treasure"], 40], [0, DEEP, 45]],
		[[1, IN, 165]],
		[[0, OUT4, 25], [1, ["treasure", ...TR, "treasure", "clams"], 80], [0, OUT4, 25], [1, ["treasure", "pipe", "patrol"], 45]],
		[[0, ["hall", "swim", "crates"], 50], [1, ["hall", "pipe", ...TR], 70], [0, ["hall", "abyss", "mines"], 55]],
		[[0, OUT4, 22], [1, TR.concat("patrol", "swim"), 45]],
	];
};
// Bubbles to breathe: never far apart, on flat ground, and two for every fight.
function addVents(L) {
	const g = L.g, a = Math.floor(L.arena.x0 / T), near = (l, x, d) => (l || []).some((q) => Math.abs(q.x + (q.w || 0) / 2 - x) < d * T + (q.w || 0) / 2); let last = 0;
	for (let c = 9; c < a - 4; c++) {
		const x = (c + 0.5) * T, gap = c - last; if (gap < 19 || g[c] === PIT || g[c - 1] !== g[c] || g[c + 1] !== g[c]) continue;
		if (gap < 34 && (near(L.spikes, x, 1.5) || near(L.stamps, x, 1.5) || near(L.clams, x, 1.6) || near(L.flags, x, 1.5) || near(L.chests, x, 1.5) || near(L.crates, x, 1.4) || near(L.doors, x, 2) || near(L.whirls, x, 3) || near(L.fences, x, 1.4) || near(L.mines, x, 1))) continue;
		L.vents.push({ x, y: g[c] * T }); last = c;
	}
	const w = L.arena.x1 - L.arena.x0; for (const k of [0.13, 0.87]) L.vents.push({ x: L.arena.x0 + w * k, y: L.arena.y });
}

// People and animals down there.
PETS.push(["seestern", "crab", "gold"], ["turtle", "seestern", "gold"], ["gold", "putzi", "snail"], ["crab", "putzi", "gold"], ["snail", "seestern", "putzi"], ["crab", "gold", "seestern"], ["penguin", "penguin", "putzi"], ["gold", "putzi", "cat"], ["gold", "snail", "seestern"], ["putzi", "crab", "turtle"]);
Object.assign(PET_TALK, {
	seestern: ["Ich winke. Mit allem.", "Fünf Arme, null Eile", "Kleb!", "Heute Ruhetag"], gold: ["Blubb!", "Wer bist du? Wer bin ich?", "Blubb blubb?", "Hallo! Hallo! Hallo!"], putzi: ["Schrubb schrubb!", "Darf ich deine Zähne putzen?", "Sauber!", "Da ist noch ein Fleck"],
});
Object.assign(FOLK, {
	nele: { name: "Meerjungfrau Nele", where: 0, from: 301, gift: 6, lines: ["Nein, ich singe nicht. Ich bin Zahnärztin.", "Seit das Wasser steigt, wohnt eine Kuh in meinem Garten. Sie ist sehr nett.", "Beine? Wie praktisch. Und welche davon ist die Flosse?", "Halte Sprung gedrückt, dann steigst du. Lass los, dann sinkst du. Wie bei meiner Laune.", "Kunibert war früher so lustig. Er konnte acht Teller auf einmal jonglieren.", "Wenn du Blasen siehst: hinstellen und tief einatmen. Kostet nichts."] },
	bruno: { name: "Taucher Bruno", where: 0, from: 301, gift: 5, lines: ["Ich tauche seit 1962. Ich finde die Leiter nicht mehr.", "Wusstest du, dass Fische auch gähnen? Ich war dabei.", "Mein Butterbrot ist nass. Jeden Tag. Seit 1962.", "Seeigel sind wie meine Tante: innen weich. Außen eher nicht.", "Gegen die Strömung hilft nur eins: schimpfen. Und schwimmen.", "Hörst du das auch? Blubb. Ach, das bin ich."] },
	flora: { name: "Flunder Flora", where: 0, from: 301, gift: 4, lines: ["Ich bin nicht platt. Na gut. Ich bin platt.", "Beide Augen auf einer Seite, aber den Überblick habe ich.", "Rate mal, was ich heute gemacht habe. Gelegen. Richtig.", "Der Sand steht mir, oder? Ich trage ihn seit Montag.", "Pass auf die Krebse auf. Die nehmen alles so persönlich.", "Kunibert hat neun Kissen und weint in jedes davon. Sagt man."] },
});
Object.assign(PET_CARD, { seestern: ["Seestern", "Winkt mit fünf Armen gleichzeitig. Meint aber niemanden."], gold: ["Goldfisch", "Hat dich schon dreimal kennengelernt. Heute."], putzi: ["Putzgarnele", "Putzt alles. Auch dich, wenn du nicht aufpasst."] });
Object.assign(FOLK_CARD, { nele: "Meerjungfrau und Zahnärztin. Bohrt nur montags.", bruno: "Taucht seit 1962 und sucht seitdem die Leiter.", flora: "Eine Flunder mit Überblick. Und mit viel Zeit." });
Object.assign(FOE_CARD, {
	qualle: ["Wabbelqualle", "Nicht draufspringen! Sie nimmt das elektrisch."], beisser: ["Beißerchen", "Erst zielt er, dann beißt er. Bremsen kann er nicht."], krabbe: ["Kneifkrabbe", "Läuft seitwärts, denkt seitwärts, kneift geradeaus."], kugel: ["Kugelfisch", "Pustet sich auf, bis die Stacheln fliegen."],
	aal: ["Zitteraal", "Gleich blitzt es! Wer ihn dann streichelt, hat neue Locken."], saege: ["Schwertfisch", "Nimmt Anlauf, nimmt Maß und nimmt keine Rücksicht."], tinte: ["Tintenfisch", "Spuckt Tinte, die dich verfolgt. Flecken gehen nicht raus."], schild: ["Panzerkröte", "Macht zu, wenn man klopft. Einfach warten."],
});
BOSS_CARD.push("Ein Baron mit Scheren. Unterschreibt grundsätzlich mit Loch im Papier.", "Trifft jeden Ton. Leider nie den richtigen.", "Weiß alles über jeden und erzählt es sofort weiter.", "Hat die Karte verlegt. Vor dreihundert Jahren.", "Sehr verschlossen. Innen drin glitzert es.", "Bläst sich gern auf. Danach muss er sich hinlegen.", "Zweiter Platz im Bauchrutschen. Bei einem Teilnehmer.", "Er hat hier gerade gewischt!", "Ihr Licht kichert. Sie selbst eher nicht.", "Acht Arme und trotzdem niemand zum Umarmen. Bis jetzt.");
const BOSS_SAY_4 = [
	["Bitte nicht die Hand geben. Es wäre schade um die Hand.", "Kneif und zu! Na, wer hat Angst vor der Schere?", "Ich gehe. Seitwärts, wie es sich gehört."],
	["Ruhe! Ich singe jetzt. Du darfst dabei verlieren.", "Falscher Ton? ICH? Das war Absicht!", "Keine Zugabe. Der Vorhang fällt. Autsch."],
	["Na so was, Besuch! Weißt du schon das Neueste von der Scholle?", "Unterbrich mich nicht! Wo war ich? Ach ja: ZACK!", "Das muss ich sofort allen erzählen."],
	["Arrr! Wo ist meine Karte? Du siehst nach Karte aus!", "Bis auf die Gräten hast du mich ausgezogen! Moment, die waren schon da.", "Alle Mann von Bord! Also ich."],
	["Wer klopft da? Hier ist geschlossen!", "Vorsicht, Finger! Ich klappe gleich zu!", "Na gut. Einmal kurz lüften schadet nicht."],
	["Raus aus meinem Bad! Ich habe noch Schaum hinterm Ohr!", "Jetzt blase ich mich auf! Und zwar richtig!", "Pffffft. Wo ist mein Handtuch?"],
	["Platz da! Ich habe Anlauf!", "Mein Schnurrbart ist verrutscht! Dafür zahlst du!", "Silber. Wieder nur Silber."],
	["Halt! Hier ist frisch gewischt!", "Fußspuren! FUSSSPUREN! Weißt du, wie lange das dauert?", "Den Eimer bitte in den Schrank. Danke."],
	["Hihi. Folge dem Licht. Es beißt nicht. Ich schon.", "Die Birne ist neu! Pass doch auf!", "Und jetzt mache ich das Licht aus. Klick."],
	["Zum Fest kommen alle. ALLE! Nur Kunibert nicht. Weil keiner ihn eingeladen hat!", "Acht Geschenke hatte ich gebastelt! Eins in jedem Arm!", "Wie, der Brief lag bei Rudi? Ich BIN eingeladen? Oh. Hoppla."],
];
