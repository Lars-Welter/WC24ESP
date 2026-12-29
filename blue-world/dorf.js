"use strict";
// Blue World: the rabbit village. Every freed Blue Bly moves in, houses are built with
// coins, most of them help Lars a little, and Grandpa Rabbit hands out tasks.

// need: how many Blue Blys have to live here first. The order is part of the save code.
const HOUSES = [
	{ id: "brunnen", name: "Wunschbrunnen", price: 80, need: 2, text: "Wirf einmal am Tag eine Münze hinein und warte ab." },
	{ id: "feld", name: "Möhrenfeld", price: 200, need: 5, text: "Nach jedem Level wachsen Möhren. Du erntest sie als Münzen." },
	{ id: "baeckerei", name: "Bäckerei", price: 600, need: 10, text: "Möhrenkuchen macht stark: Lars hat ein Herz mehr." },
	{ id: "stall", name: "Hühnerstall", price: 900, need: 15, text: "Nach jedem Boss schenken dir die Hühner einen Blautrank. Frag nicht, wie." },
	{ id: "schmiede", name: "Schmiede", price: 1800, need: 25, text: "Der Schmied kennt den Händler: Im Laden ist alles um ein Zehntel billiger." },
	{ id: "bibliothek", name: "Bibliothek", price: 2500, need: 35, text: "Hier steht, wo die Karten für dein Album stecken." },
	{ id: "wiese", name: "Festwiese", price: 3500, need: 45, text: "Minispiele, sooft du willst." },
	{ id: "garten", name: "Feengarten", price: 5000, need: 60, text: "Die Feen geben Lars vor jedem Boss einen Schild mit." },
	{ id: "baumhaus", name: "Baumhaus", price: 7000, need: 75, text: "Bringt gar nichts. Ist aber ein Baumhaus!" },
	{ id: "karussell", name: "Karussell", price: 10000, need: 90, text: "Die Blue Blys fahren im Kreis und jubeln. Mehr ist es nicht, weniger auch nicht." },
	{ id: "rathaus", name: "Rathaus", price: 16000, need: 110, text: "Bürgermeister Lars! Opa Hase zahlt für Aufgaben das Doppelte." },
	{ id: "sternwarte", name: "Sternwarte", price: 26000, need: 140, text: "Lars kennt jetzt die Sterne und sieht im Dunkeln weiter." },
];
const SITE = 11, SITE0 = 15; // columns between two sites, and the first of them
const perk = (id) => !(G && G.job && G.job.fair) && save.built.includes(id);
const freed = (s = save) => Object.keys(s.stars).length;
const cost = (p) => (save.built.includes("schmiede") ? Math.round(p * 0.9) : p);
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

// Tasks of Grandpa Rabbit, one after the other. They get bigger with every round.
const TASKS = [
	["pet", 8, "Begrüße {n} Tiere"], ["talk", 3, "Rede unterwegs mit {n} Leuten"], ["foe", 25, "Besiege {n} Monster"], ["fairy", 3, "Triff {n} Feen"], ["crate", 6, "Mach {n} Kisten auf"],
	["secret", 2, "Finde {n} Geheimgänge"], ["clean", 3, "Schaffe {n} Level ohne Niederlage"], ["gold", 1, "Fange {n} goldene Hasen"], ["coins", 500, "Sammle {n} Münzen ein"], ["mini", 2, "Spiele {n} Minispiele"], ["thief", 2, "Schnapp dir {n} Mal Rudi Raffzahn"], ["day", 1, "Schaffe das Level des Tages, {n} Mal"],
];
function task() {
	const k = save.task.k, [id, n, text] = TASKS[k % TASKS.length], round = Math.floor(k / TASKS.length), w = worldOf(save.top);
	const goal = id === "coins" ? Math.round((n * coinValue(w)) / 10) * 10 : Math.ceil(n * (1 + round * 0.5));
	return { id, goal, have: Math.min(goal, save.task.n), done: save.task.n >= goal, text: text.replace("{n}", de(goal)).replace("1 goldene Hasen", "einen goldenen Hasen").replace(", 1 Mal", ""), gift: Math.round((25 + 5 * (k % TASKS.length)) * coinValue(w) * (save.built.includes("rathaus") ? 2 : 1)) };
}
function tally(id, v = 1) {
	const a = TASKS[save.task.k % TASKS.length];
	if (a[0] !== id || (G && G.job && G.job.calm)) return;
	const before = task().done; save.task.n += v;
	if (!before && task().done && G) G.texts.push({ x: G.p.x, y: G.p.y - 118, s: "Aufgabe für Opa Hase geschafft!", col: "#8ff0ff", t: 2.4 });
}
// After a level of the story: carrots grow, and the hens thank Lars for a beaten boss.
function harvest(n, first) {
	const v = Math.round(coinValue(worldOf(n)) * 7);
	if (save.built.includes("feld")) save.crop = Math.min(save.crop + v, v * 6);
	if (n % 10 === 0 && save.built.includes("stall") && save.pot < maxPot(save)) save.pot++;
	if (first) save.fresh = 1;
}

// The village is a level without monsters. ------------------------------------------------

const CHAT = [
	"Schön hier, oder? Früher war hier ein Käfig.", "Ich wohne im Haus mit dem blauen Dach. Alle Dächer sind blau.", "Heute gibt es Möhrensuppe. Gestern auch. Morgen: Überraschung! Möhrensuppe.", "Wir haben einen Verein gegründet: Hopp e. V.", "Lars! Mein Held! Kannst du mein Fahrrad reparieren?",
	"Ich schlafe jetzt ohne Gitter. Total ungewohnt.", "Der Wächter war gar nicht so schlimm. Sein Mundgeruch schon.", "Pst, das Huhn da drüben ist der Bürgermeister. Denkt es jedenfalls.", "Ich baue ein Haus aus Möhren. Es wird immer kleiner. Ich habe Hunger.", "Wenn du noch einen von uns findest: Wir haben ein Bett frei!",
	"Meine Ohren hören das Gras wachsen. Es ist sehr laut.", "Ich trainiere für das Wettrennen gegen den Goldhasen. Platz zwei ist mir sicher.", "Mein Garten, meine Regeln: keine Lava!", "Hast du Knopf gesehen? Der spielt Verstecken und ist zu gut.",
];
const WISHES = [
	["Der Brunnen spuckt Münzen!", (v) => 6 * v], ["Ein Frosch wirft dir Kleingeld zu.", (v) => 3 * v], ["Der Brunnen rülpst. Dann fliegt Gold.", (v) => 9 * v], ["Unten ruft jemand: Danke! Und wirft etwas zurück.", (v) => 5 * v], ["Glückstag! Der Eimer ist voll.", (v) => 14 * v],
];

function makeVillage() {
	const n = SITE0 + HOUSES.length * SITE + 14, g = Array(n).fill(11), rnd = rng(4711);
	const L = { n: 1, w: 0, boss: false, g, plats: [], coins: [], enemies: [], springs: [], spikes: [], geysers: [], rain: [], crates: [], flags: [], decor: [], parts: [], rooms: [], motto: "Hasendorf" };
	for (const k of EXTRAS) L[k] = [];
	const y = 11 * T;
	L.arena = { x0: 1e6, x1: 1e6, y }; L.guard = { x: 1e6, y }; L.cage = { x: 1e6, y }; L.width = n * T;
	const F = (L.life = { folk: [], pets: [], fairies: [], lids: [], doors: [], runners: [], ambush: [], pig: null });
	F.folk.push({ x: 8.5 * T, y, who: "opa", line: 0, dir: -1, calm: true });
	const many = Math.min(26, freed());
	for (let i = 0; i < many; i++) { const x = (6 + rnd() * (n - 14)) * T; F.pets.push({ x, y, kind: "bly", x0: x, dir: rnd() < 0.5 ? 1 : -1, name: BLYS[i % BLYS.length], col: ["#2d9bff", "#4a7dff", "#28c3f0", "#6f8bff"][i % 4], size: 0.8 + rnd() * 0.3 }); }
	if (save.built.includes("stall")) for (let i = 0; i < 4; i++) { const x = (SITE0 + 3 * SITE + 2 + i) * T; F.pets.push({ x, y, kind: "hen", x0: x, dir: 1 }); }
	for (const k of ["cat", "duck"]) if (freed() > (k === "cat" ? 8 : 20)) { const x = (20 + rnd() * 60) * T; F.pets.push({ x, y, kind: k, x0: x, dir: 1 }); }
	for (let c = 1; c < n - 1; c++) if (rnd() < 0.4 && Math.abs(((c - SITE0 + 200 * SITE) % SITE) - 0) > 2) L.decor.push({ x: (c + rnd()) * T, y, s: 0.7 + rnd() * 0.5, v: rnd(), col: c });
	return L;
}
const VILLAGE = { calm: true, label: "Hasendorf", title: "Hasendorf", make: makeVillage, end() {}, draw: drawVillage, step: stepVillage };
function toVillage() { play(1, VILLAGE); G.open = true; G.boss.hp = 0; }
const siteX = (i) => (SITE0 + i * SITE + 0.5) * T;

// What stands in front of Lars: a site, a house or Grandpa. Shown as a sign with a button.
function stepVillage() {
	const p = G.p; let i = -1;
	for (let k = 0; k < HOUSES.length; k++) if (Math.abs(p.x - siteX(k)) < 78) i = k;
	G.near = Math.abs(p.x - 8.5 * T) < 90 ? "opa" : i >= 0 ? HOUSES[i].id : "";
}
const NO_DEAL = { key: "", h: "", t: "", b: "", ok: false };
function dealNow() {
	const id = G.near, h = HOUSES.find((q) => q.id === id);
	if (id === "opa") { const q = task(); return { h: "Opa Hase", t: `${q.text}. ${q.done ? "Gut gemacht!" : `Bisher ${de(q.have)} von ${de(q.goal)}.`} Belohnung: ${de(q.gift)} Münzen.`, b: q.done ? "Belohnung holen" : "", ok: true }; }
	if (!h) return NO_DEAL;
	if (!save.built.includes(id)) {
		const few = freed() < h.need;
		return { h: h.name, t: h.text, b: few ? `Erst wenn ${h.need} Blue Blys hier wohnen` : `Bauen für ${de(h.price)} Münzen`, ok: !few && save.coins >= h.price };
	}
	if (id === "brunnen") return save.well === today() ? { h: h.name, t: "Heute hast du schon geworfen. Morgen wieder!", b: "", ok: false } : { h: h.name, t: h.text, b: "Münze werfen", ok: save.coins > 0 };
	if (id === "feld") return { h: h.name, t: save.crop ? "Die Möhren sind reif." : "Hier wächst gerade nichts. Schaff erst ein Level.", b: save.crop ? `Ernten: ${de(save.crop)} Münzen` : "", ok: true };
	if (id === "bibliothek") return { h: h.name, t: h.text, b: "Album ansehen", ok: true };
	if (id === "schmiede") return { h: h.name, t: h.text, b: "Zum Laden", ok: true };
	if (id === "wiese") return { h: h.name, t: h.text, b: "Minispiele", ok: true };
	return { h: h.name, t: h.text, b: "", ok: false };
}
function deal() {
	const p = G.p, id = G.near, h = HOUSES.find((q) => q.id === id), d = dealNow();
	if (!d.b || !d.ok) return;
	if (id === "opa") { save.coins += task().gift; save.task = { k: save.task.k + 1, n: 0 }; sfx.win(); puff(8.5 * T, 10 * T, "#ffe45c", 26, 220); mood(G.L.life.folk[0], "Tüchtig, tüchtig! Zu meiner Zeit gab es dafür eine halbe Möhre.", 4); }
	else if (!save.built.includes(id)) { save.coins -= h.price; save.built.push(id); save.built = HOUSES.map((q) => q.id).filter((q) => save.built.includes(q)); G.fresh_ = { id, t: G.t }; sfx.win(); G.shake = 0.3; for (const k of [-60, 0, 60]) puff(p.x + k, 10.5 * T, k ? "#fff" : "#ffe45c", 22, 240); banner(h.name + " steht!"); }
	else if (id === "brunnen") { save.well = today(); const [s, v] = vary("wish", WISHES), c = v(Math.round(coinValue(worldOf(save.top)))); save.coins += c; sfx.chest(); puff(siteX(0), 10 * T, "#ffe45c", 24, 230); G.texts.push({ x: p.x, y: p.y - 74, s: `${s} +${de(c)}`, col: "#ffe45c", t: 2.6 }); }
	else if (id === "feld") { G.texts.push({ x: p.x, y: p.y - 74, s: "+" + de(save.crop), col: "#ffe45c", t: 1.6 }); save.coins += save.crop; save.crop = 0; sfx.chest(); puff(siteX(1), 10.4 * T, "#ff9a3a", 24, 200); }
	else if (id === "bibliothek") show("album"); else if (id === "schmiede") show("shop"); else if (id === "wiese") show("fair");
	store(); hudKey = "";
}
let dealKey = "";
function dealSign() {
	const d = G.job && G.job.calm && screen === "play" ? dealNow() : NO_DEAL, key = d.h + d.t + d.b + d.ok;
	if (key === dealKey) return;
	dealKey = key; $("deal").hidden = !d.h;
	$("dealH").textContent = d.h; $("dealT").textContent = d.t; $("dealB").hidden = !d.b; $("dealB").textContent = d.b; $("dealB").disabled = !d.ok;
}

// Pictures --------------------------------------------------------------------------------

const wall = (c, x, y, w, h, col) => { box(c, x, y, w, h, 5, col); line(c, INK, 2.2); };
const roofOf = (c, x, y, w, h, col) => { path(c, [x - 9, y, x + w / 2, y - h, x + w + 9, y]); c.fillStyle = col; c.fill(); line(c, INK, 2.2); };
const door = (c, x, y, col = "#8f5a2a") => { c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 10, y - 20); c.quadraticCurveTo(x, y - 33, x + 10, y - 20); c.lineTo(x + 10, y); c.closePath(); c.fillStyle = col; c.fill(); line(c, INK, 1.8); oval(c, x + 5, y - 13, 1.6, 1.6, "#ffe45c"); };
const pane = (c, x, y, r = 8) => { oval(c, x, y, r, r, "#fff3b0"); line(c, INK, 1.8); path(c, [x - r, y, x + r, y], false); line(c, INK, 1.3); path(c, [x, y - r, x, y + r], false); line(c, INK, 1.3); };
const board = (c, x, y, s, col = "#ffe9c4") => { c.font = "13px 'Titan One', 'Arial Black', sans-serif"; const w = c.measureText(s).width + 16; box(c, x - w / 2, y - 11, w, 20, 5, col); line(c, INK, 1.7); c.fillStyle = INK; c.textAlign = "center"; c.fillText(s, x, y + 4); };
const HOUSE_ART = {
	brunnen(c, t) { for (const k of [-22, 18]) { box(c, k, -62, 5, 44, 2, "#8f5a2a"); line(c, INK, 1.6); } roofOf(c, -28, -58, 56, 24, "#3f78f0"); path(c, [0, -58, 0, -34], false); line(c, INK, 1.6); box(c, -7, -36 + Math.sin(t * 1.4) * 4, 14, 11, 3, "#c98a4b"); line(c, INK, 1.6); wall(c, -30, -24, 60, 25, "#b7c7ea"); for (let i = 0; i < 6; i++) { box(c, -27 + (i % 3) * 19 + (i > 2 ? 6 : 0), i > 2 ? -10 : -21, 14, 8, 2, "#93a3c4"); } oval(c, 0, -24, 28, 5, "#2c9ed6"); line(c, INK, 1.6); },
	feld(c, t) { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -62 + i * 25, s = Math.min(1, save.crop / Math.max(1, 14 * coinValue(worldOf(save.top)))) * 0.8 + 0.4; oval(c, x, 0, 13, 6, "#8f5a2a"); line(c, INK, 1.4); at(c, x, -3, () => { if (save.crop) { path(c, [-5, 0, 5, 0, 2, -5, -2, -5]); c.fillStyle = "#ff9a3a"; c.fill(); line(c, INK, 1.1); } for (const k of [-1, 0, 1]) { path(c, [0, -4, k * 6 + Math.sin(t * 2 + i) * 1.5, -20 + Math.abs(k) * 4], false); line(c, "#2fae5f", 3); } }, 1, s); } for (let i = 0; i < 7; i++) { box(c, -80 + i * 26, -20, 5, 21, 2, "#fff"); line(c, INK, 1.3); } at(c, 64, 2, () => { path(c, [0, 0, 0, -52], false); line(c, "#8f5a2a", 4); path(c, [-20, -34, 20, -34], false); line(c, "#8f5a2a", 4); box(c, -10, -42, 20, 24, 4, "#e8323c"); line(c, INK, 1.6); oval(c, 0, -52, 9, 9, "#ffe3a0"); line(c, INK, 1.6); path(c, [-14, -58, 14, -58, 6, -70, -6, -70]); c.fillStyle = "#c98a4b"; c.fill(); line(c, INK, 1.6); at(c, 20, -36, () => PET_ART.owl(c, {}, t, 0), 1, 0.45); }); },
	baeckerei(c, t) { wall(c, -52, -70, 104, 71, "#ffe3c4"); roofOf(c, -52, -68, 104, 40, "#ff7a9a"); box(c, 26, -122, 15, 34, 3, "#c98a4b"); line(c, INK, 2); for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; c.globalAlpha = 0.7 * (1 - k); oval(c, 34 + Math.sin(t + i) * 5, -126 - k * 46, 6 + k * 9, 6 + k * 8, "#fff"); } c.globalAlpha = 1; door(c, -26, 0); box(c, -4, -46, 46, 28, 4, "#fff3b0"); line(c, INK, 1.8); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#fff" : "#e8323c"; c.beginPath(); c.arc(0 + i * 8, -47, 4, 0, Math.PI); c.fill(); } for (const x of [8, 26]) { oval(c, x, -24, 8, 5, "#e0a05a"); line(c, INK, 1.2); } board(c, 0, -80, "Bäckerei"); },
	stall(c, t) { wall(c, -46, -52, 92, 53, "#e8604a"); roofOf(c, -46, -50, 92, 34, "#8f5a2a"); for (const x of [-46, 40]) { c.fillStyle = "#fff"; c.fillRect(x, -50, 5, 50); } door(c, 0, 0, "#6b3f1f"); for (const x of [-28, 28]) pane(c, x, -30, 7); path(c, [8, -8, 34, 1], false); line(c, INK, 6); path(c, [8, -8, 34, 1], false); line(c, "#c98a4b", 3.4); at(c, -4, -80, () => PET_ART.hen(c, {}, t, 0), 1, 0.8); },
	schmiede(c, t) { wall(c, -50, -62, 100, 63, "#8d9cc4"); roofOf(c, -50, -60, 100, 32, "#3a4a80"); box(c, -40, -118, 17, 46, 3, "#5f687d"); line(c, INK, 2); at(c, -32, -116, () => flameBody(c, 14, 20 + Math.sin(t * 8) * 3, t * 2, FIRE)); c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, -30); c.quadraticCurveTo(-12, -48, 6, -30); c.lineTo(6, 0); c.closePath(); c.fillStyle = "#2a1a30"; c.fill(); line(c, INK, 2); at(c, -12, 0, () => flameBody(c, 22, 26, t * 1.6, FIRE)); box(c, 18, -14, 26, 7, 2, "#5f687d"); line(c, INK, 1.6); box(c, 26, -8, 10, 9, 1, "#5f687d"); line(c, INK, 1.6); at(c, 34, -40, () => { c.rotate(-0.6 + Math.abs(Math.sin(t * 4)) * 0.6); drawWeapon(c, 6); }, 1, 0.62); },
	bibliothek(c, t) { wall(c, -54, -72, 108, 73, "#dfe8ff"); path(c, [-62, -70, 0, -104, 62, -70]); c.fillStyle = "#6f8bff"; c.fill(); line(c, INK, 2.2); for (const x of [-44, -20, 14, 38]) { box(c, x - 3, -70, 9, 70, 3, "#fff"); line(c, INK, 1.6); } door(c, 0, 0, "#7a5cff"); for (let i = 0; i < 5; i++) { box(c, 60 + (i % 2) * 2, -8 - i * 8, 26, 8, 2, ["#ff7aa8", "#5fd36a", "#ffc933", "#3f9bff", "#ff8a2a"][i]); line(c, INK, 1.4); } oval(c, 0, -84, 9, 9, "#ffe45c"); line(c, INK, 1.6); path(c, [-5, -80, -5, -88, 0, -86, 5, -88, 5, -80, 0, -78]); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.1); },
	wiese(c, t) { for (const k of [-1, 1]) { c.save(); c.translate(k * 34, 0); path(c, [-32, 0, -26, -44, 26, -44, 32, 0]); c.fillStyle = "#fff"; c.fill(); for (let i = 0; i < 4; i++) { path(c, [-26 + i * 15 - 2, -44, -26 + i * 15 + 5, -44, -32 + i * 18 + 6, 0, -32 + i * 18 - 2, 0]); c.fillStyle = k < 0 ? "#e8323c" : "#3f9bff"; c.fill(); } path(c, [-32, 0, -26, -44, 26, -44, 32, 0]); line(c, INK, 2); path(c, [-34, -42, 0, -84, 34, -42]); c.fillStyle = k < 0 ? "#e8323c" : "#3f9bff"; c.fill(); line(c, INK, 2); path(c, [0, -84, 0, -100], false); line(c, INK, 2); path(c, [0, -100, 16 + Math.sin(t * 5) * 2, -95, 0, -90]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.4); path(c, [-8, 0, 0, -32, 8, 0]); c.fillStyle = "#2a1a30"; c.fill(); c.restore(); } board(c, 0, -112 + Math.sin(t * 2) * 2, "Festwiese"); },
	garten(c, t) { for (let i = 0; i < 9; i++) { const x = -56 + i * 14; at(c, x, 1, () => { const s = Math.sin(t * 1.6 + i) * 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -14, s, -24 - (i % 3) * 8); line(c, "#1f9a6a", 3); const y = -26 - (i % 3) * 8; for (let k = 0; k < 6; k++) oval(c, s + Math.cos(k * 1.05) * 6, y + Math.sin(k * 1.05) * 6, 4.4, 4.4, ["#ff9ec2", "#c9a0ff", "#ffe45c", "#8ff0ff"][i % 4]); oval(c, s, y, 4, 4, "#fff"); }); } c.beginPath(); c.arc(0, -26, 52, Math.PI * 1.02, Math.PI * 1.98); line(c, INK, 9); c.beginPath(); c.arc(0, -26, 52, Math.PI * 1.02, Math.PI * 1.98); line(c, "#7fe0a0", 5); for (let i = 0; i < 3; i++) at(c, Math.sin(t * 0.8 + i * 2) * 42, -56 + Math.sin(t * 1.3 + i) * 14, () => drawFairy(c, { kind: ["heal", "luck", "bunny"][i], t: t + i }, t), 1, 0.8); },
	baumhaus(c, t) { c.beginPath(); c.moveTo(-16, 1); c.quadraticCurveTo(-8, -40, -14, -86); c.lineTo(14, -86); c.quadraticCurveTo(8, -40, 18, 1); c.closePath(); c.fillStyle = "#8f5a2a"; c.fill(); line(c, INK, 2.2); for (const [x, y, r] of [[-38, -122, 28], [38, -122, 28], [0, -146, 34], [-20, -106, 24], [22, -106, 24]]) { oval(c, x, y, r + 2, r + 2, INK); } for (const [x, y, r] of [[-38, -122, 28], [38, -122, 28], [0, -146, 34], [-20, -106, 24], [22, -106, 24]]) oval(c, x, y, r, r, "#3fae6e"); wall(c, -26, -92, 52, 36, "#e0b06a"); roofOf(c, -26, -90, 52, 24, "#3f78f0"); pane(c, -10, -74, 7); door(c, 12, -56); box(c, -34, -58, 68, 7, 3, "#c98a4b"); line(c, INK, 1.8); for (const x of [-34, -24]) { path(c, [x, -52, x, 0], false); line(c, INK, 3.4); path(c, [x, -52, x, 0], false); line(c, "#e0b06a", 1.8); } for (let y = -46; y < 0; y += 10) { path(c, [-34, y, -24, y], false); line(c, INK, 2.4); } at(c, -10, -92 - Math.abs(Math.sin(t * 3)) * 5, () => drawBly(c, t, "#28c3f0", 1), 1, 0.45); },
	karussell(c, t) { box(c, -58, -9, 116, 10, 4, "#e8323c"); line(c, INK, 2); const a = t * 0.9; for (const back of [true, false]) { for (let i = 0; i < 6; i++) { const u = a + i * 1.047; if (Math.sin(u) < 0 !== back) continue; const x = Math.cos(u) * 44, s = back ? 0.52 : 0.66, y = -12 - Math.abs(Math.sin(t * 3 + i)) * 8; path(c, [x, -74, x, -8], false); line(c, "#ffc933", 2.6); at(c, x, y, () => drawBly(c, t + i, ["#2d9bff", "#ff9ec2", "#28c3f0", "#8fd36a", "#c9a0ff", "#ffb35a"][i], 1), Math.sin(u) > 0 ? 1 : -1, s); } if (back) { box(c, -7, -76, 14, 68, 3, "#fff"); line(c, INK, 1.8); } } for (let i = 0; i < 8; i++) { path(c, [-62 + i * 15.5, -72, -62 + (i + 1) * 15.5, -72, 0, -108]); c.fillStyle = i % 2 ? "#fff" : "#3f9bff"; c.fill(); } path(c, [-62, -72, 62, -72, 0, -108]); line(c, INK, 2.2); for (let i = 0; i < 9; i++) oval(c, -58 + i * 14.5, -70, 3, 3, Math.floor(t * 4 + i) % 2 ? "#ffe45c" : "#ff7aa8"); star(c, 0, -112, 8, "#ffe45c"); line(c, INK, 1.4); },
	rathaus(c, t) { wall(c, -62, -76, 124, 77, "#fff3d6"); path(c, [-70, -74, -50, -104, 50, -104, 70, -74]); c.fillStyle = "#1d5fd8"; c.fill(); line(c, INK, 2.2); wall(c, -19, -140, 38, 66, "#ffe9b8"); roofOf(c, -19, -138, 38, 30, "#1d5fd8"); oval(c, 0, -118, 13, 13, "#fff"); line(c, INK, 2); const h = new Date(), m = h.getMinutes() / 60; for (const [a, l] of [[m * 6.283, 10], [((h.getHours() % 12) + m) * 0.5236, 6.5]]) { path(c, [0, -118, Math.sin(a) * l, -118 - Math.cos(a) * l], false); line(c, INK, 2); } door(c, 0, 0, "#c22b3c"); for (const x of [-42, 42]) { pane(c, x, -54, 9); pane(c, x, -24, 9); } path(c, [0, -168, 0, -188], false); line(c, INK, 2); path(c, [0, -188, 20 + Math.sin(t * 5) * 2, -182, 0, -176]); c.fillStyle = "#2d9bff"; c.fill(); line(c, INK, 1.5); board(c, 0, -46, "Rathaus"); },
	sternwarte(c, t) { wall(c, -36, -56, 72, 57, "#cdd6f2"); c.beginPath(); c.arc(0, -56, 38, Math.PI, 0); c.closePath(); c.fillStyle = "#4a3bb8"; c.fill(); line(c, INK, 2.2); c.save(); c.translate(6, -74); c.rotate(-0.75 + Math.sin(t * 0.5) * 0.15); box(c, 0, -8, 52, 16, 4, "#ffc933"); line(c, INK, 2); box(c, 48, -10, 9, 20, 3, "#fff"); line(c, INK, 1.8); c.restore(); path(c, [-5, -94, -14, -58, 14, -58, 9, -92]); c.fillStyle = "#241a66"; c.fill(); line(c, INK, 1.6); door(c, -14, 0, "#4a3bb8"); pane(c, 16, -28, 9); for (let i = 0; i < 5; i++) star(c, -48 + i * 24, -118 - (i % 2) * 14, 4 + Math.sin(t * 3 + i) * 1.4, "#ffe45c"); },
};
// Homes of the Blue Blys on the hill behind, one for every ten who are free.
function cottage(c, i, t) {
	const col = ["#3f78f0", "#ff7a9a", "#5fc46a", "#ffb03a", "#9a6cf0"][i % 5];
	if (i % 3 === 1) { box(c, -17, -34, 34, 35, 8, "#fff3e0"); line(c, INK, 2); c.beginPath(); c.moveTo(-32, -30); c.quadraticCurveTo(-24, -66, 0, -66); c.quadraticCurveTo(24, -66, 32, -30); c.quadraticCurveTo(0, -40, -32, -30); c.closePath(); c.fillStyle = col; c.fill(); line(c, INK, 2.2); for (const [x, y, r] of [[-14, -48, 5], [4, -56, 6], [17, -44, 4]]) oval(c, x, y, r, r, "#fff"); door(c, 0, 0); }
	else { wall(c, -25, -36, 50, 37, i % 2 ? "#fff3e0" : "#e6f3ff"); roofOf(c, -25, -34, 50, 30, col); door(c, -8, 0); pane(c, 13, -20, 6); }
}
function drawVillage(c, t, seen) {
	const y = 11 * T, L = G.L;
	// the hill behind
	c.beginPath(); c.moveTo(-60, y + 4); for (let x = -60; x <= L.width + 60; x += 40) c.lineTo(x, y - 34 - Math.sin(x / 210) * 12); c.lineTo(L.width + 60, y + 4); c.closePath(); c.fillStyle = "#6fc9ea"; c.fill(); line(c, "rgba(11,27,82,.25)", 2);
	const homes = Math.min(30, Math.floor(freed() / 10) + (freed() ? 1 : 0));
	for (let i = 0; i < homes; i++) { const x = (11 + ((i * 7 + 3) % 30) * 4.6) * T; if (seen(x, 40)) at(c, x, y - 32 - Math.sin(x / 210) * 12, () => cottage(c, i, t), 1, 0.62); }
	// sign at the entrance
	box(c, 3.2 * T, y - 46, 6, 47, 2, "#8f5a2a"); line(c, INK, 1.6); board(c, 3.3 * T, y - 48, `Hasendorf, ${de(freed())} Blue Blys`);
	box(c, 7 * T - 20, y - 15, 44, 5, 2, "#c98a4b"); line(c, INK, 1.6);
	HOUSES.forEach((h, i) => {
		const x = siteX(i); if (!seen(x, 120)) return;
		if (save.built.includes(h.id)) { const f = G.fresh_ && G.fresh_.id === h.id ? Math.min(1, (t - G.fresh_.t) * 2.2) : 1, k = f < 1 ? f * (1 + Math.sin(f * 3.14) * 0.35) : 1; at(c, x, y + 1, () => { c.scale(1, Math.max(0.05, k)); HOUSE_ART[h.id](c, t); }); return; }
		// building site
		for (const k of [-46, 46]) { box(c, x + k - 3, y - 26, 6, 27, 2, "#c98a4b"); line(c, INK, 1.4); } for (const q of [-20, -10]) { path(c, [x - 48, y + q, x + 48, y + q], false); line(c, INK, 6); path(c, [x - 48, y + q, x + 48, y + q], false); line(c, "#ffc933", 3.6); }
		c.globalAlpha = 0.22; at(c, x, y + 1, () => HOUSE_ART[h.id](c, 0)); c.globalAlpha = 1; board(c, x, y - 32, freed() < h.need ? `ab ${h.need} Blue Blys` : de(h.price) + " Münzen");
	});
	if (save.built.length === HOUSES.length) at(c, L.width - 7 * T, y + 1, () => { box(c, -30, -26, 60, 27, 3, "#b7c7ea"); line(c, INK, 2); at(c, 0, -26, () => drawLars(c, { t: 0.5, run: 0, weapon: 9, armor: 5, fit: 0, swing: -1 }), 1, 1.5); board(c, 0, -13, "Lars der Retter"); });
}

// More: everything beside the next level ------------------------------------------------------

function buildMore() {
	const d = save.day.d === today();
	const items = [
		["day", "Level des Tages", d ? `Heute geschafft in ${clockText(save.day.t)}` : "Jeden Tag ein neues, für alle gleich", (c) => { box(c, -22, -40, 44, 40, 5, "#fff"); line(c, INK, 2.2); box(c, -22, -40, 44, 13, 5, "#d93a08"); line(c, INK, 2.2); c.fillStyle = INK; c.font = "20px 'Titan One', sans-serif"; c.textAlign = "center"; c.fillText(new Date().getDate(), 0, -7); }],
		["build", "Baukasten", "Bau eigene Level und verschicke sie", (c) => { drawPlat(c, { x: -26, y: -14, w: 52, kind: "solid" }, WORLDS[0], 0); path(c, [-14, -14, -7, -34, 0, -14]); c.fillStyle = "#ff7a2a"; c.fill(); line(c, INK, 1.6); drawCoin(c, 14, -26, 0); }],
		["duo", "Zu zweit", ["Lotte Langohr will mitspielen", "Lotte läuft allein mit", "Lars und Lotte, zwei Spieler"][save.duo], (c) => { at(c, 10, 0, () => drawLars(c, { t: 1, run: 0, weapon: 0, armor: 0, fit: 0, swing: -1 }), 1, 0.8); at(c, -14, 0, () => drawLotte(c, { t: 1 }), 1, 0.95); }],
		["mode", "Schwierigkeit", MODES[save.mode].name, (c) => { for (let i = 0; i < 3; i++) at(c, -20 + i * 20, 0, () => flameBody(c, 16, 22 + i * 9, 1 + i, i <= save.mode ? FIRE : ["#b9c5de", "#d5dff0", "#eef3ff", "#5d6ea8"])); }],
		["album", "Album", `${cards().filter((k) => save.met[k.id]).length} von ${cards().length} Karten`, (c) => { for (const [x, a, col] of [[-10, -0.22, "#8fd2ff"], [6, 0.12, "#fff"]]) { c.save(); c.translate(x, -4); c.rotate(a); box(c, -13, -36, 27, 37, 4, col); line(c, INK, 2); at(c, 1, -5, () => PET_ART.hen(c, {}, 1, 0), 1, 0.7); c.restore(); } }],
		["films", "Kino", "Die Filme noch einmal ansehen", (c) => { box(c, -26, -30, 52, 30, 5, "#26357a"); line(c, INK, 2.2); at(c, -26, -31, () => { c.rotate(-0.22); box(c, 0, -10, 52, 10, 2, "#fff"); line(c, INK, 2); for (let i = 0; i < 4; i++) { path(c, [4 + i * 13, -1, 10 + i * 13, -9, 15 + i * 13, -9, 9 + i * 13, -1]); c.fillStyle = INK; c.fill(); } }); path(c, [-6, -23, -6, -7, 9, -15]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.6); }],
		["saves", "Spielstand", "Code sichern oder laden", (c) => { box(c, -22, -40, 44, 40, 6, "#3f9bff"); line(c, INK, 2.2); box(c, -12, -40, 24, 14, 2, "#dfe8ff"); line(c, INK, 1.6); box(c, -15, -19, 30, 19, 2, "#fff"); line(c, INK, 1.6); }],
		["help", "Hilfe und Ton", save.sound ? "Tasten, Ton ist an" : "Tasten, Ton ist aus", (c) => { oval(c, 0, -21, 21, 21, "#ffc933"); line(c, INK, 2.2); c.fillStyle = INK; c.font = "30px 'Titan One', sans-serif"; c.textAlign = "center"; c.fillText("?", 0, -11); }],
	];
	$("moreList").innerHTML = items.map(([id, a, b], i) => `<button data-go="${id}" ${i ? "" : "data-first"}><canvas width="140" height="110" data-more="${i}" aria-hidden="true"></canvas><b>${a}</b><span>${b}</span></button>`).join("");
	for (const e of document.querySelectorAll("[data-more]")) { const c = e.getContext("2d"); c.translate(70, 100); c.scale(2, 2); items[+e.dataset.more][3](c); }
}
const clockText = (ms) => { const s = ms / 1000, m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0").replace(".", LANG === "en" ? "." : ",")} min`; };
