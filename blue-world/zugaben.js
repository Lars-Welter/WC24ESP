"use strict";
// Blue World: extras inside the levels. Rudi's postcards, rooms with levers that Lotte has to
// hold, guards who come in pairs and quarrel, rabbit children who want to be taken along,
// hats without any use and what the seasons bring. All of it is put on top of a finished
// level, with dice of its own: makeLevel and addLife stay as they are.

// Which level of a world has what -----------------------------------------------------------

// Every world gives away two of its days: a room with levers and a child. In many worlds twins guard the
// cage behind the lever room.
const TWIN_DAYS = new Set();
const planOf = (() => {
	const list = {};
	for (let w = 0; w < 40; w++) {
		const r = rng(w * 577 + 29), days = [2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !quirkOf(w * 10 + d)), take = () => days.splice(Math.floor(r() * days.length), 1)[0], put = (k) => { const d = take(); if (d) list[w * 10 + d] = k; };
		let g = 0; if (w > 0) { put("gears"); for (const n in list) if (list[n] === "gears") g = Math.max(g, +n); }
		put("kid");
		if (w > 1 && w % 5 !== 4) TWIN_DAYS.add(g);
	}
	return (n) => list[n] || "";
})();
const cardLevel = (i) => PATH.slice(i * 5 + 1, i * 5 + 4).find((n) => !planOf(n)); // postcard i lies where neither a lever room nor a child is

// Rudi's postcards ----------------------------------------------------------------------------

const POSTCARDS = [
	"Liebe Oma! Ich mache Urlaub bei den Blue Blys. Alles ist blau. Ich habe mir ein Kissen geliehen. Dein Rudi",
	"Liebe Oma! Die Kristalle leuchten auch nachts. Das ist sehr praktisch. Also für Leute, die Angst im Dunkeln haben. Ich ja nicht.",
	"Liebe Oma! Am Strand habe ich mir eine Muschel geliehen. Wenn man lauscht, hört man jemanden schimpfen. Ich glaube, sie war bewohnt.",
	"Liebe Oma! Im Moor war es dunkel. Ich habe die ganze Nacht laut gesungen. Die Frösche sind dann umgezogen.",
	"Liebe Oma! Hier oben ist es kalt. Deine Mütze passt. Der Schneemann hätte seine gern zurück.",
	"Liebe Oma! Auf den Wolken geht die Sonne zuletzt unter. Ich bin dreimal höher geklettert, damit ich sie noch einmal sehe.",
	"Liebe Oma! Ein Junge mit Umhang hat mir meine Münzen abgenommen. Dabei waren sie ganz frisch geliehen.",
	"Liebe Oma! Im Bergwerk habe ich mir eine Lampe geliehen. Und noch eine. Und den Bergmann, der sie festhält.",
	"Liebe Oma! Am Lavasee ist es schön hell. Nur die Schuhe werden immer kürzer.",
	"Liebe Oma! Der Burgherr hat Angst vor Gießkannen. Jeder hat vor etwas Angst, sagt er. Ich habe gesagt: Ich nicht. Dann ging meine Kerze aus. Ich war sehr schnell draußen.",
	"Liebe Oma! Im Hasenbau gibt es keine Fenster. Ich schreibe diese Karte deshalb sehr, sehr schnell.",
	"Liebe Oma! Es tropft. Ich habe mitgezählt, damit ich nicht an das Dunkle denke. Bis jetzt sind es 4312 Tropfen.",
	"Liebe Oma! Im Dschungel schlafen die Affen alle auf einem Haufen. Das sah gemütlich aus. Ich habe mich dazugelegt. Sie haben nichts gemerkt.",
	"Liebe Oma! Im See wohnt jemand mit sehr vielen Armen. Er hat gewinkt. Mit allen. Das hat gedauert.",
	"Liebe Oma! Auf dem Friedhof hat ein Gespenst Buh gerufen. Ich auch. Jetzt schreiben wir uns.",
	"Liebe Oma! Die Pilze leuchten! Ich habe mir einen ins Zelt gestellt. Bestes Zelt der Welt.",
	"Liebe Oma! In der Pyramide schläft ein König seit 3000 Jahren. Ohne Licht! Wie macht der das?",
	"Liebe Oma! Vom Turm aus sieht man alles, sogar dein Haus. Bei dir brannte noch Licht. Da ging es mir gleich besser.",
	"Liebe Oma! Der Drache schnarcht Feuer. Ich habe daneben geschlafen. Warm und hell. Nur mein Schwanz ist jetzt kürzer.",
	"Liebe Oma! Der Dämonenkönig hat ein Nachtlicht. Es ist ein Vulkan. So eins will ich auch.",
	"Liebe Oma! Ich habe eine Idee. Eine große. Eine runde. Eine sehr, sehr helle.",
	"Liebe Oma! So eine Sonne ist schwer. Ich mache Pause auf dem Käsemond. Es gab einen Krater zum Abendbrot.",
	"Liebe Oma! Meine Rakete klappert. Auf dem Schrottplatz habe ich mir Teile geliehen. Jetzt klappert sie in Bunt.",
	"Liebe Oma! Am Zoll haben sie gefragt, ob ich etwas dabeihabe. Ich habe Nein gesagt. Mein Rucksack hat geleuchtet.",
	"Liebe Oma! Zu Hause ist es jetzt überall dunkel, sagen sie. Daran habe ich gar nicht gedacht. Ob die Blue Blys auch Angst haben?",
	"Liebe Oma! Hier ist immer Party, und alle Lampen sind an. Aber allein macht Tanzen gar keinen Spaß.",
	"Liebe Oma! Es blitzt die ganze Zeit. Das ist auch Licht, aber das falsche.",
	"Liebe Oma! Ich habe geträumt, dass ich die Sonne zurückbringe. Alle haben geklatscht. Dann bin ich aufgewacht und habe sie noch fester gehalten.",
	"Liebe Oma! Hier ist gar nichts. Nur die Sonne und ich. Sie sagt, sie vermisst die Hühner.",
	"Liebe Oma! Da kommt eine Rakete. Ich glaube, der Junge ist sauer. Ich glaube, ich bin froh. PS: In meiner Tasche steckt noch eine Einladung, die ich austragen sollte. Die für den mit den vielen Armen. Ups.",
];
const GRANNY = "Lieber Rudi! Dunkel heißt nur, dass die Welt auch mal die Augen zumacht. Komm nach Hause, es gibt Kuchen. Bring den Jungen mit. Und gib das Kissen zurück! Deine Oma";
const cardSum = (s = save) => Object.keys(s.cards).length;

function postcard(c, t, i = 0) {
	part(c, "karte" + (i % 5), -20, -16, 20, 16, (p) => {
		box(p, -17, -12, 34, 24, 3, "#fff6e0"); line(p, INK, 1.7); path(p, [1, -9, 1, 9], false); line(p, "#c9b48a", 1.2);
		for (const y of [-6, -1, 4]) cur(p, [-13, y, -8, y - 1.4, -3, y], "#5b6fb8", 1.3);
		box(p, 7, -9, 7.4, 8, 1, ["#ff7aa8", "#5fd36a", "#ffc933", "#6fb8ff", "#c98ae8"][i % 5]); line(p, INK, 0.9); star(p, 10.7, -5, 2.4, "#fff"); for (const y of [3, 7]) path(p, [4, y, 14, y], false), line(p, "#c9b48a", 1.2);
		oval(p, -14, 9, 2.2, 1.8, "rgba(90,60,40,.45)"); for (const k of [-2, 0, 2]) oval(p, -14 + k, 6.2, 0.9, 1, "rgba(90,60,40,.45)"); // a paw print
	}, 1.8);
}

// Rooms with levers -----------------------------------------------------------------------------

// Rooms stand in a row, m of them, with gates between them and a locked door behind the last.
// lev: [where the lever stands, which gates it holds open]. base: gates open without any lever.
// A search has shown that each can be solved and that there is no way to get stuck.
const RIDDLES = [
	{ m: 3, lev: [[0, 1], [1, 2]], key: 2, base: 0 }, { m: 3, lev: [[0, 1], [1, 2]], key: 1, base: 0 }, { m: 4, lev: [[0, 5], [1, 7], [2, 4]], key: 1, base: 0 }, { m: 4, lev: [[0, 5], [1, 3], [2, 6]], key: 1, base: 0 },
	{ m: 4, lev: [[0, 1], [1, 3], [2, 6]], key: 3, base: 4 }, { m: 4, lev: [[0, 1], [1, 3], [2, 5]], key: 2, base: 0 }, { m: 5, lev: [[0, 9], [1, 3], [2, 14], [3, 12]], key: 1, base: 0 }, { m: 5, lev: [[0, 9], [1, 2], [2, 4], [3, 9]], key: 2, base: 0 },
	{ m: 5, lev: [[0, 13], [1, 10], [2, 6], [3, 10]], key: 3, base: 0 }, { m: 5, lev: [[0, 1], [1, 3], [2, 7], [3, 8]], key: 0, base: 4 }, { m: 5, lev: [[0, 13], [1, 10], [2, 5], [3, 11]], key: 3, base: 0 },
];
const GATE_COL = ["#ff5a7a", "#ffd23a", "#4ade80", "#5ab8ff"], GEAR_W = 6;
ROOMS.gears = "Lottes Hebelkammer"; ROOM_STYLE.gears = "stone";
// The lever to call next, or -1 when the way is free, or null when nothing helps.
function gearNext(z, at0, lever, key) {
	const open = (l, g) => ((l < 0 ? z.base : z.lev[l][1]) >> g) & 1, seen = new Set(), queue = [[at0, lever, key ? 1 : 0, -1]];
	while (queue.length) {
		const [p, l, k0, first] = queue.shift(), k = k0 || p === z.key ? 1 : 0, id = p + "," + l + "," + k;
		if (seen.has(id)) continue; seen.add(id);
		if (p === z.m - 1 && k) return first;
		if (p > 0 && open(l, p - 1)) queue.unshift([p - 1, l, k, first]);
		if (p < z.m - 1 && open(l, p)) queue.unshift([p + 1, l, k, first]);
		z.lev.forEach((v, i) => { if (v[0] === p && i !== l) queue.push([p, i, k, first < 0 ? i : first]); });
	}
	return null;
}
function gearRoom(L, i, back) {
	const z = RIDDLES[i], g = L.g, k = z.m * GEAR_W + 6, pad = (n) => { for (let q = 0; q < n; q++) { g.push(0); if (L.roof) { L.roof.push(0); L.wall.push(0); } } };
	pad(30); const a = g.length;
	for (let q = 0; q < k; q++) { g.push(12); if (L.roof) { L.roof.push(0); L.wall.push(0); } }
	pad(4);
	const x = (c) => (a + c) * T, R = { kind: "gears", x0: x(0), x1: x(k), y: 12 * T, top: 4 * T, back, exit: x(k) - 34, start: x(0) + 40, name: ROOMS.gears, calm: true };
	const many = z.lev.map((v) => z.lev.filter((u) => u[0] === v[0]).length), nth = z.lev.map((v, j) => z.lev.slice(0, j).filter((u) => u[0] === v[0]).length);
	R.gears = {
		z, lever: -1, go: -1, key: false, t: 0, idle: 0,
		gates: Array.from({ length: z.m }, (_, q) => ({ x: x((q + 1) * GEAR_W), up: q < z.m - 1 && (z.base >> q) & 1 ? 1 : 0, lock: q === z.m - 1 })),
		levers: z.lev.map((v, j) => ({ x: x(v[0] * GEAR_W + (many[j] > 1 ? 1.9 + nth[j] * 2.2 : 3.2)), mask: v[1] })),
		keyAt: { x: x(z.key * GEAR_W + 5) - 8, y: 12 * T - 60 }, lotte: { x: x(1), y: 12 * T, dir: 1, run: 0 },
	};
	L.chests.push({ x: x(k - 3.4), y: R.y, type: "gold" });
	for (let q = 0; q < 6; q++) L.coins.push({ x: x(k - 5.4 + (q % 3)), y: R.y - 40 - Math.floor(q / 3) * 26 });
	L.rooms.push(R); return R;
}
const gearOpen = (Q, i) => ((Q.lever < 0 ? Q.z.base : Q.z.lev[Q.lever][1]) >> i) & 1;
// Closed gates are walls for Lars, not for Lotte: she fits between the bars.
function gearStop(nx, half) {
	const p = G.p, R = G.room;
	for (const q of R.gears.gates) if (q.up < 0.8) { if (p.x < q.x && nx > q.x - 8 - half) { nx = Math.min(nx, Math.max(p.x, q.x - 8 - half)); p.vx = Math.min(0, p.vx); } else if (p.x >= q.x && nx < q.x + 8 + half) { nx = Math.max(nx, Math.min(p.x, q.x + 8 + half)); p.vx = Math.max(0, p.vx); } }
	return nx;
}
const GEAR_SAY = { hold: ["Ich halte! Geh schnell durch!", "Uff. Schwer. Aber ich halte!", "Keine Sorge, ich habe Möhrenmuskeln!", "Los, los! Mir zittern schon die Ohren!"], hi: ["Ich passe durch die Gitter! Hau auf einen Hebel, dann halte ich ihn fest.", "Hebel! Ich liebe Hebel! Hau drauf, ich halte ihn."], two: ["Stell mich an einen Hebel, dann bleibt er unten. Durch die Gitter passe ich durch."], key: ["Der Schlüssel! Jetzt ab zum Schloss!", "Du hast den Schlüssel! Du bist ja fast so schlau wie ich."], stuck: ["Warte, das haben wir gleich. Ich trete einfach überall dagegen!"], done: ["Offen! Wir sind Genies!", "Geschafft! Die Truhe gehört uns!"] };
function stepGears(dt) {
	const R = G.room, Q = R.gears, p = G.p, h = Q.lotte, two = save.duo === 2 && G.q;
	Q.t += dt; Q.idle += dt; if (h.sayT > 0) h.sayT -= dt;
	const talk = (k) => mood(h, vary("gear" + k, GEAR_SAY[k]), 3.2), sec = clamp(Math.floor((p.x - R.x0) / (GEAR_W * T)), 0, Q.z.m);
	if (!Q.told) { Q.told = true; talk(two ? "two" : "hi"); h.sayT = 5; }
	if (two) { Object.assign(h, { x: G.q.x, y: G.q.y }); const i = Q.levers.findIndex((l) => Math.abs(l.x - G.q.x) < 26 && G.q.ground && !(G.q.bubble > 0)); if (i !== Q.lever) { Q.lever = i; Q.idle = 0; sfx.lid(); } }
	else {
		// a blow on a lever calls Lotte
		if (p.atk >= 0) { if (!Q.hit) { const i = Q.levers.findIndex((l) => Math.abs(l.x - p.x - p.dir * 10) < 34); if (i >= 0) { Q.hit = true; sfx.hit(); if (i !== Q.go) { Q.go = i; Q.idle = 0; } } } } else Q.hit = false;
		const to = Q.go >= 0 ? Q.levers[Q.go].x + 15 : p.x - 40 * p.dir, d = to - h.x;
		if (Math.abs(d) > 4) { h.dir = Math.sign(d); h.x += clamp(d, -330 * dt, 330 * dt); h.run += dt * 13; h.y = R.y - Math.abs(Math.sin(h.run * 0.6)) * 10; }
		else { h.run = 0; h.y = R.y; if (Q.go >= 0) { h.dir = -1; if (Q.lever !== Q.go) { Q.lever = Q.go; sfx.lid(); talk("hold"); } } }
		if (Q.go < 0) h.x = clamp(h.x, R.x0 + 14, R.x1 - 14);
	}
	const k = Q.keyAt; if (!Q.key && Math.abs(p.x - k.x) < 26 && Math.abs(p.y - 24 - k.y) < 44) { Q.key = true; Q.idle = 0; sfx.chest(); puff(k.x, k.y, "#ffe45c", 16); talk("key"); }
	Q.gates.forEach((q, i) => {
		const want = q.lock ? q.free : gearOpen(Q, i) || Q.all, stands = Math.abs(p.x - q.x) < 22;
		if (q.lock && !q.free && Q.key && Math.abs(p.x - q.x) < 46) { q.free = true; sfx.win(); talk("done"); puff(q.x, R.y - 40, "#ffe45c", 20); G.L.life.solved = true; meet("x:gears"); if (!G.job && !save.gears[G.n]) { save.gears[G.n] = 1; const v = 20 * Math.round(coinValue(G.L.w)); save.coins += v; G.coins += v; G.texts.push({ x: p.x, y: p.y - 80, s: `Rätsel gelöst! +${de(v)}`, col: "#ffe45c", t: 2.4 }); store(); } }
		q.up = clamp(q.up + (want ? dt * 5 : stands ? 0 : -dt * 6), 0, 1);
	});
	if (Q.idle > 2 && !Q.all && sec < Q.z.m && !Q.gates[Q.z.m - 1].free) {
		const next = gearNext(Q.z, sec, Q.lever, Q.key); Q.next = Q.idle > 22 ? next : null;
		if (next === null) { Q.all = true; talk("stuck"); }
	}
}
function drawGears(c, t) {
	const R = G.room, Q = R.gears, dots = (mask, x, y) => { const l = [0, 1, 2, 3].filter((i) => (mask >> i) & 1); l.forEach((i, k) => { oval(c, x + (k - (l.length - 1) / 2) * 13, y, 5.6, 5.6, GATE_COL[i]); line(c, INK, 1.6); }); };
	for (let i = 0; i < Q.z.m; i++) { const x = R.x0 + (i + 0.5) * GEAR_W * T, r = 26 + (i % 2) * 12; c.save(); c.globalAlpha = 0.4; c.translate(x, R.top + 70); c.rotate((Q.t * (i % 2 ? -0.5 : 0.4)) * (Q.lever >= 0 ? 2 : 0.4)); part(c, "zahn" + r, -r - 10, -r - 10, r + 10, r + 10, (p) => { for (let k = 0; k < 10; k++) { p.save(); p.rotate(k * 0.628); box(p, -5, -r - 7, 10, 12, 2, "#8a93b8"); p.restore(); } oval(p, 0, 0, r, r, "#8a93b8"); oval(p, 0, 0, r * 0.7, r * 0.7, "#6a7298"); oval(p, 0, 0, r * 0.3, r * 0.3, "#3a3f5e"); }, 0); c.restore(); }
	Q.levers.forEach((l, i) => {
		const on = Q.lever === i, hint = Q.next === i && Math.sin(t * 7) > 0; box(c, l.x - 23, R.y - 80, 46, 19, 6, hint ? "#fff" : "rgba(11,20,60,.75)"); line(c, hint ? "#ffe45c" : "#c3cee4", 1.8); dots(l.mask, l.x, R.y - 70.5);
		c.save(); c.translate(l.x, R.y - 8); c.rotate(on ? 0.85 : -0.55); path(c, [0, 0, 0, -36], false); line(c, INK, 7); path(c, [0, 0, 0, -36], false); line(c, "#c3cee4", 3.6); ball(c, 0, -38, 6.5, 6.5, on ? "#5fdc7a" : "#ff5a5a", INK, 1.8); c.restore();
		part(c, "hebel", -20, -16, 20, 4, (p) => { form(p, [-15, 1, -13, -10, 0, -13, 13, -10, 15, 1, 0, 2, -15, 1], "#7a83aa", INK, 1.8); for (const x of [-9, 9]) oval(p, x, -4, 1.8, 1.8, "#c3cee4"); }, 1.8) || 0;
	});
	Q.gates.forEach((q, i) => {
		const h = R.y - R.top, y = R.top - q.up * (h - 26), col = q.lock ? "#ffc933" : GATE_COL[i];
		c.save(); c.beginPath(); c.rect(q.x - 30, R.top, 60, h); c.clip();
		for (const d of [-9, 0, 9]) { path(c, [q.x + d, y, q.x + d, y + h], false); line(c, INK, 6.4); path(c, [q.x + d, y, q.x + d, y + h - 2], false); line(c, q.lock ? "#e0a83a" : "#b7c0dc", 3); }
		for (const v of [0.3, 0.62, 0.9]) { box(c, q.x - 14, y + h * v, 28, 7, 2, col); line(c, INK, 1.6); }
		if (q.lock && !q.free) { box(c, q.x - 13, y + h * 0.62 - 22, 26, 22, 5, "#ffc933"); line(c, INK, 2); oval(c, q.x, y + h * 0.62 - 13, 3.4, 3.4, INK); box(c, q.x - 1.4, y + h * 0.62 - 12, 2.8, 8, 1, INK); }
		c.restore();
		if (!q.lock) { oval(c, q.x, R.top + 14, 9, 9, col); line(c, INK, 2.2); }
	});
	if (!Q.key) { const k = Q.keyAt; at(c, k.x, k.y + Math.sin(t * 2.4) * 5, () => { halo(c, "schl", 0, 0, 34, "255,230,120"); c.rotate(Math.sin(t * 1.4) * 0.2); goldKey(c); }); } else { at(c, G.p.x - G.p.dir * 13, G.p.y - 58, () => { c.scale(0.6, 0.6); goldKey(c); }); }
	if (save.duo !== 2) at(c, Q.lotte.x, Q.lotte.y + 1, () => drawLotte(c, { t, run: Q.lotte.run, air: false, swing: -1 }), Q.lotte.dir);
}
const goldKey = (c) => part(c, "schluessel", -20, -11, 22, 14, (p) => { oval(p, -10, 0, 8, 8); line(p, INK, 6.4); path(p, [-3, 0, 16, 0], false); line(p, INK, 7); path(p, [9, 0, 9, 8, 0, 0], false); path(p, [15, 0, 15, 8], false); line(p, INK, 6.4); path(p, [9, 1, 9, 7], false); line(p, "#ffd23a", 3); path(p, [15, 1, 15, 7], false); line(p, "#ffd23a", 3); oval(p, -10, 0, 8, 8); line(p, "#ffd23a", 3); path(p, [-3, 0, 16, 0], false); line(p, "#ffd23a", 3.4); }, 1.6);
function drawGearDoor(c, q, t) {
	at(c, q.x, q.y + 1, () => {
		part(c, "kammer", -42, -86, 42, 6, (p) => {
			p.beginPath(); p.moveTo(-31, 1); p.lineTo(-31, -44); p.quadraticCurveTo(-31, -76, 0, -76); p.quadraticCurveTo(31, -76, 31, -44); p.lineTo(31, 1); p.closePath(); p.fillStyle = "#8a93b8"; p.fill(); line(p, INK, 2.2);
			for (const [x, y] of [[-27, -14], [-27, -34], [27, -14], [27, -34], [-19, -63], [19, -63]]) { oval(p, x, y, 2.2, 2.2, "#e4eaff"); line(p, INK, 0.9); }
			p.beginPath(); p.moveTo(-21, 1); p.lineTo(-21, -40); p.quadraticCurveTo(-21, -62, 0, -62); p.quadraticCurveTo(21, -62, 21, -40); p.lineTo(21, 1); p.closePath(); p.fillStyle = "#2a2f5e"; p.fill(); line(p, INK, 1.8);
		}, 2.2);
		c.save(); c.translate(0, -30); c.rotate(t * 0.7); part(c, "zahnkl", -17, -17, 17, 17, (p) => { for (let k = 0; k < 8; k++) { p.save(); p.rotate(k * 0.785); box(p, -3, -14.6, 6, 7, 1.4, "#ffc933"); line(p, INK, 1.3); p.restore(); } ball(p, 0, 0, 9.6, 9.6, "#ffc933", INK, 1.5); ball(p, 0, 0, 3.4, 3.4, "#2a2f5e", INK, 1.2); }, 1.6); c.restore();
	});
}

// Rabbit children -----------------------------------------------------------------------------------

const KID_NAMES = ["Klein Hoppel", "Mini Mümmel", "Pünktchen Junior", "Krümelchen", "Baby Bohne", "Klein Knopf", "Fusselchen", "Mini Muffin", "Nesthäkchen", "Purzelchen", "Klein Keks", "Winzi"];
const KID_SAY = {
	free: ["Bringst du mich zu Mama und Papa? Die sind im großen Käfig!", "Ich komme mit! Aber nicht so schnell rennen!", "Mama hat gesagt, ich darf nur mit Leuten mit Umhang mitgehen."],
	walk: ["Sind wir bald da?", "Ich muss mal.", "Trägst du mich?", "Warum ist die Lava heiß?", "Ich habe einen Stein gefunden!", "Sind wir jetzt bald da?", "Warum hast du so kurze Ohren?", "Ich kann schon bis elf zählen. Eins, zwei, elf!", "Guck mal, ohne Hände!", "Papa kann das schneller.", "Das Monster hat komisch geguckt.", "Ich habe Hunger. Und Durst. Und Hunger."],
	ouch: ["Aua! Der hat mich gehauen!", "Hilfe! Mach das weg!", "Das sage ich meiner Mama!"], wait: ["Ich warte hier. Hau ihn feste!", "Ich gucke nicht hin. Sag Bescheid, wenn es vorbei ist."], lost: ["Ich fliege lieber nach Hause! Tschüss!"], home: ["Mama! Papa! Wir haben ALLES verhauen!"],
};
function stepKid(dt) {
	const k = G.L.life.kid, p = G.p, L = G.L, b = G.boss; if (!k) return;
	k.t += dt; k.inv -= dt; if (k.sayT > 0) k.sayT -= dt;
	const talk = (w) => mood(k, vary("kid" + w, KID_SAY[w]), 3.2);
	if (k.st === 3) { k.y -= 70 * dt; k.x += Math.sin(k.t * 2) * 20 * dt; return; }
	if (k.st === 0) { if (!G.room && Math.abs(p.x - k.x) < 34 && Math.abs(p.y - k.y) < 60) { k.st = 1; k.wait = 0; sfx.flag(); puff(k.x, k.y - 20, "#8ff0ff", 16, 160); talk("free"); k.sayT = 4.4; meet("x:kid"); } return; }
	if (G.room || G.dead) return;
	const fight = b.awake && b.hp > 0; let s = null;
	if (fight) { if (!k.stay) { k.stay = true; talk("wait"); } s = [Math.min(k.x, L.arena.x0 - 34), k.y]; } else { k.stay = false; s = G.trail && G.trail[Math.min(G.trail.length - 1, 11 + (G.q ? 5 : 0))]; }
	if (s) { const dx = s[0] - k.x, dy = s[1] - k.y; if (Math.hypot(dx, dy) > 460) { k.x = p.x - p.dir * 20; k.y = p.y; puff(k.x, k.y - 14, "#ffd3e6", 10); } else { k.air = Math.abs(dy) > 2; if (Math.abs(dx) > 1) k.dir = Math.sign(dx); k.run = Math.abs(dx) > 1 ? k.run + dt * 15 : 0; k.x += clamp(dx, -430 * dt, 430 * dt); k.y += clamp(dy, -640 * dt, 640 * dt); } }
	if ((k.wait += dt) > 9) { k.wait = 0; if (!fight && !(k.sayT > 0)) talk("walk"); }
	if (k.inv > 0 || fight || G.won) return;
	const me = { x: k.x, y: k.y, w: 12, h: 20 }, foe = L.enemies.find((e) => e.hp > 0 && !e.nap && !(e.stun > 0) && !harmless(e) && hitBox(me, body(e, 0.7))), shot = G.shots.find((q) => !q.mine && q.t > 0 && hitBox(me, { x: q.x, y: q.y + q.h * 0.4, w: q.w * 0.7, h: q.h * 0.7 }));
	if (!foe && !shot) return;
	k.hp--; k.inv = 2.4; sfx.hurt(); puff(k.x, k.y - 12, "#fff", 8);
	if (k.hp > 0) talk("ouch"); else { k.st = 3; k.t = 0; talk("lost"); sfx.boing(); }
}
function drawKid(c, t, seen) {
	const k = G.L.life.kid; if (!k || !seen(k.x)) return;
	if (k.st === 0) { at(c, k.x, k.y, () => { drawCage(c, false, t); }, 1, 0.72); return; }
	if (k.inv > 0 && k.st === 1 && Math.floor(t * 12) % 2) return;
	const hop = k.run && !k.air ? -Math.abs(Math.sin(k.run * 0.9)) * 5 : 0;
	at(c, k.x, k.y + 1 + hop, () => { drawBly(c, t * 1.4, "#7fd4ff", k.st === 3 || k.inv > 0 ? -1 : 1); part(c, "schnuller", -6, -12, 6, 0, (p) => { ball(p, 0, -5.4, 4, 3, "#ffe45c", INK, 1.2); oval(p, 0, -3.4, 2.4, 2.4); line(p, INK, 2.4); oval(p, 0, -3.4, 2.4, 2.4); line(p, "#ff7aa8", 1.2); }, 0); }, k.dir, 0.66);
	if (k.st === 3) { oval(c, k.x, k.y - 12, 22, 22, "rgba(220,245,255,.32)"); line(c, "#fff", 2.2); } else for (let i = 0; i < 3; i++) heart(c, k.x - 11 + i * 11, k.y - 36 + hop, i < k.hp ? 4.4 : 2.2);
}

// Twins at the cage ------------------------------------------------------------------------------------

const TWINS = [["Hinz", "Kunz"], ["Zack", "Bumm"], ["Links-Lutz", "Rechts-Rolf"], ["Erna", "Berta"], ["Ach", "Krach"], ["Plim", "Plam"]];
const TWIN_SAY = [["Ich haue zuerst!", "Nein, ich! Ich bin drei Minuten älter!"], ["Du stehst auf meinem Fuß!", "Das ist MEIN Fuß! Moment. Nein. Doch deiner."], ["Mama mag mich lieber!", "Mama mag uns beide gleich wenig!"], ["Wo ist der Schlüssel?", "Ich dachte, den hast du!"], ["Hör auf, mich nachzumachen!", "Hör DU auf, mich nachzumachen!"], ["Links! Ich habe links gesagt!", "Dein Links oder mein Links?"], ["Du hast mein Pausenbrot gegessen!", "Es war lecker. Danke."], ["Nie lässt du mich gewinnen!", "Wir sind in derselben Mannschaft, du Dussel!"], ["Du siehst heute doof aus.", "Wir sehen genau gleich aus!"], ["Ich rede nicht mehr mit dir!", "Du redest doch gerade!"]];
const TWIN_BYE = ["Das war deine Schuld!", "Nein, deine! Immer deine!"];
const TWIN_K = 0.86, ROW_SEC = 3.6;
function makeTwin(b) {
	const [a, d] = TWINS[Math.floor(G.n / 7) % TWINS.length];
	guardSize(b, b.size * TWIN_K); b.hp *= 1.12; b.max = b.hp; b.pair = 0; b.name = `${a} und ${d}`; b.own = a;
	G.twin = { ...b, x: b.x - 92, pair: 1, id: -2, own: d, i: 1, atks: b.atks.slice(), dir: -1 };
	G.row = { next: 3.5, t: 0, i: Math.floor(Math.random() * TWIN_SAY.length) };
}
function stepTwins(dt) {
	const a = G.boss, d = G.twin, R = G.row; if (!d) return;
	d.hp = a.hp; if (a.awake && !d.awake) { d.awake = true; d.st = "rest"; d.t = 1.7; d.sayT = 0; }
	if (!a.awake || a.hp <= 0) return;
	if (G.pow.freeze > 0) dt *= 0.4;
	if (R.t > 0) {
		// they have it out with each other, and Lars has the best of it
		const old = R.t; R.t -= dt; const mid = (a.x + d.x) / 2;
		for (const b of [a, d]) { b.y = Math.min(G.L.arena.y, b.y + 700 * dt); b.dir = Math.sign(mid - b.x) || (b.pair ? 1 : -1); if (Math.abs(b.x - mid) > 44) b.x += b.dir * 170 * dt; b.arm = 0.5 + Math.sin(G.t * 16 + b.pair * 2) * 0.5; b.open = 0.5 + Math.sin(G.t * 11 + b.pair) * 0.5; }
		if (old > ROW_SEC - 1.5 && R.t <= ROW_SEC - 1.5) speak(d, TWIN_SAY[R.i][1], 2.2);
		if (old > 0.8 && R.t <= 0.8) { sfx.hit(); puff(mid, a.y - 50, "#ffe45c", 16, 180); G.texts.push({ x: mid, y: a.y - 104, s: "Zonk!", col: "#ffe45c", t: 1 }); }
		if (R.t <= 0) { R.next = 7.5; for (const b of [a, d]) { b.st = "rest"; b.t = 0.8 + b.pair * 0.7; b.x += b.pair === (a.x > d.x ? 1 : 0) ? -20 : 20; } }
		return;
	}
	if ((R.next -= dt) <= 0 && [a, d].every((b) => b.st === "rest" || b.st === "tele")) { R.t = ROW_SEC; R.i = (R.i + 1) % TWIN_SAY.length; for (const b of [a, d]) { b.st = "row"; b.t = 9; } speak(a, TWIN_SAY[R.i][0], 1.9); d.sayT = 0; }
}
const twinHat = (c, b) => { c.save(); c.translate(b.dir * 2, -80); c.scale(1.7, 1.7); c.translate(0, 13); HUTS[b.pair ? 6 : 1].draw(c, G.t); c.restore(); };

// Hats -------------------------------------------------------------------------------------------------------

// Painted in the coordinates of a head: the middle is (0, 0), the hair ends at about -14.
// Hats without a price are presents: for all postcards, for all fish and for the big parade.
const HUTS = [
	null,
	{ name: "Zylinder", text: "Sehr vornehm. Man muss dazu nur leise pupsen.", price: 200, draw(c) { form(c, [-17, -11, 0, -7.6, 17, -11, 17, -13.4, 0, -11, -17, -13.4, -17, -11], "#2a2a3e", INK, 1.4); box(c, -10.6, -34, 21, 22, 2.4, "#33334c"); line(c, INK, 1.7); box(c, -10.6, -18, 21, 5, 0, "#e8323c"); cur(c, [-7, -31, -7.4, -25, -7, -20], "#6a6a90", 1.6); } },
	{ name: "Kochmütze", text: "Riecht nach Suppe. Hilft aber nicht beim Kochen.", price: 120, draw(c) { for (const [x, y, r] of [[-9, -25, 8], [9, -25, 8], [0, -30, 9.6]]) { ball(c, x, y, r, r * 0.9, "#ffffff", INK, 1.6); } oval(c, 0, -23, 12, 7, "#fff"); box(c, -11, -20, 22, 9, 2, "#ffffff"); line(c, INK, 1.6); for (const x of [-6, -1, 4]) cur(c, [x, -13, x + 0.5, -16, x, -19], "#c3cee4", 1.2); } },
	{ name: "Blumentopf", text: "Wer viel nachdenkt, muss auch viel gießen.", price: 260, draw(c, t = 0) { form(c, [-10, -12, -12, -25, 0, -26, 12, -25, 10, -12, 0, -9.6, -10, -12], "#d9744a", INK, 1.6); box(c, -13.4, -28, 27, 6, 2, "#ea8a5e"); line(c, INK, 1.5); c.save(); c.translate(0, -27); c.rotate(Math.sin(t * 2.4) * 0.1); cur(c, [0, 0, 1, -7, 0, -13], "#3f9a4c", 2.6); petals(c, 0, -16, 6.4, 6, "#ff8ac0", "#ffe45c"); c.restore(); } },
	{ name: "Badekappe mit Ente", text: "Damit die Haare trocken bleiben. Die Ente ist nur Deko. Sagt sie.", price: 340, draw(c, t = 0) { dome(c, "#5ac8f0", -23); for (const [x, y] of [[-8, -12], [-2, -17], [5, -13], [9, -17]]) oval(c, x, y, 1.7, 1.7, "#fff"); c.save(); c.translate(0, -23 - Math.abs(Math.sin(t * 2)) * 1.4); form(c, [-8, -4, -6, 0.6, 3, 1, 7, -3, 3, -6, -3, -4, -8, -7, -8, -4], "#ffd23a", INK, 1.3); ball(c, 4, -9, 4.2, 4, "#ffd23a", INK, 1.3); shape(c, [7.6, -9.6, 12, -8.4, 7.6, -7], "#ff8a2a", INK, 1); oval(c, 5, -10, 0.9, 1.1, INK); c.restore(); } },
	{ name: "Nudelsieb", text: "Schützt vor Gedankenlesern und vor zu viel Wasser.", price: 420, draw(c) { dome(c, "#c3cee4", -23); for (const [x, y] of [[-9, -11], [-4, -13], [1, -14], [6, -13], [-6, -17], [0, -18.6], [6, -17.6], [10, -11]]) oval(c, x, y, 1.2, 1.2, "#5a6488"); for (const x of [-15, 15]) { oval(c, x, -8, 3.4, 2.6); line(c, INK, 3); oval(c, x, -8, 3.4, 2.6); line(c, "#c3cee4", 1.3); } } },
	{ name: "Propellermütze", text: "Fliegen kann man damit nicht. Lars hat es schon probiert. Zweimal.", price: 550, draw(c, t = 0) { dome(c, "#ff5a5a", -23); c.save(); c.beginPath(); c.moveTo(-3, -23); c.quadraticCurveTo(-7, -14, -5, -8); c.lineTo(5, -9); c.quadraticCurveTo(7, -15, 4, -23); c.closePath(); c.fillStyle = "#ffe45c"; c.fill(); c.restore(); dome(c, "rgba(0,0,0,0)", -23); path(c, [0, -23, 0, -29], false); line(c, INK, 3); const k = Math.cos(t * 11); for (const s of [-1, 1]) { oval(c, s * 8 * k, -30, Math.max(1.6, 8 * Math.abs(k)), 2.8, s > 0 ? "#4ade80" : "#5ab8ff"); line(c, INK, 1.3); } oval(c, 0, -30, 2, 2, "#fff"); line(c, INK, 1); } },
	{ name: "Partyhut", text: "Für alle, die auch dienstags feiern.", price: 160, draw(c, t = 0) { shape(c, [-9.6, -11, 0, -37, 10, -11.6], "#c05ae8", INK, 1.7); clipTo(c, () => path(c, [-9.6, -11, 0, -37, 10, -11.6]), () => { for (const y of [-15, -23, -31]) cur(c, [-12, y, 0, y - 3, 12, y - 6], "#ffe45c", 2.6); }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; cur(c, [0, -37, Math.cos(a) * 3, -39 + Math.sin(a) * 2, Math.cos(a) * 6, -38 + Math.sin(a) * 5], ["#ff5a8a", "#5affc0", "#ffe45c"][i % 3], 1.8); } } },
	{ name: "Huhn", text: "Kein Hut. Ein Huhn. Es sitzt einfach da und geht nicht weg.", price: 900, draw(c, t = 0) { c.save(); c.translate(0, -15); c.scale(0.86, 0.86); PET_ART.hen(c, { kind: "hen", run: 0, t }, t, 0); c.restore(); } },
	{ name: "Lampenschirm", text: "Von Opa Hases Nachttisch. Er sucht ihn noch.", price: 700, draw(c) { halo(c, "schirm", 0, -10, 26, "255,230,140"); form(c, [-17, -6, -9, -29, 0, -30, 9, -29, 17, -6, 0, -2.6, -17, -6], "#ffd98a", INK, 1.7); for (const x of [-8, 0, 8]) cur(c, [x * 0.6, -28, x, -16, x * 1.4, -5], "#e0a04a", 1.3); for (let x = -14; x < 16; x += 4) cur(c, [x, -5 + (196 - x * x) * 0.012, x, -3 + (196 - x * x) * 0.012, x + 0.4, 0], "#ff7aa8", 1.8); } },
	{ name: "Sombrero", text: "Spendet Schatten für zwei. Der zweite muss aber sehr dicht stehen.", price: 1100, draw(c) { form(c, [-27, -13, -20, -8, 0, -6, 20, -9, 27, -15, 20, -13, 0, -12, -20, -12, -27, -13], "#ffb83a", INK, 1.7); c.beginPath(); c.moveTo(-11, -11); c.quadraticCurveTo(-7, -30, 0, -30); c.quadraticCurveTo(8, -30, 11, -11.6); c.quadraticCurveTo(0, -8.6, -11, -11); c.closePath(); c.fillStyle = "#ffc95a"; c.fill(); line(c, INK, 1.7); for (const [y, col] of [[-14, "#e8323c"], [-17.6, "#3fae6e"]]) cur(c, [-10, y, 0, y + 2.4, 10, y - 0.4], col, 2.4); for (const x of [-22, -14, 14, 22]) oval(c, x, -9.4, 1.5, 1.5, "#e8323c"); } },
	{ name: "Kaktus", text: "Umarmungen bitte nur von unten.", price: 1400, draw(c) { box(c, -6, -37, 12, 27, 6, "#4fbf6a"); line(c, INK, 1.6); for (const [x, y, k] of [[-6, -20, -1], [6, -26, 1]]) { path(c, [x, y, x + k * 6, y, x + k * 6, y - 7], false); line(c, INK, 7); path(c, [x, y, x + k * 6, y, x + k * 6, y - 7], false); line(c, "#4fbf6a", 4); } for (const [x, y] of [[-2, -32], [2, -27], [-2, -22], [2, -16]]) cur(c, [x - 1.4, y - 1, x, y, x + 1.4, y - 1], "#fff", 1); petals(c, 0, -38, 4, 5, "#ff7aa8", "#ffe45c"); } },
	{ name: "Sahnetorte", text: "Mit Kerze. Nicht pusten, sonst ist sie aus, und dann?", price: 1800, draw(c, t = 0) { box(c, -14, -18, 28, 8, 2, "#ffd0a0"); line(c, INK, 1.5); box(c, -10.6, -26, 21, 8, 2, "#ffb8d6"); line(c, INK, 1.5); for (let x = -12; x < 13; x += 4.8) ball(c, x, -18.4, 2.6, 2.2, "#fff", INK, 0.8); for (let x = -8; x < 9; x += 5.4) ball(c, x, -26, 2.4, 2, "#fff", INK, 0.8); box(c, -1.4, -35, 2.8, 9, 1, "#8ff0ff"); line(c, INK, 1); oval(c, 0, -38, 2.2, 3.2 + Math.sin(t * 9) * 0.7, "#ffb02e"); oval(c, 0, -37.4, 1, 1.6, "#fff6a0"); for (const x of [-6, 6]) ball(c, x, -28.6, 2, 2, "#e8323c", INK, 0.8); } },
	{ name: "Elchgeweih", text: "Türen bitte seitwärts benutzen.", price: 2400, draw(c) { for (const k of [-1, 1]) { const g = (w, col) => { cur(c, [k * 5, -12, k * 12, -17, k * 15, -28], col, w); cur(c, [k * 11, -18, k * 17, -18, k * 22, -24], col, w * 0.9); cur(c, [k * 13, -23, k * 10, -27, k * 9, -31], col, w * 0.8); }; g(6.2, INK); g(3.2, "#b9804a"); } cur(c, [-11, -9, 0, -14, 11, -10], INK, 5); cur(c, [-11, -9, 0, -14, 11, -10], "#8a5228", 2.6); } },
	{ name: "Rudis Ersatzmütze", text: "Ein Geschenk von Rudi für alle dreißig Postkarten. Diesmal wirklich ein Geschenk.", price: 0, gift: "Findet, wer alle 30 Postkarten hat", draw(c) { dome(c, "#5a6488", -22); for (const y of [-19, -14]) cur(c, [-12, y + 4, 0, y - 1, 12, y + 2], "#fff", 2.4); box(c, -14, -9.6, 28, 6, 3, "#3a4160"); line(c, INK, 1.5); for (const x of [-10, 10]) { ball(c, x, -22, 4, 4.4, "#8a93a8", INK, 1.4); oval(c, x, -21.6, 1.8, 2.2, "#ffc4d8"); } } },
	{ name: "Goldener Angelhut", text: "Für alle, die schon alles aus dem Teich geholt haben.", price: 0, gift: "Bekommt, wer jeden Fang im Angelbuch hat", draw(c, t = 0) { form(c, [-20, -7, 0, -3.4, 20, -8, 14, -13, 0, -11, -14, -12, -20, -7], "#e0a83a", INK, 1.6); c.beginPath(); c.moveTo(-11, -11); c.quadraticCurveTo(-10, -26, 0, -26); c.quadraticCurveTo(11, -26, 11, -11.6); c.quadraticCurveTo(0, -9, -11, -11); c.closePath(); c.fillStyle = "#ffd23a"; c.fill(); line(c, INK, 1.6); c.save(); c.translate(9, -17); c.rotate(0.5 + Math.sin(t * 3) * 0.12); form(c, [0, 0, 5, -4, 11, 0, 5, 4, 0, 0], "#5ab8ff", INK, 1.2); shape(c, [10, 0, 15, -3.4, 15, 3.4], "#5ab8ff", INK, 1); oval(c, 3.4, -0.8, 0.8, 0.8, INK); c.restore(); } },
	{ name: "Bosskrone", text: "Drückt ein bisschen. Das tun Kronen immer.", price: 0, gift: "Bekommt, wer die große Bossparade schafft", draw(c, t = 0) { shape(c, [-13, -9, -16, -26, -8, -18, 0, -31, 8, -18, 16, -27, 13, -10, 0, -7], "#ffc933", INK, 1.8); for (const [x, y, col] of [[-16, -27, "#ff5a8a"], [0, -32, "#5affe0"], [16, -28, "#ff5a8a"]]) ball(c, x, y, 2.6, 2.6, col, INK, 1); for (const [x, col] of [[-7, "#5ab8ff"], [0, "#e8323c"], [7, "#5fd36a"]]) ball(c, x, -13, 2.4, 2.8, col, INK, 1); c.globalAlpha *= 0.5 + 0.5 * Math.sin(t * 4); star4(c, 9, -22, 4); } },
	{ name: "Marmeladenglas", text: "Leer, aber man riecht die Erdbeeren noch. Bienen auch.", price: 0, gift: "Steht in Opas Keller im zehnten Stock", draw(c) { box(c, -12, -33, 24, 23, 6, "rgba(214,240,255,.72)"); line(c, INK, 1.7); box(c, -11, -16, 22, 5.4, 3, "#e8324c"); box(c, -13, -38, 26, 7, 2.4, "#e8442e"); line(c, INK, 1.6); for (let i = 0; i < 4; i++) box(c, -11 + i * 6.4, -37, 3, 5, 1, "#fff"); box(c, -8, -28, 16, 9, 1.6, "#fff6e0"); line(c, INK, 1.1); ball(c, 0, -23.2, 2.9, 3.1, "#e8324c", INK, 0.9); cur(c, [-2, -26, 0, -27.4, 2, -26], "#3fa04f", 1.5); cur(c, [-9.4, -29, -10, -24, -9.4, -19], "#fff", 1.8); } },
];
// Where a hat sits on each mount: place, size, tilt.
const HUT_ON = [null, [21, -34, 0.8, 0.05], [24, -34, 0.86, 0.06], [30, -52, 0.62, 0.2], [32, -50, 0.62, 0.2], [22, -34, 0.8, 0.05], [32, -33, 0.5, 0.25], [24, -60, 0.6, 0.1]];
const hutOn = (c, i, t) => { if (HUTS[i]) { c.save(); c.lineJoin = c.lineCap = "round"; HUTS[i].draw(c, t); c.restore(); } };
function mountHat(c, k, i, t) { const q = HUT_ON[k]; if (!q || !HUTS[i]) return; c.save(); c.translate(q[0], q[1]); c.rotate(q[3]); c.scale(q[2], q[2]); c.translate(0, 11); hutOn(c, i, t); c.restore(); }
function winHat(i) { if (save.hats.includes(i)) return false; save.hats.push(i); save.hats.sort((a, b) => a - b); save.hat = i; return true; }

let hatFor = "l"; // whose head: Lars or the mount
function buildHats() {
	const ride = save.mount || 0, lars = hatFor === "l" || !ride; if (!ride) hatFor = "l";
	$("hatWho").innerHTML = ride ? `<button data-hatfor="l" class="${lars ? "main" : ""}" aria-pressed="${lars}">Lars</button><button data-hatfor="m" class="${lars ? "" : "main"}" aria-pressed="${!lars}">${MOUNTS[ride].name}</button>` : "";
	$("hatText").textContent = ride ? "Für wen soll der Hut sein?" : "Wer ein Reittier hat, kann auch ihm einen Hut aufsetzen.";
	const worn = lars ? save.hat : save.mhat, row = (i) => {
		const h = HUTS[i], own = i === 0 || save.hats.includes(i), name = h ? h.name : "Ohne Hut", text = h ? h.text : "Frische Luft für die Ohren.";
		return `<li class="${worn === i ? "eq" : ""}"><canvas width="150" height="170" data-h="${i}" aria-hidden="true"></canvas><h3>${name}</h3><p>${text}</p>${worn === i ? '<button disabled class="worn">Sitzt</button>' : own ? `<button data-hat="${i}" class="alt">Aufsetzen</button>` : h.price ? `<button data-hat="${i}" ${save.coins < h.price ? "disabled" : ""}>Kaufen <span class="coin"></span>${de(h.price)}</button>` : `<button disabled class="worn">${h.gift}</button>`}</li>`;
	};
	$("hatList").innerHTML = HUTS.map((_, i) => row(i)).join("");
	for (const e of document.querySelectorAll("[data-h]")) {
		const x = e.getContext("2d"), i = +e.dataset.h;
		if (lars) { x.translate(74, 164); x.scale(1.66, 1.66); drawLars(x, { t: 1, run: 0, weapon: -1, armor: 0, fit: save.wear, swing: -1, hat: i, face: i ? "joy" : "" }); }
		else { x.translate(56, 160); x.scale(1.5, 1.5); drawMount(x, ride, 1, 0, false); mountHat(x, ride, i, 1); }
	}
}
function hatClick(b) {
	if (b.dataset.hatfor) { hatFor = b.dataset.hatfor; buildHats(); return; }
	const i = +b.dataset.hat, h = HUTS[i];
	if (h && !save.hats.includes(i)) { if (!h.price || save.coins < h.price) return; save.coins -= h.price; save.hats.push(i); save.hats.sort((x, y) => x - y); }
	if (hatFor === "l") save.hat = i; else save.mhat = i;
	sfx.flag(); store(); show("hats");
}

// Seasons ------------------------------------------------------------------------------------------------------

// The date decides: snow in December, eggs around Easter, beach balls in summer, pumpkins in autumn.
const SEASONS = {
	snow: ["Geschenk", "Es schneit im Land der Blue Blys! In jedem Level liegen drei Geschenke."],
	eggs: ["Osterei", "Frohe Ostern! In jedem Level sind drei Ostereier versteckt."],
	summer: ["Wasserball", "Hitzefrei! In jedem Level liegen drei Wasserbälle."],
	pumpkin: ["Kürbis", "Es ist Kürbiszeit! In jedem Level leuchten drei Kürbisse."],
};
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7, f = Math.floor((a + 11 * d + 22 * e) / 451), m = d + e - 7 * f + 114; return new Date(y, Math.floor(m / 31) - 1, (m % 31) + 1); }
function seasonOf(d = new Date()) {
	const m = d.getMonth() + 1, day = d.getDate(), k = Math.round((new Date(d.getFullYear(), m - 1, day) - easter(d.getFullYear())) / 864e5);
	if (m === 12 || (m === 1 && day < 7)) return "snow";
	if (k > -22 && k < 9) return "eggs";
	if (m === 7 || m === 8) return "summer";
	return (m === 9 && day > 21) || m === 10 || (m === 11 && day < 12) ? "pumpkin" : "";
}
let season = seasonOf();
const EGG = [["#ff7aa8", "#ffe45c"], ["#5ab8ff", "#fff"], ["#5fd36a", "#fff"], ["#ffb02e", "#e8323c"], ["#c98ae8", "#ffe45c"]];
function drawTreat(c, kind, i, t) {
	if (kind === "pumpkin") halo(c, "kuerb", 0, -9, 26, "255,170,60");
	part(c, "gabe" + kind + (i % 5), -17, -27, 17, 5, (p) => {
		const [a, b] = EGG[i % 5];
		if (kind === "snow") { box(p, -11, -17, 22, 18, 2, a); line(p, INK, 1.7); box(p, -2.4, -17, 4.8, 18, 0, b); box(p, -12.6, -20, 25, 6, 2, lt(a, 0.2)); line(p, INK, 1.6); box(p, -2.4, -20, 4.8, 6, 0, b); for (const k of [-1, 1]) form(p, [0, -20, k * 5, -26, k * 8.6, -23, k * 6, -19.6, 0, -20], b, INK, 1.2); }
		else if (kind === "eggs") { const o = () => { p.beginPath(); p.moveTo(0, -21); p.bezierCurveTo(9, -20, 12, 0, 0, 0.6); p.bezierCurveTo(-12, 0, -9, -20, 0, -21); p.closePath(); }; o(); p.fillStyle = a; p.fill(); clipTo(p, o, () => { cur(p, [-11, -8, -7, -11, -3.6, -8, 0, -11, 3.6, -8, 7, -11, 11, -8], b, 2.4); for (const x of [-5, 0, 5]) oval(p, x, -15 + Math.abs(x) * 0.2, 1.4, 1.4, b); cur(p, [-10, -3.6, 0, -2.4, 10, -3.6], b, 1.8); }); o(); line(p, INK, 1.7); gras(p, 0, 2, 0.8, i, ["#2f9a5a", "#6fd08a"], 8); }
		else if (kind === "summer") { ball(p, 0, -11, 11, 11, "#fff", INK, 1.7); for (let k = 0; k < 3; k++) { p.save(); p.translate(0, -11); p.rotate(k * 2.09 + i); form(p, [0, 0, 5, -8, 0, -10.4, -4, -9, 0, 0], [a, "#5ab8ff", "#ffe45c"][k]); p.restore(); } ball(p, 0, -11, 2, 2, "#fff", INK, 1); }
		else { for (const x of [-6, 6, 0]) ball(p, x, -9, 7.6, 9, "#ff9a3a", INK, 1.6); cur(p, [0, -18, 1, -22, 4, -24], INK, 4.4); cur(p, [0, -18, 1, -22, 4, -24], "#4f9a4a", 2.2); for (const x of [-5, 5]) shape(p, [x - 2.8, -9, x, -14, x + 2.8, -9], "#fff3a0"); form(p, [-7, -6, -3, -4.6, 0, -6, 3, -4.6, 7, -6, 3, -1.4, -3, -1.4, -7, -6], "#fff3a0"); }
	}, 1.6);
}
const outdoors = (w) => !WORLDS[w].space && !WORLDS[w].sea;
function drawSnowOn(c, L, x0, x1) {
	const g = L.g, a = Math.max(0, Math.floor(x0 / T)), b = Math.min(g.length - 1, Math.ceil(x1 / T));
	c.fillStyle = "#ffffff"; c.beginPath();
	for (let i = a; i <= b; i++) { if (g[i] === PIT || !g[i] || (L.wall && L.wall[i]) || i * T >= L.width) continue; const x = i * T, y = g[i] * T; c.moveTo(x - 1, y + 5); c.quadraticCurveTo(x, y - 5 - rnd(i) * 3, x + 16, y - 5 - rnd(i + 3) * 2); c.quadraticCurveTo(x + 32, y - 5, x + 33, y + 5); c.quadraticCurveTo(x + 26, y + 9 + rnd(i + 5) * 5, x + 20, y + 5); c.quadraticCurveTo(x + 10, y + 10 + rnd(i + 9) * 4, x - 1, y + 5); }
	c.fill(); c.strokeStyle = "rgba(120,160,220,.5)"; c.lineWidth = 1.2; c.stroke();
}
function drawSeasonAir(c, w, camX, vw, vh, t) {
	if (!season || !outdoors(w) || calm.matches) return;
	const n = season === "snow" ? 44 : season === "pumpkin" ? 12 : season === "eggs" ? 8 : 0;
	for (let i = 0; i < n; i++) {
		const z = 0.6 + rnd(i + 200) * 0.9, W = vw + 60, H = vh + 40, x = (((rnd(i + 220) * W + (Math.sin(t * 0.7 + i) * 22 + t * 14 - camX * 0.4) * z) % W) + W) % W - 30, y = (((rnd(i + 260) * H + t * (season === "snow" ? 46 : 26) * z) % H) + H) % H - 20;
		if (season === "snow") { c.globalAlpha = 0.9; oval(c, x, y, 1.5 * z + 0.7, 1.5 * z + 0.7, "#fff"); }
		else { c.globalAlpha = 0.9; c.save(); c.translate(x, y); c.rotate(t * z + i); form(c, [0, -5, 3.4, 0, 0, 5, -3.4, 0, 0, -5], (season === "eggs" ? ["#ffd0e4", "#fff3a0", "#fff"] : ["#ff9a3a", "#d9542a", "#e8b83a"])[i % 3]); c.restore(); }
	}
	c.globalAlpha = 1;
}

// All together --------------------------------------------------------------------------------------------------------

function addMore(L, n) {
	const F = L.life, g = L.g, rnd = rng(n * 7919 + 13), kind = planOf(n), end = Math.floor(L.arena.x0 / T) - 5, used = [];
	const near = (l, x, d) => (l || []).some((o) => o && Math.abs(o.x + (o.w || 0) / 2 - x) < d * T + (o.w || 0) / 2), zone = (l, x, d = 0) => (l || []).some((o) => x > o.x0 - d * T && x < o.x1 + d * T);
	const open = (c, far = 0) => {
		const x = (c + 0.5) * T; if (g[c] === PIT || !g[c] || g[c] < 6 || [-1, 1].some((k) => g[c + k] !== g[c]) || used.some((u) => Math.abs(u - c) < 5)) return false;
		if (L.roof && L.roof[c] > g[c] - 6) return false;
		if (near(L.spikes, x, 2.2) || near(L.geysers, x, 1.6) || near(L.axes, x, 2) || near(L.stamps, x, 1.6) || near(L.bars, x, 3.4) || near(L.fences, x, 1.6) || near(L.ports, x, 1.6) || near(L.springs, x, 1.6) || zone(L.halls, x, 1) || zone(L.belts, x, 1) || zone(L.beams, x, 1) || zone(L.rolls, x) || zone(L.rain, x) || zone(L.flows, x, 1) || near(L.whirls, x, 4)) return false;
		return !far || !(near(L.flags, x, 1.6) || near(L.crates, x, 1.4) || near(L.chests, x, 1.6) || near(L.doors, x, 2) || near(F.doors, x, 3) || near(F.lids, x, 2.6) || near(F.folk, x, 2) || near(L.items, x, 1.2) || near(F.ambush, x, 1.5) || near(L.stamps, x, 2));
	};
	const spot = (a, b, far) => { const l = []; for (let c = Math.floor(a); c < b; c++) if (open(c, far)) l.push(c); if (!l.length) return null; const c = l[Math.floor(rnd() * l.length)]; used.push(c); return { x: (c + 0.5) * T, y: g[c] * T, c }; };
	if (kind === "gears") { const q = spot(14, end, 1) || spot(10, end); if (q) F.gate = { ...q, room: gearRoom(L, Math.min(RIDDLES.length - 1, worldOf(n) < 11 ? worldOf(n) - 1 : 3 + ((worldOf(n) * 5) % 8)), { x: q.x, y: q.y }) }; }
	if (kind === "kid" || (kind === "" && n === 9)) { const q = spot(end * 0.22, end * 0.45, 1) || spot(10, end * 0.6, 1); if (q) F.kid = { ...q, st: 0, hp: 3, t: 0, inv: 0, run: 0, dir: 1, wait: 0, name: KID_NAMES[worldOf(n) % KID_NAMES.length] }; }
	const i = Math.floor((n - 1) / 10);
	if (i < 30 && cardLevel(i) === n) { const q = spot(end * 0.3, end) || spot(8, end); if (q) F.card = { x: q.x, y: q.y - 112, i, t: 0 }; }
	if (season && !WORLDS[L.w].sea) { F.treats = []; for (let k = 0; k < 3; k++) { const q = spot(end * (0.08 + k * 0.3), end * (0.38 + k * 0.3)); if (q) F.treats.push({ x: q.x, y: q.y, i: (n + k * 2) % 5 }); } }
	const pal = PALS.findIndex((k, j) => k && eggLevel(j) === n);
	if (pal > 0 && !save.pals[pal]) { const q = spot(end * 0.35, end * 0.9, 1) || spot(10, end, 1) || spot(8, end); if (q) F.egg = { x: q.x, y: q.y, i: pal }; }
}
function stepMore(dt) {
	const F = G.L.life, p = G.p, R = G.room; if (!F) return;
	if (R && R.gears) stepGears(dt);
	stepKid(dt); stepTwins(dt);
	const q = F.card;
	if (q && !q.got) { q.t += dt; if (!R && Math.abs(p.x - q.x) < 32 && Math.abs(p.y - 24 - q.y) < 40) { q.got = true; const first = !save.cards[q.i + 1]; if (!G.job) save.cards[q.i + 1] = 1; sfx.chest(); puff(q.x, q.y, "#ffe45c", 22, 170); banner(`Rudis Postkarte ${q.i + 1} von 30`); if (first) spill(q.x, q.y, 6); G.found = q.i; if (cardSum() > 29 && winHat(14)) G.gift = 14; } }
	if (F.treats && !R) F.treats = F.treats.filter((a) => { if (Math.abs(p.x - a.x) > 26 || Math.abs(p.y - a.y) > 40) return true; spill(a.x, a.y, 3); sfx.chest(); puff(a.x, a.y - 12, EGG[a.i][0], 14); say(a.x, a.y - 44, SEASONS[season][0] + "!", "#fff"); return false; });
	const d = F.gate;
	// Lars comes out right in front of the door: it takes him again only after he has walked away
	if (d && R === d.room) { d.shut = true; d.stay = 0; }
	if (d && d.shut && !R && !G.warp && Math.abs(p.x - d.x) > 70) d.shut = false;
	if (d && !R && !G.warp && !d.shut && !gearsEmpty()) { if (p.ground && Math.abs(p.x - d.x) < 20 && Math.abs(p.y - d.y) < 4 && (Math.abs(p.vx) < 30 || inp.down)) { if ((d.stay = (d.stay || 0) + dt) > 0.3) { d.stay = 0; goTo(d.room.start, d.room.y, d.room, false); } } else d.stay = 0; }
}
// Solved and the chest is open: nothing left to do in there.
const gearsEmpty = () => { const F = G.L.life, R = F.gate && F.gate.room; return !!(R && F.solved && !G.L.chests.some((q) => !q.open && q.x > R.x0 && q.x < R.x1)); };
function drawMore(c, t, seen) {
	const F = G.L.life; if (!F) return;
	if (F.gate && seen(F.gate.x)) drawGearDoor(c, F.gate, gearsEmpty() ? 0 : t);
	for (const a of F.treats || []) if (seen(a.x)) at(c, a.x, a.y + 1, () => drawTreat(c, season, a.i, t));
	const q = F.card;
	if (q && !q.got && seen(q.x)) { const near = clamp(1.5 - Math.hypot(q.x - G.p.x, q.y - G.p.y) / 200, 0, 1), old = save.cards[q.i + 1] ? 0.55 : 1; c.save(); c.globalAlpha = (0.35 + 0.5 * Math.abs(Math.sin(t * 2.2))) * old; star4(c, q.x + Math.sin(t) * 5, q.y - 4, 7); star4(c, q.x - 9, q.y + 8, 4); c.globalAlpha = near * old; at(c, q.x, q.y + Math.sin(t * 2.4) * 4, () => { c.rotate(Math.sin(t * 1.7) * 0.14); postcard(c, t, q.i); }); c.restore(); }
	if (G.room && G.room.gears) drawGears(c, t);
	drawKid(c, t, seen);
}
function drawMoreTalk(c, X) {
	const F = G.L.life, k = F && F.kid; if (!F) return;
	if (k && k.sayT > 0 && !G.room) bubble(c, k.x, k.y - 40, k.say, X, k.name);
	if (G.room && G.room.gears) { const h = G.room.gears.lotte; if (h.sayT > 0) bubble(c, h.x, h.y - 50, h.say, X, "Lotte Langohr", true); }
}
function moreHint() {
	const F = G.L.life, p = G.p, R = G.room, near = (o, d = 150) => o && Math.abs(o.x - p.x) < d; if (!F || G.won) return "";
	if (R && R.gears) { const Q = R.gears; return Q.t < 14 && Q.lever < 0 && save.duo !== 2 ? "Hau auf einen Hebel. Lotte hält ihn und die Gitter mit denselben Farben gehen auf" : Q.next >= 0 && Q.next !== null ? "Probier den Hebel, der blinkt" : ""; }
	if (near(F.gate, 90) && !F.solved) return "Stell dich vor die Tür und bleib kurz stehen";
	return G.t > 2 && G.t < 7 && season && G.n > 2 && !G.job && !G.L.sea && !gone.has("s" + season) ? SEASONS[season][1] : "";
}
function kidHome() { const k = G.L.life.kid; if (!k || k.st !== 1) return false; mood(k, vary("kidhome", KID_SAY.home), 3); return true; }

// The treasure chest: everything one can find ----------------------------------------------------------------------------

function buildFinds() {
	const n = cardSum();
	$("cardText").textContent = n > 29 ? "Alle dreißig Karten! Und Oma hat geantwortet." : `Rudi hat seiner Oma jeden Tag geschrieben und die Karten unterwegs verloren. In jeder der ersten 30 Welten liegt eine. Achte auf das Funkeln in der Luft. Gefunden: ${n} von 30.`;
	$("cardList").innerHTML = POSTCARDS.map((s, i) => (save.cards[i + 1] ? `<li><b>Karte ${i + 1}: ${WORLDS[i].name}</b><p>${s}</p></li>` : i * 10 < save.top ? `<li class="off"><b>Karte ${i + 1}: ${WORLDS[i].name}</b><p>${save.top > cardLevel(i) ? `Funkelt noch in Level ${levelNo(cardLevel(i))}` : "Noch nicht entdeckt"}</p></li>` : "")).join("") + (n > 29 ? `<li class="last"><b>Omas Antwort</b><p>${GRANNY}</p></li>` : "");
	buildFish();
	const list = (o) => Object.keys(o).length, way = PATH.slice(0, opened() * PER_WORLD), kids = way.filter((i) => planOf(i) === "kid").length, gears = way.filter((i) => planOf(i) === "gears").length;
	$("findSum").innerHTML = [["Hasenkinder heil nach Hause gebracht", list(save.kids), kids], ["Hebelkammern gelöst", list(save.gears), gears], ["Hüte im Schrank", save.hats.length, HUTS.length - 1]].map(([a, b, d]) => `<li><b>${a}</b><span>${b} von ${d}</span></li>`).join("");
}
