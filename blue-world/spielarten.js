"use strict";
// Blue World: other ways to play. The parade of the bosses, the mirror world, fishing in the
// village pond, Rudi's raids and races against ghosts that come as a link.

// The parade of the bosses --------------------------------------------------------------------

const PARADES = [["a", "Teil 1", 0], ["b", "Teil 2", 10], ["c", "Teil 3", 20], ["d", "Teil 4", 30], ["all", "Große Bossparade", -1]];
const paradeList = (key) => { const p = PARADES.find((q) => q[0] === key), l = []; for (let w = Math.max(0, p[2]); w < (p[2] < 0 ? WORLDS.length : p[2] + 10); w++) if (save.stars[w * 10 + 10]) l.push(w * 10 + 10); return l; };
let PAR = null, paradeNews = "";
function paradeStart(key) { const list = paradeList(key); if (!list.length) return; PAR = { key, list, i: 0, ms: 0, falls: 0, heart: 1 }; paradeNext(); }
function paradeNext() {
	const n = PAR.list[PAR.i]; play(n, paradeJob(n));
	const L = G.L, p = G.p, x = L.arena.x0 - 20; Object.assign(p, { x, y: groundY(x), hp: Math.max(2, Math.round(maxHp() * PAR.heart)) }); G.safe = { x, y: p.y }; G.spawn = { x, y: p.y }; G.fresh = G.level = undefined;
}
function paradeJob(n) {
	const w = worldOf(n);
	return {
		fair: true, noAgain: true, kit: { ...kitFor(w), pot: 1 }, label: `Boss ${PAR.i + 1} von ${PAR.list.length}`, title: `${PAR.i + 1}. ${WORLDS[w].boss}`, n,
		make() {
			const L = makeLevel(n); for (const k of ["enemies", "coins", "springs", "spikes", "geysers", "rain", "crates", "flags", ...EXTRAS]) L[k] = [];
			const g0 = Math.floor(L.arena.x0 / T); for (let c = g0 - 9; c < g0; c++) if (c >= 0) { L.g[c] = L.g[g0]; if (L.roof) { L.roof[c] = 0; L.wall[c] = 0; } }
			L.plats = L.plats.filter((q) => q.x > L.arena.x0); if (WORLDS[w].sea) L.vents = (L.vents || []).filter((q) => q.x > L.arena.x0);
			L.life = { folk: [], pets: [], fairies: [], lids: [], doors: [], runners: [], ambush: [], pig: null }; L.rooms = []; return L;
		},
		over(c) { big(c, VW / 2, VH > VW ? 142 : 86, clockText(PAR.ms + (G.t + G.deaths * 10) * 1000), 17, "#ffe45c"); },
		end() {
			PAR.ms += Math.round((G.t + G.deaths * 10) * 1000); PAR.falls += G.deaths; PAR.heart = Math.min(1, G.p.hp / maxHp() + 0.35);
			if (++PAR.i < PAR.list.length) { paradeNext(); return; }
			giveBack();
			const k = PAR.key + (PAR.key === "all" || PAR.list.length === 10 ? "" : PAR.list.length), old = save.parade[k], best = !old || PAR.ms < old, crown = PAR.key === "all" && PAR.list.length > 29 && winHat(16);
			if (best) save.parade[k] = PAR.ms; const gift = old ? 0 : 20 * PAR.list.length * Math.round(coinValue(worldOf(PAR.list[PAR.list.length - 1]))); save.coins += gift; store();
			paradeNews = `Alle ${PAR.list.length} Bosse besiegt in ${clockText(PAR.ms)}!` + (PAR.falls ? ` ${PAR.falls} Mal hingefallen, macht je zehn Sekunden.` : " Und das ohne hinzufallen!") + (best && old ? " Neue Bestzeit!" : "") + (gift ? ` Dafür gibt es ${de(gift)} Münzen.` : "") + (crown ? " Und die Bosskrone!" : "");
			PAR = null; sfx.win(); show("parade");
		},
	};
}
function buildParade() {
	$("paradeText").textContent = paradeNews || "Alle Bosse, die du schon besiegt hast, wollen eine Revanche. Direkt hintereinander, mit passender Waffe. Nach jedem Sieg gibt es ein paar Herzen zurück, jede Niederlage kostet zehn Sekunden."; paradeNews = "";
	$("paradeList").innerHTML = PARADES.map(([key, name]) => { const l = paradeList(key), t = save.parade[key + (key === "all" || l.length === 10 ? "" : l.length)]; return key === "all" || l.length ? `<button data-parade="${key}" ${l.length > (key === "all" ? 1 : 0) ? "" : "disabled"}><b>${name}</b><span>${l.length > 1 ? `${l.length} Bosse` : l.length ? "Ein Boss" : "Besiege erst einen Boss"}</span><em>${t ? `Bestzeit ${clockText(t)}` : "Noch keine Zeit"}</em></button>` : ""; }).join("");
	$("paradeList").querySelector("button:not([disabled])")?.focus({ preventScroll: true });
}

// The mirror world --------------------------------------------------------------------------------

// Finished levels from right to left. Only the picture and the keys are turned round, the
// rules know nothing about it. Writing stays readable.
let flipMap = false;
const flipSum = () => Object.values(save.flip).reduce((a, b) => a + b, 0);
function view(c) { if (G && G.mirror) c.setTransform(-scale, 0, 0, scale, cv.width, 0); else c.setTransform(scale, 0, 0, scale, 0, 0); }
const turned = (k) => (G && G.mirror && screen === "play" ? (k === "l" ? "r" : k === "r" ? "l" : k) : k);
for (const f of ["fillText", "strokeText"]) {
	const P = CanvasRenderingContext2D.prototype, old = P[f];
	P[f] = function (s, x, y, ...r) {
		if (!G || !G.mirror || this !== cx || screen !== "play" || this.getTransform().a * this.getTransform().d > 0) return old.call(this, s, x, y, ...r);
		const a = this.textAlign; this.save(); this.translate(x, y); this.scale(-1, 1); if (a === "left" || a === "start") this.textAlign = "right"; else if (a === "right" || a === "end") this.textAlign = "left"; old.call(this, s, 0, 0, ...r); this.restore();
	};
}

// Fishing -----------------------------------------------------------------------------------------------

// [name, smallest, biggest, how often, how many coins, what it is, colours]
const FISH = [
	["Stichling", 3, 9, 12, 1, "Klein, aber sehr von sich überzeugt.", ["#8fb8d8", "#dfeefa"]], ["Karpfen", 35, 92, 8, 2, "Heißt Karl. Kennt jeden im Teich.", ["#b98a4a", "#f0d89a"]], ["Goldfisch", 6, 17, 6, 4, "Hat angeblich drei Wünsche frei, aber nur für sich selbst.", ["#ff9a2a", "#ffe08a"]], ["Kugelfisch", 12, 34, 6, 2, "Bitte nicht erschrecken. Er schläft im Regal.", ["#ffd23a", "#fff6d0"]],
	["Aal", 45, 130, 6, 2, "Zu lang für das Bild.", ["#4a6a7a", "#a9c8c8"]], ["Regenbogenforelle", 25, 74, 5, 3, "Kommt nur, wenn es vorher geregnet hat. Oder auch nicht.", ["#ff8ac0", "#d8f4ff"]], ["Hecht mit Krawatte", 55, 128, 4, 4, "Auf dem Weg ins Büro.", ["#5fa86a", "#e4f4c8"]], ["Zitterfisch", 14, 40, 5, 3, "Ihm ist nicht kalt. Er ist nur aufgeregt.", ["#8a7ae0", "#e4e0ff"]],
	["Alter Stiefel", 29, 29, 9, 1, "Größe 44, links. Riecht nach Abenteuer.", null], ["Noch ein alter Stiefel", 29, 29, 6, 1, "Auch links. Leider.", null], ["Gummiente", 11, 11, 5, 2, "Sie sagt, sie wohnt hier.", null], ["Flaschenpost", 24, 24, 4, 3, "Darin steht: Hilfe! Mein Stift ist gleich le", null],
	["Regenschirm", 80, 80, 4, 2, "Klatschnass. Er hat versagt.", null], ["Opas Gebiss", 7, 7, 3, 5, "Es klappert noch. Opa hat es schon überall gesucht.", null], ["Verlorene Socke", 22, 22, 7, 1, "Hier landen sie also alle.", null], ["Ein echter Boss", 160, 340, 1.6, 40, "Beißt an, schimpft und geht wieder baden.", null],
];
const BOSS_FISH = ["Moment! Ich war gerade in der Badewanne!", "Darf man hier nicht mal in Ruhe baden?", "Der Köder war ein Käsebrot. Ich bin auch nur ein Mensch. Also, ein Monster.", "Du schon wieder? Ich habe Urlaub!", "Lass los, das ist meine gute Badehose!"];
const MISS = ["Weg ist er!", "Zu langsam. Der Fisch lacht.", "Der Wurm winkt noch.", "Nur ein Blubb.", "Fast! Also fast fast."];
const POND = { x0: (SITE0 + HOUSES.length * SITE + 11) * T, x1: (SITE0 + HOUSES.length * SITE + 25) * T }, POND_X = POND.x0 + 84, HAT_X = (SITE0 + HOUSES.length * SITE + 3) * T;
const fishNow = () => G.fish || (G.fish = { st: "", t: 0 });
function fishDeal() {
	const q = fishNow(), n = Object.keys(save.fish).length, s = q.st;
	return { h: "Dorfteich", t: s === "wait" ? "Pssst. Warten. Erst ziehen, wenn der Schwimmer richtig untertaucht." : s === "bite" ? "Jetzt! Er hat angebissen!" : s === "pull" ? "Schnell drücken! Er zieht!" : s === "show" ? q.text : `Hier beißt fast alles. Im Angelbuch stehen ${n} von ${FISH.length} Fängen.`, b: s === "wait" || s === "bite" ? "Ziehen!" : s === "pull" ? "Kurbeln!" : s === "cast" ? "" : "Angel auswerfen", ok: true };
}
function fishDo() {
	const q = fishNow(), p = G.p;
	if (q.st === "" || q.st === "show") { Object.assign(q, { st: "cast", t: 0, wait: 1.4 + Math.random() * 3.8, nib: 0.6 + Math.random() }); p.dir = 1; p.x = POND_X; p.vx = 0; sfx.swing(); return; }
	if (q.st === "wait") { q.st = ""; say(p.x, p.y - 62, "Zu früh!", "#ffb3c1"); return; }
	if (q.st === "bite") {
		const old = Object.keys(save.fish).length, list = FISH.map((f, i) => [i, i === 15 ? (old > 5 && bossDone().length ? f[3] : 0) : f[3] * (save.fish[i + 1] ? 1 : 1.7)]), sum = list.reduce((a, b) => a + b[1], 0); let r = Math.random() * sum, i = 0; while ((r -= list[i][1]) > 0 && i < list.length - 1) i++;
		const f = FISH[i], u = Math.pow(Math.random(), 1.5); Object.assign(q, { i, cm: Math.round(f[1] + (f[2] - f[1]) * u), look: i === 15 ? bossDone()[Math.floor(Math.random() * bossDone().length)] : 0 });
		if (f[2] > 70) Object.assign(q, { st: "pull", t: 0, need: 5 + Math.round(u * 4) + (i === 15 ? 4 : 0), got: 0 }); else landFish(q); return;
	}
	if (q.st === "pull") { q.got++; sfx.hit(); if (q.got >= q.need) landFish(q); }
}
const bossDone = () => WORLDS.map((_, w) => w).filter((w) => save.stars[w * 10 + 10]);
function landFish(q) {
	const f = FISH[q.i], old = save.fish[q.i + 1] || 0, v = f[4] * Math.max(1, Math.round(coinValue(worldOf(save.top)) / 2));
	q.st = "show"; q.t = 0; save.fish[q.i + 1] = Math.max(old, q.cm); save.coins += v; const all = Object.keys(save.fish).length === FISH.length && winHat(15);
	q.text = `${f[0]}, ${q.cm} cm! ${f[5]}` + (!old ? " Neu im Angelbuch!" : q.cm > old ? " Neuer Rekord!" : "") + (all ? " Das Buch ist voll! Dafür gibt es den goldenen Angelhut." : "");
	if (q.i === 15) { q.line = vary("bossfish", BOSS_FISH); G.shake = 0.4; sfx.boom(); } else sfx.chest();
	puff(POND_X + 120, 11 * T, "#8fd8ff", 26, 210); G.texts.push({ x: G.p.x, y: G.p.y - 84, s: "+" + de(v), col: "#ffe45c", t: 1.8 }); store(); hudKey = "";
}
function stepFish(dt) {
	const q = G.fish, p = G.p; if (!q || !q.st) return;
	q.t += dt; for (const a of G.L.life.folk) if (Math.abs(a.x - p.x) < 420) a.sayT = 0; // whoever stands about keeps quiet
	if (Math.abs(p.x - POND_X) > 60 || !p.ground) { q.st = ""; return; }
	if (inp.atk && !q.key) { if (q.st !== "show") fishDo(); } q.key = inp.atk; if (p.atk >= 0) p.atk = -1;
	if (q.st === "cast" && q.t > 0.7) { q.st = "wait"; q.t = 0; puff(POND_X + 150, 11 * T + 8, "#dff6ff", 6, 70); }
	else if (q.st === "wait") { if (q.t > q.nib && !q.tug) { q.tug = 0.3; } if (q.tug > 0 && (q.tug -= dt) <= 0) { q.tug = 0; q.nib = q.t + 0.7 + Math.random() * 1.2; } if (q.t > q.wait) { q.st = "bite"; q.t = 0; q.tug = 0; sfx.boing(); } }
	else if (q.st === "bite" && q.t > 0.95) { q.st = ""; say(p.x, p.y - 62, vary("miss", MISS), "#ffb3c1"); }
	else if (q.st === "pull" && q.t > 3.4) { q.st = ""; say(p.x, p.y - 62, "Schnur gerissen!", "#ffb3c1"); }
	else if (q.st === "show" && q.t > 9) q.st = "";
}
// One catch, about 40 wide, head to the right. c: its middle is (0, 0).
function drawCatch(c, i, t = 0) {
	const f = FISH[i], col = f[6];
	if (col) { const long = i === 4 ? 1.7 : i === 6 ? 1.3 : i === 3 ? 0.9 : 1, fat = i === 3 ? 1.5 : i === 4 ? 0.5 : i === 1 ? 1.15 : 0.9;
		part(c, "fang" + i, -34 * long, -22, 32 * long, 22, (p) => {
			const o = () => { p.beginPath(); p.moveTo(-15 * long, 0); p.bezierCurveTo(-6 * long, -13 * fat, 12 * long, -13 * fat, 19 * long, 0); p.bezierCurveTo(12 * long, 13 * fat, -6 * long, 13 * fat, -15 * long, 0); p.closePath(); };
			form(p, [-13 * long, 0, -24 * long, -10, -28 * long, -11, -24 * long, 0, -28 * long, 11, -24 * long, 10, -13 * long, 0], lt(col[0], 0.15), INK, 1.6); form(p, [-4, -8 * fat, 2, -15 * fat, 9, -8 * fat, 2, -6, -4, -8 * fat], lt(col[0], 0.15), INK, 1.4);
			o(); p.fillStyle = col[0]; p.fill(); clipTo(p, o, () => { oval(p, 4 * long, 9 * fat, 18 * long, 7 * fat, col[1]); if (i === 5) for (const [y, q] of [[-3, "#ffe45c"], [0, "#5fd36a"], [3, "#5ab8ff"]]) cur(p, [-14, y, 2, y - 2, 18, y], q, 2.2); for (let k = 0; k < 6; k++) cur(p, [-9 + k * 4, -3, -7 + k * 4, 0, -9 + k * 4, 3], dk(col[0], 0.16), 1.1); if (i === 3) for (let k = 0; k < 7; k++) oval(p, -8 + k * 4, -8 + (k % 2) * 4, 1.4, 1.4, dk(col[0], 0.3)); }); o(); line(p, INK, 1.8);
			eye(p, 11 * long, -2.4, 3.6, 4, "#26357a", 0.4); cur(p, [13 * long, 4, 15 * long, 5.4, 17.6 * long, 3], INK, 1.3); form(p, [2, 2, -4, 8, 4, 8, 2, 2], lt(col[0], 0.25), INK, 1.2);
			if (i === 6) { shape(p, [6, 7, 11, 7, 10, 11, 7, 11], "#e8323c", INK, 1); shape(p, [7, 11, 10, 11, 11.6, 18, 8.6, 21, 6, 18], "#e8323c", INK, 1); } if (i === 7) for (const x of [-22, 22]) cur(p, [x, -10, x + 2, -6, x - 1, -2, x + 2, 2], "#8a7ae0", 1.6);
		}, 1.6); return; }
	part(c, "fund" + i, -24, -24, 24, 24, (p) => {
		if (i === 8 || i === 9) { form(p, [-9, -18, 4, -18, 4, 0, 14, 4, 17, 12, 0, 13, -9, 12, -8, -4, -9, -18], i === 8 ? "#7a4a2a" : "#4a5a7a", INK, 1.8); box(p, -10.4, -20, 16, 6, 2, i === 8 ? "#a06a3e" : "#6a7aa0"); line(p, INK, 1.5); box(p, -9, 11, 26, 4, 1.4, "#33334c"); for (const y of [-9, -4, 1]) cur(p, [-3, y, 0, y + 1.4, 4, y], "#ffe08a", 1.4); cur(p, [9, 1, 12, -4, 15, -3], "#3fae6e", 1.8); }
		else if (i === 10) { form(p, [-17, 2, -13, 12, 6, 12, 14, 4, 6, -1, -4, 3, -17, -5, -17, 2], "#ffd23a", INK, 1.8); ball(p, 7, -8, 8.4, 8, "#ffd23a", INK, 1.8); shape(p, [14, -9, 22, -7, 14, -3.6], "#ff8a2a", INK, 1.3); eye(p, 9, -10, 2.2, 2.6, "#26357a", 0.3); cur(p, [-8, 4, -2, 8, 4, 4], "#e0a01a", 1.5); }
		else if (i === 11) { p.save(); p.rotate(0.5); box(p, -7, -8, 14, 26, 5, "#8fe0c0"); line(p, INK, 1.7); box(p, -3, -17, 6, 10, 1.6, "#8fe0c0"); line(p, INK, 1.5); box(p, -3.6, -21, 7.2, 6, 1.6, "#b9804a"); line(p, INK, 1.3); box(p, -4, -2, 8, 15, 1.4, "#fff6e0"); for (const y of [2, 5, 8]) cur(p, [-2.4, y, 0, y - 0.6, 2.4, y], "#5b6fb8", 0.9); cur(p, [-5, -4, -5.4, 4, -5, 12], "#e4fff4", 1.4); p.restore(); }
		else if (i === 12) { p.beginPath(); p.arc(0, -2, 19, Math.PI, 0); for (const x of [12.6, 6.3, 0, -6.3, -12.6]) p.quadraticCurveTo(x + 3.2, -7, x, -2); p.quadraticCurveTo(-15, -7, -19, -2); p.closePath(); p.fillStyle = "#e85a8a"; p.fill(); line(p, INK, 1.7); for (const x of [-6, 6]) cur(p, [0, -21, x * 1.4, -14, x * 1.6, -3], INK, 1); cur(p, [0, -2, 0, 10, 0, 16, 4, 20, 7, 16], INK, 4); cur(p, [0, -2, 0, 10, 0, 16, 4, 20, 7, 16], "#ffc933", 1.8); }
		else if (i === 13) { for (const k of [-1, 1]) { form(p, [-15, k * 3, -13, k * 12, 0, k * 14, 13, k * 12, 15, k * 3, 0, k * 6, -15, k * 3], "#ff8aa8", INK, 1.7); for (let x = -11; x < 12; x += 5.6) { box(p, x - 2.4, k > 0 ? 1.4 : -7, 4.8, 5.6, 1.4, "#fff"); line(p, INK, 1); } } }
		else if (i === 14) { form(p, [-8, -18, 4, -18, 4, 0, 14, 6, 14, 14, 4, 15, -8, 7, -8, -18], "#ff6a94", INK, 1.8); clipTo(p, () => path(p, [-9, -19, 5, -19, 5, 0, 16, 5, 15, 16, 3, 16, -9, 8]), () => { for (const y of [-12, -5, 2, 9]) cur(p, [-10, y, 0, y + 1, 16, y + 3], "#fff", 2.6); }); box(p, -9, -20, 14, 5, 2, "#fff"); line(p, INK, 1.4); ball(p, 8, 9, 2.6, 2.4, "#5d4a6a", INK, 0.8); }
		else { oval(p, 0, 4, 17, 15, "#5a37b8"); line(p, INK, 1.8); shape(p, [-13, -5, -20, -20, -5, -9], "#fff0c0", INK, 1.5); shape(p, [13, -5, 20, -20, 5, -9], "#fff0c0", INK, 1.5); for (const k of [-1, 1]) { eye(p, k * 6, 0, 3.8, 4.4, "#e8323c", 0); cur(p, [k * 11, -6, k * 7, -5, k * 3, -3], INK, 2); } form(p, [-7, 9, 0, 11, 7, 9, 5, 14, -5, 14, -7, 9], "#3a0d2a", INK, 1.3); for (const x of [-4, 0, 4]) shape(p, [x - 1.6, 10, x, 13, x + 1.6, 10], "#fff"); }
	}, 1.6);
}
function drawPond(c, t, seen) {
	const y = 11 * T, a = POND.x0, b = POND.x1, mid = (a + b) / 2, q = G.fish; if (!seen(mid, (b - a) / 2 + 80)) return;
	c.save(); c.beginPath(); c.ellipse(mid + 24, y + 26, (b - a) / 2 - 14, 27, 0, 0, TAU); c.fillStyle = lin(c, 0, y, 0, y + 54, "#8fe0ff", "#2f8fe0", "#1c4fb0"); c.fill(); line(c, "#dff0ff", 5); c.beginPath(); c.ellipse(mid + 24, y + 26, (b - a) / 2 - 14, 27, 0, 0, TAU); line(c, INK, 1.8); c.clip();
	for (let i = 0; i < 7; i++) { const x = a + 90 + ((i * 83 + t * 9) % (b - a - 60)), z = y + 10 + ((i * 17) % 32); cur(c, [x - 14, z, x, z - 2.4, x + 14, z], "rgba(255,255,255,.7)", 1.8); }
	const s = Math.sin(t * 0.5), fx = mid + 40 + s * 130; c.globalAlpha = 0.35; oval(c, fx, y + 32, 16, 5, "#0b2f7a"); c.globalAlpha = 1; c.restore();
	for (const [x, k] of [[mid + 70, 0], [mid + 128, 1]]) at(c, x, y + 30 + k * 8 + Math.sin(t * 1.4 + k) * 1.2, () => part(c, "seerose" + k, -18, -14, 18, 8, (p) => { oval(p, 0, 0, 15, 5, "#3fae6e"); line(p, INK, 1.4); if (k) petals(p, 0, -4, 6, 7, "#ffb8d6", "#ffe45c"); }, 1.4));
	for (const x of [b - 34, b - 22, a + 34]) at(c, x, y + 8, () => drawDecor(c, "reed", 0.1, t + x), 1, 1.2);
	for (const x of [a + 28, a + 100]) { box(c, x, y - 2, 7, 26, 2, "#7a4a2a"); line(c, INK, 1.5); } box(c, a + 10, y - 5, 112, 8, 2, "#c98a4b"); line(c, INK, 1.8); for (let x = a + 26; x < a + 120; x += 16) cur(c, [x, y - 4, x + 0.5, y - 1, x, y + 2], "#8f5a2a", 1.2);
	board(c, a - 26, y - 44, "Dorfteich");
	if (!q || !q.st) return;
	// rod, line and float
	const p = G.p, hx = p.x + 13, hy = p.y - 20, up = q.st === "pull" ? Math.sin(t * 24) * 4 : q.st === "show" ? -16 : 0, tx = hx + 56, ty = hy - 40 + up;
	cur(c, [hx - 8, hy + 6, hx + 30, hy - 22 + up * 0.4, tx, ty], INK, 5); cur(c, [hx - 8, hy + 6, hx + 30, hy - 22 + up * 0.4, tx, ty], "#d59a5b", 2.4);
	if (q.st === "show") {
		if (q.i === 15) { const k = Math.min(1, q.t * 2.4), out = q.t > 5 ? Math.min(1, (q.t - 5) * 1.6) : 0, bx = POND_X + 190, by = y + 74 - (k - out) * 62; c.save(); c.beginPath(); c.rect(bx - 200, 0, 400, y + 24); c.clip(); at(c, bx, by, () => drawMonster(c, q.look, t, { dir: -1, open: 0.7, arm: 0.6 + Math.sin(t * 6) * 0.3 }), 1, 1.25); c.restore(); oval(c, bx, y + 24, 62, 9, "#dff6ff"); line(c, "#fff", 2); at(c, bx, y + 26, () => { c.beginPath(); c.ellipse(0, -8, 52, 12, 0, 0, TAU); line(c, INK, 13); c.setLineDash([22, 22]); c.beginPath(); c.ellipse(0, -8, 52, 12, 0, 0, TAU); line(c, "#ff5a5a", 9); c.lineDashOffset = 22; c.beginPath(); c.ellipse(0, -8, 52, 12, 0, 0, TAU); line(c, "#fff", 9); c.setLineDash([]); c.lineDashOffset = 0; }); if (q.t > 0.5 && q.t < 5) bubble(c, bx, by - 118, q.line, G.cam, WORLDS[q.look].boss); }
		else { path(c, [tx, ty, tx + 4, ty + 26], false); line(c, "#fff", 1.2); at(c, tx + 4, ty + 44, () => { c.rotate(-1.35 + Math.sin(t * 9) * 0.22 * Math.max(0, 1.6 - q.t)); const k = clamp(0.75 + q.cm / 130, 0.8, 1.5); c.scale(k, k); drawCatch(c, q.i, t); }); }
		return;
	}
	const k = q.st === "cast" ? Math.min(1, q.t / 0.7) : 1, wob = q.tug > 0 ? 4 : q.st === "bite" || q.st === "pull" ? 11 + Math.sin(t * 26) * 3 : Math.sin(t * 2.4) * 1.4, bx = mix(tx, POND_X + 150, k) + (q.st === "pull" ? Math.sin(t * 7) * 22 : 0), by = mix(ty, y + 18, k * k) - Math.sin(k * 3.14) * 40 + wob;
	c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + bx) / 2, Math.max(ty, by) + (q.st === "pull" ? 0 : 12), bx, by - 8); line(c, "#fff", 1.3);
	if (q.st !== "bite" && q.st !== "pull") { ball(c, bx, by - 3, 5, 6, "#fff", INK, 1.4); c.save(); c.beginPath(); c.rect(bx - 6, by - 10, 12, 7); c.clip(); ball(c, bx, by - 3, 5, 6, "#ff5a5a", INK, 1.4); c.restore(); } else { for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(bx, y + 20, 8 + u * 26, 3 + u * 7, 0, 0, TAU); line(c, "#fff", 2); } c.globalAlpha = 1; big(c, bx, y - 16, "!", 34, "#ffe45c"); }
	if (q.st === "pull") { box(c, p.x - 34, p.y - 74, 68, 11, 5, INK); box(c, p.x - 32, p.y - 72, (64 * q.got) / q.need, 7, 3, "#5fdc7a"); }
}
function drawHatStall(c, t, seen) {
	const y = 11 * T; if (!seen(HAT_X, 90)) return;
	at(c, HAT_X, y + 1, () => {
		part(c, "hutstand", -62, -112, 62, 6, (p) => {
			for (const x of [-46, 40]) { box(p, x, -84, 6, 85, 2, "#b9804a"); line(p, INK, 1.6); } box(p, -50, -32, 100, 33, 4, "#d59a5b"); line(p, INK, 2); for (const x of [-30, -8, 14, 34]) cur(p, [x, -28, x + 0.5, -14, x, -2], "#a86a34", 1.6); box(p, -54, -38, 108, 8, 3, "#e8b87a"); line(p, INK, 1.8);
			for (let i = 0; i < 6; i++) { const x = -57 + i * 19; p.beginPath(); p.moveTo(x + 5, -100); p.lineTo(x + 21, -100); p.lineTo(x + 19, -80); p.quadraticCurveTo(x + 9.5, -70, x, -80); p.closePath(); p.fillStyle = i % 2 ? "#fff" : "#c05ae8"; p.fill(); line(p, INK, 1.6); }
		}, 2);
		for (const [x, i] of [[-34, 1], [-12, 3], [12, 10], [35, 12]]) at(c, x, -34, () => { c.translate(0, 9); hutOn(c, i, t); }, 1, 0.8);
	});
	board(c, HAT_X, y - 110, "Hutladen");
}
function buildFish() {
	const n = Object.keys(save.fish).length;
	$("fishText").textContent = `Am Dorfteich ganz rechts in Hasendorf. Gefangen: ${n} von ${FISH.length}.`;
	$("fishList").innerHTML = FISH.map((f, i) => { const cm = save.fish[i + 1]; return `<li class="${cm ? "" : "off"}"><canvas width="132" height="96" data-fish="${i}" aria-hidden="true"></canvas><b>${cm ? f[0] : "???"}</b>${cm ? `<span>${f[5]}</span><em>${f[1] === f[2] ? "Gefangen" : `Rekord: ${cm} cm`}</em>` : ""}</li>`; }).join("");
	for (const e of document.querySelectorAll("[data-fish]")) { const x = e.getContext("2d"), i = +e.dataset.fish; x.translate(66, 48); x.scale(i === 4 ? 1.2 : 1.8, i === 4 ? 1.2 : 1.8); if (!save.fish[i + 1]) x.globalAlpha = 0.16; drawCatch(x, i); }
}

// Rudi's raids ----------------------------------------------------------------------------------------------------------

// Rudi has no weapon and wants no fight. He takes what lies about and what the guards carry on
// their backs. Whoever stands still is a sack of potatoes, and nobody looks at a sack twice.
const RAIDS = [
	[8, "Das Sparschwein", "Rudis erster Raubzug. Die Nachtwache der Blue Blys schläft fast immer im Stehen."], [23, "Die Keksdose", "Die Dose steht am Strand. Warum? Das weiß nicht einmal die Dose."], [34, "Alles Klopapier von Hasendorf", "Ein sehr gemeiner Plan. Zum Glück fällt Rudi unterwegs etwas Glitzerndes auf."], [43, "Opas warme Pantoffeln", "Es ist kalt, und Opa hat zwei Paar. Rudi findet, das ist ungerecht."],
	[53, "Der Mond im Eimer", "Rudi hat den Mond im Wasser gesehen. Er nimmt gleich den ganzen Eimer mit."], [95, "Die Kronjuwelen", "Der Burgherr zählt jeden Abend seine Kronen. Heute kommt er auf eine weniger."], [116, "Der längste Schal der Welt", "Er wärmt einen ganzen Hasenbau. Rudi hat aber auch einen kalten Hals."], [136, "Der Dorfgong", "Achtung, er ist laut. Also leise laut."],
	[176, "Ein Nachtlicht für Rudi", "Der Dämonenkönig hat eines. Es ist ein Vulkan. Rudi nimmt erst mal ein kleines."], [205, "Probe für die Sonne", "Vor dem großen Ding übt Rudi auf dem Mond. Hier ist alles leichter, auch das Weglaufen."],
];
const RAID_FROM = 41, LOOT = { pig: [5, "Quiek!"], jar: [3, ""], cup: [4, ""], spoon: [1, ""], roll: [2, ""] };
const WATCH_SAY = { see: ["Haltet den Dieb!", "Da! Ein Schwanz mit Ringen!", "Stehen bleiben! Oder nein, lieber zurückgeben!"], sack: ["Ein Sack. Komisch.", "Der Sack stand gestern noch nicht da.", "Kartoffeln? Um diese Zeit?", "Hallo, Sack.", "Ich glaube, der Sack hat geniest."], gone: ["Wo ist denn meine Börse?", "Nanu? Es ist so leicht am Rücken."], woke: ["Hä? Was? Ich war wach!"] };
let raidNews = "";
const raidOpen = (k) => save.top >= RAID_FROM && (k === 0 || !!save.raid[k]);
function raidJob(k) {
	const [n, name] = RAIDS[k], S = { loot: 0, all: 0, caught: 0, still: 0, things: [], watch: [] };
	return {
		fair: true, hero: true, kit: { own: [0], eq: 0, hearts: 0, armor: 0, magnet: false, pot: 0, wear: 0, mount: 0, hat: 0, lift: {} }, label: `Raubzug ${k + 1}`, title: name, n, S,
		make() {
			const L = makeLevel(n), g = L.g, r = rng(n * 31 + 7), end = Math.floor(L.arena.x0 / T) - 1, loot = [];
			L.dark = false; L.boss = false; for (const q of ["enemies", "crates", "rain", "halls", "axes", "stamps", "drips", "bars", "darts", "rolls", "doors", "items", "chests", "fences"]) L[q] = [];
			L.life = { folk: [], pets: [], fairies: [], lids: [], doors: [], runners: [], ambush: [], pig: null }; L.rooms = [];
			L.coins.filter((_, i) => i % 3 === 0).forEach((q, i) => loot.push({ x: q.x, y: q.y + 12, kind: ["spoon", "jar", "spoon", "cup", "roll", "spoon", "jar", "roll"][i % 8] })); L.coins = [];
			let last = 6;
			for (let c = 9; c < end; c++) { let m = c; while (m < end && g[m] === g[c] && g[c] !== PIT) m++; const wide = m - c; if (wide > 6 && c - last > 4) { const x = (c + wide / 2) * T, nap = r() < 0.3 - k * 0.02 + (k ? 0 : 0.3); S.watch.push({ x, y: g[c] * T, x0: (c + 0.7) * T, x1: (Math.min(m, c + 13) - 0.7) * T, dir: r() < 0.5 ? 1 : -1, t: r() * 3, nap, purse: true, look: S.watch.length, sp: 30 + k * 2.4 }); if (nap || r() < 0.4) loot.push({ x: x + (r() < 0.5 ? -46 : 46), y: g[c] * T, kind: "pig" }); last = c + 4; } c = Math.max(c, m - 1); }
			for (let c = Math.floor(L.arena.x0 / T); c < Math.floor(L.arena.x1 / T); c += 3) loot.push({ x: (c + 0.5) * T, y: L.arena.y, kind: c % 2 ? "cup" : "jar" });
			S.things = loot; S.all = loot.reduce((a, q) => a + LOOT[q.kind][0], 0) + S.watch.length * 4; S.spikes = L.spikes.length; return L;
		},
		hurt(from) { const p = G.p; p.inv = 1.6; p.vx = (p.x < from ? -1 : 1) * 190; p.vy = -220; p.ground = false; p.on = null; sfx.hurt(); lose(0.2, "Autsch!"); return true; },
		step(dt) {
			const p = G.p; if (G.won) return; p.atk = p.atk >= 0 ? p.atk : -1;
			S.still = p.ground && Math.abs(p.vx) < 24 && !inp.l && !inp.r && !inp.jump ? S.still + dt : 0; const sack = S.still > 0.32;
			S.things = S.things.filter((q) => { if (Math.abs(q.x - p.x) > 26 || Math.abs(q.y - 10 - (p.y - 18)) > 38) return true; const [v, s] = LOOT[q.kind]; S.loot += v; say(q.x, q.y - 26, s || "+" + v, "#ffe45c"); if (s) { sfx.oink(); for (const w of S.watch) if (Math.abs(w.x - q.x) < 210 && Math.abs(w.y - q.y) < 60) { if (w.nap) { w.nap = false; talkW(w, "woke"); } w.dir = Math.sign(q.x - w.x) || 1; w.t = 0; w.halt = 1.3; } } else sfx.coin(); return false; });
			for (const w of S.watch) {
				w.t += dt; if (w.sayT > 0) w.sayT -= dt; const dx = p.x - w.x, level = Math.abs(p.y - w.y) < 58;
				if (inp.atk && w.purse && level && Math.abs(dx) < 48 && (w.nap || Math.sign(dx) !== w.dir)) { w.purse = false; S.loot += 4; sfx.coin(); puff(w.x, w.y - 16, "#ffe45c", 8); say(w.x, w.y - 44, "+4", "#ffe45c"); w.miss = 1.1; }
				if (w.miss > 0 && (w.miss -= dt) <= 0 && !w.nap) { talkW(w, "gone"); w.dir *= -1; w.halt = 0.7; }
				if (w.nap || (w.daze > 0 && (w.daze -= dt) > 0)) continue;
				if (w.halt > 0) w.halt -= dt; else { w.x += w.dir * w.sp * dt; if (w.x < w.x0 || w.x > w.x1) { w.x = clamp(w.x, w.x0, w.x1); w.dir *= -1; w.halt = 0.9; } }
				const sees = level && dx * w.dir > -6 && Math.abs(dx) < 158;
				if (sees && sack && Math.abs(dx) < 70 && !w.sacked) { w.sacked = true; talkW(w, "sack"); }
				if (sees && !sack && p.inv <= 0) { S.caught++; p.inv = 2.6; w.daze = 3; talkW(w, "see"); p.vx = -w.dir * -170; p.vy = -210; p.ground = false; p.on = null; G.shake = 0.2; sfx.hurt(); lose(0.34, "Erwischt!"); }
			}
		},
		draw(c, t, seen) {
			for (const q of S.things) if (seen(q.x)) at(c, q.x, q.y + 1, () => drawLoot(c, q.kind, t));
			for (const w of S.watch) if (seen(w.x, 200)) {
				if (!w.nap && !(w.daze > 0)) { const g = c.createLinearGradient(w.x, 0, w.x + w.dir * 160, 0); g.addColorStop(0, "rgba(255,240,150,.55)"); g.addColorStop(1, "rgba(255,240,150,0)"); path(c, [w.x + w.dir * 14, w.y - 18, w.x + w.dir * 160, w.y - 58, w.x + w.dir * 160, w.y + 2, w.x + w.dir * 14, w.y - 10]); c.fillStyle = g; c.fill(); }
				at(c, w.x, w.y + 1, () => drawWatch(c, w, t), w.dir);
			}
		},
		over(c) { big(c, VW / 2, VH > VW ? 142 : 84, `Beute ${S.loot} von ${S.all}`, 17, "#ffe45c"); if (G.t > 2 && G.t < 9) big(c, VW / 2, VH > VW ? 168 : 108, G.t < 5.5 ? "Steh still, dann bist du ein Sack Kartoffeln" : "Schlag von hinten klaut die Börse", 14); },
		talk(c, X) { for (const w of S.watch) if (w.sayT > 0) bubble(c, w.x, w.y - 50, w.say, X, "Nachtwache", true); },
		heroArt(c, t) {
			const p = G.p; if (S.still > 0.32) { at(c, p.x, p.y + 1, () => drawSack(c, t)); return; }
			at(c, p.x, p.y + 1, () => { drawRunner(c, { kind: "thief", run: p.ground ? p.run : 1, st: 0 }, t); if (save.hat === 14) { c.translate(8, -30); c.scale(0.8, 0.8); hutOn(c, 14, t); } }, p.dir, 1.12);
		},
		end() {
			const u = S.loot / S.all, stars = 1 + (u >= 0.6 ? 1 : 0) + (u >= 0.85 && !S.caught ? 1 : 0), first = !save.raid[k + 1], gift = (first ? 30 : 6) * Math.round(coinValue(worldOf(save.top)));
			giveBack(); save.raid[k + 1] = Math.max(save.raid[k + 1] || 0, stars); save.coins += gift; store();
			raidNews = `„${name}“: ${S.loot} von ${S.all} erbeutet` + (S.caught ? `, ${S.caught} Mal erwischt.` : " und kein einziges Mal erwischt!") + ` ${vary("back", ["Am nächsten Morgen hatte Rudi ein schlechtes Gewissen und hat alles zurückgebracht.", "Oma hat davon gehört. Rudi musste alles zurücktragen. Zu Fuß.", "Rudi hat alles wieder hingestellt. Sogar ordentlicher als vorher."])} Finderlohn: ${de(gift)} Münzen.`;
			sfx.win(); show("raids");
		},
	};
	function talkW(w, key) { mood(w, vary("watch" + key, WATCH_SAY[key]), 2.4); }
	function lose(u, s) { const v = Math.ceil(S.loot * u); S.loot -= v; say(G.p.x, G.p.y - 60, v ? `${s} -${v}` : s, "#ff9ab0"); puff(G.p.x, G.p.y - 20, "#ffe45c", Math.min(16, v + 3), 170); }
}
function raidStart(k) { play(RAIDS[k][0], raidJob(k)); G.open = true; G.boss.hp = 0; G.boss.awake = false; }
function drawSack(c, t) { part(c, "sack", -24, -42, 24, 4, (p) => { form(p, [-10, -31, -19, -18, -19, -3, -8, 1.4, 8, 1.4, 19, -3, 18, -18, 9, -31, 0, -29, -10, -31], "#d0944f", INK, 1.9); form(p, [-9, -31, -12, -38, -4, -36, 0, -40, 5, -36, 12, -38, 9, -31, 0, -28, -9, -31], "#e0ac6a", INK, 1.6); path(p, [-9, -31, 9, -31], false); line(p, "#8f5a2a", 3); for (const [x, y] of [[-6, -14], [5, -10], [0, -20]]) { ball(p, x, y, 4.4, 3.8, "#e8c98a", "#8f5a2a", 1); } cur(p, [-14, -20, -15, -10, -13, -3], "#f0c890", 1.6); }, 2); const b = blinks(t * 0.7); for (const x of [-4, 4]) if (b) lid(c, x, -25, 2.2, false); else { oval(c, x, -25, 2.6, 2.4, "#fff"); line(c, INK, 1); oval(c, x + Math.sin(t * 1.4) * 1.2, -25, 1.2, 1.4, INK); } }
function drawLoot(c, kind, t) {
	part(c, "beute" + kind, -18, -30, 18, 4, (p) => {
		if (kind === "pig") { fluff(p, 0, -9, 12, 8.6, 14, 0.03, "#ff9ec2", INK, 1.7); for (const x of [-6, 5]) { box(p, x - 2, -3, 4.4, 4.4, 1, "#ff8ab4"); line(p, INK, 1.2); } ball(p, 11, -9, 4, 3.6, "#ffc4da", INK, 1.2); for (const x of [10, 12.4]) oval(p, x, -9, 0.7, 1, INK); oval(p, 5, -12, 1.1, 1.4, INK); shape(p, [0, -16, 4, -21, 6, -15], "#ff8ab4", INK, 1.2); box(p, -4, -18.4, 6, 1.8, 0.6, INK); cur(p, [-12, -10, -16, -12, -14, -15, -12, -12], INK, 1.4); }
		else if (kind === "jar") { box(p, -9, -20, 18, 21, 5, "#6fb8ff"); line(p, INK, 1.8); box(p, -10.4, -24, 21, 6, 2, "#ff7aa8"); line(p, INK, 1.6); ball(p, 0, -26, 2.4, 2.4, "#ffe45c", INK, 1.1); ball(p, 0, -9, 5.4, 5.4, "#e0a860", INK, 1.1); for (const [x, y] of [[-2, -11], [2, -8], [-1, -6]]) oval(p, x, y, 1, 1, "#5a3212"); }
		else if (kind === "cup") { form(p, [-9, -23, 9, -23, 7, -12, 0, -8, -7, -12, -9, -23], "#ffc933", INK, 1.8); for (const k of [-1, 1]) cur(p, [k * 8, -21, k * 14, -20, k * 13, -14, k * 6, -13], INK, 1.8); box(p, -2, -9, 4, 6, 1, "#ffc933"); line(p, INK, 1.3); box(p, -7, -4, 14, 5, 1.4, "#e0a01a"); line(p, INK, 1.5); star(p, 0, -17, 3.6, "#fff6c0"); }
		else if (kind === "roll") { box(p, -9, -14, 15, 15, 3, "#fff"); line(p, INK, 1.7); oval(p, 5, -6.6, 5, 7.4, "#e4ecff"); line(p, INK, 1.5); oval(p, 5, -6.6, 1.8, 2.8, "#b9804a"); line(p, INK, 1); form(p, [-9, -12, -14, -9, -15, 0, -9, 0, -9, -12], "#fff", INK, 1.3); }
		else { p.save(); p.translate(0, -8); p.rotate(-0.7); box(p, -11, -1.4, 17, 3, 1.4, "#dfe6f5"); line(p, INK, 1.2); ball(p, 9, 0, 5.4, 4, "#f4f7ff", INK, 1.4); p.restore(); }
	}, 1.6);
	c.globalAlpha *= 0.4 + 0.4 * Math.sin(t * 3 + kind.length); star4(c, 7, -20, 4.4); c.globalAlpha = 1;
}
function drawWatch(c, w, t) {
	const walk = !w.nap && !(w.halt > 0) && !(w.daze > 0), hop = walk ? -Math.abs(Math.sin(w.t * 7)) * 4 : 0;
	c.save(); c.translate(0, hop); if (w.nap) c.rotate(0.14 + Math.sin(t * 1.3) * 0.03);
	if (w.purse) { ball(c, -15, -9, 6, 6.4, "#b9804a", INK, 1.6); path(c, [-18, -14, -12, -14], false); line(c, "#ffc933", 2.4); star(c, -15, -8, 2.6, "#ffe45c"); }
	drawBly(c, w.nap ? 0.05 : t, ["#6f8bff", "#28c3f0", "#4a7dff"][w.look % 3], w.daze > 0 ? -1 : 0);
	part(c, "wachmuetze", -16, -44, 16, -22, (p) => { form(p, [-12, -25, -11, -33, 0, -36, 11, -33, 12, -25, 0, -28, -12, -25], "#26357a", INK, 1.6); form(p, [2, -26, 14, -26, 15, -23.6, 2, -24], INK, INK, 1); star(p, 0, -31, 2.8, "#ffe45c"); }, 1.4);
	if (!w.nap) { path(c, [13, -14, 17, -20], false); line(c, INK, 2.4); halo(c, "latwache", 18, -13, 20, "255,236,140"); box(c, 13.6, -19, 9, 11, 2.4, "#ffe88a"); line(c, INK, 1.5); }
	c.restore(); if (w.nap) drawNap(c, { id: w.look, x: 0, y: 0, h: 30 }, t);
}
function buildRaids() {
	$("raidText").textContent = raidNews || (save.top >= RAID_FROM ? "Heute bist du Rudi Raffzahn. Sammle nichts, klau es! Lass dich nicht von der Nachtwache sehen: Wer stillsteht, ist ein Sack Kartoffeln." : `Rudi übt noch. Seine Raubzüge beginnen, wenn du Level ${levelNo(RAID_FROM)} erreicht hast.`); raidNews = "";
	$("raidList").innerHTML = RAIDS.map(([, name, text], k) => { const open = raidOpen(k), s = save.raid[k + 1]; return `<button data-raid="${k}" ${open ? "" : "disabled"}><b>${k + 1}. ${open ? name : "???"}</b><span>${open ? text : k ? "Erst den Raubzug davor schaffen" : `Ab Level ${levelNo(RAID_FROM)}`}</span>${s ? starRow(s) : ""}</button>`; }).join("");
	const f = [...$("raidList").querySelectorAll("button:not([disabled])")].pop(); if (f) f.focus({ preventScroll: true });
}

// Races against ghosts -----------------------------------------------------------------------------------------------------

const RACE_KEY = "blue-world-races", RACE_KEEP = 10, B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
let races = null, rival = null, raceN = 0, raceNews = "";
function myRaces() { if (!races) { try { races = JSON.parse(localStorage.getItem(RACE_KEY)); } catch { /* nothing yet */ } if (!races || typeof races !== "object" || Array.isArray(races)) races = {}; for (const n in races) if (!races[n] || !(races[n].t > 0) || !Array.isArray(races[n].p)) delete races[n]; } return races; }
function keepRace(n, t, p) { const l = myRaces(); l[n] = { t, p, at: Date.now() }; const old = Object.keys(l).sort((a, b) => l[a].at - l[b].at); while (old.length > RACE_KEEP) delete l[old.shift()]; try { localStorage.setItem(RACE_KEY, JSON.stringify(l)); } catch { /* then only until the page closes */ } }
// The way through a level as a short text: every fifth of a second one letter to the side and one
// up or down. Where Lars jumps to another place, the place is written in full.
const num64 = (v, k) => { let s = ""; for (let i = 0; i < k; i++) { s = B64[v & 63] + s; v = Math.floor(v / 64); } return s; };
const from64 = (s) => { let v = 0; for (const c of s) { const i = B64.indexOf(c); if (i < 0) return NaN; v = v * 64 + i; } return v; };
const sum64 = (s) => { let v = 7; for (let i = 0; i < s.length; i++) v = (v * 31 + s.charCodeAt(i)) % 4093; return num64(v, 2); };
function raceCode(n, t, path, name) {
	const len = path.length / 2, hop = len > 1800 ? 4 : 2, q = [...cleanName(name).trim()].map((c) => num64(LETTERS.indexOf(c), 1)).join("");
	let s = "1" + num64(n, 2) + num64(Math.round(t / 100), 3) + num64(hop, 1) + num64(q.length, 1) + q, rx = path[0], ry = path[1]; const full = (x, y) => num64(Math.max(0, x), 3) + num64(clamp(y + 2048, 0, 4095), 2); s += full(rx, ry);
	for (let i = hop; i < len; i += hop) { const dx = Math.round((path[i * 2] - rx) / 4), dy = Math.round((path[i * 2 + 1] - ry) / 5); if (Math.abs(dx) > 31 || Math.abs(dy) > 31) { rx = path[i * 2]; ry = path[i * 2 + 1]; s += "_" + full(rx, ry); } else { rx += dx * 4; ry += dy * 5; s += B64[dx + 31] + B64[dy + 31]; } }
	return s + sum64(s);
}
function raceFrom(text) {
	const m = text.match(/#?G=([\w-]+)/), s = m ? m[1] : text.trim(); if (s.length < 18 || s.length > 9000 || s[0] !== "1" || sum64(s.slice(0, -2)) !== s.slice(-2)) return null;
	const n = from64(s.slice(1, 3)), t = from64(s.slice(3, 6)) * 100, hop = from64(s[6]), k = from64(s[7]), name = [...s.slice(8, 8 + k)].map((c) => LETTERS[from64(c)] || "").join(""), p = []; if (!(n >= 1 && n <= LEVELS && n % 1 === 0) || !(t > 0) || hop < 1 || hop > 8 || k > 16) return null;
	let i = 8 + k, x = 0, y = 0; const full = () => { x = from64(s.slice(i, i + 3)); y = from64(s.slice(i + 3, i + 5)) - 2048; i += 5; }; full();
	const push = () => { const a = p.length ? [p[p.length - 2], p[p.length - 1]] : [x, y], far = Math.abs(a[0] - x) > 170 || Math.abs(a[1] - y) > 170; for (let j = 1; j <= (p.length ? hop : 1); j++) p.push(Math.round(far ? x : a[0] + ((x - a[0]) * j) / hop), Math.round(far ? y : a[1] + ((y - a[1]) * j) / hop)); }; push();
	while (i < s.length - 2) { if (s[i] === "_") { i++; full(); } else { x += (B64.indexOf(s[i]) - 31) * 4; y += (B64.indexOf(s[i + 1]) - 31) * 5; i += 2; } push(); }
	return Number.isFinite(x + y) ? { n, t, name, p } : null;
}
function drawGhost(c, t, a, fit, name) {
	const i = Math.floor(G.t * 10) * 2; if (G.room || i + 3 >= a.length) return; const u = (G.t * 10) % 1, far = Math.abs(a[i + 2] - a[i]) > 90, x = far ? a[i] : a[i] + (a[i + 2] - a[i]) * u, y = far ? a[i + 1] : a[i + 1] + (a[i + 3] - a[i + 1]) * u;
	c.save(); c.globalAlpha = 0.38; at(c, x, y, () => drawLars(c, { t, run: Math.abs(a[i + 2] - a[i]) > 2 ? t * 13 : 0, air: Math.abs(a[i + 3] - a[i + 1]) > 5, vy: a[i + 3] - a[i + 1], weapon: save.eq, armor: 0, fit, swing: -1 }), a[i + 2] < a[i] ? -1 : 1); c.globalAlpha = 0.75; big(c, x, y - 62, name, 13, fit ? "#ffd0a0" : "#cfe8ff"); c.restore();
}
function raceJob(n, foe) {
	const path = [], mine = myRaces()[n];
	return {
		fair: true, kit: { ...kitFor(worldOf(n)), hat: 0 }, label: `Rennen, ${raceName(n)}`, title: foe ? "Geisterrennen" : `Rennen, ${raceName(n)}`, n, path, foe, make: () => makeLevel(n),
		step() { if (!G.room && !G.dead && path.length / 2 < G.t * 10 && path.length < 9000) path.push(Math.round(G.p.x), Math.round(G.p.y)); },
		draw(c, t) { if (mine) drawGhost(c, t, mine.p, 0, "Du"); if (foe) drawGhost(c, t, foe.p, 2, foe.name || "Gast"); },
		over(c) { big(c, VW / 2, VH > VW ? 142 : 84, clockText(G.t * 1000), 16, "#ffe45c"); },
		end() {
			const ms = Math.round(G.t * 1000), best = !mine || ms < mine.t; if (best) keepRace(n, ms, path); giveBack(); raceN = n;
			const won = foe && ms < foe.t, gift = won ? 15 * Math.round(coinValue(worldOf(save.top))) : 0; if (gift && !foe.paid) { foe.paid = true; save.coins += gift; } store();
			raceNews = `Im Ziel nach ${clockText(ms)}!` + (foe ? (won ? ` ${foe.name || "Der Gast"} war ${clockText(foe.t - ms)} langsamer. Schick deinen Lauf zurück!` : ` ${foe.name || "Der Gast"} war schneller, und zwar um ${clockText(ms - foe.t)}. Noch mal?`) : best && mine ? " Neue Bestzeit!" : ""); sfx.win(); show("race");
		},
	};
}
// Links from the time with 400 levels may lead to one that is no longer on the way.
const raceName = (n) => (ON_PATH.has(n) ? "Level " + levelNo(n) : "Zusatzlevel " + n);
function buildRace() {
	const done = Object.keys(save.stars).map(Number).filter((n) => ON_PATH.has(n)).sort((a, b) => a - b), ids = [...new Set([...done, ...(rival ? [rival.n] : [])])].sort((a, b) => a - b); if (!ids.includes(raceN)) raceN = rival ? rival.n : ids[ids.length - 1] || 0;
	$("raceText").textContent = raceNews || "Lauf ein Level so schnell du kannst. Danach verschickst du deinen besten Lauf als Link, und andere treten gegen deinen Geist an. Alle haben dieselbe Ausrüstung."; raceNews = "";
	$("raceFoe").hidden = !rival; if (rival) { $("raceFoeT").textContent = `${rival.name || "Jemand"} fordert dich heraus: ${raceName(rival.n)} in ${clockText(rival.t)}. Bist du schneller?`; }
	$("raceNone").hidden = ids.length > 0; $("raceOwn").hidden = !ids.length;
	$("raceSel").innerHTML = ids.map((n) => `<option value="${n}">${ON_PATH.has(n) ? levelText(n) : raceName(n)}</option>`).join(""); $("raceSel").value = raceN; raceBest();
}
function raceBest() { const m = myRaces()[raceN]; $("raceBest").textContent = m ? `Deine Bestzeit: ${clockText(m.t)}. Der blasse Lars im Level bist du selbst.` : "Hier bist du noch kein Rennen gelaufen."; $("raceShare").hidden = !m; $("raceMsg").textContent = ""; }
const raceLink = () => { const m = myRaces()[raceN]; return `${homeLink()}#G=${raceCode(raceN, m.t, m.p, $("raceName").value)}`; };
function raceClick(b) {
	if (b.id === "raceFoeGo") play(rival.n, raceJob(rival.n, rival));
	else if (b.id === "raceGo") play(raceN, raceJob(raceN, rival && rival.n === raceN ? rival : null));
	else if (b.id === "raceSend") { const m = myRaces()[raceN], name = cleanName($("raceName").value).trim(); try { localStorage.setItem(RACE_KEY + "-name", name); } catch { /* not kept */ } pass(`Blue World: Ich habe ${raceName(raceN)} in ${clockText(m.t)} geschafft. Schlag meinen Geist! ${raceLink()}`, $("raceMsg")); }
	else return false; return true;
}
function linkRace() {
	if (!/^#G=/.test(location.hash)) return false;
	const q = raceFrom(location.hash); try { history.replaceState(null, "", location.pathname + location.search); } catch { /* the address stays */ }
	rival = q; raceN = 0; if (!q) raceNews = "Dieser Link ist leider unvollständig. Lass ihn dir noch einmal schicken."; show("race"); return true;
}
