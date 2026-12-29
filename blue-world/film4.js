"use strict";
// Blue World, part 4: the film about a letter that never arrived, and the last film of all.

// Water that stands up to y, with a rim of light and bubbles
function fwater(c, y, t, a = 0.5) {
	const { W, H } = FX; c.beginPath(); c.moveTo(-30, H + 30); for (let x = -30; x <= W + 30; x += 14) c.lineTo(x, y + Math.sin(x / 38 + t * 2.4) * 5 + Math.sin(x / 15 - t * 3) * 1.6); c.lineTo(W + 30, H + 30); c.closePath(); c.fillStyle = `rgba(46,150,230,${a})`; c.fill();
	c.beginPath(); for (let x = -30; x <= W + 30; x += 14) c.lineTo(x, y + Math.sin(x / 38 + t * 2.4) * 5 + Math.sin(x / 15 - t * 3) * 1.6); line(c, "rgba(255,255,255,.85)", 4);
	for (let i = 0; i < 14; i++) { const x = ((i * 0.077 + 0.04) % 1) * W, h = H - y, q = (t * 0.35 + i * 0.29) % 1; if (h > 40) { oval(c, x + Math.sin(t * 2 + i) * 5, H - q * (h - 14), 3 + (i % 3), 3 + (i % 3)); line(c, "rgba(255,255,255,.7)", 1.6); } }
}
function letter(c, open = 0) {
	part(c, "brief" + (open ? 1 : 0), -20, -30, 20, 16, (p) => {
		if (open) { box(p, -13, -26, 26, 24, 2, "#fffdf2"); line(p, INK, 1.6); for (const y of [-20, -15, -10]) cur(p, [-8, y, 0, y + 1, 8, y], "#a9b8d8", 1.4); star(p, 0, -23, 2.6, "#ff5a8a"); }
		box(p, -17, -11, 34, 23, 3, "#fff3d6"); line(p, INK, 1.9); path(p, [-16, -10, 0, 3, 16, -10], false); line(p, open ? "#e0c890" : INK, 1.6); if (!open) { ball(p, 0, 2, 4.4, 4.4, "#ff4a5a", INK, 1.3); star(p, 0, 2, 2.3, "#fff"); }
	}, 1.6);
}
const kunibert = (c, x, t, o, s = 1.5, y = 0) => put(c, x, y, () => drawMonster(c, 39, t, { dir: -1, open: 0.1, arm: 0, ...o }), 1, s);
const swimmer = (c, x, y, t, o = {}, s = 1.9) => at(c, x * FX.W, y, () => drawLars(c, { t, run: 0, air: true, vy: 0, weapon: save.eq, armor: save.armor, fit: save.wear, swing: -1, sea: true, swim: 1, ...o }), 1, s * FX.k);
const gift = (c, i) => part(c, "geschenk" + i, -13, -26, 13, 4, (p) => { const col = ["#ff5a8a", "#5ad0ff", "#ffc933", "#8fe45a"][i % 4], b = ["#fff", "#ffe45c", "#ff5a5a", "#a05ae0"][i % 4]; box(p, -10, -16, 20, 17, 2, col); line(p, INK, 1.7); p.fillStyle = b; p.fillRect(-2, -15, 4, 15); p.fillRect(-9, -10, 18, 3); for (const k of [-1, 1]) form(p, [0, -16, k * 7, -23, k * 8, -17], b, INK, 1.2); }, 1.4);

FILMS.push(
	{ name: "Der beleidigte Krake", song: () => songFor(9), scenes: [
		{ say: "Die Sonne war wieder da, und Hasendorf plante das größte Fest aller Zeiten. Alle waren eingeladen. Wirklich alle.", min: 7, snd: [[0.6, "win"], [3, "talk"]], draw(c, t) {
			fsky(c, 0, 30, t); fland(c, 0); for (const [i, x] of [0.07, 0.95].entries()) put(c, x, 0, () => cottage(c, i * 2, t), 1, 1.4);
			c.beginPath(); c.moveTo(0, FX.g * 0.34); c.quadraticCurveTo(FX.W / 2, FX.g * 0.56, FX.W, FX.g * 0.34); line(c, INK, 2); for (let i = 1; i < 14; i++) { const u = i / 14, x = u * FX.W, y = FX.g * (0.34 + 0.44 * u * (1 - u)); path(c, [x - 9, y, x + 9, y, x, y + 18]); c.fillStyle = ["#ff5a8a", "#ffe45c", "#7a5cff", "#5fdcae"][i % 4]; c.fill(); line(c, INK, 1.4); }
			put(c, 0.24, 0, () => cake(c, t), 1, 1.5); bly(c, 0.36, t, 0, 1, 22, 1.3); bly(c, 0.86, t, 2, 1, 16, 1.2); put(c, 0.48, 0, () => FOLK_ART.opa(c, t, {}), 1, 1.6);
			thief(c, 0.7, 0, {}, t, -1, 1.7); for (let i = 0; i < 4; i++) put(c, 0.63, 24 + i * 5, () => { c.rotate(-0.1 + i * 0.07); letter(c); }, 1, 0.9);
			if (t > 0.8 && t < 3) says(c, 0.48, 78, "Jeder bekommt einen Brief!", "Opa Hase"); else if (t > 3.2) says(c, 0.7, 84, "Die bringe ich hin. Ehrenwort!", "Rudi Raffzahn");
		} },
		{ say: "Rudi brachte jeden Brief. Fast jeden. Der letzte klebte an einem Bonbon in seiner Tasche.", min: 6.4, snd: [[1, "coin"], [2.6, "coin"], [4.2, "pet"]], draw(c, t) {
			const v = t * 190; fsky(c, 2, 60 + v * 0.5, t); fland(c, 2, v); for (let i = 0; i < 6; i++) { const x = ((i * 151 - v) % (FX.W + 160) + FX.W + 160) % (FX.W + 160) - 80; at(c, x, fhill(x, v) + 4, () => drawDecor(c, WORLDS[2].decor, ((i * 37) % 10) / 10, t), 1, 1.3 * FX.k); }
			const x = 0.42, hop = Math.abs(Math.sin(t * 9)) * 12; thief(c, x, hop, { run: t * 14 }, t, 1, 1.9); put(c, x - 0.055, hop + 32 + Math.sin(t * 18) * 1.5, () => { c.rotate(-0.4); letter(c); oval(c, 12, 9, 6, 5, "#ff7ab8"); line(c, INK, 1.4); }, 1, 0.9);
			if (t > 1 && t < 3.4) says(c, x, hop * 0 + 104, "Fertig! Alle Briefe weg!", "Rudi Raffzahn"); else if (t > 4) says(c, x, 104, "Komisch. Warum klebt meine Hose?", "Rudi Raffzahn");
		} },
		{ say: "Tief unten im Meer wartete jemand auf seine Einladung. Einen Tag. Zwei Tage. Drei Tage.", min: 6.8, song: () => songFor(381), snd: [[0.6, "blub"], [2.2, "blub"], [3.8, "blub"], [4.6, "pet"]], draw(c, t) {
			fsky(c, 39, 60, t); fland(c, 39); for (let i = 0; i < 5; i++) put(c, 0.06 + i * 0.21, -4, () => drawDecor(c, "kraken", ((i * 37) % 10) / 10, t), 1, 1.4);
			kunibert(c, 0.6, t, { open: 0.05, arm: 0, mood: "sad" }, 1.8); for (let i = 0; i < 8; i++) put(c, 0.14 + (i % 4) * 0.075 + (i > 3 ? 0.035 : 0), i > 3 ? 24 : 0, () => gift(c, i), 1, 1.35);
			if (t > 1.2 && t < 3.6) says(c, 0.6, 178, "Bestimmt kommt die Post heute.", "Kunibert Krake"); else if (t > 4.2) says(c, 0.6, 178, "Oder morgen?", "Kunibert Krake");
		} },
		{ say: "Als keine kam, weinte er ein bisschen. Und dann wurde er wütend. Mit allen acht Armen.", min: 6.8, song: () => songFor(400, true), snd: [[0.6, "blub"], [2.6, "boom"], [3.4, "stomp"], [4.2, "stomp"]], draw(c, t) {
			const m = ease(t, 2.4, 3); fshake(c, 9 * m); fsky(c, 39, 60, t, 0.16 * m); fland(c, 39);
			kunibert(c, 0.58, t * (1 + m), { open: m * (0.6 + Math.sin(t * 9) * 0.3), arm: m * (0.7 + Math.sin(t * 5) * 0.3), mood: t < 2.4 ? "sad" : "" }, 1.8 + m * 0.35);
			if (t < 2.4) for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1; at(c, FX.W * 0.58 + (i % 2 ? 26 : -26) * FX.k, FX.g - (92 + q * 40) * FX.k, () => form(c, [0, -8, -5, 1, 0, 5, 5, 1], "#c4f2ff", "#3b8fe0", 1.4), 1, FX.k * (1 - q * 0.6)); }
			for (let i = 0; i < 5; i++) if (m > 0) foe(c, i % 2 ? "krabbe" : "tinte", 0.05 + i * 0.075, i % 2 ? 0 : 60 + Math.sin(t * 3 + i) * 12, t, 1, 1.2, i);
			if (t > 3 && t < 6.4) roars(c, 0.58, 190, 218, "Dann kommt das Meer eben zum Fest!", "Kunibert Krake", 78);
		} },
		{ say: "Und das Wasser stieg. Erst bis zu den Zehen, dann bis zum Möhrenkuchen.", min: 7, song: () => songFor(301), snd: [[0.4, "swim"], [2, "swim"], [3.8, "swim"], [4.6, "boing"]], draw(c, t) {
			const up = ease(t, 0.3, 5.6) * 62 * FX.k + Math.sin(t * 1.6) * 3, y = FX.g + 14 - up, fl = (x, h) => Math.max(0, (FX.g - y) / FX.k - h); fsky(c, 0, 30, t); fland(c, 0); put(c, 0.1, 0, () => cottage(c, 0, t), 1, 1.6); put(c, 0.93, 0, () => cottage(c, 2, t), 1, 1.5);
			put(c, 0.68, fl(0, 6), () => { c.rotate(Math.sin(t * 2) * 0.06); cake(c, t, 0); }, 1, 1.5); bly(c, 0.64, t, 1, -1, 0, 0.01);
			put(c, 0.4, fl(0, 22), () => { c.rotate(Math.sin(t * 1.8) * 0.08); part(c, "zuber", -26, -20, 26, 6, (p) => { form(p, [-23, -17, 23, -17, 18, 3, 0, 5, -18, 3], "#c98a4b", INK, 2); for (const x of [-10, 0, 10]) path(p, [x, -15, x * 0.8, 3], false), line(p, "#8f5a2a", 1.4); cur(p, [-21, -8, 0, -5, 21, -8], "#8d98b4", 2.6); }, 1.6); }, 1, 1.6); put(c, 0.4, fl(0, 22) + 16, () => FOLK_ART.opa(c, t, {}), 1, 1.35);
			for (let i = 0; i < 3; i++) put(c, 0.2 + i * 0.09 + (i > 1 ? 0.42 : 0), fl(0, 12), () => { drawBly(c, t + i, FCOLS[i], -1); oval(c, 0, -7, 17, 6.4); line(c, INK, 7); oval(c, 0, -7, 17, 6.4); line(c, i % 2 ? "#ffe45c" : "#ff6a7e", 4.4); }, 1, 1.25);
			fwater(c, y, t); if (t > 2.4 && t < 4.4) says(c, 0.4, fl(0, 22) + 94, "Ich habe doch gerade erst gewischt!", "Opa Hase"); else if (t > 4.6) says(c, 0.2, fl(0, 12) + 58, "Rettet den Kuchen!");
		} },
		{ say: "Also Luft anhalten, Lars! Da unten muss jemand etwas klären.", min: 7.4, song: () => songFor(301), snd: [[0.3, "swim"], [2.6, "win"]], draw(c, t) {
			fsky(c, 30, 60 + t * 110, t); fland(c, 30, t * 150); for (let i = 0; i < 6; i++) { const x = ((i * 151 - t * 150) % (FX.W + 160) + FX.W + 160) % (FX.W + 160) - 80; at(c, x, fhill(x, t * 150) + 4, () => drawDecor(c, "reef", ((i * 37) % 10) / 10, t), 1, 1.5 * FX.k); }
			swimmer(c, 0.32 + Math.sin(t * 0.8) * 0.04, FX.g * 0.98 + Math.sin(t * 2) * 10, t, { face: "joy" }); for (const [i, k] of ["seestern", "gold"].entries()) at(c, FX.W * (0.68 + i * 0.13), FX.g * (0.8 + i * 0.1) + Math.sin(t * 3 + i) * 8, () => PET_ART[k](c, { kind: k, x: 0 }, t, 0), -1, 1.5 * FX.k);
			for (let i = 0; i < 9; i++) { const q = (t * 0.5 + i / 9) % 1; oval(c, FX.W * 0.36 + Math.sin(i * 2 + t * 2) * 14, FX.g * 0.62 * (1 - q), 4 + (i % 3) * 2, 4 + (i % 3) * 2); line(c, "rgba(255,255,255,.8)", 2); }
			title(c, t, 2.5, "Teil 4", "Der beleidigte Krake");
		} },
	] },
	{ name: "Ein Platz am Tisch", song: () => songFor(45), scenes: [
		{ say: "Kunibert Krake ließ alle acht Arme hängen. Da kam Rudi angetaucht, mit einem sehr zerknitterten Brief.", min: 7, snd: [[0.8, "blub"], [2.4, "pet"], [4, "talk"]], draw(c, t) {
			fsky(c, 39, 60, t); fland(c, 39); kunibert(c, 0.66, t, { open: 0.08, arm: 0, mood: "sad" }, 1.8); hero(c, 0.17, 0, { t, weapon: 25, armor: 6, sea: true }); const x = mix(-0.1, 0.4, ease(t, 1, 2.8)), y = mix(120, 0, ease(t, 1, 2.8));
			put(c, x, y, () => { drawRunner(c, { kind: "thief", run: t < 2.8 ? t * 9 : 0, st: 0 }, t); helm4(c, 5, -30, 23); }, 1, 1.6); put(c, x + 0.055, y + 26, () => { c.rotate(0.15); letter(c); oval(c, 12, 9, 5, 4, "#ff7ab8"); line(c, INK, 1.4); }, 1, 1);
			if (t > 3.2) says(c, 0.4, 84, "Entschuldigung. Der klebte an meinem Bonbon.", "Rudi Raffzahn");
		} },
		{ say: "„Lieber Kunibert, du sitzt neben mir. Bring Hunger mit. Dein Opa Hase.“", min: 6.6, snd: [[0.6, "chest"], [3, "win"]], draw(c, t) {
			fsky(c, 39, 60, t); fland(c, 39); const j = ease(t, 2.6, 3.4); kunibert(c, 0.6, t, { open: j * 0.7, arm: j * (0.6 + Math.sin(t * 6) * 0.3), mood: j ? "joy" : "sad" }, 1.9, j * Math.abs(Math.sin(t * 6)) * 14); put(c, 0.34, 46 + Math.sin(t * 2) * 4, () => letter(c, 1), 1, 2.6);
			for (let i = 0; i < 7; i++) if (j > 0) { const q = (t * 0.5 + i / 7) % 1; heart(c, FX.W * (0.6 + Math.sin(i * 2.3) * 0.14), FX.g - (90 + q * 110) * FX.k, 9 * (1 - q) * FX.k); }
			if (t < 2.6) says(c, 0.6, 186, "Ich war die ganze Zeit eingeladen?", "Kunibert Krake"); else roars(c, 0.6, 196, 214, "ICH SITZE NEBEN OPA HASE!", "Kunibert Krake", 78);
		} },
		{ say: "Kunibert wurde sehr rosa. Dann zog er den Stöpsel. Dass das Meer einen hat, wusste vorher niemand.", min: 7, song: () => songFor(301), snd: [[1.6, "spring"], [2, "swim"], [3, "swim"], [4, "swim"]], draw(c, t) {
			const k = ease(t, 1.6, 6), y = mix(FX.g * 0.12, FX.g + 34, k); fsky(c, 0, 30, t); fland(c, 0); put(c, 0.1, 0, () => cottage(c, 0, t), 1, 1.6); put(c, 0.92, 0, () => cottage(c, 2, t), 1, 1.5); const pl = ease(t, 1.2, 1.9);
			put(c, 0.42, 0, () => { oval(c, 0, 0, 30, 9, "#1a2a6a"); line(c, INK, 2.4); if (t > 1.6) for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -8 - i * 11, 22 + i * 13, 6 + i * 3.4, 0, -t * 6 + i, -t * 6 + i + 4); line(c, "#fff", 3); } }, 1, 1.2);
			put(c, 0.42, pl * 66, () => { box(c, -17, -9, 34, 12, 4, "#5d6480"); line(c, INK, 2.2); c.beginPath(); c.arc(0, -13, 6, 0, TAU); line(c, INK, 5); c.beginPath(); c.arc(0, -13, 6, 0, TAU); line(c, "#ffc933", 2.6); }, 1, 1.3); kunibert(c, 0.64, t, { open: 0.3, arm: pl, mood: "joy" }, 1.7); fwater(c, y, t, 0.42);
			if (t > 2.4 && t < 6.2) says(c, 0.64, 180, "Den habe ich selbst eingebaut!", "Kunibert Krake");
		} },
		{ say: "Beim Fest wusch er danach ab. Acht Teller auf einmal, und nur einer fiel herunter.", min: 7, song: () => songFor(5), snd: [[1, "coin"], [2.2, "coin"], [4.4, "lid"], [5, "talk"]], draw(c, t) {
			fsky(c, 0, 30, t); fland(c, 0); put(c, 0.07, 0, () => cottage(c, 1, t), 1, 1.4); kunibert(c, 0.5, t, { open: 0.5, arm: 0.5 + Math.sin(t * 5) * 0.3, mood: "joy" }, 1.5);
			for (let i = 0; i < 8; i++) { const a = t * 1.9 + i * 0.785, drop = i === 0 && t > 3.8; if (drop && t > 4.4) { put(c, 0.8, 0, () => { for (const [x, r] of [[-14, 0.2], [-2, -0.3], [11, 0.5]]) { c.save(); c.translate(x, -3); c.rotate(r); shape(c, [-6, 0, 0, -7, 6, 0], "#fff", INK, 1.6); c.restore(); } }, 1, 1.3); continue; } const u = drop ? (t - 3.8) / 0.6 : 0, x = mix(0.5 + Math.cos(a) * 0.23, 0.8, u), y = mix(130 + Math.sin(a) * 62, 0, u * u); put(c, x, y, () => { c.rotate(a * 1.4); ball(c, 0, 0, 15, 13, "#ffffff", INK, 2); oval(c, 0, 0, 9, 7.6, "#dfe8ff"); }, 1, 1.1); }
			for (let i = 0; i < 3; i++) bly(c, [0.2, 0.28, 0.93][i], t, i, 1, 22, 1.25); hero(c, 0.8 + 0.06, 0, { t, weapon: -1, armor: 6, face: t > 4.2 ? "fear" : "joy" }, -1, 1.7); if (t > 4.8) says(c, 0.5, 160, "Hoppla. Der war schon vorher kaputt.", "Kunibert Krake");
		} },
		{ say: "Und an jedem Platz lag eine Einladung für das nächste Fest. Rudi durfte sie nicht austragen.", min: 9.4, song: () => songFor(9), snd: [[0.5, "win"], [3, "win"]], draw(c, t) {
			fsky(c, 0, 0, t); fland(c, 0); for (const [i, x] of [0.04, 0.96].entries()) put(c, x, 0, () => cottage(c, i + 2, t), 1, 1.3);
			for (let i = 0; i < 44; i++) { const x = (i * 71.3 + Math.sin(t + i) * 14) % FX.W, y = ((t * 60 + i * 47) % (FX.g + 20)); c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillStyle = ["#ff5a8a", "#ffe45c", "#7a5cff", "#5fdcae"][i % 4]; c.fillRect(-4, -2.5, 8, 5); c.restore(); }
			const hop = (i, h = 18) => (calm.matches ? 0 : Math.abs(Math.sin(t * 5 + i)) * h), s = FX.H > FX.W ? 0.78 : 1;
			kunibert(c, 0.7, t, { open: 0.5, arm: 0.6 + Math.sin(t * 4) * 0.3, mood: "joy" }, 1.35 * s); put(c, 0.13, 0, () => FOLK_ART.zorni(c, t, {}), 1, 1.3 * s); thief(c, 0.25, hop(5), {}, t, 1, 1.35 * s); put(c, 0.35, hop(1), () => FOLK_ART.nele(c, t, {}), 1, 1.35 * s);
			hero(c, 0.46, hop(3, 10), { t, weapon: -1, armor: 6, face: "joy" }, 1, 1.75 * s); put(c, 0.55, hop(2, 8), () => FOLK_ART.opa(c, t, {}), 1, 1.35 * s); put(c, 0.84, 0, () => cake(c, t), 1, 1.3 * s); bly(c, 0.93, t, 1, 1, 24, 1.2 * s); bly(c, 0.19, t, 2, 1, 20, 1.05 * s);
			title(c, t, 2.8, "Ende", "Diesmal wirklich!");
		} },
	] },
);
