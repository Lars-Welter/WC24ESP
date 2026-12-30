"use strict";
// Blue World, part 2: worlds 11 to 20, new weapons, clothes, mounts and the generator
// for levels 101 to 200. No drawing and no DOM in here.

// in: what the buildings of a world look like inside. pool: colours of what fills the pits.
// foes: which monsters live here, the first ones appear first.
WORLDS.push(
	{ name: "Hasenhügel", boss: "Rammbock Brakk", atk: ["charge", "quake", "leap"], in: "cave", decor: "burrow", sun: "#fffbe6",
		story: "Flamm Grudo ist besiegt. Aber ein neuer, noch größerer Dämonenkönig ist in das Land gekommen: Zornak. Er hat Tempel, Höhlen und Burgen gebaut, und seine Dämonenarmeen halten dort Wache. Das Land der Hasen ist in Gefahr. Lars, du musst es schaffen!",
		sky: ["#3aa5f0", "#e4f9ff"], hills: ["#a5e2dc", "#66c4c8", "#3a9cb8"], top: "#5fdcae", body: "#2a6c9c", dark: "#184670", wall: ["#33526e", "#263f58"], pool: ["#ffb02e", "#ff5a1f", "#b3122a"],
		foes: ["imp", "shield", "glut", "beetle", "frog"] },
	{ name: "Tropfsteinhöhlen", boss: "Höhlenfürst Grolm", atk: ["quake", "rain", "summon"], in: "cave", decor: "stalag", sun: "#cfe4ff", minion: "imp",
		story: "Tief unter den Hügeln tropft es von der Decke. Fledermäuse schlafen im Dunkeln, und aus dem Boden kommen Würmer.",
		sky: ["#1c3a63", "#5d8db4"], hills: ["#3d678f", "#2c4f75", "#1f3b5c"], top: "#7fb4d6", body: "#34506f", dark: "#1f334b", wall: ["#28405c", "#1b2d44"], pool: ["#8ff0ff", "#2c9ed6", "#12417a"],
		foes: ["bat", "imp", "worm", "spider", "rock", "beetle"] },
	{ name: "Dschungeltempel", boss: "Tempelwächter Kazul", atk: ["laser", "leap", "volley"], in: "temple", decor: "jungle", sun: "#fff3c0",
		story: "Zwischen riesigen Blättern steht ein alter Tempel. Nicht jede Truhe darin ist wirklich eine Truhe.",
		sky: ["#1f9a9c", "#d8f7d8"], hills: ["#7ccfae", "#3fa58c", "#1f7a72"], top: "#57cf7b", body: "#4d6b5c", dark: "#2d463f", wall: ["#4b6a5c", "#36504a"], pool: ["#c6f04a", "#5fae2a", "#24601f"],
		foes: ["archer", "imp", "spider", "mimic", "shield", "gargoyle"] },
	{ name: "Versunkene Stadt", boss: "Tiefenfürst Nerox", atk: ["orbs", "quake", "charge"], in: "temple", decor: "ruin", sun: "#e8fbff",
		story: "Halb unter Wasser liegt eine vergessene Stadt. Irrlichter kreisen um ihre Säulen, und Lanzenträger bewachen die Straßen.",
		sky: ["#1470b8", "#bdf0f5"], hills: ["#6cc3dc", "#3a93c0", "#22699c"], top: "#8fe6dd", body: "#3a7196", dark: "#1f4869", wall: ["#2f688c", "#214d6d"], pool: ["#bdf6ff", "#2f9fe0", "#0f3f86"],
		foes: ["lancer", "wisp", "worm", "archer", "shield", "spit"] },
	{ name: "Geisterburg", boss: "Graf Schauder", atk: ["blink", "blades", "summon"], in: "castle", decor: "grave", sun: "#eef0ff", night: true, minion: "bat",
		story: "In der Geisterburg brennt nachts noch Licht. Schattenmagier verschwinden vor deinen Augen und tauchen hinter dir wieder auf.",
		sky: ["#141a45", "#6a5aa0"], hills: ["#433f7c", "#322f62", "#24224a"], top: "#8f8bc9", body: "#3b3a66", dark: "#232342", wall: ["#3a3866", "#29284c"], pool: ["#d7b8ff", "#8a4ad6", "#3a1a72"],
		foes: ["mage", "bat", "ghost", "shield", "lancer", "gargoyle"] },
	{ name: "Pilzgrotten", boss: "Sporenkönig Morsch", atk: ["rain", "orbs", "leap"], in: "cave", decor: "shroom", sun: "#d8ffe9", night: true, minion: "beetle",
		story: "Hier leuchten die Pilze in allen Farben. Pass auf die Bombenkäfer auf: Wenn sie blinken, dann lauf!",
		sky: ["#123a5a", "#3f9f9a"], hills: ["#2f7f8a", "#24606f", "#1a4657"], top: "#ff8ac0", body: "#4a3f7e", dark: "#2c2653", wall: ["#33386e", "#232750"], pool: ["#d5ff7a", "#6fce3a", "#24702f"],
		foes: ["beetle", "spider", "wisp", "imp", "worm", "bat"] },
	{ name: "Sonnentempel", boss: "Sonnenpriester Rahun", atk: ["laser", "pillars", "summon", "volley"], in: "temple", decor: "pyramid", sun: "#fff0a0", minion: "imp",
		story: "Im heißen Sand steht der Sonnentempel. Seine steinernen Wächter bewegen sich, sobald du ihnen den Rücken zudrehst.",
		sky: ["#3aa0dc", "#ffe9b8"], hills: ["#f0cf8e", "#d9a765", "#b57f4c"], top: "#ffdf8a", body: "#b0793f", dark: "#7a4d2c", wall: ["#9c6b3c", "#74492a"], pool: ["#ffe9a8", "#e8b45a", "#a8682a"],
		foes: ["gargoyle", "archer", "golem", "mimic", "lancer", "imp"] },
	{ name: "Himmelsschloss", boss: "Sturmritter Vargo", atk: ["blades", "dive", "laser"], in: "castle", decor: "tower", sun: "#ffffff",
		story: "Über den Wolken schwebt ein weißes Schloss. Zornaks Ritter haben es besetzt, und unter dir ist nur noch Himmel.",
		sky: ["#4a86f0", "#ffe6f2"], hills: ["#ffffff", "#e2e9ff", "#bfcdf7"], top: "#ffffff", body: "#8a9be0", dark: "#5f70bd", wall: ["#8493d8", "#6a79c0"], pool: ["#ffffff", "#c5dcff", "#8fb0f0"],
		foes: ["gargoyle", "lancer", "mage", "bat", "shield", "wisp"] },
	{ name: "Drachenburg", boss: "Drachenlord Skorr", atk: ["breath", "dive", "pillars", "quake"], in: "castle", decor: "dragon", sun: "#ffc27a", night: true,
		story: "Auf dem Feuerberg steht die Drachenburg. Steingolems stampfen durch ihre Hallen, bis der Boden bebt.",
		sky: ["#3a1430", "#f07a3a"], hills: ["#8c3340", "#652539", "#46192f"], top: "#c9655a", body: "#48283f", dark: "#2c1629", wall: ["#4a2a3e", "#341c2e"], pool: ["#ffb02e", "#ff5a1f", "#b3122a"],
		foes: ["golem", "lancer", "archer", "beetle", "worm", "gargoyle"] },
	{ name: "Dämonenpalast", boss: "Dämonenkönig Zornak", atk: ["blades", "quake", "orbs", "dive", "laser", "summon", "breath", "blink", "rain"], in: "castle", decor: "palace", sun: "#ff7a9a", night: true, minion: "imp",
		story: "Das ist der Palast von Zornak, dem Dämonenkönig. Alle Hasen halten den Atem an. Lars der Retter ist bereit. Schafft er es?",
		sky: ["#120a26", "#7a1f4c"], hills: ["#4a1c4c", "#34143a", "#220d29"], top: "#a0487e", body: "#331a44", dark: "#1c0d29", wall: ["#38194a", "#260f35"], pool: ["#ff9ad0", "#d0287a", "#5a0f4a"],
		foes: ["shield", "mage", "golem", "lancer", "archer", "gargoyle", "imp", "bat"] },
);

WEAPONS.push(
	{ name: "Drachenzahn", text: "Der Drache hatte noch mehr davon. Schnell und sehr scharf", price: 5000, dmg: 400, cd: 0.27, reach: 66 },
	{ name: "Donneraxt", text: "Rums! Ein Beben läuft über den Boden, und alle wackeln mit", price: 8000, dmg: 640, cd: 0.5, reach: 66, shot: { v: 330, n: 1, kind: "quake", pierce: true, dmg: 260 } },
	{ name: "Mondbumerang", text: "Kommt immer zurück und trifft dabei gleich zweimal", price: 12000, dmg: 480, cd: 0.5, shot: { v: 520, n: 1, kind: "moon", pierce: true } },
	{ name: "Blitzstab", text: "Gewitter für die Hosentasche. Der Blitz geht durch alle Gegner", price: 16000, dmg: 760, cd: 0.34, shot: { v: 760, n: 1, kind: "bolt", pierce: true } },
	{ name: "Doppelklingen", text: "Links, rechts, links: zwei Klingen, doppelt so schnell", price: 21000, dmg: 560, cd: 0.18, reach: 58 },
	{ name: "Kometenbogen", text: "Fünf Kometen auf einmal. Wünschen darfst du dir auch etwas", price: 27000, dmg: 320, cd: 0.4, shot: { v: 520, n: 5, kind: "star" } },
	{ name: "Frostkanone", text: "Die größte Schneeballschlacht der Welt: Die Eiskugel explodiert", price: 33000, dmg: 2600, cd: 0.56, shot: { v: 430, n: 1, kind: "bomb" } },
	{ name: "Phönixlanze", text: "Riesige Reichweite, und eine blaue Feder fliegt voraus", price: 40000, dmg: 1250, cd: 0.32, reach: 96, shot: { v: 470, n: 1, kind: "wave", dmg: 420 } },
	{ name: "Klinge des Himmels", text: "In den Wolken geschmiedet. Vor ihr hat sogar Zornak Angst", price: 50000, dmg: 1700, cd: 0.27, reach: 78, shot: { v: 480, n: 1, kind: "wave", pierce: true, dmg: 800 } },
);

HEART_PRICE.push(3000, 6000, 10000, 15000, 20000);
ARMOR_PRICE.push(6000, 14000, 28000);
ARMOR_NAME.push("Drachenpanzer", "Sternenrüstung", "Himmelsrüstung");
// Worlds 1 to 10 have no buildings in the story, but the building kit may put some there.
[["cave", "glut", "frog", "imp", "beetle"], ["cave", "spit", "frog", "imp", "fly"], ["cave", "frog", "glut", "shield", "fly"], ["temple", "ghost", "frog", "imp", "shield"], ["cave", "glut", "lancer", "fly", "rock"], ["castle", "fly", "imp", "archer", "lancer"], ["temple", "rock", "glut", "archer", "spit"], ["cave", "rock", "beetle", "ghost", "spit"], ["temple", "spit", "rock", "ghost", "lancer"], ["castle", "rock", "shield", "archer", "ghost", "lancer"]]
	.forEach(([kind, ...foes], i) => Object.assign(WORLDS[i], { in: kind, foes, wall: [WORLDS[i].dark, WORLDS[i].dark] }));

// Twice of what it was with ten levels in a world: the shop is reached at the same place of the story.
const coinValue = (w) => 2 * (w < 10 ? w + 1 : w < 20 ? 12 + 3 * (w - 10) : w < 30 ? 42 + 4 * (w - 20) : 120 + 12 * (w - 30));
const HEARTS_1 = 5, ARMOR_1 = 3; // how much of both there is in part 1

const CLOTHES = [
	{ name: "Blauer Held", text: "Der Klassiker. So kennen ihn alle", price: 0 },
	{ name: "Waldläufer", text: "Leise Sohlen, flinke Beine: Lars läuft schneller", price: 2500 },
	{ name: "Höhlenforscher", text: "Helles Licht im Dunkeln, zieht Münzen von weit her an", price: 4000 },
	{ name: "Hasenkostüm", text: "Kuschlig, peinlich, praktisch: Lars springt höher", price: 6000 },
	{ name: "Pirat", text: "Arrr! Jede Münze zählt anderthalbfach", price: 8000 },
	{ name: "Magier", text: "Ein Hut voller Tricks: Power-ups halten doppelt so lange", price: 11000 },
	{ name: "Ninja", text: "Man sieht ihn kaum: Lars springt in der Luft noch einmal", price: 14000 },
	{ name: "Ritter", text: "Schwer, laut, sicher: Jeder Treffer tut ein halbes Herz weniger weh", price: 18000 },
];
const MOUNTS = [
	null,
	{ name: "Riesenhase", text: "Springt viel höher als Lars und weiß das auch", price: 4000 },
	{ name: "Eisbär", text: "Will nur spielen, rennt kleine Gegner aber einfach um", price: 10000 },
	{ name: "Blitzpferd", text: "Schneller als alle anderen. Festhalten!", price: 16000 },
	{ name: "Blauer Drache", text: "Gleitet durch die Luft, wenn du Sprung hältst. Fensterplatz garantiert", price: 26000 },
];
// Power-ups: name and seconds they last (0: works at once).
const POWERS = {
	star: ["Unbesiegbar!", 8], fury: ["Doppelte Kraft!", 12], wings: ["Flügel! Drücke Sprung", 12], giant: ["Riesen-Lars!", 9], shield: ["Schild für 2 Treffer", 0],
	freeze: ["Alle eingefroren!", 5], gold: ["Goldregen!", 0], hare: ["Riesenhase!", 0], bear: ["Eisbär!", 0], horse: ["Blitzpferd!", 0], dragon: ["Blauer Drache!", 0],
};
const RIDES = ["", "hare", "bear", "horse", "dragon"];
// Titles by day, one for every world.
const MOTTOS = [
	["Aufbruch", "Hinein ins Dunkel", "Spuren im Dschungel", "Abtauchen", "Es spukt schon wieder", "Pilze, so groß wie Bäume", "Sonnenaufgang", "Der Himmel ruft", "Drachenland", "Vor Zornaks Tor"],
	["Tief hinab", "Noch tiefer", "Unter dem Tempel", "Auf den Grund", "Der Weinkeller", "Wurzelwerk", "Die Grabkammer", "Das Kellergewölbe", "Der Drachenkeller", "Zornaks Verlies"],
	["Die Wache", "Wer da?", "Tempelwache", "Passkontrolle", "Geisterstunde", "Die Pilzpolizei", "Garde der Sonne", "Ritter der Lüfte", "Drachenwache", "Letzte Kontrolle"],
	["Wilder Ritt", "Galopp im Gewölbe", "Dschungelrennen", "Ritt durchs Wasser", "Geisterreiter", "Sporen in den Sporen", "Wüstenrennen", "Wolkengalopp", "Heißer Ritt", "Reite um dein Leben"],
	["Voller Fallen", "Kopf einziehen!", "Prüfung des Tempels", "Nasse Fallen", "Vorsicht, Stufe!", "Nichts anfassen!", "Fluch der Sonne", "Bloß nicht runtersehen", "Klingen und Flammen", "Zornaks Spielplatz"],
	["Hoch hinaus", "Bis an die Decke", "Über den Baumkronen", "Auftauchen", "Der Glockenturm", "Von Hut zu Hut", "Treppe zur Sonne", "Noch höher", "Der Drachenhorst", "Der höchste Turm"],
	["Im Dunkeln", "Wer hat das Licht aus?", "Schwarzer Dschungel", "Tiefsee", "Kerze aus", "Finstere Sporen", "Sonne aus", "Schwarze Wolken", "Stockfinster", "Zornaks Schatten"],
	["Schatzkammer", "Funkelnde Höhle", "Tempelschatz", "Versunkenes Gold", "Das Erbe des Grafen", "Goldpilze", "Gold der Sonne", "Die Schatzinsel", "Drachenhort", "Zornaks Sparschwein"],
	["Dämonenarmee", "Alle gegen Lars", "Trommeln im Dschungel", "Die Flut kommt", "Tanz der Geister", "Pilzaufstand", "Heer der Sonne", "Luftangriff", "Feuer frei!", "Das letzte Aufgebot"],
	[],
];

// opt.list: the parts by name, one after the other, as they come from the building kit.
function makeLevel2(n, opt = {}) {
	const rnd = rng(opt.seed || n * 6151 + 29), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (l) => l[int(0, l.length - 1)];
	const w = worldOf(n), th = WORLDS[w], day = opt.list ? (opt.dark ? 6 : 0) : (n - 1) % 10, boss = opt.list ? !!opt.boss : day === 9, sea = !!th.sea, hard = sea ? 0.55 + (n - 300) / 150 : n > 200 ? 0.45 + (n - 200) / 140 : Math.max(0, (n - 100) / 100), far = n > 200;
	const g = [], roof = [], wall = [];
	const L = { n, w, boss, g, roof, wall, plats: [], coins: [], enemies: [], springs: [], spikes: [], geysers: [], rain: [], crates: [], flags: [], decor: [], parts: [],
		items: [], chests: [], axes: [], stamps: [], drips: [], bars: [], darts: [], rolls: [], halls: [], doors: [], marks: [], fences: [], belts: [], beams: [], ports: [], dark: day === 6, motto: MOTTOS[day][w - 10] || "" };
	if (sea) { L.sea = true; for (const k of SEA_KEYS) L[k] = []; }
	let h = 11, inside = false, clear = 7;

	const col = (v) => { g.push(v); roof.push(inside ? Math.max(0, h - clear) : 0); wall.push(inside ? 1 : 0); };
	const flat = (k) => { for (let i = 0; i < k; i++) col(h); };
	const pit = (k) => { for (let i = 0; i < k; i++) col(PIT); };
	const shift = (a, b) => { h = Math.max(inside ? 9 : 7, Math.min(12, h + int(a, b))); };
	const coin = (c, r) => L.coins.push({ x: (c + 0.5) * T, y: (r + 0.5) * T });
	const row = (c, k, r) => { for (let i = 0; i < k; i++) coin(c + i, r); };
	const arc = (c, k, r) => { for (let i = 0; i < k; i++) coin(c + i, r - Math.round(1.6 * Math.sin((Math.PI * (i + 0.5)) / k))); };
	const plat = (c, r, k, kind, more) => { const p = { x: c * T, y: r * T, w: k * T, kind: kind || "solid", ...more }; L.plats.push(p); return p; };
	const pool = th.foes.slice(0, Math.min(th.foes.length, 2 + Math.ceil(day / 2))).concat(th.foes.slice(0, 2));
	const CEILING = { bat: "fly", spider: "frog" };
	const foe = (c, r, type) => { type = type || pick(pool); if (!inside && CEILING[type]) type = CEILING[type]; const e = { type, x: (c + 0.5) * T, y: r * T }; L.enemies.push(e); return e; };
	const loot = () => pick(sea ? ["star", "fury", "giant", "shield", "shield", "freeze", "gold", "gold"] : ["star", "fury", "wings", "giant", "shield", "shield", "freeze", "gold", "gold"]);
	const item = (c, r, type) => L.items.push({ x: (c + 0.5) * T, y: (r + 0.5) * T, type: type || loot() });
	const chest = (c, r, type) => { if (day > 1 && rnd() < (day === 7 ? 0.3 : 0.16)) foe(c, r, "mimic"); else L.chests.push({ x: (c + 0.5) * T, y: r * T, type: type || (rnd() < 0.55 ? "gold" : loot()) }); };
	const steady = () => { while (h < 9) { h += 2; flat(3); } };
	const enter = () => { if (inside) return; steady(); flat(3); inside = true; clear = 7; L.doors.push({ x: g.length * T, y: h * T, dir: 1 }); flat(3); };
	const leave = () => { if (!inside) return; flat(3); inside = false; L.doors.push({ x: g.length * T, y: h * T, dir: -1 }); flat(4); };

	const parts = {
		// anywhere
		patrol() { clear = int(6, 8); const x = g.length, k = int(11, 15); flat(k); if (rnd() < 0.5) row(x + 2, 6, h - 1); else { arc(x + 1, 5, h - 1); arc(x + 7, 4, h - 1); } foe(x + 5, h); foe(x + k - 3, h); if (rnd() < 0.3 + hard * 0.5) foe(x + 8, h); },
		gap() { clear = 7; const x = g.length, k = int(2, 3); pit(k); arc(x - 1, k + 2, h - 1); shift(-1, 1); flat(5); if (rnd() < 0.4) foe(g.length - 2, h); },
		stones() { clear = 8; let r = h; for (let i = 0, k = int(2, 4); i < k; i++) { pit(2 + (rnd() < 0.5 ? 1 : 0)); r = Math.max(9, Math.min(12, r + int(-1, 1))); const s = int(2, 3); plat(g.length, r, s); row(g.length, s, r - 1); if (i === 1 && rnd() < 0.35) item(g.length + 1, r - 3); pit(s); } pit(2); h = Math.max(9, Math.min(12, r)); flat(4); },
		crumble() { clear = 7; for (let i = 0, k = int(3, 5); i < k; i++) { pit(2); plat(g.length, h, 2, "crumble"); coin(g.length + (i % 2), h - 1); pit(2); } pit(2); flat(4); },
		mover() { clear = 7; const x = g.length, k = int(9, 13); pit(k); plat(x + 1, h, 3, "move", { x0: (x + 1) * T, dx: (k - 5) * T, sp: 0.8 + hard * 0.35 }); arc(x + 2, k - 4, h - 2); flat(4); },
		lifts() { steady(); clear = 9; const x = g.length; pit(2); for (let i = 0; i < 2; i++) { const c = g.length; plat(c, h - 1, 3, "lift", { y0: (h - 2.6) * T, dy: 2.6 * T, sp: 1 + hard * 0.3, off: i * 2.4 }); row(c, 3, h - 5); pit(5); } flat(5); if (rnd() < 0.5) foe(g.length - 2, h); L.parts.push(["lifts", x]); },
		spikes() { clear = 7; flat(3); for (let i = 0; i < 2 + (hard > 0.5 ? 1 : 0); i++) { const k = int(2, 3), x = g.length; L.spikes.push({ x: x * T, y: h * T, w: k * T }); flat(k); arc(x - 1, k + 2, h - 1); flat(5); } },
		storeys() { steady(); clear = 9; const x = g.length; flat(18); plat(x + 3, h - 3, 4); plat(x + 9, h - 3, 6); row(x + 3, 4, h - 4); row(x + 9, 4, h - 4); row(x + 4, 8, h - 1); foe(x + 7, h); foe(x + 13, h); foe(x + 12, h - 3, pick(far ? ["turret", "imp", "robo"] : ["archer", "imp", "mage"])).perch = [(x + 9) * T, (x + 15) * T]; if (rnd() < 0.6) chest(x + 14, h - 3); },
		// outside
		steps() { const up = h > 9; for (let i = 0; i < 3; i++) { shift(up ? -2 : 1, up ? -1 : 2); const x = g.length; flat(int(3, 5)); row(x, 2, h - 1); } flat(3); foe(g.length - 2, h); },
		spring() { if (h < 11) { h = 11; flat(4); } flat(4); L.springs.push({ x: (g.length - 0.5) * T, y: h * T, t: 0 }); for (let i = 2; i < 6; i++) coin(g.length - 1, h - i); h -= 5; const x = g.length; flat(8); row(x + 2, 3, h - 1); if (rnd() < 0.5) chest(x + 5, h); h += 2; flat(3); h = Math.min(12, h + 3); flat(3); },
		geysers() { const x = g.length; flat(14); for (let i = 0; i < 3; i++) { L.geysers.push({ x: (x + 3.5 + i * 3.7) * T, y: h * T, off: i * 1.1 + rnd() }); coin(x + 2 + i * 3, h - 1); coin(x + 3 + i * 3, h - 1); } },
		rain() { const x = g.length; flat(17); L.rain.push({ x0: (x + 1) * T, x1: (x + 16) * T, t: 0 }); row(x + 2, 5, h - 1); row(x + 10, 5, h - 1); foe(x + 12, h); },
		crates() { const x = g.length; flat(11); for (let i = 0; i < 3; i++) L.crates.push({ x: (x + 2.5 + i * 2) * T, y: h * T }); foe(x + 9, h); },
		// buildings only
		axes() { clear = 7; const x = g.length, k = 2 + (hard > 0.3 ? 1 : 0); flat(3 + k * 5); for (let i = 0; i < k; i++) { L.axes.push({ x: (x + 4 + i * 5) * T, y: (h - 7) * T, len: 5.9 * T, off: i * 1.3 }); row(x + 5 + i * 5, 3, h - 1); } },
		stamps() { clear = 6; const x = g.length, k = 3; flat(3 + k * 4); for (let i = 0; i < k; i++) { L.stamps.push({ x: (x + 4 + i * 4) * T, y: h * T, top: (h - 6) * T, off: i * 0.9 }); coin(x + 1 + i * 4, h - 1); coin(x + 2 + i * 4, h - 1); } },
		drips() { clear = 7; const x = g.length; flat(15); for (let i = 0; i < 4 + Math.round(hard * 2); i++) L.drips.push({ x: (x + 2 + i * 2.2) * T, y: (h - 7) * T, t: -1 }); row(x + 3, 9, h - 1); foe(x + 12, h); },
		bars() { clear = 8; const x = g.length; flat(16); for (let i = 0; i < 2; i++) L.bars.push({ x: (x + 5 + i * 6) * T, y: (h - 3.4) * T, n: 4, sp: (i ? -1 : 1) * (1.5 + hard * 0.5), off: i * 2 }); arc(x + 3, 4, h - 1); arc(x + 9, 4, h - 1); },
		darts() { clear = 6; const x = g.length; flat(15); L.darts.push({ x: (x + 14.6) * T, y: h * T - 20, off: 0, per: 1.7 - hard * 0.3 }); row(x + 2, 4, h - 1); row(x + 8, 4, h - 1); h = Math.max(9, h - 1); flat(4); },
		rolls() { clear = 6; const x = g.length; flat(20); L.rolls.push({ x0: (x + 1) * T, x1: (x + 18) * T, y: h * T, per: 2.9 - hard * 0.5, t: 0 }); arc(x + 3, 4, h - 1); arc(x + 11, 4, h - 1); },
		stairs() { steady(); clear = 7; const x = g.length; for (const d of h > 10 ? [-1, -1, -1, 1, 1, 1] : [1, 1, -1, -1, -1, 1]) { h = Math.max(8, Math.min(12, h + d)); const c = g.length; flat(3); coin(c + 1, h - 1); } foe(x + 9, g[x + 9]); foe(x + 15, g[x + 15]); },
		treasure() { steady(); clear = 9; const x = g.length; flat(15); plat(x + 5, h - 3, 5); chest(x + 3, h); chest(x + 7, h - 3); chest(x + 12, h); row(x + 5, 5, h - 1); foe(x + 9, h); if (hard > 0.3) foe(x + 13, h); },
		// a whole guard: the gate opens when all of them are beaten
		hall() {
			steady(); flat(3); clear = 9;
			const x = g.length, k = int(18, 22), list = [], m = 3 + (day === 8 ? 2 : 0) + Math.round(hard * 2), kinds = pool.filter((q) => !["worm", "mimic", "wisp", "ghost", "spider", "ufo", "stern"].includes(q));
			flat(k); plat(x + 4, h - 3, 4); plat(x + k - 8, h - 3, 4); row(x + 4, 4, h - 4); row(x + k - 8, 4, h - 4);
			for (let i = 0; i < m; i++) { const e = foe(x + 6 + Math.floor((i * (k - 8)) / m), h, pick(kinds.length ? kinds : ["shield"])); e.lim = [(x + 1) * T, (x + k - 1) * T]; list.push(e); }
			const a = foe(x + k - 6, h - 3, far ? "turret" : "archer"); a.perch = [(x + k - 8) * T, (x + k - 4) * T]; list.push(a);
			if (n > 105) { const cap = foe(x + k - 4, h, pick(sea ? ["krabbe", "schild"] : far ? ["robo", "bandit"] : ["shield", "lancer"])); cap.captain = true; cap.lim = [(x + 1) * T, (x + k - 1) * T]; list.push(cap); }
			L.halls.push({ x0: x * T, x1: (x + k) * T, y: h * T, list, st: 0, up: 0 });
			flat(5); if (rnd() < 0.7) chest(g.length - 3, h);
		},
	};
	const tools = { L, g, rnd, hard, flat, pit, shift, coin, row, arc, foe, steady, clear: (v) => (clear = v), get h() { return h; }, set h(v) { h = v; } };
	for (const k in PARTS3) parts[k] = () => PARTS3[k](tools);
	if (sea) for (const k in PARTS4) parts[k] = () => PARTS4[k](tools);
	const OUT = ["patrol", "patrol", "gap", "stones", "steps", "spring", "crumble", "mover", "lifts", "spikes", "storeys", "geysers", "crates", "rain"];
	const TRAPS = { cave: ["drips", "drips", "rolls", "bars", "spikes"], temple: ["darts", "rolls", "stamps", "bars", "spikes"], castle: ["axes", "stamps", "darts", "bars", "axes"], station: ["lasers", "belts", "stamps", "darts", "bars", "spikes"] }[th.in];
	const IN = ["patrol", "patrol", "gap", "stones", "crumble", "mover", "lifts", "storeys", "stairs", "treasure", ...TRAPS, ...TRAPS];
	const JUMPS = ["stones", "crumble", "mover", "lifts", "spring", "gap", "stones", "spikes"];
	// what a day looks like: [inside?, which parts, how many columns]
	const PLAN = sea ? plan4(th.in)[day] : far ? plan3(th.in)[day] : [
		[[0, OUT, 60], [1, IN, 60], [0, OUT, 40]],
		[[0, OUT, 14], [1, IN, 140], [0, OUT, 16]],
		[[0, OUT, 34], [1, ["hall", "patrol", "stairs"], 80], [0, OUT, 20], [1, ["hall", ...TRAPS], 45]],
		[[0, ["patrol", "patrol", "gap", "steps", "crates", "spikes", "geysers", "rain", "patrol"], 180]],
		[[1, TRAPS.concat("stairs", "gap"), 85], [0, OUT, 25], [1, TRAPS.concat("storeys", "crumble"), 65]],
		[[0, JUMPS, 95], [1, ["lifts", "stones", "mover", "treasure"], 40], [0, JUMPS, 45]],
		[[1, IN, 165]],
		[[0, OUT, 25], [1, ["treasure", ...TRAPS, "treasure", "stairs"], 80], [0, OUT, 25], [1, ["treasure", "storeys", "patrol"], 45]],
		[[0, ["hall", "patrol", "crates"], 50], [1, ["hall", "storeys", ...TRAPS], 70], [0, ["hall", "gap", "rain"], 55]],
		[[0, OUT, 20], [1, TRAPS.concat("patrol", "storeys"), 45]],
	][day];

	flat(8); row(4, 3, h - 1);
	if (opt.list) { /* the builder decides */ }
	else if (day === 3) { flat(4); item(g.length - 2, h - 2, RIDES[sea ? 7 : far ? 5 + (w % 2) : 1 + (w - 10) % 4]); flat(2); }
	else if (rnd() < 0.7) { flat(3); item(g.length - 1, h - 3); flat(2); }
	const total = PLAN.reduce((a, q) => a + q[2], 0) * (0.84 + hard * 0.12);
	let last = "", flags = 0;
	const flag = () => { flat(3); L.flags.push({ x: (g.length - 1.5) * T, y: h * T, on: false }); flat(2); };
	for (const key of opt.list || []) {
		if (key === "house") { if (inside) leave(); else enter(); L.parts.push([key, g.length]); continue; }
		if (TRAPS.concat("drips", "axes", "stamps", "darts", "rolls").includes(key) && !["spikes", "bars", "lasers", "belts"].includes(key) && !inside) enter();
		if (["steps", "spring", "geysers", "rain", "crates"].includes(key) && inside) leave();
		L.parts.push([key, g.length]);
		if (key === "flag") flag(); else if (["hens", "folk", "fairy"].includes(key)) { flat(8); L.marks.push({ key, x: (g.length - 3.5) * T, y: h * T }); } else if (key === "power") { flat(3); item(g.length - 1, h - 3); flat(2); } else parts[key]();
		clear = 7; flat(2);
	}
	if (opt.list && inside && !boss) leave();
	for (const [inn, menu, size] of opt.list ? [] : PLAN) {
		if (inn) enter(); else leave();
		const end = g.length + size * (0.84 + hard * 0.12);
		let first = menu[0] === "hall" || menu[0] === "treasure";
		while (g.length < end) {
			let key;
			do key = first ? menu[0] : pick(menu); while (key === last && menu.length > 1 && !first);
			first = false; last = key;
			L.parts.push([key, g.length]);
			parts[key]();
			clear = 7; flat(int(2, 3));
			if (rnd() < 0.3 + hard * 0.3) { flat(5); foe(g.length - 2, h); }
			if (!boss && flags < 2 && g.length > (total * (flags + 1)) / 3) { flags++; flag(); if (rnd() < 0.5) item(g.length - 1, h - 3); }
		}
	}

	// The arena stands inside the building of the boss, or in the open.
	steady();
	if (boss) enter();
	clear = 99; flat(3); L.flags.push({ x: (g.length - 1.5) * T, y: h * T, on: false });
	const a = g.length, aw = n > 100 && n % 100 === 0 ? 34 : boss ? 30 : 21;
	flat(aw);
	L.arena = { x0: a * T, x1: (a + aw) * T, y: h * T };
	if (boss) { plat(a + 4, h - 3, 4); plat(a + aw - 8, h - 3, 4); if (n > 100 && n % 100 === 0) plat(a + 14, h - 5, 6); }
	L.guard = { x: (a + aw - 6) * T, y: h * T };
	L.cage = { x: (a + aw + 3) * T, y: h * T };
	flat(8);
	L.width = g.length * T;

	// Ceilings: never lower than a jump needs, and high above every platform.
	const need = roof.slice();
	for (let c = 0; c < g.length; c++) if (wall[c] && roof[c]) for (let k = -2; k <= 2; k++) if (g[c + k] !== undefined && g[c + k] !== PIT) need[c] = Math.min(need[c], g[c + k] - 6);
	for (const p of L.plats) {
		const r = (p.kind === "lift" ? p.y0 : p.y) / T - 5, c0 = Math.floor(p.x / T) - 1, c1 = Math.ceil((p.x + p.w + (p.dx || 0)) / T) + 1;
		for (let c = c0; c <= c1; c++) if (need[c]) need[c] = Math.min(need[c], Math.floor(r));
	}
	for (const b of L.beams) for (let c = b.x0 / T - 1; c <= b.x1 / T; c++) if (need[c]) need[c] = Math.min(need[c], Math.floor(b.top / T) - 4);
	const fixed = [...L.axes, ...L.stamps, ...L.drips];
	for (let c = 0; c < g.length; c++) {
		if (th.in === "cave" && need[c] > 1 && !fixed.some((f) => Math.abs(f.x / T - c) < 3) && rnd() < 0.4) need[c]--;
		roof[c] = Math.max(0, need[c] || 0);
	}
	for (const f of L.axes) { const y = roof[Math.floor(f.x / T)] * T; f.len += f.y - y; f.y = y; }
	for (const f of L.stamps) f.top = roof[Math.floor(f.x / T)] * T;
	for (const f of L.drips) f.y = roof[Math.floor(f.x / T)] * T;

	// More monsters on quiet stretches.
	const near = (list, x, d) => list.some((o) => Math.abs(o.x + (o.w || 0) / 2 - x) < d * T);
	for (let c = 16; c < a - 5; c++) {
		const x = (c + 0.5) * T, level = [-3, -2, -1, 1, 2, 3].every((k) => g[c + k] === g[c]) && g[c] !== PIT;
		if (!level || near(L.enemies, x, 5) || near(L.flags, x, 5) || near(L.spikes, x, 4) || near(L.springs, x, 4) || near(L.chests, x, 2) || near(L.stamps, x, 2) || near(L.fences, x, 2) || near(L.ports, x, 3) || L.beams.some((q) => x > q.x0 - 40 && x < q.x1 + 40) || L.halls.some((q) => x > q.x0 - 60 && x < q.x1 + 60)) continue;
		if (rnd() < 0.2 + hard * 0.15) { inside = !!wall[c] && roof[c] > 0; foe(c, g[c]); }
	}
	for (let c = 1; c < g.length - 1; c++) if (g[c] !== PIT && !wall[c] && rnd() < 0.3) { const x = (c + rnd()) * T; if (g[Math.floor(x / T)] === g[c]) L.decor.push({ x, y: g[c] * T, s: 0.7 + rnd() * 0.6, v: rnd(), col: c }); }
	if (sea) addVents(L);
	return L;
}
