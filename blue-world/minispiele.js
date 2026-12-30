"use strict";
// Blue World: three games in the secret rooms. Catch chickens, dance to the beat, race the
// golden rabbit. On the fairground of the village they can be played again at any time.

// k: how many columns the room has. best: which result is the better one.
const MINI = {
	catch: { name: "Hühner fangen", k: 20, text: "Zwanzig Sekunden, ein Haufen Hühner. Lauf hinein, dann hast du sie.", score: (v) => (v ? `${v} Hühner` : "Noch nicht gespielt") },
	dance: { name: "Tanzen im Takt", k: 18, text: "Drück die richtige Taste, wenn das Zeichen im Ring ist.", score: (v) => (v ? `${v} von ${DANCE_N} getroffen` : "Noch nicht getanzt") },
	race: { name: "Wettlauf", k: 72, text: "Wer ist schneller, du oder der goldene Hase?", score: (v) => (v ? `Bestzeit ${clockText(v)}` : "Noch nicht gewonnen") },
};
const CATCH_SEC = 20, DANCE_N = 20;
for (const [k, v] of [["catch", "Das Hühnerspiel"], ["dance", "Tanzkeller"], ["race", "Die Hasenrennbahn"]]) ROOMS[k] = v;

function miniRoom(L, kind, back) {
	const g = L.g, pad = (k) => { for (let i = 0; i < k; i++) { g.push(0); if (L.roof) { L.roof.push(0); L.wall.push(0); } } };
	pad(30);
	const a = g.length, k = MINI[kind].k;
	for (let i = 0; i < k; i++) { g.push(12); if (L.roof) { L.roof.push(0); L.wall.push(0); } }
	if (kind === "race") for (const [c, h] of [[14, 11], [20, 10], [21, 10], [28, 11], [32, 11], [38, 10], [44, 11], [45, 10], [46, 11], [53, 10], [58, 11]]) g[a + c] = h;
	pad(4);
	const R = { kind, x0: a * T, x1: (a + k) * T, y: 12 * T, top: 4 * T, back, exit: (a + k) * T - 34, start: a * T + 44, name: ROOMS[kind], calm: true, game: { st: "wait", t: 0, score: 0 } };
	const at = (c) => ({ x: (a + c + 0.5) * T, y: R.y });
	R.game.host = { ...at(kind === "race" ? 3.4 : kind === "dance" ? 12.5 : kind === "quiz" ? 0.3 : 1), dir: 1 };
	if (kind === "catch") R.game.hens = Array.from({ length: 7 }, (_, i) => newHen(R, (i + 1) / 8));
	if (kind === "race") Object.assign(R.game, { from: at(6).x, to: at(k - 8).x, hare: { ...at(5), dir: 1 } });
	if (kind === "dance") Object.assign(R.game, { mid: (R.x0 + R.x1) / 2, notes: [] });
	L.rooms.push(R);
	return R;
}
const newHen = (R, u) => ({ kind: "hen", x: R.x0 + 60 + u * (R.x1 - R.x0 - 130), y: R.y, vy: 0, dir: Math.random() < 0.5 ? 1 : -1, t: Math.random() * 3 });
const GAME_SAY = {
	catch: ["Die Hühner sind ausgebüxt! Fang so viele, wie du kannst!", "Hühner raus! Hilf mir, schnell!"],
	dance: ["Stell dich auf die Tanzfläche! Links, rechts, Sprung, Schlag, immer im Ring!", "Zeig, was du kannst! Ab auf die Tanzfläche!"],
	race: ["Ein Wettlauf? Du? Gegen mich? Hihihi!", "Einmal bis zur Fahne. Ich mache auch langsam. Nicht!"],
};
const judge = (kind, v) => {
	if (kind === "race") return v ? vary("won", ["Gewonnen! Der Hase will Revanche.", "Erster! Der Hase bindet sich angeblich noch die Schuhe."]) : vary("lost", ["Knapp vorbei. Der Hase winkt.", "Der Hase isst schon Möhren im Ziel."]);
	const u = v / { catch: 14, dance: DANCE_N, quiz: QUIZ_N }[kind];
	return u >= 0.95 ? "Weltklasse!" : u >= 0.7 ? "Richtig stark!" : u >= 0.4 ? "Gar nicht schlecht!" : { catch: "Die Hühner lachen noch.", dance: "Zwei linke Füße. Üben!", quiz: "Die Eule hat geblinzelt. Vor Schreck." }[kind];
};

function gameOver(R, v, coins) {
	const Q = R.game, p = G.p, m = save.mini;
	Q.st = "done"; Q.t = 0; Q.end = judge(R.kind, v); R.hold = false; G.hush = false;
	const best = R.kind === "race" ? v > 0 && (!m.race || v < m.race) : v > m[R.kind];
	if (best) { m[R.kind] = v; if (v) G.texts.push({ x: p.x, y: p.y - 92, s: "Neuer Rekord!", col: "#8ff0ff", t: 2.2 }); }
	tally("mini"); if (best || v) sfx.win(); banner(Q.end); store();
	if (!G.job) spill(p.x, p.y - 30, coins);
}

function stepMini(R, dt) {
	const Q = R.game, p = G.p, h = Q.host;
	Q.t += dt; if (h.sayT > 0) h.sayT -= dt;
	if (!Q.told) { Q.told = true; h.name = { catch: "Lotte Langohr", dance: "Knochen Knut", race: "Goldener Hase", quiz: "Eule Eulalia" }[R.kind]; mood(h, vary("game" + R.kind, GAME_SAY[R.kind]), 3.6); if (R.kind === "race") { h.sayT = 0; mood(Q.hare, h.say, 3.2); Q.hare.name = h.name; } }
	if (Q.hare && Q.hare.sayT > 0) Q.hare.sayT -= dt;
	GAMES[R.kind](R, Q, p, dt);
}
const counting = (Q) => { const n = Math.ceil(3 - Q.t); if (n !== Q.shown) { Q.shown = n; banner(n > 0 ? String(n) : "Los!"); if (n > 0) sfx.hit(); else sfx.flag(); } return n > 0; };
const GAMES = {
	catch(R, Q, p, dt) {
		if (Q.st === "wait") { if (Q.t > 1.4) { Q.st = "count"; Q.t = 0; } }
		else if (Q.st === "count") { if (!counting(Q)) { Q.st = "run"; Q.t = 0; } }
		const wild = Q.st === "run";
		for (const a of Q.hens) {
			a.t += dt; a.scare = 0;
			const dx = a.x - p.x, near = Math.abs(dx) < 120, lo = R.x0 + 18, hi = R.x1 - 66;
			if (a.y < R.y || a.vy < 0) { a.vy += 1000 * dt; a.y = Math.min(R.y, a.y + a.vy * dt); if (a.y >= R.y) a.vy = 0; a.drop = a.y < R.y; }
			if (wild && near && a.y >= R.y) a.dir = Math.sign(dx) || 1;
			else if (a.t > 1.6) { a.t = Math.random(); if (Math.random() < 0.5) a.dir *= -1; }
			const v = wild ? (near ? 158 : 70) : 26; a.run = true; a.scare = wild && near ? 1 : 0;
			a.x += a.dir * v * dt;
			// at the wall it flies over Lars
			if (a.x < lo || a.x > hi) { a.x = clamp(a.x, lo, hi); a.dir = a.x === lo ? 1 : -1; if (wild && near && a.y >= R.y) { a.vy = -400; a.y -= 1; sfx.cluck(); } }
			if (wild && !a.out && Math.abs(a.x - p.x) < 21 && Math.abs(a.y - p.y) < 36) { a.out = true; Q.score++; sfx.cluck(); say(a.x, a.y - 40, String(Q.score), "#ffe45c"); puff(a.x, a.y - 14, "#fff", 9); }
		}
		if (Q.hens.some((a) => a.out)) { Q.hens = Q.hens.filter((a) => !a.out); while (Q.hens.length < 7) { const a = newHen(R, p.x < (R.x0 + R.x1) / 2 ? 0.6 + Math.random() * 0.35 : Math.random() * 0.35); a.y = R.top + 20; a.vy = 40; a.drop = true; Q.hens.push(a); } }
		if (wild && Q.t > CATCH_SEC) gameOver(R, Q.score, Math.min(18, 2 + Q.score));
	},
	dance(R, Q, p, dt) {
		if (Q.st === "wait") {
			if (Q.t > 0.8 && p.ground && Math.abs(p.x - Q.mid) < 26) {
				R.hold = true; G.hush = true; Q.st = "run"; Q.t = -2.4; p.x = Q.mid; p.vx = p.vy = 0; p.atk = -1; p.dir = 1; Q.beat = G.n < 60 ? 0.64 : 0.54; Q.k = -4; Q.was = { ...inp };
				let last = ""; Q.notes = Array.from({ length: DANCE_N }, (_, i) => { let k; do k = ["l", "r", "jump", "atk"][Math.floor(Math.random() * 4)]; while (k === last && Math.random() < 0.8); last = k; return { k, t: i * Q.beat, st: 0 }; });
			}
			return;
		}
		if (Q.st !== "run") return;
		const beat = Math.floor(Q.t / Q.beat);
		if (beat > Q.k) { Q.k = beat; if (beat < DANCE_N + 1) playSound("dance" + (beat < 0 ? "X" : [0, 2, 4, 2, 3, 5, 4, 2, 0, 2, 4, 7, 5, 4, 2, 0, 1, 3, 4, 7][beat % 20])); }
		Q.pose = Math.max(0, (Q.pose || 0) - dt * 3);
		for (const k of ["l", "r", "jump", "atk"]) {
			if (inp[k] && !Q.was[k]) {
				const a = Q.notes.find((o) => !o.st && Math.abs(o.t - Q.t) < 0.21), good = a && a.k === k;
				Q.pose = 1; Q.move = k;
				if (good) { const d = Math.abs(a.t - Q.t); a.st = 1; a.hit = Q.t; Q.score++; say(Q.mid + 46, R.y - 74, d < 0.08 ? "Perfekt!" : d < 0.14 ? "Super!" : "Gut!", d < 0.08 ? "#ffe45c" : "#8ff0ff"); puff(Q.mid, R.y - 40, "#ffe45c", 6); }
				else if (a) { a.st = 2; say(Q.mid + 46, R.y - 74, "Hoppla!", "#ffb3c1"); }
			}
			Q.was[k] = inp[k];
		}
		for (const a of Q.notes) if (!a.st && Q.t - a.t > 0.21) { a.st = 2; }
		if (Q.t > (DANCE_N + 0.6) * Q.beat) { Object.assign(inp, { jumpBuf: 0 }); gameOver(R, Q.score, Math.min(20, 2 + Math.round(Q.score * 0.9))); }
	},
	race(R, Q, p, dt) {
		const h = Q.hare;
		if (Q.st === "wait") { if (Q.t > 2.2) { Q.st = "count"; Q.t = 0; } }
		else if (Q.st === "count") { if (!counting(Q)) { Q.st = "run"; Q.t = 0; } }
		if (Q.st === "wait" || Q.st === "count") { if (p.x > Q.from) { p.x = Q.from; p.vx = Math.min(0, p.vx); } return; }
		h.run = h.x < Q.to + 90;
		if (h.run) {
			// a little faster when Lars leads, a little slower when he falls far behind
			const lead = p.x - h.x; h.x += (183 + (G.n > 100 ? 8 : 0) + clamp(lead * 0.05, -16, 9)) * runSpeed() / RUN * dt;
			const y = Math.min(groundY(h.x + 26), groundY(h.x)); h.y += clamp(y - h.y, -330 * dt, 260 * dt);
		} else h.y = R.y;
		if (Q.st !== "run") return;
		if (p.x >= Q.to) gameOver(R, h.x < Q.to ? Math.round(Q.t * 1000) : 0, h.x < Q.to ? 16 : 6);
		else if (h.x >= Q.to && !Q.lost) { Q.lost = true; mood(h, "Erster! Hihi!", 3); }
	},
};
for (let i = 0; i < 8; i++) { const f = [262, 294, 330, 349, 392, 440, 494, 523][i] * 1.5; SOUNDS["dance" + i] = [[190, 48, 0.16, "triangle", 0.5, 0], [f, f, 0.2, "square", 0.13, 0], [f / 2, f / 2, 0.3, "triangle", 0.24, 0], [7000, 0, 0.05, "noise", 0.12, 0.27]]; }
SOUNDS.danceX = [[190, 48, 0.16, "triangle", 0.5, 0], [3000, 0, 0.05, "noise", 0.2, 0]];

// Pictures ----------------------------------------------------------------------------------

const KEY_SIGN = { l: ["#ffffff", 3.1416], r: ["#ffffff", 0], jump: ["#ffc933", -1.5708], atk: ["#ff6a3a", null] };
function sign(c, x, y, k, r = 17) {
	const [col, a] = KEY_SIGN[k]; oval(c, x, y, r, r, col); line(c, INK, 2.4); c.save(); c.translate(x, y);
	if (a === null) star(c, 0, 0, r * 0.66, "#fff"); else { c.rotate(a); path(c, [-r * 0.5, -r * 0.24, r * 0.05, -r * 0.24, r * 0.05, -r * 0.56, r * 0.62, 0, r * 0.05, r * 0.56, r * 0.05, r * 0.24, -r * 0.5, r * 0.24]); c.fillStyle = INK; c.fill(); }
	c.restore();
}
const big = (c, x, y, s, size = 17, col = "#fff") => { c.font = `${size}px 'Titan One', 'Arial Black', sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 5; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
function drawMini(c, R, t, X, Y) {
	const Q = R.game, mx = clamp(X + VW / 2, R.x0 + 120, R.x1 - 120), top = Math.max(R.top + 30, Y + 104);
	if (R.kind === "catch") {
		for (const a of Q.hens) at(c, a.x, a.y, () => drawPet(c, a, t + a.t), a.dir);
		at(c, Q.host.x, Q.host.y, () => FOLK_ART.lotte(c, t, {}), 1, 1.1);
		if (Q.st === "run") big(c, mx, top, `${Q.score} Hühner, noch ${Math.max(0, Math.ceil(CATCH_SEC - Q.t))} s`);
	} else if (R.kind === "dance") {
		for (let i = 0; i < 6; i++) { box(c, Q.mid - 78 + i * 26, R.y - 2, 25, 9, 2, `hsl(${(i * 60 + Math.floor(t * 4) * 40) % 360},90%,${Math.floor(t * 4 + i) % 2 ? 68 : 52}%)`); line(c, INK, 1.4); }
		at(c, Q.host.x, Q.host.y, () => FOLK_ART.knut(c, t, {}), -1, 1.15);
		if (Q.st === "wait") { const y = R.y - 74 + Math.sin(t * 5) * 5; path(c, [Q.mid - 10, y, Q.mid, y + 13, Q.mid + 10, y]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 2); }
		if (Q.st === "run") {
			const y = R.y - 122, x0 = Q.mid; box(c, x0 - 24, y - 24, 250, 48, 24, "rgba(11,27,82,.55)");
			for (const a of Q.notes) { const x = x0 + (a.t - Q.t) * 150; if (x > x0 + 215 || a.st === 2 && x < x0 - 6 || x < x0 - 30) continue; c.globalAlpha = a.st === 1 ? Math.max(0, 1 - (Q.t - a.hit) * 5) : a.st === 2 ? 0.35 : 1; sign(c, a.st === 1 ? x0 : x, y, a.k, a.st === 1 ? 17 + (Q.t - a.hit) * 60 : 17); }
			c.globalAlpha = 1; oval(c, x0, y, 22, 22); line(c, "#ffe45c", 4);
			big(c, mx, y - 34, `${Q.score} getroffen`, 15);
		}
	} else if (R.kind === "quiz") drawQuiz(c, R, Q, t, X, Y);
	else {
		for (const [x, s] of [[Q.from + 14, "Start"], [Q.to, "Ziel"]]) { box(c, x - 2, R.y - 84, 4, 85, 2, "#fff"); line(c, INK, 1.6); for (let i = 0; i < 8; i++) { c.fillStyle = (i + (i >> 2)) % 2 ? INK : "#fff"; c.fillRect(x + 2 + (i % 4) * 9, R.y - 82 + (i >> 2) * 9, 9, 9); } c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(x + 2, R.y - 82, 36, 18); big(c, x + 20, R.y - 92, s, 14); }
		at(c, Q.hare.x, Q.hare.y, () => drawRunner(c, { kind: "gold", run: Q.hare.run && Q.st !== "wait" && Q.st !== "count", dir: 1 }, t), Q.hare.run || Q.st === "wait" ? 1 : -1, 1.05);
		if (Q.st === "run") big(c, mx, top, clockText(Q.t * 1000).replace(" min", ""));
	}
	for (const h of [Q.host, Q.hare]) if (h && h.sayT > 0 && h.say) bubble(c, h.x, h.y - (R.kind === "quiz" && Q.a ? 116 : 52), h.say, X, h.name || "", true);
}
// Lars on the dance floor: every key is a move.
function danceMove(p) {
	const Q = G.room && G.room.hold && G.room.game; if (!Q || Q.st !== "run") return null;
	const k = Q.pose || 0, m = Q.move, bob = Math.abs(Math.sin((Q.t / Q.beat) * 3.1416)) * 5;
	return { x: (m === "l" ? -1 : m === "r" ? 1 : 0) * k * 20, y: -bob - (m === "jump" ? Math.sin(k * 3.14) * 34 : 0), dir: m === "l" ? -1 : m === "r" ? 1 : p.dir, turn: m === "atk" ? k * 6.283 : (m === "l" ? -0.2 : m === "r" ? 0.2 : 0) * k };
}

// The fairground: the same rooms, without a level around them.
function miniJob(kind) {
	return { calm: true, label: MINI[kind].name, title: MINI[kind].name, end() {}, make() {
		const L = makeVillage(); L.life = { folk: [], pets: [], fairies: [], lids: [], doors: [], runners: [], ambush: [], pig: null };
		const R = miniRoom(L, kind, { x: 4 * T, y: 11 * T }); R.out = () => show("fair"); return L;
	} };
}
function playMini(kind) {
	play(1, miniJob(kind)); const R = G.L.rooms[0]; G.open = true; G.boss.hp = 0; G.room = R;
	Object.assign(G.p, { x: R.start, y: R.y }); G.safe = { x: R.start, y: R.y }; G.spawn = { ...G.safe };
}
function buildFair() {
	$("fairList").innerHTML = Object.keys(MINI).map((k, i) => `<button data-mini="${k}" ${i ? "" : "data-first"}><b>${MINI[k].name}</b><span>${MINI[k].text}</span><em>${MINI[k].score(save.mini[k])}</em></button>`).join("");
}
