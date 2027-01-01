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
const freed = (s = save) => Object.keys(s.stars).length * 2; // everybody brings a friend along
// Where the sign of a house is, in the picture
function signBox() {
	const d = $("deal"); if (d.hidden) return null;
	const q = d.getBoundingClientRect(), s = cv.getBoundingClientRect(), z = s.height / VH;
	return { x0: G.cam + (q.left - s.left) / z, x1: G.cam + (q.right - s.left) / z, y0: G.camY + (q.top - s.top) / z, y1: G.camY + (q.bottom - s.top) / z };
}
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
	const n = SITE0 + HOUSES.length * SITE + 36, g = Array(n).fill(11), rnd = rng(4711);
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
	G.near = Math.abs(p.x - 8.5 * T) < 90 ? "opa" : i >= 0 ? HOUSES[i].id : Math.abs(p.x - POND_X) < 60 ? "teich" : Math.abs(p.x - HAT_X) < 70 ? "hut" : "";
	stepFish(DT);
}
const NO_DEAL = { key: "", h: "", t: "", b: "", ok: false };
function dealNow() {
	const id = G.near, h = HOUSES.find((q) => q.id === id);
	if (id === "teich") return fishDeal();
	if (id === "hut") return { h: "Hutladen", t: "Hüte, die gar nichts können. Aber sie sitzen gut.", b: "Hüte ansehen", ok: true };
	if (id === "opa") { const q = task(); return { h: "Opa Hase", t: `${q.text}. ${q.done ? "Gut gemacht!" : `Bisher ${de(q.have)} von ${de(q.goal)}.`} Belohnung: ${de(q.gift)} Münzen.`, b: q.done ? "Belohnung holen" : "", ok: true }; }
	if (!h) return NO_DEAL;
	if (!save.built.includes(id)) {
		const few = freed() < h.need;
		return { h: h.name, t: h.text, b: few ? `Erst wenn ${h.need} Blue Blys hier wohnen` : `Bauen für ${de(h.price)} Münzen`, fee: few ? 0 : h.price, ok: !few && save.coins >= h.price };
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
	if (id === "teich") { fishDo(); return; } if (id === "hut") { show("hats"); return; }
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
	dealKey = key; $("deal").hidden = !d.h; $("deal").classList.toggle("up", G.near === "teich"); // the float must stay in sight
	$("dealH").textContent = d.h; $("dealT").textContent = d.t; $("dealB").hidden = !d.b; $("dealB").disabled = !d.ok; $("dealB").setAttribute("aria-label", d.b);
	if (d.fee) $("dealB").innerHTML = `Bauen <span class="fee"><span class="coin"></span>${de(d.fee)}</span>`; else $("dealB").textContent = d.b; // short, so that the sign stays small
}

// Pictures --------------------------------------------------------------------------------

function wall(c, x, y, w, h, col) {
	const o = () => box(c, x, y, w, h, 3, col); o(); clipTo(c, () => { c.beginPath(); c.rect(x, y, w, h); }, () => {
		for (let i = 0; i < w / 14; i++) { const a = x + 5 + rnd(i + w) * (w - 14), b = y + 8 + rnd(i * 3 + h) * (h - 20); cur(c, [a, b, a + 3, b + 1, a + 6, b], dk(col, 0.17), 1); }
		const n = Math.max(3, Math.round(w / 9)), s = w / n; for (let i = 0; i < n; i++) { box(c, x + i * s + 0.3, y + h - 6 - rnd(i + 2) * 2, s - 0.6, 9, 2.4, mixc("#b3bddc", "#8a96c0", rnd(i + 5))); line(c, "#5d6a96", 0.9); }
	}); c.beginPath(); c.rect(x, y, w, h); line(c, INK, 2.2);
}
function roofOf(c, x, y, w, h, col) {
	const a = x - ROOF_OUT, b = x + w + ROOF_OUT, m = x + w / 2, o = () => { c.beginPath(); c.moveTo(a, y + 3); c.lineTo(a + 1, y - 3); c.quadraticCurveTo(m - w * 0.22, y - h * 0.5, m - 3, y - h); c.quadraticCurveTo(m, y - h - 3, m + 3, y - h); c.quadraticCurveTo(m + w * 0.22, y - h * 0.5, b - 1, y - 3); c.lineTo(b, y + 3); c.quadraticCurveTo(m, y - 2, a, y + 3); c.closePath(); };
	tiled(c, o, a, y - h, b, y, col, Math.max(5, Math.min(8, w / 8))); for (const [k, r] of [[0.06, 4], [0.14, 3], [0.9, 3.6]]) leafBlob(c, a + (b - a) * k, y - 1 - Math.min(k, 1 - k) * h * 0.4, r, "#7fcf74", k * 50);
}
const door = (c, x, y, col = "#b8713a") => {
	const o = (g) => { c.beginPath(); c.moveTo(x - 10 - g, y); c.lineTo(x - 10 - g, y - 20); c.quadraticCurveTo(x, y - 33 - g * 1.6, x + 10 + g, y - 20); c.lineTo(x + 10 + g, y); c.closePath(); };
	o(2.6); c.fillStyle = "#dfe4f5"; c.fill(); line(c, INK, 1.8); o(0); c.fillStyle = lin(c, x - 10, 0, x + 10, 0, lt(col, 0.18), dk(col, 0.12)); c.fill(); for (const k of [-5, 0, 5]) { path(c, [x + k, y, x + k, y - 25 + Math.abs(k) * 0.4], false); line(c, dk(col, 0.4), 0.8); } for (const k of [-17, -6]) { path(c, [x - 10, y + k, x - 3, y + k], false); line(c, "#5d6a96", 1.7); } o(0); line(c, INK, 1.5); heart(c, x, y - 18, 3); ball(c, x + 6, y - 11, 1.7, 1.7, "#ffe45c", INK, 0.8); box(c, x - 14, y - 2.4, 28, 3.6, 1.2, "#c9d1ea"); line(c, INK, 1.2);
};
const pane = (c, x, y, r = 8) => { ball(c, x, y, r + 2, r + 2, "#b8713a", INK, 1.6); oval(c, x, y, r, r, rad(c, x - r * 0.3, y - r * 0.3, r * 1.4, "#fffde0", "#ffd978")); clipTo(c, () => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, () => { for (const k of [-1, 1]) form(c, [x + k * r * 0.15, y - r, x + k * r * 0.5, y - r * 0.2, x + k * r, y + r * 0.4, x + k * r * 1.2, y - r, x + k * r * 0.15, y - r], "#ff9ec2"); }); path(c, [x - r, y, x + r, y], false); line(c, "#8a4f24", 1.5); path(c, [x, y - r, x, y + r], false); line(c, "#8a4f24", 1.5); c.beginPath(); c.arc(x, y, r, 0, TAU); line(c, INK, 1.1); };
const board = (c, x, y, s, col = "#ffe9c4") => { c.font = "13px 'Titan One', 'Arial Black', sans-serif"; const w = c.measureText(s).width + 18; for (const k of [-1, 1]) { path(c, [x + k * w * 0.32, y - 16, x + k * w * 0.32, y - 9], false); line(c, INK, 2); } box(c, x - w / 2, y - 11, w, 20, 5, col); line(c, INK, 1.8); for (const q of [-5.6, 4.6]) cur(c, [x - w / 2 + 6, y + q, x, y + q + 1.4, x + w / 2 - 6, y + q], dk(col, 0.14), 0.9); for (const k of [-1, 1]) oval(c, x + k * (w / 2 - 4), y - 1, 1.2, 1.2, "#a8683a"); c.fillStyle = INK; c.textAlign = "center"; c.fillText(s, x, y + 4); };
const HOUSE_ART = {
	brunnen(c, t) {
		house(c, "br1", (p) => { for (const k of [-24, 18]) timber(p, k, -62, 6, 44); });
		path(c, [0, -58, 0, -34], false); line(c, INK, 2.6); path(c, [0, -58, 0, -34], false); line(c, "#e0b06a", 1.1); const y = Math.sin(t * 1.4) * 4; c.save(); c.translate(0, y); part(c, "eimer", -11, -44, 11, -20, (p) => { p.beginPath(); p.arc(0, -34, 6, Math.PI, 0); line(p, INK, 1.6); shape(p, [-8, -35, 8, -35, 6, -23, -6, -23], "#c98a4b", INK, 1.6); for (const x of [-3, 2]) { path(p, [x, -34, x * 0.8, -24], false); line(p, "#8f5a2a", 0.9); } path(p, [-7.4, -31.6, 7.4, -31.6], false); line(p, "#9aa3c8", 1.7); }); c.restore();
		house(c, "br2", (p) => { timber(p, -24, -60, 48, 5); roofOf(p, -28, -58, 56, 26, "#4a82f4"); box(p, -30, -24, 60, 25, 5, "#b7c3e4"); clipTo(p, () => { p.beginPath(); p.rect(-30, -24, 60, 25); }, () => { for (let r = 0; r < 4; r++) for (let i = -1; i < 6; i++) { box(p, -31 + i * 12 + (r % 2) * 6, -23 + r * 6.6, 11, 5.8, 2, mixc("#c9d3ee", "#93a3c8", rnd(r * 5 + i))); line(p, "#66749c", 0.9); } }); box(p, -30, -24, 60, 25, 5); line(p, INK, 2.2); ball(p, 0, -24, 30, 5.6, "#c9d3ee", INK, 1.8); ball(p, 0, -24, 24, 3.6, "#2c9ed6", INK, 1.3); cur(p, [-14, -24, -4, -23, 6, -24.6], "#bdf0ff", 1.2); ivy(p, 27, -1, 20, 2); for (const x of [-34, 33]) petals(p, x, -4, 3.4, 6, "#ff9ec2", "#ffe45c", INK, 0.7); });
		for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i * 0.5) % 1; star4(c, -10 + i * 18, -30 - k * 14, 3 * (1 - k), "#fff"); }
	},
	feld(c, t) {
		house(c, "feld", (p) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -62 + i * 25; ball(p, x, 0, 13, 6, "#9c6636", INK, 1.5); for (const [a, b] of [[-6, -1], [1, 1.6], [6, -1.4]]) oval(p, x + a, b, 1.5, 0.9, "#6b3f1f"); cur(p, [x - 9, -2.4, x, -5, x + 9, -2.4], "#c98a52", 1.1); } }, -80, 100);
		for (let i = 0; i < 6; i++) { const x = -62 + i * 25, s = Math.min(1, save.crop / Math.max(1, 14 * coinValue(worldOf(save.top)))) * 0.8 + 0.4; at(c, x, -3, () => { c.rotate(Math.sin(t * 2 + i) * 0.06); part(c, "moehre" + (save.crop ? 1 : 0), -12, -26, 12, 4, (p) => { if (save.crop) { form(p, [-6, 1, -7, -7, 0, -7, 7, -7, 6, 1], "#ff9a3a", INK, 1.4); for (const y of [-4, -1.4]) cur(p, [-4, y, 0, y + 1.2, 3, y], "#d96a14", 0.9); } for (const k of [-1, 0, 1]) { form(p, [0, -5, k * 7 - 3, -12, k * 7, -22 + Math.abs(k) * 4, k * 6 + 3, -11, 0, -5], k ? "#3fae5f" : "#5fc46a", INK, 1.1); cur(p, [0, -6, k * 3, -12, k * 6, -18 + Math.abs(k) * 3], "#a6ecA0", 0.8); } }); }, 1, s); }
		house(c, "zaun", (p) => { for (const y of [-14, -6]) { box(p, -84, y, 164, 3.4, 1, "#f4f6ff"); line(p, INK, 1.1); } for (let i = 0; i < 7; i++) { shape(p, [-80 + i * 26, 1, -80 + i * 26, -19, -77.4 + i * 26, -23, -74.8 + i * 26, -19, -74.8 + i * 26, 1], "#ffffff", INK, 1.4); } gras(p, -70, 1, 0.8, 3, ["#5fbf72", "#8fdc8a"]); gras(p, 12, 1, 0.8, 8, ["#5fbf72", "#8fdc8a"]); }, -80, 100);
		at(c, 64, 2, () => { house(c, "scheuche", (p) => { rope(p, [0, 0, 0, -26, 0, -52], "#a8683a", 3.4); rope(p, [-22, -34, 0, -35, 22, -34], "#a8683a", 3.4); for (const k of [-1, 1]) for (const y of [-37, -34, -31]) cur(p, [k * 20, -34, k * 24, y, k * 27, y + (y + 34)], "#e8c25a", 1.4); form(p, [-11, -18, -13, -42, 0, -43, 13, -42, 11, -18, 6, -15, 3, -18, 0, -15, -4, -18, -8, -15, -11, -18], "#e8404a", INK, 1.7); shape(p, [-8, -30, -1, -31, -1.6, -24, -7.4, -23.6], "#3f8ff8", INK, 1); for (const x of [-3, 3]) oval(p, 5, -30 + x, 1.1, 1.1, "#ffe45c"); ball(p, 0, -52, 9.4, 9.4, "#ffe3a0", INK, 1.7); for (const x of [-3.4, 3.4]) { path(p, [x - 1.3, -55, x + 1.3, -52.4], false); line(p, INK, 1.2); path(p, [x + 1.3, -55, x - 1.3, -52.4], false); line(p, INK, 1.2); } cur(p, [-4, -48.6, 0, -46, 4, -48.6], INK, 1.1); for (const x of [-6, 6]) oval(p, x, -50, 1.7, 1.1, "#ff9ab0"); form(p, [-15, -57, 0, -53, 15, -57, 12, -60, 7, -60, 7, -70, 0, -72, -7, -70, -7, -60, -12, -60, -15, -57], "#d0944f", INK, 1.7); path(p, [-7, -61, 7, -61], false); line(p, "#e8323c", 2.2); petals(p, 7, -62, 2.8, 5, "#fff"); }, -80, 32); at(c, 20, -36, () => PET_ART.owl(c, {}, t, 0), 1, 0.45); });
	},
	baeckerei(c, t) {
		house(c, "baeck", (p) => { chimney(p, -52, -68, 104, 40, 0.76, 17, 16); wall(p, -52, -70, 104, 71, "#ffe9d0"); for (const x of [-52, 47]) timber(p, x, -68, 5, 60); timber(p, -52, -70, 104, 5); roofOf(p, -52, -68, 104, 40, "#ff7a9a"); door(p, -26, 0); box(p, -4, -46, 46, 30, 3, rad(p, 18, -34, 34, "#fffde0", "#ffd978")); line(p, INK, 1.8); for (const [y, l] of [[-31, 0], [-19, 1]]) { path(p, [-3, y, 41, y], false); line(p, "#a8683a", 2); for (let i = 0; i < 4; i++) { const x = 3 + i * 10.6; if ((i + l) % 2) { ball(p, x, y - 4.4, 4.6, 3.4, "#e0a05a", INK, 1); for (const k of [-1.6, 1.2]) cur(p, [x + k - 1, y - 6.6, x + k, y - 5, x + k + 0.6, y - 3], "#a8683a", 0.8); } else { ball(p, x, y - 3, 3.6, 2.4, "#ffb0cc", INK, 0.9); ball(p, x, y - 6.4, 2.4, 2, "#fff", INK, 0.8); oval(p, x, y - 8.6, 1.1, 1.1, "#e8323c"); } } } for (let i = 0; i < 6; i++) { p.beginPath(); p.moveTo(-8 + i * 9, -52); p.lineTo(1 + i * 9, -52); p.lineTo(1 + i * 9, -44); p.arc(-3.5 + i * 9, -44, 4.5, 0, Math.PI); p.closePath(); p.fillStyle = i % 2 ? "#ffffff" : "#f0404a"; p.fill(); line(p, INK, 1.1); } flowerBox(p, -4, -11, 46); ivy(p, -50, -4, 34, 4); });
		const [x, y] = chimneyTop(-52, -68, 104, 40, 0.76, 17, 16); plume(c, x, y, t); board(c, 0, -80, "Bäckerei");
	},
	stall(c, t) {
		house(c, "stall", (p) => { wall(p, -46, -52, 92, 53, "#ee6f58"); for (const x of [-36, -24, -12, 12, 24, 36]) { path(p, [x, -48, x, -7], false); line(p, "#b8402e", 1.2); } for (const x of [-46, 40]) { box(p, x, -50, 6, 51, 0.8, "#ffffff"); line(p, INK, 1.3); } roofOf(p, -46, -50, 92, 36, "#a8683a"); ball(p, 0, -62, 7, 7, "#3a2030", INK, 1.6); for (const [a, b] of [[-5, -58], [0, -56.6], [5, -58]]) cur(p, [a - 3, b, a, b + 3, a + 3, b - 1], "#ffd977", 1.6); door(p, 0, 0, "#8f5a2a"); for (const x of [-28, 28]) pane(p, x, -30, 7); for (let i = 0; i < 9; i++) cur(p, [-40 + i * 3, 1, -40 + i * 3.4, -4, -42 + i * 4, -7 + (i % 3)], "#f0cf70", 1.3); rope(p, [8, -8, 20, -4, 34, 1], "#d0944f", 4); for (const k of [0.3, 0.55, 0.8]) { path(p, [8 + 26 * k, -9.4 + 9 * k, 8 + 25 * k, -4.6 + 9 * k], false); line(p, "#7a451f", 1.3); } }); at(c, -4, -85, () => PET_ART.hen(c, {}, t, 0), 1, 0.8);
	},
	schmiede(c, t) {
		house(c, "schm", (p) => { chimney(p, -50, -60, 100, 34, 0.24, 26, 18, "#8590ac"); wall(p, -50, -62, 100, 63, "#a9b6d4"); for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) if (rnd(r * 9 + i) > 0.55) { box(p, -48 + i * 11.6 + (r % 2) * 5, -56 + r * 8, 9, 5.6, 1.6, rnd(i + r) > 0.5 ? "#bcc8e2" : "#93a1c4"); line(p, "#7f8db0", 0.8); } roofOf(p, -50, -60, 100, 34, "#4a5a94"); p.beginPath(); p.moveTo(-33, 0); p.lineTo(-33, -30); p.quadraticCurveTo(-12, -52, 9, -30); p.lineTo(9, 0); p.closePath(); p.fillStyle = "#dfe4f5"; p.fill(); line(p, INK, 1.9); p.beginPath(); p.moveTo(-29, 0); p.lineTo(-29, -29); p.quadraticCurveTo(-12, -46, 5, -29); p.lineTo(5, 0); p.closePath(); p.fillStyle = "#331c2e"; p.fill(); line(p, INK, 1.6); form(p, [17, -16, 24, -15, 45, -15, 48, -12, 40, -9.6, 38, -8, 38, -4, 42, 1, 34, 1, 24, 1, 28, -4, 27, -9, 20, -10, 17, -16], "#6f7b96", INK, 1.8); cur(p, [22, -13.6, 32, -13.4, 44, -13.4], "#c9d3ee", 1.3); for (const x of [18, 30, 42]) { path(p, [x, -52, x, -46], false); line(p, INK, 1.4); } rope(p, [18, -46, 16, -42, 18, -38], "#dfe6f5", 1.4, INK, 1.8); });
		at(c, -12, 0, () => flameBody(c, 22, 26, t * 1.6, FIRE)); const [x, y] = chimneyTop(-50, -60, 100, 34, 0.24, 26, 18); at(c, x, y + 2, () => flameBody(c, 12, 14, t * 2, FIRE)); plume(c, x, y - 12, t, 1, "190,190,215"); at(c, 34, -40, () => { c.rotate(-0.6 + Math.abs(Math.sin(t * 4)) * 0.6); drawWeapon(c, 6); }, 1, 0.62); if (Math.abs(Math.sin(t * 4)) < 0.25) for (const k of [-1, 0, 1]) star4(c, 32 + k * 8, -20 - Math.abs(k) * -2, 3, "#ffe45c");
	},
	bibliothek(c, t) {
		house(c, "bib", (p) => { wall(p, -54, -72, 108, 73, "#e9effe"); shape(p, [-64, -68, -64, -73, 0, -108, 64, -73, 64, -68], "#7f98ff", INK, 2.2); shape(p, [-50, -73, 0, -100, 50, -73], "#eef2ff", INK, 1.5); for (const x of [-47, -24, 14, 37]) { box(p, x, -66, 10, 62, 1, "#ffffff"); line(p, INK, 1.6); for (const k of [3, 6]) { path(p, [x + k, -62, x + k, -8], false); line(p, "#b9c5de", 1.1); } box(p, x - 2.4, -69, 14.8, 4.6, 1.6, "#ffe9a8"); line(p, INK, 1.3); box(p, x - 2.4, -5, 14.8, 5, 1.6, "#dfe4f5"); line(p, INK, 1.3); } door(p, 0, 0, "#8a6cff"); for (const x of [-60, -30, 30, 60].slice(1, 3)) pane(p, x, -40, 5); ball(p, 0, -86, 9, 9, "#ffe45c", INK, 1.6); form(p, [-6, -82, -4, -84, 0, -82, 4, -84, 6, -82, 6, -86, 6, -90, 3, -91, 0, -88.6, -3, -91, -6, -90, -6, -86, -6, -82], "#fff", INK, 1.1); path(p, [0, -88, 0, -82], false); line(p, INK, 1); });
		part(c, "buecher", 56, -44, 92, 4, (p) => { for (let i = 0; i < 5; i++) { const col = ["#ff7aa8", "#5fd36a", "#ffc933", "#3f9bff", "#ff8a2a"][i], x = 60 + (i % 2) * 2.6; box(p, x, -8 - i * 8, 26, 8, 2, col); line(p, INK, 1.5); box(p, x + 17, -6.4 - i * 8, 9, 4.8, 0.8, "#fffbe8"); line(p, INK, 0.8); path(p, [x + 5, -7.4 - i * 8, x + 5, -0.6 - i * 8], false); line(p, lt(col, 0.55), 1.6); } });
	},
	wiese(c, t) {
		for (const k of [-1, 1]) { c.save(); c.translate(k * 34, 0); part(c, "zelt" + k, -40, -104, 40, 5, (p) => { const col = k < 0 ? "#f0404a" : "#3f9bff", o = () => path(p, [-32, 0, -26, -44, 26, -44, 32, 0]); o(); p.fillStyle = "#ffffff"; p.fill(); clipTo(p, o, () => { for (let i = 0; i < 4; i++) shape(p, [-26 + i * 15 - 2, -46, -26 + i * 15 + 5, -46, -32 + i * 18 + 6, 2, -32 + i * 18 - 2, 2], col); }); o(); line(p, INK, 2.1); form(p, [-36, -41, -10, -56, 0, -86, 10, -56, 36, -41, 0, -38, -36, -41], col, INK, 2.1); for (const x of [-16, 0, 16]) cur(p, [0, -84, x * 0.4, -58, x * 1.3, -42], lt(col, 0.6), 2); for (let i = 0; i < 6; i++) { p.beginPath(); p.arc(-28 + i * 11.2, -41, 5.6, 0, Math.PI); p.closePath(); p.fillStyle = i % 2 ? "#fff" : "#ffe45c"; p.fill(); line(p, INK, 1.2); } shape(p, [-10, 0, 0, -32, 10, 0], "#3a1f3a", INK, 1.6); for (const s of [-1, 1]) form(p, [0, -33, s * 6, -18, s * 14, 0, s * 9, 0, 0, -33], lt(col, 0.3), INK, 1.2); path(p, [0, -86, 0, -102], false); line(p, INK, 2.4); }); const w = Math.sin(t * 5) * 2; form(c, [0, -101, 8, -103 + w, 17 + w, -96, 8, -94 + w, 0, -90], "#ffe45c", INK, 1.5); c.restore(); }
		for (let i = 0; i < 9; i++) { const x = -32 + i * 8, y = -84 + Math.abs(i - 4) * -1.6 + 14; shape(c, [x - 3, y - 7, x + 3, y - 7, x + Math.sin(t * 3 + i), y], ["#ff7aa8", "#5fd36a", "#ffe45c", "#8ff0ff"][i % 4], INK, 0.8); } board(c, 0, -112 + Math.sin(t * 2) * 2, "Festwiese");
	},
	garten(c, t) {
		house(c, "gart", (p) => { for (const [col, w] of [[INK, 10], ["#7fe0a0", 6.4]]) { p.beginPath(); p.arc(0, -26, 52, Math.PI * 1.0, Math.PI * 2); p.lineTo(52, 0); p.moveTo(-52, -26); p.lineTo(-52, 0); line(p, col, w); } for (let i = 0; i < 26; i++) { const a = Math.PI + (i / 25) * Math.PI; leafBlob(p, Math.cos(a) * 52, -26 + Math.sin(a) * 52, 4.4, i % 2 ? "#4fb374" : "#8fdc8a", i); if (i % 4 === 2) petals(p, Math.cos(a) * 52, -26 + Math.sin(a) * 52, 4.4, 5, ["#ff9ec2", "#fff", "#c9a0ff"][i % 3], "#ffe45c", INK, 0.7); } for (const x of [-60, -34, 34, 60]) shrub(p, x, 2, 8, "#5fbf72", x); }, -86);
		for (let i = 0; i < 9; i++) at(c, -56 + i * 14, 1, () => { c.rotate(Math.sin(t * 1.6 + i) * 0.09); part(c, "gblume" + i, -12, -58, 12, 3, (p) => { const h = 26 + (i % 3) * 8; cur(p, [0, 0, 2, -h / 2, 0, -h], INK, 4); cur(p, [0, 0, 2, -h / 2, 0, -h], "#3fae6c", 2.2); for (const k of [-1, 1]) form(p, [0.6, -h * 0.4, k * 6, -h * 0.6, k * 9, -h * 0.45, k * 5, -h * 0.26, 0.6, -h * 0.4], "#5fc46a", INK, 1); petals(p, 0, -h, 9, 6 + (i % 3), ["#ff9ec2", "#c9a0ff", "#ffe45c", "#8ff0ff"][i % 4], "#fff6c0", INK, 1, i); }); });
		for (let i = 0; i < 3; i++) at(c, Math.sin(t * 0.8 + i * 2) * 42, -56 + Math.sin(t * 1.3 + i) * 14, () => drawFairy(c, { kind: ["heal", "luck", "bunny"][i], t: t + i }, t), 1, 0.8);
	},
	baumhaus(c, t) {
		house(c, "baumh", (p) => { p.beginPath(); p.moveTo(-24, 2); p.quadraticCurveTo(-9, -8, -10, -40); p.quadraticCurveTo(-10, -70, -16, -92); p.lineTo(16, -92); p.quadraticCurveTo(8, -40, 12, -14); p.quadraticCurveTo(14, -4, 26, 2); p.quadraticCurveTo(10, -2, 4, 3); p.quadraticCurveTo(-6, -3, -24, 2); p.closePath(); p.fillStyle = "#a8683a"; p.fill(); line(p, INK, 2.2); for (const [a, b] of [[-5, -10], [3, -20], [-3, -34], [5, -42]]) cur(p, [a, b, a + 2, b - 6, a - 1, b - 13], "#6f3f1c", 1.2); ball(p, 2, -30, 3, 4, "#6f3f1c", "#4a2812", 1); leaves(p, [[-40, -122, 27], [40, -122, 27], [-20, -106, 24], [22, -106, 24], [0, -146, 34], [-24, -140, 24], [26, -140, 24]], "#4fb374", 3, INK, 4); for (const [x, y] of [[-46, -116], [44, -128], [-26, -150], [30, -148], [8, -164], [-8, -126]]) { ball(p, x, y, 4, 4, "#ff5a5a", INK, 1.1); oval(p, x - 1.2, y - 1.4, 1.2, 1, "#ffd0d0"); } wall(p, -26, -92, 52, 36, "#e8bd7c"); for (const y of [-84, -76]) { path(p, [-25, y, 25, y], false); line(p, "#b07a3c", 1); } roofOf(p, -26, -90, 52, 26, "#4a82f4"); pane(p, -11, -75, 6.4); door(p, 12, -56); timber(p, -36, -58, 72, 7, "#d0944f"); for (const x of [-32, 32]) rope(p, [x, -51, x * 0.7, -44, x * 0.3, -36], "#a8683a", 3); rope(p, [-34, -52, -35, -26, -34, 0], "#e8bd7c", 2); rope(p, [-24, -52, -25, -26, -24, 0], "#e8bd7c", 2); for (let y = -46; y < 0; y += 9) rope(p, [-34, y, -29, y + 1, -24, y], "#e8bd7c", 1.8, INK, 2); }, -188);
		at(c, -10, -96 - Math.abs(Math.sin(t * 3)) * 5, () => drawBly(c, t, "#28c3f0", 1), 1, 0.45);
	},
	karussell(c, t) {
		house(c, "kar1", (p) => { box(p, -60, -9, 120, 10, 4, "#f0404a"); line(p, INK, 2); for (let i = 0; i < 8; i++) star(p, -50 + i * 14.3, -3.6, 3, "#ffe45c"); path(p, [-58, -7.4, 58, -7.4], false); line(p, "#ff9aa0", 1.1); });
		const a = t * 0.9; for (const back of [true, false]) { for (let i = 0; i < 6; i++) { const u = a + i * 1.047; if (Math.sin(u) < 0 !== back) continue; const x = Math.cos(u) * 44, s = back ? 0.52 : 0.66, y = -12 - Math.abs(Math.sin(t * 3 + i)) * 8; path(c, [x, -74, x, -8], false); line(c, INK, 4); path(c, [x, -74, x, -8], false); line(c, "#ffc933", 2); at(c, x, y, () => drawBly(c, t + i, ["#2d9bff", "#ff9ec2", "#28c3f0", "#8fd36a", "#c9a0ff", "#ffb35a"][i], 1), Math.sin(u) > 0 ? 1 : -1, s); } if (back) part(c, "karM", -10, -78, 10, -6, (p) => { box(p, -7, -76, 14, 68, 3, "#ffffff"); line(p, INK, 1.8); for (let y = -70; y < -10; y += 10) { cur(p, [-6, y + 6, 0, y + 4, 6, y - 1], "#ff7aa8", 2.4); } }); }
		house(c, "kar2", (p) => { const o = () => { p.beginPath(); p.moveTo(-64, -70); p.quadraticCurveTo(-20, -84, 0, -110); p.quadraticCurveTo(20, -84, 64, -70); p.closePath(); }; clipTo(p, o, () => { for (let i = 0; i < 8; i++) shape(p, [-66 + i * 16.5, -69, -66 + (i + 1) * 16.5, -69, 0, -112], i % 2 ? "#ffffff" : "#4a9bff", "#1d4fa8", 0.9); }); o(); line(p, INK, 2.2); for (let i = 0; i < 9; i++) { p.beginPath(); p.arc(-56.9 + i * 14.2, -70, 7.1, 0, Math.PI); p.closePath(); p.fillStyle = i % 2 ? "#ffe45c" : "#ff7aa8"; p.fill(); line(p, INK, 1.3); } star(p, 0, -114, 9, "#ffe45c"); line(p, INK, 1.5); });
		for (let i = 0; i < 9; i++) ball(c, -56.9 + i * 14.2, -67.6, 2.3, 2.3, Math.floor(t * 4 + i) % 2 ? "#fffbd0" : "#ff9a3a", INK, 0.7);
	},
	rathaus(c, t) {
		house(c, "rath", (p) => { wall(p, -62, -76, 124, 77, "#fff6e0"); for (const x of [-62, -24, 19, 57]) timber(p, x, -74, 5, 68); timber(p, -62, -42, 124, 4.6); wall(p, -19, -140, 38, 70, "#ffeec4"); const o = () => { p.beginPath(); p.moveTo(-72, -72); p.quadraticCurveTo(-56, -88, -50, -106); p.lineTo(50, -106); p.quadraticCurveTo(56, -88, 72, -72); p.closePath(); }; clipTo(p, () => { p.beginPath(); p.rect(-80, -112, 61, 44); p.rect(19, -112, 61, 44); }, () => tiled(p, o, -72, -106, 72, -72, "#3f78f0", 8)); path(p, [-72, -72, 72, -72], false); line(p, INK, 2.2); roofOf(p, -19, -138, 38, 30, "#3f78f0"); ball(p, 0, -118, 14, 14, "#ffc933", INK, 2); ball(p, 0, -118, 11, 11, "#fff", INK, 1.2); for (let i = 0; i < 12; i++) oval(p, Math.sin(i * 0.5236) * 9, -118 - Math.cos(i * 0.5236) * 9, i % 3 ? 0.6 : 1.1, i % 3 ? 0.6 : 1.1, INK); door(p, 0, 0, "#e0485a"); for (const x of [-42, 42]) { pane(p, x, -57, 8); pane(p, x, -26, 8); flowerBox(p, x - 11, -13, 22); } path(p, [0, -168, 0, -190], false); line(p, INK, 2.4); ball(p, 0, -190, 2, 2, "#ffc933", INK, 1); }, -194);
		const h = new Date(), m = h.getMinutes() / 60; for (const [a, l] of [[m * 6.283, 8.6], [((h.getHours() % 12) + m) * 0.5236, 5.6]]) { path(c, [0, -118, Math.sin(a) * l, -118 - Math.cos(a) * l], false); line(c, INK, 1.9); } oval(c, 0, -118, 1.4, 1.4, "#e8323c"); const w = Math.sin(t * 5) * 2; form(c, [0, -189, 10, -192 + w, 22 + w, -184, 10, -181 + w, 0, -176], "#2d9bff", INK, 1.6); star(c, 9, -184 + w * 0.5, 3, "#fff"); board(c, 0, -46, "Rathaus");
	},
	sternwarte(c, t) {
		house(c, "stw", (p) => { wall(p, -36, -56, 72, 57, "#d6def6"); const o = () => { p.beginPath(); p.arc(0, -54, 39, Math.PI, 0); p.closePath(); }; o(); p.fillStyle = "#5a48c8"; p.fill(); clipTo(p, o, () => { for (const k of [-0.75, -0.4, 0.4, 0.75]) cur(p, [k * 40, -54, k * 30, -84, 0, -94], "#3a2a90", 1.2); }); o(); line(p, INK, 2.2); cur(p, [-31, -66, -26, -82, -10, -88], "#a596ff", 2.2); box(p, -41, -58, 82, 6, 2, "#ffc933"); line(p, INK, 1.6); form(p, [-6, -95, -13, -76, -14, -58, 14, -58, 13, -76, 8, -94, 0, -96, -6, -95], "#241a66", INK, 1.6); for (const [x, y] of [[-6, -66], [4, -62], [-2, -80], [8, -72]]) star4(p, x, y, 2, "#fff"); door(p, -14, 0, "#5a48c8"); pane(p, 17, -30, 8); flowerBox(p, 6, -16, 22); ivy(p, -34, -3, 40, 6); });
		c.save(); c.translate(6, -74); c.rotate(-0.75 + Math.sin(t * 0.5) * 0.15); part(c, "fern", -6, -14, 62, 14, (p) => { box(p, 0, -8, 30, 16, 4, "#ffc933"); line(p, INK, 2); box(p, 26, -9.6, 26, 19, 3, "#ffd96a"); line(p, INK, 2); for (const x of [6, 22, 32, 45]) { path(p, [x, -7.6, x, 7.6], false); line(p, "#c98a12", 1.5); } box(p, 49, -11, 8, 22, 3, "#ffffff"); line(p, INK, 1.8); cur(p, [3, -4, 14, -5, 24, -4], "#fff6c0", 1.4); }); c.restore();
		for (let i = 0; i < 5; i++) star(c, -48 + i * 24, -118 - (i % 2) * 14, 4 + Math.sin(t * 3 + i) * 1.4, "#ffe45c");
	},
};
// Homes of the Blue Blys on the hill behind, one for every ten who are free.
function cottage(c, i, t) {
	const col = ["#4a82f4", "#ff7a9a", "#5fbf72", "#ffab3a", "#9a78f0"][i % 5], cap_ = i % 3 === 1;
	part(c, "kate" + (i % 30), -44, -96, 44, 6, (p) => {
		if (cap_) {
			box(p, -17, -36, 34, 37, 8, "#fff3e0"); line(p, INK, 2.1); for (const [x, y] of [[-13, -8], [12, -13], [-12, -28]]) cur(p, [x - 2, y, x, y + 1, x + 2, y], "#dcc09a", 1); const o = () => { p.beginPath(); p.moveTo(-33, -30); p.quadraticCurveTo(-26, -68, 0, -68); p.quadraticCurveTo(26, -68, 33, -30); p.quadraticCurveTo(0, -42, -33, -30); p.closePath(); }; for (let k = -4; k < 5; k++) { path(p, [k * 3.6, -36, k * 2.8, -30 + Math.abs(k) * 0.4], false); line(p, "#d9b98a", 1.1); }
			o(); p.fillStyle = col; p.fill(); clipTo(p, o, () => { for (const [x, y, r] of [[-15, -49, 5.6], [3, -58, 6.4], [18, -45, 4.8], [-27, -37, 3.6], [6, -43, 3.4], [28, -36, 3]]) { ball(p, x, y, r, r * 0.86, "#ffffff", dk(col, 0.3), 1); cur(p, [x - r * 0.5, y + r * 0.4, x, y + r * 0.66, x + r * 0.5, y + r * 0.4], "#d9e0f4", 1); } }); o(); line(p, INK, 2.2); door(p, 0, 0);
		} else {
			chimney(p, -25, -34, 50, 32, 0.75, 9, 9); wall(p, -25, -36, 50, 37, i % 2 ? "#fff3e0" : "#eef6ff"); for (const x of [-25, 21]) timber(p, x, -34, 4, 28); roofOf(p, -25, -34, 50, 32, col); door(p, -9, 0); pane(p, 12, -20, 5.4); flowerBox(p, 5, -10.4, 14);
		}
		shrub(p, cap_ ? 24 : -31, 2, 6, "#5fbf72", i); if (i % 2) for (const x of [28, 34]) petals(p, x, -3, 3, 5, i % 4 === 1 ? "#ff9ec2" : "#ffe45c", "#fff", INK, 0.7); gras(p, 32, 2, 0.6, i, ["#5fbf72", "#8fdc8a"], 5);
	});
	if (!cap_) { const [x, y] = chimneyTop(-25, -34, 50, 32, 0.75, 9, 9); plume(c, x, y, t + i, 0.6); }
}
function drawVillage(c, t, seen) {
	const y = 11 * T, L = G.L;
	// the hill behind
	villageHill(c, y, L.width, seen, t);
	const homes = Math.min(30, Math.floor(freed() / 10) + (freed() ? 1 : 0));
	for (let i = 0; i < homes; i++) { const x = (11 + ((i * 7 + 3) % 30) * 4.6) * T; if (seen(x, 40)) at(c, x, y - 32 - Math.sin(x / 210) * 12, () => cottage(c, i, t), 1, 0.62); }
	// sign at the entrance
	at(c, 3.3 * T, y, () => part(c, "ortsschild", -14, -50, 26, 5, (p) => { box(p, -3, -46, 6, 47, 2, "#8f5a2a"); line(p, INK, 1.6); for (const k of [-34, -20, -8]) cur(p, [-1, k, 1, k + 4, -1, k + 9], "#6b3f1f", 1); stone(p, -6, 0, 4, "#a9b8d8", 2, INK, 1.2); shrub(p, 13, 1, 7); }, 1.6)); board(c, 3.3 * T, y - 48, `Hasendorf, ${de(freed())} Blue Blys`);
	box(c, 7 * T - 20, y - 15, 44, 5, 2, "#c98a4b"); line(c, INK, 1.6);
	HOUSES.forEach((h, i) => {
		const x = siteX(i); if (!seen(x, 120)) return;
		if (save.built.includes(h.id)) { const f = G.fresh_ && G.fresh_.id === h.id ? Math.min(1, (t - G.fresh_.t) * 2.2) : 1, k = f < 1 ? f * (1 + Math.sin(f * 3.14) * 0.35) : 1; at(c, x, y + 1, () => { c.scale(1, Math.max(0.05, k)); HOUSE_ART[h.id](c, t); }); return; }
		// building site
		for (const k of [-46, 46]) { box(c, x + k - 3, y - 26, 6, 27, 2, "#c98a4b"); line(c, INK, 1.4); } for (const q of [-20, -10]) { path(c, [x - 48, y + q, x + 48, y + q], false); line(c, INK, 6); path(c, [x - 48, y + q, x + 48, y + q], false); line(c, "#ffc933", 3.6); }
		c.globalAlpha = 0.22; at(c, x, y + 1, () => HOUSE_ART[h.id](c, 0)); c.globalAlpha = 1; board(c, x, y - 32, freed() < h.need ? `ab ${h.need} Blue Blys` : de(h.price) + " Münzen");
	});
	if (save.built.length === HOUSES.length) at(c, L.width - 7 * T, y + 1, () => { plinth(c); at(c, 0, -26, () => drawLars(c, { t: 0.5, run: 0, weapon: 9, armor: 5, fit: 0, swing: -1 }), 1, 1.5); board(c, 0, -13, "Lars der Retter"); });
	drawHatStall(c, t, seen); drawPond(c, t, seen);
}

// More: everything beside the next level ------------------------------------------------------

// On lerex.org the game lives in spiele/blue-world/, next to others. As an app on the home screen it stands alone.
const isApp = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen) and (pointer: coarse)").matches;
function buildMore() {
	const d = save.day.d === today();
	const items = [
		["day", "Level des Tages", d ? `Heute geschafft in ${clockText(save.day.t)}` : "Jeden Tag ein neues, für alle gleich", (c) => { box(c, -22, -40, 44, 40, 5, "#fff"); line(c, INK, 2.2); box(c, -22, -40, 44, 13, 5, "#d93a08"); line(c, INK, 2.2); c.fillStyle = INK; c.font = "20px 'Titan One', sans-serif"; c.textAlign = "center"; c.fillText(new Date().getDate(), 0, -7); }],
		["pals", "Begleiter", save.pals[save.pal] >= HATCH ? `${PALS[save.pal].name} kommt mit` : Object.keys(save.pals).length ? "Da wackelt ein Ei" : "In zehn Leveln liegt ein Ei", (c) => { at(c, -13, 0, () => PAL_ART.kueken(c, {}, 1), 1, 0.95); at(c, 15, 0, () => drawEgg(c, 3, 0), 1, 0.95); }],
		["cellar", "Opas Keller", save.top < KEL_FROM ? `Ab Level ${levelNo(KEL_FROM)}` : save.cellar.best ? `Tiefster Stock: ${save.cellar.best}` : "Geht es hier irgendwo zu Ende?", (c) => { box(c, -24, -42, 48, 43, 4, "#5a4a7a"); line(c, INK, 2.2); for (let i = 0; i < 4; i++) { box(c, -19 + i * 4, -33 + i * 8, 38 - i * 8, 7, 1, ["#c9a878", "#a98858", "#7f6440", "#4f3c2c"][i]); line(c, INK, 1.4); } at(c, 13, -30, () => { c.scale(0.55, 0.55); c.translate(0, 9); hutOn(c, 17, 1); }); }],
		["finds", "Fundkiste", `Rudis Postkarten (${cardSum()} von 30) und das Angelbuch`, (c) => { box(c, -24, -26, 48, 27, 4, "#b9804a"); line(c, INK, 2.2); box(c, -26, -33, 52, 10, 4, "#d59a5b"); line(c, INK, 2.2); at(c, -6, -40, () => { c.rotate(-0.3); postcard(c, 0, 1); }, 1, 0.8); at(c, 13, -36, () => { c.rotate(-1.1); drawCatch(c, 2); }, 1, 0.7); box(c, -5, -27, 10, 11, 2, "#ffc933"); line(c, INK, 1.6); }],
		["parade", "Bossparade", save.parade.all ? `Bestzeit ${clockText(save.parade.all)}` : "Alle Bosse hintereinander", (c) => { for (const [x, k, z] of [[-17, 0, 0.42], [17, 3, 0.42], [0, 9, 0.52]]) at(c, x, 0, () => drawMonster(c, k, 1, { dir: 1, open: 0.5, arm: 0.6 }), 1, z); }],
		["raids", "Rudis Raubzüge", save.top < RAID_FROM ? `Ab Level ${levelNo(RAID_FROM)}` : `${Object.keys(save.raid).length} von ${RAIDS.length} geschafft`, (c) => { at(c, 2, 0, () => drawRunner(c, { kind: "thief", run: 0, st: 0 }, 1), 1, 1.15); }],
		["cups", "Pokalregal", `${cupsWon().length} von ${cups().length} Pokalen`, (c) => { const q = cups()[5]; at(c, 0, 1, () => drawCup(c, [q[0], q[1], 1, 1, q[4]]), 1, 0.66); }],
		["race", "Geisterrennen", "Verschick deinen besten Lauf als Link", (c) => { c.globalAlpha = 0.4; at(c, -15, 0, () => drawLars(c, { t: 1, run: 1.2, weapon: -1, armor: 0, fit: 0, swing: -1 }), 1, 0.85); c.globalAlpha = 1; at(c, 10, 0, () => drawLars(c, { t: 1, run: 2, weapon: -1, armor: 0, fit: 0, swing: -1 }), 1, 0.85); }],
		["build", "Baukasten", "Bau eigene Level und verschicke sie", (c) => { drawPlat(c, { x: -26, y: -14, w: 52, kind: "solid" }, WORLDS[0], 0); path(c, [-14, -14, -7, -34, 0, -14]); c.fillStyle = "#ff7a2a"; c.fill(); line(c, INK, 1.6); drawCoin(c, 14, -26, 0); }],
		["duo", "Zu zweit", ["Lotte Langohr will mitspielen", "Lotte läuft allein mit", "Lars und Lotte, zwei Spieler"][save.duo], (c) => { at(c, 10, 0, () => drawLars(c, { t: 1, run: 0, weapon: 0, armor: 0, fit: 0, swing: -1 }), 1, 0.8); at(c, -14, 0, () => drawLotte(c, { t: 1 }), 1, 0.95); }],
		["mode", "Schwierigkeit", MODES[save.mode].name, (c) => { for (let i = 0; i < 3; i++) at(c, -20 + i * 20, 0, () => flameBody(c, 16, 22 + i * 9, 1 + i, i <= save.mode ? FIRE : ["#b9c5de", "#d5dff0", "#eef3ff", "#5d6ea8"])); }],
		["album", "Album", `${cards().filter((k) => save.met[k.id]).length} von ${cards().length} Karten`, (c) => { for (const [x, a, col] of [[-10, -0.22, "#8fd2ff"], [6, 0.12, "#fff"]]) { c.save(); c.translate(x, -4); c.rotate(a); box(c, -13, -36, 27, 37, 4, col); line(c, INK, 2); at(c, 1, -5, () => PET_ART.hen(c, {}, 1, 0), 1, 0.7); c.restore(); } }],
		["films", "Kino", "Die Filme noch einmal ansehen", (c) => { box(c, -26, -30, 52, 30, 5, "#26357a"); line(c, INK, 2.2); at(c, -26, -31, () => { c.rotate(-0.22); box(c, 0, -10, 52, 10, 2, "#fff"); line(c, INK, 2); for (let i = 0; i < 4; i++) { path(c, [4 + i * 13, -1, 10 + i * 13, -9, 15 + i * 13, -9, 9 + i * 13, -1]); c.fillStyle = INK; c.fill(); } }); path(c, [-6, -23, -6, -7, 9, -15]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.6); }],
		["saves", "Spielstand", "Code sichern oder laden", (c) => { box(c, -22, -40, 44, 40, 6, "#3f9bff"); line(c, INK, 2.2); box(c, -12, -40, 24, 14, 2, "#dfe8ff"); line(c, INK, 1.6); box(c, -15, -19, 30, 19, 2, "#fff"); line(c, INK, 1.6); }],
		["help", "Hilfe und Ton", save.sound ? "Tasten, Ton ist an" : "Tasten, Ton ist aus", (c) => { oval(c, 0, -21, 21, 21, "#ffc933"); line(c, INK, 2.2); c.fillStyle = INK; c.font = "30px 'Titan One', sans-serif"; c.textAlign = "center"; c.fillText("?", 0, -11); }],
	];
	if (IN_HUB && (!isApp() || readLocal("lerex:start"))) items.push(["hub", "Alle Spiele", "Zurück zur Auswahl auf lerex.org", (c) => { for (const [x, col] of [[-25, "#e8442e"], [2, "#3f9bff"]]) { box(c, x, -34, 23, 34, 3, "#fff"); line(c, INK, 2.2); box(c, x - 1, -40, 25, 11, 3, col); line(c, INK, 2.2); box(c, x + 7, -15, 9, 15, 2, col); line(c, INK, 1.6); } }]);
	$("moreList").innerHTML = items.map(([id, a, b], i) => `<button data-go="${id}" ${i ? "" : "data-first"}><canvas width="140" height="110" data-more="${i}" aria-hidden="true"></canvas><b>${a}</b><span>${b}</span></button>`).join("");
	for (const e of document.querySelectorAll("[data-more]")) { const c = e.getContext("2d"); c.translate(70, 100); c.scale(2, 2); items[+e.dataset.more][3](c); }
}
const clockText = (ms) => { const s = ms / 1000, m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0").replace(".", LANG === "en" ? "." : ",")} min`; };
