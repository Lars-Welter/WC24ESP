"use strict";
// Blue World, part 3: Lars in space. Worlds 21 to 30, weapons, clothes, mounts, titles,
// new traps for the generator in welt2.js. No drawing in here.

// grav: how strongly Lars is pulled down, 1 is like at home. space: stars instead of clouds.
WORLDS.push(
	{ name: "Mondwiesen", boss: "Kraterkönig Plopp", atk: ["leap", "quake", "rain"], in: "cave", decor: "crater", sun: "#7fc8ff", grav: 0.66, space: 1, night: true, minion: "blob",
		story: "Mitten in der Nacht macht es klick, und die Sonne ist weg. Rudi Raffzahn hat sie geklaut! Seine Rakete ist zum Mond geflogen. Lars leiht sich die von Opa Hase und fliegt hinterher.",
		sky: ["#0b1038", "#3c4a94"], hills: ["#6d78b4", "#545e9c", "#3d4680"], top: "#e8ecff", body: "#8a93bd", dark: "#525b88", wall: ["#4a5280", "#373e66"], pool: ["#c9b8ff", "#7a5ae0", "#2e1f78"],
		foes: ["blob", "imp", "robo", "stern", "shield"] },
	{ name: "Käsemond", boss: "Baron von Löcherig", atk: ["volley", "charge", "summon"], in: "cave", decor: "cheese", sun: "#fff3c0", grav: 0.7, space: 1, minion: "blob",
		story: "Der zweite Mond ist wirklich aus Käse. Die Bewohner sind sehr stolz auf ihre Löcher. Fall nicht hinein, und sag nichts über den Geruch.",
		sky: ["#2a1a50", "#e08a5a"], hills: ["#f0c05a", "#d99a3a", "#b0742a"], top: "#ffe27a", body: "#f0b43a", dark: "#b87820", wall: ["#c98a2e", "#a06a1e"], pool: ["#fff6b0", "#ffd23a", "#c98a10"],
		foes: ["blob", "bandit", "wheel", "frog", "stern", "robo"] },
	{ name: "Rostplanet", boss: "Schrottkapitän Nieten", atk: ["rockets", "charge", "quake"], in: "station", decor: "scrap", sun: "#ffb27a", grav: 0.95,
		story: "Auf dem Rostplaneten landet alles, was keiner mehr braucht: Toaster, Raketen und ein sehr beleidigter Rasenmäher. Alles, was Räder hat, fährt dir über die Füße.",
		sky: ["#4a2238", "#e88a4a"], hills: ["#a85a3c", "#84432f", "#613024"], top: "#e08a4a", body: "#7a4634", dark: "#4a2a22", wall: ["#5e3a34", "#472a26"], pool: ["#d8ff6a", "#7fce2a", "#2f6a14"],
		foes: ["wheel", "robo", "beetle", "turret", "golem", "bandit"] },
	{ name: "Ringstadt", boss: "Wachtmeister Blech", atk: ["laser", "zaps", "charge"], in: "station", decor: "city", sun: "#ffe0f0", grav: 0.85, space: 1, night: true, minion: "ufo",
		story: "Rund um den Ringplaneten schwebt eine Stadt. Hier gibt es für alles ein Formular. Springen ist erlaubt, aber nur mit Stempel.",
		sky: ["#101a50", "#7a5ac8"], hills: ["#5a5ab0", "#434594", "#2f3276"], top: "#8fe8ff", body: "#4a5a9c", dark: "#2c3770", wall: ["#3a477f", "#2b3563"], pool: ["#8ff0ff", "#2f8fe0", "#122f7a"],
		foes: ["robo", "ufo", "turret", "shield", "wheel", "bandit"] },
	{ name: "Eiskomet", boss: "Zitterzahn der Kalte", atk: ["rain", "dive", "orbs"], in: "cave", decor: "comet", sun: "#e8fbff", grav: 0.72, space: 1,
		story: "Ein Komet saust durchs All, und du stehst obendrauf. Zieh dich warm an. Rudi hat hier eine Pause gemacht und seinen Kakao verschüttet.",
		sky: ["#061a4a", "#4ac0e8"], hills: ["#a8e4f8", "#74c4e8", "#4a9cd0"], top: "#f4fdff", body: "#6ab4e0", dark: "#34719f", wall: ["#3a7cae", "#2b628e"], pool: ["#eaffff", "#8fdcff", "#3a86d0"],
		foes: ["stern", "blob", "golem", "ghost", "wisp", "ufo"] },
	{ name: "Neonplanet", boss: "DJ Donnerbass", atk: ["quake", "blades", "zaps", "leap"], in: "station", decor: "neon", sun: "#ff8af0", grav: 0.8, space: 1, night: true, minion: "stern",
		story: "Auf dem Neonplaneten ist immer Party. Sogar die Monster haben Rhythmus. Seit die Sonne fehlt, merkt hier allerdings niemand, dass es Morgen ist.",
		sky: ["#180a3a", "#b02a9a"], hills: ["#5a1f94", "#42177a", "#2c0f5c"], top: "#ff5ad8", body: "#3a1a78", dark: "#200e4c", wall: ["#32186a", "#241050"], pool: ["#b8ff5a", "#2af08a", "#0a7a5a"],
		foes: ["stern", "robo", "wheel", "mage", "blob", "ufo"] },
	{ name: "Gewitterriese", boss: "Blitzgräfin Zack", atk: ["laser", "rain", "blink", "zaps"], in: "temple", decor: "storm", sun: "#e6dcff", grav: 0.9, night: true, minion: "wisp",
		story: "Dieser Planet besteht nur aus Wolken und schlechter Laune. Halte dich von den Wolkentempeln fern. Ach so, da musst du ja hinein.",
		sky: ["#1a1f48", "#8a7ac0"], hills: ["#6a68a8", "#4f4f8e", "#393a72"], top: "#c8c0ff", body: "#565494", dark: "#33335f", wall: ["#454480", "#343464"], pool: ["#fff6a0", "#ffd23a", "#7a5ad0"],
		foes: ["wisp", "ufo", "mage", "gargoyle", "turret", "stern"] },
	{ name: "Traumnebel", boss: "Der große Gähner", atk: ["orbs", "summon", "suck", "leap"], in: "temple", decor: "dream", sun: "#fff0ff", grav: 0.64, space: 1, minion: "blob",
		story: "Wer durch den Traumnebel fliegt, wird müde. Hier ist alles weich, bunt und ein bisschen unlogisch. Nicht einschlafen, Lars!",
		sky: ["#5a3aa8", "#ffc0e8"], hills: ["#f0b8f0", "#c894e4", "#9c74d0"], top: "#ffe0f6", body: "#b48ae0", dark: "#7a58b0", wall: ["#8f6cc4", "#7656a8"], pool: ["#ffffff", "#ffc8f0", "#c88af0"],
		foes: ["blob", "ghost", "spider", "wisp", "mimic", "stern"] },
	{ name: "Schwarzes Loch", boss: "Nimmersatt", atk: ["suck", "rockets", "quake", "blink"], in: "station", decor: "void", sun: "#1a0a30", grav: 0.76, space: 1, night: true, minion: "ufo",
		story: "Das Schwarze Loch frisst alles: Sterne, Socken und die Fernbedienung. Dahinter leuchtet etwas. Das muss die Sonne sein!",
		sky: ["#04040f", "#3a1a5e"], hills: ["#2a1a4c", "#1e123a", "#140b28"], top: "#8a5aff", body: "#2a1c50", dark: "#150c2c", wall: ["#241844", "#180f30"], pool: ["#ffd8a0", "#ff7a3a", "#5a0a4a"],
		foes: ["ufo", "turret", "golem", "robo", "wheel", "mage", "bandit"] },
	{ name: "Rudis Sonnenpalast", boss: "Rudi 3000", atk: ["rockets", "charge", "zaps", "suck", "quake", "laser", "dive", "summon", "blades"], in: "castle", decor: "sunny", sun: "#fff6a0", grav: 0.85, space: 1, minion: "bandit",
		story: "Rudis Palast glänzt vor Gold, und mittendrin strahlt die Sonne. Rudi sitzt in seinem Riesenroboter und gibt nichts mehr her. Aber warum hat er sie überhaupt genommen?",
		sky: ["#5a1a4a", "#ffb03a"], hills: ["#e88a3a", "#c0602e", "#8c3f2a"], top: "#ffd84a", body: "#a0522e", dark: "#642e22", wall: ["#7c3f30", "#5c2c26"], pool: ["#fffbe0", "#ffd84a", "#ff8a1f"],
		foes: ["bandit", "robo", "turret", "wheel", "ufo", "golem", "shield", "stern"] },
);
const PART3 = 201;

WEAPONS.push(
	{ name: "Kometenpeitsche", text: "Lang wie ein Kometenschweif. Trifft alles, was sich weit weg sicher fühlt", price: 70000, dmg: 3500, cd: 0.27, reach: 118 },
	{ name: "Lichtklinge", text: "Macht wusch und wumm. So schnell, dass man sie kaum sieht", price: 110000, dmg: 2900, cd: 0.17, reach: 76 },
	{ name: "Planetenhammer", text: "Klopft an, und der ganze Planet macht auf. Mit Beben in beide Richtungen", price: 160000, dmg: 8200, cd: 0.48, reach: 78, shot: { v: 360, n: 1, kind: "quake", pierce: true, dmg: 3300 } },
	{ name: "Sonnenklinge", text: "Ein echter Sonnenstrahl mit Griff. Bitte nicht hineinsehen", price: 230000, dmg: 5800, cd: 0.27, reach: 86, shot: { v: 520, n: 1, kind: "wave", pierce: true, dmg: 2800 } },
);
CLOTHES.push(
	{ name: "Raumanzug", text: "Halte Sprung gedrückt, dann sinkt Lars so langsam wie eine Feder", price: 45000 },
	{ name: "Discostar", text: "Glitzer im Blut: Jeder fünfte Schlag trifft dreimal so hart", price: 80000 },
	{ name: "Sonnenritter", text: "Von innen warm: Alle zehn Sekunden heilt ein halbes Herz", price: 130000 },
);
MOUNTS.push(
	{ name: "Mondkuh", text: "Springt über den Mond und auch über alles andere. Kleine Gegner rennt sie um", price: 60000 },
	{ name: "Untertasse", text: "Schwebt, wenn du Sprung hältst, und ist flott unterwegs. Parkt immer im Halteverbot", price: 100000 },
);
RIDES.push("cow", "ufo");
Object.assign(POWERS, { cow: ["Mondkuh!", 0], ufo: ["Untertasse!", 0] });

[
	["Kleiner Schritt für Lars", "Großer Käse", "Alles Schrott", "Bitte Schuhe abtreten", "Frostige Landung", "Licht an!", "Es zieht sich zu", "Augen zu", "Immer dem Sog nach", "Vor Rudis Haustür"],
	["Unter dem Krater", "Durch die Löcher", "Im Bauch der Fabrik", "Kellergeschoss 42", "Das Eislabyrinth", "Kabelsalat", "Im Wolkenkeller", "Unter dem Kopfkissen", "Ganz tief drin", "Rudis Tresorraum"],
	["Mondpatrouille", "Die Käsewache", "Rost am Tor", "Ausweis bitte!", "Schneeball frei!", "Einlass nur mit Glitzer", "Blitzableiter", "Schäfchen zählen", "Letzte Tankstelle", "Banditen am Zaun"],
	["Ritt zum Rand", "Käserennen", "Schrottrallye", "Überholspur", "Auf dem Schweif", "Nachtfahrt", "Reiten im Regen", "Traumtänzer", "Ritt am Abgrund", "Galopp ins Licht"],
	["Vorsicht, Laser", "Reingefallen", "Bandsalat", "Nicht auf den Knopf!", "Glatteis und Gemeinheiten", "Falsches Licht", "Hochspannung", "Albtraum", "Alles dreht sich", "Rudis Alarmanlage"],
	["Hüpf, hüpf, hoch!", "Von Loch zu Loch", "Kranführer", "Dachterrasse", "Sternschnuppen fangen", "Laser und Leitern", "Über den Wolken", "Schweben erlaubt", "Umlaufbahn", "Dem Licht entgegen"],
	["Rückseite des Mondes", "Reifekeller", "Stromausfall", "Sperrstunde", "Schwarzes Eis", "Stecker gezogen", "Gewitternacht", "Tiefschlaf", "Kein Stern zu sehen", "Wer hat das Licht geklaut?"],
	["Mondsilber", "Goldgelb gereift", "Schatz im Schrott", "Das Fundbüro", "Tiefkühltruhe", "Goldene Schallplatte", "Topf am Regenbogen", "Traumhaft reich", "Verlorene Schätze", "Rudis Beute"],
	["Invasion der Glibber", "Alles rollt", "Aufstand der Toaster", "Großeinsatz", "Eiszeit", "Der Bass muss raus", "Donnerwetter", "Kissenschlacht", "Kein Zurück", "Alle für Rudi"],
].forEach((l, day) => MOTTOS[day].push(...l));

const gravity = () => (G.room ? 1 : (WORLDS[G.L.w].grav || 1) * (G.quirk === "moon" ? 0.72 : 1));
// How many columns a jump crosses, for parts that depend on the gravity.
const leapOf = (w) => Math.max(3, Math.min(6, Math.floor((1130 / (1500 * (WORLDS[w].grav || 1))) * 6.25) - 2));

// More parts for makeLevel2. o: its tools; h is read and set through o.h.
const PARTS3 = {
	leap(o) { o.clear(8); const k = leapOf(o.L.w); for (let i = 0; i < 2; i++) { const x = o.g.length; o.pit(k); o.arc(x - 1, k + 2, o.h - 2); o.shift(-1, 1); o.flat(4); } if (o.rnd() < 0.5) o.foe(o.g.length - 2, o.h); },
	// a beam that carries Lars, over a pit or up to a ledge
	beam(o) {
		o.steady(); o.clear(9); const x = o.g.length;
		if (o.rnd() < 0.55 || o.h < 11) { const k = 6; o.pit(k); o.L.beams.push({ x0: x * T, x1: (x + k) * T, y: LH, top: (o.h - 2.4) * T }); o.row(x + 1, 4, o.h - 4); o.flat(4); }
		else { o.flat(6); o.L.beams.push({ x0: (x + 3) * T, x1: (x + 6) * T, y: o.h * T, top: (o.h - 5.6) * T }); for (let i = 2; i < 6; i++) o.coin(x + 4, o.h - i); o.h -= 4; o.flat(6); o.row(x + 8, 3, o.h - 1); o.h += 2; o.flat(3); o.h = Math.min(12, o.h + 2); o.flat(3); }
	},
	lasers(o) { o.clear(6); const x = o.g.length, k = 3 + (o.hard > 0.8 ? 1 : 0); o.flat(3 + k * 4); for (let i = 0; i < k; i++) { o.L.fences.push({ x: (x + 4 + i * 4) * T, y: o.h * T, off: i * 0.8 }); o.coin(x + 5 + i * 4, o.h - 1); o.coin(x + 6 + i * 4, o.h - 1); } },
	belts(o) { o.clear(7); const x = o.g.length, d = o.rnd() < 0.5 ? 1 : -1; o.flat(18); o.L.belts.push({ x0: (x + 1) * T, x1: (x + 17) * T, y: o.h * T, dir: d }); for (const c of [5, 11]) { o.L.spikes.push({ x: (x + c) * T, y: o.h * T, w: 2 * T }); o.arc(x + c - 1, 4, o.h - 1); } o.foe(x + 15, o.h); },
	ports(o) { o.steady(); o.clear(8); const x = o.g.length; o.flat(6); o.pit(11); o.shift(-2, 1); o.flat(7); o.L.ports.push({ x: (x + 4) * T, y: o.g[x + 4] * T, tx: (x + 19) * T, ty: o.h * T }); o.row(x + 20, 4, o.h - 1); if (o.rnd() < 0.5) o.foe(x + 23, o.h); },
};
const OUT3 = ["patrol", "patrol", "leap", "leap", "beam", "stones", "steps", "ports", "mover", "lifts", "spikes", "storeys", "geysers", "crates", "rain", "spring", "belts", "lasers"];
const TRAPS3 = { cave: ["drips", "rolls", "bars", "spikes", "lasers"], temple: ["darts", "stamps", "bars", "lasers", "rolls"], castle: ["axes", "stamps", "lasers", "belts", "darts"], station: ["lasers", "belts", "stamps", "lasers", "belts"] };
const plan3 = (kind) => {
	const TR = TRAPS3[kind], IN = ["patrol", "patrol", "leap", "beam", "crumble", "mover", "lifts", "storeys", "stairs", "treasure", "ports", ...TR, ...TR], JUMPS = ["leap", "leap", "beam", "stones", "crumble", "mover", "lifts", "spring", "ports"];
	return [
		[[0, OUT3, 60], [1, IN, 60], [0, OUT3, 40]],
		[[0, OUT3, 14], [1, IN, 140], [0, OUT3, 16]],
		[[0, OUT3, 34], [1, ["hall", "patrol", "stairs"], 80], [0, OUT3, 20], [1, ["hall", ...TR], 45]],
		[[0, ["patrol", "patrol", "leap", "steps", "crates", "spikes", "beam", "rain", "belts"], 180]],
		[[1, TR.concat("stairs", "gap"), 85], [0, OUT3, 25], [1, TR.concat("ports", "crumble"), 65]],
		[[0, JUMPS, 95], [1, ["lifts", "beam", "mover", "treasure"], 40], [0, JUMPS, 45]],
		[[1, IN, 165]],
		[[0, OUT3, 25], [1, ["treasure", ...TR, "treasure", "stairs"], 80], [0, OUT3, 25], [1, ["treasure", "storeys", "patrol"], 45]],
		[[0, ["hall", "patrol", "crates"], 50], [1, ["hall", "storeys", ...TR], 70], [0, ["hall", "leap", "rain"], 55]],
		[[0, OUT3, 20], [1, TR.concat("patrol", "storeys"), 45]],
	];
};

// People and animals up there.
PETS.push(["kluki", "kalb", "dackel"], ["kalb", "kluki", "hen"], ["dackel", "kluki", "cat"], ["dackel", "cat", "kluki"], ["penguin", "kluki", "kalb"], ["kluki", "dackel", "pig"], ["kluki", "owl", "dackel"], ["sheep", "sheep", "kalb"], ["kluki", "cat", "snail"], ["dackel", "hen", "kluki"]);
Object.assign(PET_TALK, {
	kluki: ["Blip!", "Blip blip?", "Klu?", "Bring mich zu deinem Huhn!", "Friede! Und Keks?", "Drei Augen, null Durchblick"], kalb: ["Muh!", "Muuuhnd!", "Muh, schwebt!", "Mondmilch ist aus", "Muh macht der Mond"], dackel: ["Wuff. Piep.", "Bitte Öl streicheln", "Akku: 12 Prozent", "Stöckchen.exe", "Wau. Wau. Fehler."],
});
Object.assign(FOLK, {
	ada: { name: "Astronautin Ada", where: 0, from: 201, gift: 5, lines: ["Houston, wir haben ein Problem: Der Kaffee schwebt.", "Hast du meinen Schraubenzieher gesehen? Er war eben noch unten. Oben. Hier.", "Hier oben hört dich niemand pupsen. Zum Glück.", "Ich zähle Sterne. Bei 4312 hat mich ein Huhn unterbrochen.", "In der Schwerelosigkeit wiege ich nichts. Das ist die beste Diät.", "Vermisst ihr da unten auch die Sonne? Mein Solartoaster ist kalt."] },
	piep: { name: "Roboter Piep", where: 0, from: 201, gift: 4, lines: ["Ich bin kein Roboter. Klick. Doch.", "Bitte wähle alle Bilder mit Ampeln aus.", "Fehler 404: Witz nicht gefunden.", "Ich habe Gefühle. Sie sind in Version 2 geplant.", "Null, eins, null, eins, eins. Das war ein Gedicht.", "Rudi hat mir die Batterien geklaut. Aus dem Rücken. Während ich redete."] },
	zorni: { name: "Zornak a. D.", where: 1, from: 201, gift: 6, lines: ["Dämonenkönig war gestern. Jetzt verkaufe ich Eis.", "Schoko, Vanille oder Schwefel?", "Du wieder! Keine Sorge, ich bin in Therapie.", "Weißt du, was schwerer ist als die Weltherrschaft? Waffeln, die nicht tropfen.", "Rudi? Der hat bei mir noch drei Kugeln offen.", "Meine Mutter sagt, der neue Beruf steht mir."] },
});
Object.assign(PET_CARD, { kluki: ["Kluki", "Kommt in Frieden. Und wegen der Kekse."], kalb: ["Mondkalb", "Schwebt beim Niesen drei Meter hoch."], dackel: ["Blechdackel", "Wedelt mit 40 Umdrehungen pro Minute."] });
Object.assign(FOLK_CARD, { ada: "Sucht seit zwei Jahren ihren Schraubenzieher. Er kreist um sie.", piep: "Hat Humor, aber nur montags geladen.", zorni: "Früher Dämonenkönig, heute Eisverkäufer. Er wirkt glücklicher." });
Object.assign(FOE_CARD, {
	robo: ["Blechsoldat", "Schießt erst und fragt dann nach dem Passwort."], ufo: ["Untertasse", "Falsch geparkt über deinem Kopf."], blob: ["Glibber", "Hau drauf, dann sind es zwei. Mathe ist gemein."], turret: ["Raketentonne", "Ihre Raketen kennen deinen Namen."],
	wheel: ["Rollrad", "Kann nicht bremsen und will auch nicht."], stern: ["Zackenstern", "Schnuppe? Ist ihm schnuppe."], bandit: ["Waschbärbandit", "Einer von Rudis Cousins. Es gibt viele."],
});
BOSS_CARD.push("Macht plopp, wenn er landet. Daher der Name.", "Stinkreich. Vor allem stink.", "Lacht nur, wenn man ihn ölt.", "Schreibt Strafzettel für zu hohes Springen.", "Ihm ist kalt, und du bist schuld.", "Der Bass wohnt in seinem Bauch.", "Kommt schnell zur Sache. Und zur Steckdose.", "Gähnt so breit, dass Planeten hineinpassen.", "Hat die Speisekarte gegessen. Und den Kellner.", "Rudi in Groß und aus Blech. Innen sitzt ein ganz kleiner Waschbär.");
