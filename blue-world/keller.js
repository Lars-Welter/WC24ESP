"use strict";
// Blue World: Grandpa's endless cellar. Lars is to fetch a jar of jam. Every floor is a short level
// somewhere else, the hearts stay as they are, and after every floor Lars may take one of three
// things along. Nobody has seen the end yet. And: the shelf with the cups.

const KEL_KEY = "blue-world-keller", KEL_FROM = 11, JAM = 10; // open from this level on; the floor with the jam
let KEL = null, kelNews = [];
const kelWear = [1, 3, 6, 7, 5], kelRide = [1, 2, 3, 4];
// id: name, text, how often at most (0: as often as you like)
const BLESS = {
	suppe: ["Omas Suppe", "Alle Herzen sind wieder voll. Der Löffel steht von allein.", 0],
	herz: ["Dicke Wollsocken", "Ein Herz mehr für den ganzen Keller. Sie kratzen ein bisschen.", 5],
	hieb: ["Opa feuert dich an", "Lars schlägt ein Fünftel kräftiger zu. Opa ruft: Hau drauf, Junge!", 6],
	lahm: ["Schlaflied", "Alle Monster sind langsamer. Manche gähnen.", 3],
	zahn: ["Geliehenes Gebiss", "Jedes vierte Monster gibt dir ein halbes Herz. Bitte danach zurückgeben.", 1],
	schirm: ["Regenschirm", "Hält in jedem Stock zwei Treffer ab. Nur Regen nicht, der hat ein Loch gefunden.", 1],
	netz: ["Fee im Nebenjob", "Fängt dich in jedem Stock einmal auf, wenn du in den Abgrund fällst.", 1],
	brause: ["Riesenbrause", "In jedem Stock bist du am Anfang zwölf Sekunden lang riesig. Kohlensäure eben.", 2],
	saft: ["Blausaft aus dem Regal", "Zwei Blautränke. Haltbar bis letztes Jahr, schmeckt aber noch.", 0],
	kiste: ["Kostümkiste", "Du ziehst an, was obenauf liegt: {a}.", 1],
	tier: ["Mitfahrgelegenheit", "Ab jetzt trägt dich jemand: {a}. Das liegt auf dem Weg.", 1],
	waffe: ["Opas Werkzeugkasten", "Deine Waffe ist ab jetzt eine Stufe besser. Das Klebeband hält.", 3],
	leben: ["Zweite Luft", "Wenn alle Herzen weg sind, stehst du einmal wieder auf.", 1],
	freund: ["Haustiere erlaubt", "{a} darf ab jetzt mit in den Keller.", 1],
	kurz: ["Durch die Speisekammer", "Der nächste Stock ist nur halb so lang. Und riecht nach Käse.", 0],
	wette: ["Opas Wette", "Im nächsten Stock ist das Licht kaputt, und alle sind schneller. Dafür zählt er dreifach.", 0],
	sau: ["Sparschwein", "Ab jetzt gibt es in jedem Stock die Hälfte mehr Münzen. Oink.", 3],
};
const KEL_OPA = [
	"Siehst du die Marmelade? Nein? Dann ist sie weiter unten.", "Da unten steht auch mein altes Fahrrad. Und das Fahrrad meines Opas.", "Pass auf, auf dieser Treppe fehlt eine Stufe. Ich sage aber nicht, welche.",
	"Wenn du Socken findest, die gehören mir. Alle.", "Hier war ich seit 1950 nicht mehr. Damals war es auch schon unordentlich.", "Hörst du das Brummen? Das ist der Kühlschrank. Hoffe ich.",
	"Hinter den Gurken links! Oder rechts. Jedenfalls hinter den Gurken.", "Falls du meine Brille siehst: Ich sehe sie nämlich nicht.", "Der Aufzug ist kaputt. Gut, es gab auch nie einen.",
	"Nicht auf den Teppich treten. Der ist beleidigt.", "Mach bitte das Licht aus, wenn du wieder hochkommst.", "Da unten wohnt noch ein Untermieter. Er zahlt pünktlich, aber er beißt.",
];
const KEL_PARTS = ["patrol", "gap", "stones", "crumble", "mover", "lifts", "spikes", "storeys", "steps", "spring", "geysers", "rain", "axes", "stamps", "drips", "bars", "darts", "rolls", "stairs", "hall"], KEL_NICE = ["crates", "treasure", "power", "hens", "folk", "fairy"];
const kelHas = (id) => (KEL && KEL.got[id]) || 0;
const kelHearts = (f) => Math.min(10, 2 + Math.floor(f / 2)) + kelHas("herz"), kelMax = (f) => (5 + kelHearts(f)) * 2;

// What a floor looks like. The same floor of the same cellar is always the same.
function kelPlan(f) {
	const r = rng(KEL.seed + f * 977), one = (l) => l.splice(Math.floor(r() * l.length), 1)[0], w = clamp(Math.floor(f * 0.95) - 2 + Math.floor(r() * (f < 6 ? 3 : 5)), 0, 29), boss = f % 5 === 0, hard = KEL_PARTS.slice(), nice = KEL_NICE.slice();
	const many = Math.ceil((3 + Math.min(6, Math.floor(f / 4))) * (KEL.kurz === f ? 0.5 : 1)), list = [one(hard)]; while (list.length < many) list.push(one(hard)); list.splice(1 + Math.floor(r() * list.length), 0, one(nice)); if (f > 3 && KEL.kurz !== f) list.splice(1 + Math.floor(r() * list.length), 0, one(nice), "flag");
	return { w, boss, dark: KEL.wette === f || r() < 0.12, seed: Math.floor(r() * 9000), list: list.map((k) => BLOCKS.findIndex((b) => b[0] === k)), name: "" };
}
function kelMode(f) {
	const b = MODES[save.mode], d = f - 1, deep = d * 0.05 + Math.max(0, d - 9) * 0.06, hit = Math.pow(1.2, kelHas("hieb")) / (1 + deep); // from the tenth floor on it gets steeper
	return { ...b, hit: b.hit * hit, big: (b.big || b.hit) * hit, dmg: b.dmg * (1 + deep), bite: b.bite ? 9 : 14, back: 0, late: 0, rest: b.rest * Math.max(0.6, 1 - d * 0.014), coins: 1, more: 0, pace: (b.pace || 1) * Math.min(1.5, 1 + d * 0.016) * Math.pow(0.86, kelHas("lahm")) * (KEL.wette === f ? 1.2 : 1) };
}
function kelJob(f) {
	const q = kelPlan(f), k = kitFor(q.w), eq = Math.min(WEAPONS.length - 1, k.eq + kelHas("waffe")), built = builtJob(q, () => {});
	return {
		fair: true, noAgain: true, pal: kelHas("freund") > 0, mode: kelMode(f), label: `Stock ${f}`, title: q.boss ? `Stock ${f}: ${WORLDS[q.w].boss}` : `Stock ${f}: ${WORLDS[q.w].name}`, n: built.n, make: built.make,
		kit: { ...k, own: [...new Set([0, eq])], eq, hearts: kelHearts(f), pot: KEL.pot, wear: KEL.wear || 0, mount: KEL.mount || 0 },
		step() { if (kelHas("zahn") && G.kills >= (G.bite = G.bite || 4)) { G.bite += 4; if (G.p.hp < maxHp()) { G.p.hp++; say(G.p.x, G.p.y - 50, "Happs!", "#ff9ec2"); } } },
		dead() {
			if (kelHas("leben")) { KEL.got.leben = 0; keepKel(); respawn(); G.p.hp = Math.ceil(maxHp() * 0.6); banner("Zweite Luft!"); return; }
			const done = KEL.f - 1, best = save.cellar.best || 0; KEL = null; keepKel(); giveBack(); store();
			kelNews = [done > 1 ? `Nach ${done} Stockwerken ist Schluss.` : done ? "Nach einem Stock ist Schluss." : "Schon im ersten Stock ist Schluss.", done ? "Opa zieht dich am Seil wieder hoch." : "Opa tut so, als hätte er nichts gesehen."]; if (done && done >= best) kelNews.push("Weiter unten warst du noch nie!");
			sfx.lid(); show("cellar");
		},
		end() {
			const v = Math.round(coinValue(worldOf(kept().top))), much = Math.round((10 + G.picked * 0.4 + (q.boss ? 30 : 0)) * v * (KEL.wette === f ? 3 : 1) * (1 + kelHas("sau") * 0.5));
			KEL.hp = Math.min(kelMax(f + 1), G.p.hp + 1 + Math.max(0, kelMax(f + 1) - kelMax(f))); KEL.pot = save.pot; KEL.f = f + 1; KEL.in = 0; giveBack();
			save.cellar.sum = Math.min(99999, (save.cellar.sum || 0) + 1); save.coins += much; const old = save.cellar.best || 0; save.cellar.best = Math.max(old, f);
			const jam = f >= JAM && !save.cellar.jam; if (jam) { save.cellar.jam = 1; winHat(17); }
			KEL.pick = kelDraw(); keepKel(); store(); sfx.chest();
			kelNews = [`Stock ${f} geschafft, dafür gibt es ${de(much)} Münzen.`]; if (jam) kelNews.push("Und da steht sie, die Marmelade! Opa ruft: Erdbeere? Ich wollte Kirsche. Such bitte weiter unten. Das leere Glas darfst du als Hut behalten.");
			show("cellar");
		},
	};
}
// Three things to choose from, none of them useless right now.
function kelDraw() {
	const l = Object.keys(BLESS).filter((id) => {
		if (BLESS[id][2] && kelHas(id) >= BLESS[id][2]) return false;
		return id === "suppe" ? KEL.hp < kelMax(KEL.f) * 0.7 : id === "saft" ? KEL.pot < 4 : id === "freund" ? save.pals[save.pal] >= HATCH : id === "kurz" ? KEL.f % 5 !== 0 : id === "leben" ? KEL.f > 4 && Math.random() < 0.4 : true;
	}), out = [];
	if (KEL.hp < kelMax(KEL.f) * 0.35) out.push(l.splice(l.indexOf("suppe"), 1)[0]); // whoever is nearly done for gets soup
	while (out.length < 3 && l.length) out.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]);
	KEL.a = { kiste: kelWear[Math.floor(Math.random() * kelWear.length)], tier: kelRide[Math.min(3, Math.floor(Math.random() * 2 + KEL.f / 8))] };
	return out;
}
const blessText = (id) => BLESS[id][1].replace("{a}", id === "kiste" ? CLOTHES[KEL.a.kiste].name : id === "tier" ? MOUNTS[KEL.a.tier].name : id === "freund" && PALS[save.pal] ? PALS[save.pal].name : "");
function kelTake(id) {
	if (!KEL || !KEL.pick || !KEL.pick.includes(id)) return;
	KEL.got[id] = kelHas(id) + 1; KEL.pick = null;
	if (id === "suppe") KEL.hp = kelMax(KEL.f); else if (id === "herz") KEL.hp += 2; else if (id === "saft") KEL.pot += 2; else if (id === "kiste") KEL.wear = KEL.a.kiste; else if (id === "tier") KEL.mount = KEL.a.tier; else if (id === "kurz" || id === "wette") KEL[id] = KEL.f;
	sfx.power(); kelGo();
}
function kelNew() { KEL = { v: 1, seed: Math.floor(Math.random() * 1e9) + 1, f: 1, hp: 0, pot: 1, got: {}, pick: null, in: 0 }; KEL.hp = kelMax(1); save.cellar.runs = (save.cellar.runs || 0) + 1; store(); kelGo(); }
function kelGo() {
	KEL.in = 1; keepKel();
	const f = KEL.f; play(1, kelJob(f)); G.p.hp = clamp(KEL.hp, 1, maxHp());
	if (kelHas("schirm")) G.pow.shield = 2; if (kelHas("brause")) G.pow.giant = 12 * kelHas("brause"); if (kelHas("netz")) G.angel = true;
}
function keepKel() { try { if (KEL) localStorage.setItem(KEL_KEY, JSON.stringify(KEL)); else localStorage.removeItem(KEL_KEY); } catch { /* then only until the page is closed */ } }
// A cellar from the last visit. Anything odd in it means: start again at the top.
function readKel() {
	if (KEL) return;
	try {
		const o = JSON.parse(localStorage.getItem(KEL_KEY)), num = (v, a, b) => clamp(Math.floor(Number(v) || 0), a, b); if (!o || o.v !== 1) return;
		const k = { v: 1, seed: num(o.seed, 1, 2e9), f: num(o.f, 1, 9999), hp: num(o.hp, 1, 99), pot: num(o.pot, 0, 20), got: {}, pick: null, in: o.in ? 1 : 0, wear: kelWear.includes(o.wear) ? o.wear : 0, mount: kelRide.includes(o.mount) ? o.mount : 0, kurz: num(o.kurz, 0, 9999), wette: num(o.wette, 0, 9999) };
		for (const id in BLESS) if (o.got && o.got[id]) k.got[id] = num(o.got[id], 0, BLESS[id][2] || 99);
		k.a = { kiste: o.a && kelWear.includes(o.a.kiste) ? o.a.kiste : 1, tier: o.a && kelRide.includes(o.a.tier) ? o.a.tier : 1 };
		if (Array.isArray(o.pick)) { const l = o.pick.filter((id) => BLESS[id]); if (l.length) k.pick = l; }
		KEL = k;
	} catch { /* nothing kept */ }
}
function buildCellar() {
	readKel(); if (KEL && KEL.in) { KEL.in = 0; KEL.hp = Math.max(2, KEL.hp - 2); keepKel(); kelNews = ["Du bist mittendrin umgekehrt. Die Treppe noch einmal hinunter kostet ein Herz."]; }
	const open = save.top >= KEL_FROM, on = open && !!KEL, best = save.cellar.best || 0, pick = on && KEL.pick;
	$("kelText").innerHTML = kelNews.length ? kelNews.map((s) => `<span>${s}</span>`).join(" ") : (on ? "Dein Korb steht noch auf der Treppe." : !open ? `Opa sucht noch den Schlüssel. Ab Level ${levelNo(KEL_FROM)} hat er ihn gefunden.` : "Opa Hase braucht ein Glas Marmelade aus dem Keller. Es steht ganz hinten. Der Keller hat nur leider kein Hinten. Jeder Stock ist anders, die Herzen bleiben, wie sie sind, und nach jedem Stock darfst du dir etwas mitnehmen.");
	kelNews = [];
	$("kelOpa").hidden = !on; if (on) $("kelOpa").innerHTML = `<b>Opa ruft von oben</b><p>${KEL_OPA[(KEL.f * 5 + KEL.seed) % KEL_OPA.length]}</p>`;
	$("kelInfo").textContent = on ? `Als Nächstes: Stock ${KEL.f}. Herzen: ${String(KEL.hp / 2).replace(".", LANG === "en" ? "." : ",")} von ${kelMax(KEL.f) / 2}. Blautränke: ${KEL.pot}.` : "";
	$("kelInfo").hidden = !on; $("kelAsk").hidden = !pick;
	$("kelList").innerHTML = pick ? KEL.pick.map((id, i) => `<button data-bless="${id}" ${i ? "" : "data-first"}><b>${BLESS[id][0]}</b><span>${blessText(id)}</span></button>`).join("") : "";
	$("kelGo").hidden = !open || !!pick; $("kelGo").textContent = on ? `Weiter zu Stock ${KEL.f}` : "Hinunter in den Keller"; $("kelNew").hidden = !on;
	const bag = on ? Object.keys(KEL.got).filter((id) => KEL.got[id] && !["suppe", "saft", "kurz", "wette"].includes(id)) : [];
	$("kelBag").hidden = !bag.length; $("kelBag").innerHTML = bag.length ? "<b>Im Korb:</b> " + bag.map((id) => `<span>${BLESS[id][0]}</span>${KEL.got[id] > 1 ? ` <i>x${KEL.got[id]}</i>` : ""}`).join(", ") : "";
	$("kelBest").textContent = best ? `Dein tiefster Stock: ${best}` : "";
	$("kelBest").hidden = !best;
}

// The shelf with the cups -------------------------------------------------------------------------------------------

const len = (o) => Object.keys(o).length, allOf = (kind) => PATH.filter((n) => planOf(n) === kind).length;
// name, what it is for, how many there are, how many it takes, what stands in the cup
const cups = () => [
	["Aller Anfang", "Das erste Level geschafft", len(save.stars), 1, (c) => at(c, 0, 0, () => drawBly(c, 1, "#2d9bff", 1), 1, 0.6)],
	["Feuerlöscher", "Flamm Grudo besiegt", save.won, 1, (c) => flameBody(c, 18, 26, 1, FIRE)],
	["Burgen zu vermieten", "Zornak besiegt", save.won2, 1, (c) => at(c, 0, 0, () => drawMonster(c, 19, 1, { dir: 1, open: 0.5, arm: 0.3 }), 1, 0.28)],
	["Nachtlicht", "Die Sonne zurückgeholt", save.won3, 1, (c) => { oval(c, 0, -15, 12, 12, "#ffe45c"); line(c, INK, 1.8); star(c, 0, -15, 7, "#fff6b0"); }],
	["Ein Platz am Tisch", "Mit dem Kraken Frieden geschlossen", save.won4, 1, (c) => at(c, 0, 0, () => drawMonster(c, 39, 1, { dir: 1, open: 0.5, arm: 0.3 }), 1, 0.28)],
	["Sternenstaub", "150 Sterne gesammelt", starSum(), 150, (c) => { star(c, 0, -14, 13, "#ffe45c"); line(c, INK, 1.8); }],
	["Milchstraße", "Alle Sterne in allen Leveln", starSum(), PATH.length * 3, (c) => { for (const [x, y, r] of [[-9, -10, 7], [8, -12, 8], [0, -23, 9]]) { star(c, x, y, r, "#ffe45c"); line(c, INK, 1.5); } }],
	["Mutprobe? Gerne!", "40 Mutproben bestanden", len(save.dare), 40, (c) => at(c, 0, 0, () => drawLars(c, { t: 1, run: 0, weapon: -1, armor: 0, fit: 0, swing: -1, face: "joy" }), 1, 0.6)],
	["Es tat kaum weh", "50 Level auf Heldenhaft", len(save.hero), 50, (c) => { shape(c, [-13, -4, -15, -20, -7, -12, 0, -24, 7, -12, 15, -20, 13, -4], "#ffc933", INK, 1.8); }],
	["Nase im Wind", "40 Geheimgänge gefunden", len(save.found), 40, (c) => at(c, 0, 0, () => drawPet(c, { kind: "owl" }, 1), 1, 0.7)],
	["Briefträger", "Alle 30 Postkarten gefunden", cardSum(), 30, (c) => at(c, 0, -14, () => postcard(c, 1, 3), 1, 0.9)],
	["Petri Heil", "Alle Fänge im Angelbuch", len(save.fish), FISH.length, (c) => at(c, 0, 0, () => drawPet(c, { kind: "gold" }, 1), 1, 0.8)],
	["Hutständer", "12 Hüte im Schrank", save.hats.length, 12, (c) => { c.translate(0, 9); hutOn(c, 1, 1); }],
	["Babysitter", "Alle Hasenkinder heil nach Hause gebracht", len(save.kids), allOf("kid"), (c) => at(c, 0, 0, () => drawLotte(c, { t: 1 }), 1, 0.6)],
	["Hebelmeister", "Alle Hebelkammern gelöst", len(save.gears), allOf("gears"), (c) => { box(c, -12, -7, 24, 8, 3, "#8a94b0"); line(c, INK, 1.8); path(c, [0, -6, 8, -22], false); line(c, INK, 5); path(c, [0, -6, 8, -22], false); line(c, "#b9c5de", 2.4); ball(c, 8, -23, 4.6, 4.6, "#ff4a4a", INK, 1.6); }],
	["Bürgermeister", "Alle Häuser in Hasendorf gebaut", save.built.length, HOUSES.length, (c) => { box(c, -11, -14, 22, 15, 2, "#ffe9c8"); line(c, INK, 1.8); shape(c, [-15, -13, 0, -28, 15, -13], "#e8442e", INK, 1.8); box(c, -3, -8, 6, 9, 1, "#8f5a2a"); }],
	["Klebt alles ein", "Das ganze Album voll", cards().filter((k) => save.met[k.id]).length, cards().length, (c) => { for (const [x, a, col] of [[-5, -0.25, "#8fd2ff"], [5, 0.15, "#fff"]]) { c.save(); c.translate(x, -2); c.rotate(a); box(c, -8, -23, 17, 24, 3, col); line(c, INK, 1.6); c.restore(); } }],
	["Brutkasten", "Alle Eier ausgebrütet", palSum(), PALS.length - 1, (c) => drawEgg(c, 1, 0, 2)],
	["Kellerkind", "Die Marmelade gefunden, Stock 10", save.cellar.best || 0, JAM, (c) => { c.translate(0, 9); hutOn(c, 17, 1); }],
	["Hat kein Ende gesehen", "Stock 20 in Opas Keller", save.cellar.best || 0, 20, (c) => at(c, 0, 0, () => drawPet(c, { kind: "snail" }, 1), 1, 0.8)],
	["Stammgast", "Das Level des Tages an 10 Tagen", save.day.k, 10, (c) => { box(c, -12, -24, 24, 24, 4, "#fff"); line(c, INK, 1.8); box(c, -12, -24, 24, 8, 4, "#e8442e"); line(c, INK, 1.8); }],
	["Spieglein, Spieglein", "20 Level in der Spiegelwelt", len(save.flip), 20, (c) => { oval(c, 0, -14, 11, 14, "#c8ecff"); line(c, "#c98a1a", 3); cur(c, [-5, -14, -2, -22, 3, -23], "#fff", 2.4); }],
	["Langfinger", "Alle Raubzüge mit Rudi", len(save.raid), RAIDS.length, (c) => at(c, 0, 0, () => drawRunner(c, { kind: "thief", run: 0, st: 0 }, 1), 1, 0.6)],
	["Revanche!", "Die große Bossparade mit allen 40 Bossen", save.parade.all && Object.keys(save.stars).filter((n) => n % 10 === 0).length > 39 ? 1 : 0, 1, (c) => at(c, 0, 0, () => drawMonster(c, 9, 1, { dir: 1, open: 0.5, arm: 0.3 }), 1, 0.3)],
	["Waffenschrank", "Alle Waffen gekauft", save.own.length, WEAPONS.length, (c) => { for (const k of [-1, 1]) { c.save(); c.translate(0, -12); c.rotate(k * 0.7); box(c, -2.4, -16, 4.8, 24, 2, "#c8ecff"); line(c, INK, 1.6); box(c, -6, 6, 12, 4, 1, "#c98a1a"); line(c, INK, 1.4); c.restore(); } }],
	["Sparstrumpf", "100.000 Münzen auf einmal besitzen", save.coins, 100000, (c) => { for (const [x, y] of [[-8, -7], [8, -7], [0, -16]]) drawCoin(c, x, y, 0); }],
];
const cupsWon = () => cups().filter((q) => q[2] >= q[3]).map((q) => q[0]);
function drawCup(c, q) {
	const on = q[2] >= q[3];
	if (on) { c.save(); c.translate(0, -37); q[4](c); c.restore(); }
	part(c, "pokal" + (on ? 1 : 0), -30, -46, 30, 4, (p) => {
		const a = on ? "#ffc933" : "#c3cee4", b = on ? "#fff0a8" : "#e6ecf8";
		for (const k of [-1, 1]) { cur(p, [k * 15, -36, k * 28, -36, k * 22, -24, k * 18, -18, k * 10, -18], INK, 6); cur(p, [k * 15, -36, k * 28, -36, k * 22, -24, k * 18, -18, k * 10, -18], a, 3); }
		form(p, [-17, -41, 0, -37, 17, -41, 17, -18, 4, -14, 4, -10, 4, -8, 0, -8, -4, -8, -4, -10, -4, -14, -17, -18, -17, -41], a, INK, 2); cur(p, [-11, -35, -12, -24, -6, -19], b, 3);
		box(p, -12, -9, 24, 10, 2, on ? "#8f5a2a" : "#8a94b0"); line(p, INK, 2); box(p, -6, -6.4, 12, 4, 1, b);
	});
}
function buildCups() {
	const l = cups(), n = l.filter((q) => q[2] >= q[3]).length;
	$("cupText").textContent = n === l.length ? "Alle Pokale! Jetzt musst du sie nur noch abstauben. Jeden Samstag." : `${n} von ${l.length} Pokalen stehen hier. Das Regal hat Lars selbst gebaut. Es ist nicht schief, das ist das Haus.`;
	$("cupList").innerHTML = l.map((q, i) => `<li class="${q[2] >= q[3] ? "" : "off"}"><canvas width="132" height="150" data-cup="${i}" aria-hidden="true"></canvas><b>${q[0]}</b><span>${q[1]}</span>${q[2] >= q[3] ? "" : q[3] > 1 ? `<em>${de(+q[2])} von ${de(q[3])}</em>` : ""}</li>`).join("");
	for (const e of document.querySelectorAll("[data-cup]")) { const c = e.getContext("2d"); c.translate(66, 144); c.scale(1.85, 1.85); drawCup(c, l[+e.dataset.cup]); }
}
