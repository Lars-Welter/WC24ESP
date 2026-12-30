"use strict";
// Blue World: worlds, weapons, shop prices and the generator for levels 1 to 100.
// No drawing and no DOM in here, so the rules can be tested on their own.

const T = 32; // tile size in world units
const ROWS = 14; // level height in tiles
const PIT = 99; // ground row of a column that has no ground

const WORLDS = [
	{ name: "Blauwiesen", boss: "Glutzahn", atk: ["charge", "leap"],
		story: "Die ersten Funken fallen auf die Blauwiesen. Die Blue Blys sitzen in Käfigen und rufen um Hilfe.",
		sky: ["#4fb0f5", "#dcf5ff"], hills: ["#a8dcf8", "#74bfee", "#4699dc"], top: "#37c6e4", body: "#2759bd", dark: "#183d90", decor: "flower" },
	{ name: "Kristallwald", boss: "Dornenbrand", atk: ["volley", "charge"],
		story: "Zwischen den Kristallen knistert es. Dornenbrand schießt aus dem Hinterhalt mit Feuerkugeln.",
		sky: ["#3f7fe4", "#c2e2ff"], hills: ["#97bdf3", "#6892e4", "#4268ca"], top: "#86e6ff", body: "#3246ac", dark: "#212f7e", decor: "crystal" },
	{ name: "Perlenküste", boss: "Siedeschere", atk: ["leap", "volley"],
		story: "Am Strand kocht das Wasser. Siedeschere bewacht die Perlen der Blue Blys.",
		sky: ["#2cb2e8", "#e8fcff"], hills: ["#96e4f0", "#55c2dc", "#2a96c4"], top: "#ffe7b0", body: "#2f86b5", dark: "#1c628e", decor: "palm" },
	{ name: "Nebelmoor", boss: "Qualmkönig", atk: ["summon", "rain"],
		story: "Rauch liegt über dem Moor. Der Qualmkönig ruft seine Glutlinge aus dem Nebel.",
		sky: ["#6a94b8", "#d3e4ec"], hills: ["#adc6d5", "#809fb7", "#58809c"], top: "#54b0a6", body: "#2b4d66", dark: "#1b3549", decor: "reed" },
	{ name: "Eisgipfel", boss: "Schmelzer", atk: ["charge", "pillars"],
		story: "Selbst das ewige Eis tropft schon. Schmelzer lässt Feuersäulen aus dem Boden schießen.",
		sky: ["#74c2ff", "#f4fcff"], hills: ["#d9f0fd", "#addaf5", "#78b5e2"], top: "#ffffff", body: "#5b9fd8", dark: "#3a79b6", decor: "ice" },
	{ name: "Wolkeninseln", boss: "Blitzbrand", atk: ["rain", "volley", "leap"],
		story: "Über den Wolken regnet es Feuer. Nur wer springt, kommt hier weiter.",
		sky: ["#3f86ee", "#ffdcea"], hills: ["#ffffff", "#dfeaff", "#b9cff8"], top: "#ffffff", body: "#8ba9ee", dark: "#6484d2", decor: "cloud" },
	{ name: "Aschewüste", boss: "Aschenhaupt", atk: ["pillars", "charge", "summon"],
		story: "Hier war einmal ein blauer See. Flamm Grudo hat nur Asche übrig gelassen.",
		sky: ["#87799a", "#f7cfae"], hills: ["#bda1a6", "#94798c", "#6c5d78"], top: "#c2b0ad", body: "#5d4c66", dark: "#42354c", decor: "ash" },
	{ name: "Glutminen", boss: "Schlackenkoloss", atk: ["leap", "pillars", "volley"],
		story: "In den Minen schmieden die Monster ihre Käfige. Der Koloss ist hart wie Schlacke.",
		sky: ["#20275a", "#6a4478"], hills: ["#48447a", "#363164", "#28254d"], top: "#7a84da", body: "#2a2b5a", dark: "#1b1b3e", decor: "ore" },
	{ name: "Lavaschlucht", boss: "Magmora", atk: ["rain", "pillars", "summon", "charge"],
		story: "Die Schlucht glüht bei Tag und Nacht. Magmora ist die letzte Wache vor der Festung.",
		sky: ["#5e1c40", "#ff9152"], hills: ["#a53a4c", "#782d45", "#50213a"], top: "#e0654a", body: "#45203e", dark: "#2e142b", decor: "lava" },
	{ name: "Flammenfestung", boss: "Flamm Grudo", atk: ["charge", "volley", "leap", "breath", "rain", "pillars", "summon"],
		story: "Das ist die Festung von Flamm Grudo. Alle Blue Blys hoffen auf Lars.",
		sky: ["#2c1030", "#d9431f"], hills: ["#732033", "#4c182e", "#301126"], top: "#9a5566", body: "#301834", dark: "#1f0e23", decor: "castle" },
];

// kind: melee, shot, or both. cd in seconds, reach and speed in world units.
const WEAPONS = [
	{ name: "Holzschwert", text: "Aus Opas altem Stuhlbein. Jeder fängt mal klein an", price: 0, dmg: 10, cd: 0.34, reach: 46 },
	{ name: "Kupferklinge", text: "Glänzt schön und ist etwas schneller als Holz", price: 90, dmg: 15, cd: 0.32, reach: 48 },
	{ name: "Wasserschleuder", text: "Platsch! Trifft auch aus der Entfernung", price: 380, dmg: 20, cd: 0.36, shot: { v: 430, n: 1, kind: "drop" } },
	{ name: "Eisschwert", text: "Kalte Klinge gegen heiße Monster. Nicht dranlecken", price: 750, dmg: 33, cd: 0.32, reach: 52 },
	{ name: "Frostspeer", text: "So lang, dass die Monster draußen bleiben", price: 1200, dmg: 50, cd: 0.36, reach: 78 },
	{ name: "Wellenstab", text: "Einmal schwenken, und die Welle spült durch alle Gegner", price: 2000, dmg: 68, cd: 0.4, shot: { v: 380, n: 1, kind: "wave", pierce: true } },
	{ name: "Sturmhammer", text: "Langsam wie Opa, aber gewaltig", price: 3000, dmg: 128, cd: 0.52, reach: 60 },
	{ name: "Sternenbogen", text: "Drei Eissterne auf einmal, Zielen fast überflüssig", price: 4300, dmg: 56, cd: 0.42, shot: { v: 480, n: 3, kind: "star" } },
	{ name: "Gletscherklinge", text: "Vorn ein Schlag, dahinter eine Frostwelle", price: 5800, dmg: 175, cd: 0.32, reach: 60, shot: { v: 400, n: 1, kind: "wave", dmg: 60 } },
	{ name: "Blaue Sturmflut", text: "Der ganze Stolz der Blue Blys. Flamm Grudo hasst sie", price: 7800, dmg: 250, cd: 0.3, reach: 66, shot: { v: 440, n: 1, kind: "wave", pierce: true, dmg: 125 } },
];

const HEART_PRICE = [100, 400, 1000, 2200, 4000];
const ARMOR_PRICE = [400, 2000, 5000];
const ARMOR_NAME = ["Lederweste", "Eispanzer", "Kristallrüstung"];
const MAGNET_PRICE = 250;
const MAX_POTIONS = 3;

const worldOf = (n) => Math.floor((n - 1) / 10);
const LEVELS = 400;
// Every world is built in ten days, but the way through the story uses only five of them: the first,
// three in between and the boss. These three are the ones with the most in them: the lever room, the
// rabbit child and a special day. Inside the game a level keeps its number from 1 to 400, so that old saves,
// codes and links stay right. Players see levelNo, from 1 to 200.
const DAYS = "358 459 278 568 247 389 379 489 267 458 457 368 278 569 346 679 279 238 235 369 245 389 359 257 234 489 368 269 279 234 379 245 268 468 267 568 356 245 257 456".split(" ");
const PATH = DAYS.flatMap((d, w) => [1, ...[...d].map(Number), 10].map((k) => w * 10 + k)), ON_PATH = new Set(PATH), PER_WORLD = 5;
const stepOn = (n) => PATH.find((k) => k >= n) || LEVELS; // the next level of the way, n itself if it belongs to it
const nextLevel = (n) => stepOn(n + 1);
const levelNo = (n) => PATH.indexOf(stepOn(n)) + 1;
const turnOf = (n) => (ON_PATH.has(n) ? PATH.indexOf(n) % PER_WORLD : ((n - 1) % 10) >> 1); // which fifth of a world
const enemyHp = (n) => n > 200 ? enemyHp(200) * Math.pow(1.0125, n - 200) : n > 100 ? enemyHp(100) * Math.pow(1.022, n - 100) : 18 * Math.pow(1.036, n - 1) * (1 + Math.min(0.25, Math.max(0, n - 3) / 60));
const potionPrice = (top) => 15 + 10 * worldOf(top);

function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// opt: only for levels outside the story. seed: other dice; more in makeLevel2.
function makeLevel(n, opt = {}) {
	if (n > 100 || opt.list) return makeLevel2(n, opt);
	const rnd = rng(opt.seed || n * 7919 + 13);
	const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
	const w = worldOf(n);
	const boss = n % 10 === 0;
	const g = [];
	const L = { n, w, boss, g, plats: [], coins: [], enemies: [], springs: [], spikes: [], geysers: [], rain: [], crates: [], flags: [], decor: [], parts: [] };
	let h = 11;

	const flat = (k) => { for (let i = 0; i < k; i++) g.push(h); };
	const pit = (k) => { for (let i = 0; i < k; i++) g.push(PIT); };
	const shift = (a, b) => { h = Math.max(6, Math.min(12, h + int(a, b))); };
	const coin = (c, r) => L.coins.push({ x: (c + 0.5) * T, y: (r + 0.5) * T });
	const row = (c, k, r) => { for (let i = 0; i < k; i++) coin(c + i, r); };
	const arc = (c, k, r) => { for (let i = 0; i < k; i++) coin(c + i, r - Math.round(1.6 * Math.sin((Math.PI * (i + 0.5)) / k))); };
	const plat = (c, r, k, kind, more) => { const p = { x: c * T, y: r * T, w: k * T, kind: kind || "solid", ...more }; L.plats.push(p); return p; };

	// Which monsters may appear, from easy to hard.
	const pool = ["glut", "glut"];
	if (n > 4) pool.push("frog");
	if (n > 7) pool.push("fly");
	if (n > 12) pool.push("spit", "frog");
	if (n > 20) pool.push("rock");
	if (n > 40) pool.push("ghost");
	if (n > 60) pool.push("rock", "spit", "ghost");
	const foe = (c, r, type) => L.enemies.push({ type: type || pool[int(0, pool.length - 1)], x: (c + 0.5) * T, y: r * T });

	const parts = {
		meadow() {
			const x = g.length, k = int(9, 13);
			flat(k);
			if (rnd() < 0.5) row(x + 2, int(4, 6), h - 1); else arc(x + 2, 6, h - 1);
			foe(x + k - 3, h);
			if (n > 6 && rnd() < 0.3 + n / 160) foe(x + 4, h);
			if (n > 45 && rnd() < n / 200) foe(x + k - 5, h);
		},
		gap() {
			const x = g.length, k = n < 4 ? 2 : int(2, 3);
			pit(k);
			arc(x - 1, k + 2, h - 1);
			shift(-1, 1);
			flat(4);
		},
		steps() {
			const up = h > 9;
			for (let i = 0; i < 3; i++) {
				shift(up ? -2 : 1, up ? -1 : 2);
				const x = g.length;
				flat(int(3, 4));
				row(x, 2, h - 1);
			}
			if (rnd() < 0.5) { flat(3); foe(g.length - 2, h); }
		},
		terraces() {
			const x = g.length;
			flat(14);
			plat(x + 2, h - 3, 3);
			row(x + 2, 3, h - 4);
			const up = Math.max(2, h - 6);
			plat(x + 6, up, 4);
			row(x + 6, 4, up - 1);
			if (n > 5) foe(x + 8, h);
			if (n > 15 && rnd() < 0.6) foe(x + 12, h - 3, "fly");
		},
		stones() {
			const k = int(2, 3 + (n > 30 ? 1 : 0));
			let r = h;
			for (let i = 0; i < k; i++) {
				pit(int(2, 3));
				r = Math.max(7, Math.min(12, r + int(-1, 1)));
				const s = int(2, 3);
				plat(g.length, r, s);
				row(g.length, s, r - 1);
				pit(s);
			}
			pit(2);
			h = Math.max(6, Math.min(12, r + int(0, 1)));
			flat(4);
		},
		crumble() {
			const k = int(3, 4);
			for (let i = 0; i < k; i++) {
				pit(2);
				plat(g.length, h, 2, "crumble");
				coin(g.length + (i % 2), h - 1);
				pit(2);
			}
			pit(2);
			flat(4);
		},
		mover() {
			const x = g.length, k = int(8, 11);
			pit(k);
			plat(x + 1, h, 3, "move", { x0: (x + 1) * T, dx: (k - 5) * T, sp: 0.75 + n / 260 });
			arc(x + 2, k - 4, h - 2);
			flat(4);
		},
		spring() {
			if (h < 11) { h = 11; flat(4); }
			flat(4);
			L.springs.push({ x: (g.length - 0.5) * T, y: h * T, t: 0 });
			for (let i = 2; i < 6; i++) coin(g.length - 1, h - i);
			h -= 5;
			const x = g.length;
			flat(6);
			row(x + 2, 3, h - 1);
			h += 2;
			flat(3);
			h = Math.min(12, h + 3);
			flat(3);
		},
		spikes() {
			flat(3);
			const k = 1 + (n > 25 ? 1 : 0) + (n > 65 ? 1 : 0);
			for (let i = 0; i < 2; i++) {
				const x = g.length;
				L.spikes.push({ x: x * T, y: h * T, w: k * T });
				flat(k);
				arc(x - 1, k + 2, h - 1);
				flat(5);
			}
		},
		geysers() {
			const x = g.length;
			flat(13);
			for (let i = 0; i < 3; i++) {
				L.geysers.push({ x: (x + 3.5 + i * 3.5) * T, y: h * T, off: i * 1.1 + rnd() });
				coin(x + 2 + i * 3, h - 1);
				coin(x + 3 + i * 3, h - 1);
			}
		},
		rain() {
			const x = g.length;
			flat(16);
			L.rain.push({ x0: (x + 1) * T, x1: (x + 15) * T, t: 0 });
			row(x + 2, 4, h - 1);
			row(x + 9, 4, h - 1);
			foe(x + 12, h);
		},
		crates() {
			const x = g.length;
			flat(9);
			for (let i = 0; i < int(2, 3); i++) L.crates.push({ x: (x + 2.5 + i * 2) * T, y: h * T });
			foe(x + 7, h);
		},
	};

	const menu = ["meadow", "meadow", "meadow", "gap", "gap", "steps", "terraces", "crates"];
	if (n > 2) menu.push("stones");
	if (n > 5) menu.push("spikes");
	if (n > 10) menu.push("crumble", "spring");
	if (n > 20) menu.push("mover", "stones");
	if (n > 40) menu.push("geysers", "spring");
	if (n > 50) menu.push("rain", "mover");
	if (n > 60) menu.push("geysers", "crumble", "spikes", "meadow");
	// Every world shows its own speciality more often.
	const special = ["meadow", "terraces", "stones", "crumble", "geysers", "mover", "spikes", "crates", "rain", "geysers"][w];
	menu.push(special, special);

	flat(9);
	row(5, 3, h - 1);
	const length = boss ? 40 : Math.round(92 + n * 0.8);
	let last = "", halfway = false;
	while (g.length < length) {
		let key;
		do key = menu[int(0, menu.length - 1)]; while (key === last);
		last = key;
		L.parts.push([key, g.length]);
		parts[key]();
		flat(int(2, 3));
		if (n > 1 && rnd() < 0.35 + n / 220) {
			flat(5);
			foe(g.length - 2, h);
		}
		if (!boss && !halfway && g.length > length / 2) {
			halfway = true;
			flat(3);
			L.flags.push({ x: (g.length - 1.5) * T, y: h * T, on: false });
			flat(2);
		}
	}

	// The arena: a guardian (or the boss) stands in front of the cage.
	if (h < 9) { h += 2; flat(3); }
	if (h < 9) { h += 2; flat(3); }
	flat(3);
	L.flags.push({ x: (g.length - 1.5) * T, y: h * T, on: false });
	const a = g.length, aw = boss ? 28 : 20;
	flat(aw);
	L.arena = { x0: a * T, x1: (a + aw) * T, y: h * T };
	if (boss) {
		plat(a + 4, h - 3, 4);
		plat(a + 20, h - 3, 4);
	}
	L.guard = { x: (a + aw - 6) * T, y: h * T };
	L.cage = { x: (a + aw + 3) * T, y: h * T };
	flat(8);
	L.width = g.length * T;

	// Extra monsters on long quiet stretches. They have their own dice, so the
	// ground, the coins and the traps of every level stay as they are.
	if (n > 3) {
		const dice = rng((opt.seed || n * 3571) + 7), end = boss ? a - 4 : a - 5;
		for (let c = 14; c < end; c++) {
			const level = [-3, -2, -1, 1, 2, 3].every((k) => g[c + k] === g[c]) && g[c] !== PIT, x = (c + 0.5) * T;
			const near = (list, d) => list.some((o) => Math.abs(o.x + (o.w || 0) / 2 - x) < d * T);
			if (!level || near(L.enemies, 6) || near(L.flags, 5) || near(L.spikes, 4) || near(L.springs, 4)) continue;
			if (dice() < 0.1 + n / 700) L.enemies.push({ type: pool[Math.floor(dice() * pool.length)], x, y: g[c] * T });
		}
	}

	for (let c = 1; c < g.length - 1; c++) {
		if (g[c] !== PIT && rnd() < 0.3) L.decor.push({ x: (c + rnd()) * T, y: g[c] * T, s: 0.7 + rnd() * 0.6, v: rnd(), col: c });
	}
	L.decor = L.decor.filter((d) => g[Math.floor(d.x / T)] * T === d.y);
	return L;
}

// On lerex.org the game lives in spiele/blue-world/. The selection there shows how far one has got.
const IN_HUB = /\/spiele\/[^/]+\/(index\.html)?$/.test(location.pathname);
