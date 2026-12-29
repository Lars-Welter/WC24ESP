"use strict";
// Little films: the beginning, after levels 100, 200 and 300, and a short trip before every
// new world. Everything is drawn with the figures of the game, there are no video files.
// A scene: say (the line below the picture), min (seconds), snd ([second, sound]), draw(c, t).

let FILM = null; // { scenes, i, t, done, song, id, bar, stop }
let FX = { W: 700, H: 400, g: 280, k: 1, top: 8 }; // picture: width, height, ground, size of the figures, upper edge

const ease = (t, a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const FCOLS = ["#2d9bff", "#4a7dff", "#28c3f0", "#6f8bff"];
const fhill = (x, cam = 0) => FX.g + Math.sin((x + cam) / 95) * 6;

// Pieces of scenery ---------------------------------------------------------------

const fsky = (c, w, cam, t, fire = 0) => drawBackdrop(c, w, cam, FX.W, FX.g + 70, t, fire);
function fland(c, w, cam = 0) {
	const { W, H } = FX;
	meadow(c, w, -20, W + 20, (x) => fhill(x, cam), H + 20, cam);
}
const fdark = (c, a, col = "6,8,40") => { if (a > 0) { c.fillStyle = `rgba(${col},${a})`; c.fillRect(-30, -30, FX.W + 60, FX.H + 60); } };
// x from 0 to 1, y above the ground
const put = (c, x, y, fn, flip = 1, s = 1) => at(c, x * FX.W, fhill(x * FX.W) + 2 - y * FX.k, fn, flip, s * FX.k);
const bly = (c, x, t, i = 0, mood = 1, hop = 0, s = 1) => put(c, x, hop ? Math.abs(Math.sin(t * 5 + i * 1.4)) * hop : 0, () => drawBly(c, t + i, FCOLS[i % 4], mood), 1, s);
const hero = (c, x, y, o, flip = 1, s = 1.9) => put(c, x, y, () => drawLars(c, { t: 0, run: 0, weapon: 0, armor: 0, fit: 0, swing: -1, ...o }), flip, s);
// Somebody talks. ax, ay: top of the head. The balloon stands above it, or beside it if there is
// no room above or if side says so (-1 left, 1 right). w: half as wide as the head
function sayAt(c, ax, ay, s, name = "", side = 0, w = 30) {
	const q = FX.still ? 1.5 : clamp(FX.k, 0.86, 1.25), k = FX.k, b = balloon(c, s, name), h = b.h * q, wd = b.wd * q, top = FX.top + 4; let bx, by, tx = ax, ty = ay;
	if (!side && ay - h - 12 * q < top) side = ax > FX.W / 2 ? -1 : 1;
	if (side) { tx = ax + side * w * k; ty = ay + w * 0.8 * k; bx = side < 0 ? tx - 15 * q - wd : tx + 15 * q; by = Math.max(top, ty - h * 0.75); } else { bx = ax - wd / 2; by = ay - h - 12 * q; }
	bx = clamp(bx, 8, FX.W - wd - 8); c.save(); c.scale(q, q); drawBalloon(c, b, bx / q, by / q, tx / q, ty / q); c.restore();
}
const says = (c, x, y, s, name = "", side = 0, w = 30) => sayAt(c, x * FX.W, fhill(x * FX.W) - y * FX.k, s, name, side, w);
// Big ones talk to the side, on upright pictures there is more room above them
const roars = (c, x, y, top, s, name, w) => (FX.H > FX.W ? says(c, x, top, s, name) : says(c, x, y, s, name, -1, w));
const noSun = (fn) => { drawBackdrop.noSun = true; fn(); drawBackdrop.noSun = false; };
const fshake = (c, a) => { if (!calm.matches && a > 0) { const { W, H } = FX; c.translate(W / 2 + (Math.random() - 0.5) * a, H / 2 + (Math.random() - 0.5) * a); c.scale(1.04, 1.04); c.translate(-W / 2, -H / 2); } };
const thief = (c, x, y, o, t, flip = 1, s = 1.7) => put(c, x, y, () => drawRunner(c, { kind: "thief", ...o }, t), flip, s);
function sunAt(c, x, y, r, t) {
	c.save(); c.translate(x, y); c.scale(r / 40, r / 40); halo(c, "filmsonne", 0, 0, 84, "255,240,150");
	c.save(); c.rotate(t * 0.4); part(c, "strahlenkranz", -58, -58, 58, 58, (p) => { for (let i = 0; i < 12; i++) { p.rotate(TAU / 12); form(p, [-8, -38, -5, -50, 0, i % 2 ? -50 : -56, 5, -50, 8, -38, 0, -36, -8, -38], i % 2 ? "#ffb52a" : "#ffc933", "#e59a10", 1.4); } }, 0); c.restore();
	part(c, "sonnenball", -43, -43, 43, 43, (p) => { oval(p, 0, 0, 40, 40, rad(p, -12, -14, 58, "#fff6b0", "#ffe45c", "#ffbe3a")); line(p, "#e59a10", 2.8); for (const k of [-1, 1]) oval(p, k * 23, 9, 7, 5, "rgba(255,130,90,.45)"); cur(p, [-28, -16, -20, -30, -6, -32], "rgba(255,255,255,.8)", 4); }, 0); c.restore();
}
function sunFace(c, x, y, r, sad) {
	for (const k of [-1, 1]) { oval(c, x + k * r * 0.35, y - r * 0.1, r * 0.11, r * 0.17, INK); oval(c, x + k * r * 0.35 - r * 0.03, y - r * 0.17, r * 0.045, r * 0.055, "#fff"); if (sad) cur(c, [x + k * r * 0.22, y - r * 0.38, x + k * r * 0.36, y - r * 0.4, x + k * r * 0.5, y - r * 0.28], INK, r * 0.05); }
	c.beginPath(); if (sad) c.arc(x, y + r * 0.5, r * 0.22, 3.5, 5.9); else c.arc(x, y + r * 0.15, r * 0.3, 0.3, 2.8); line(c, INK, Math.max(1.4, r * 0.06)); if (sad) form(c, [x + r * 0.42, y + r * 0.1, x + r * 0.32, y + r * 0.3, x + r * 0.42, y + r * 0.34, x + r * 0.52, y + r * 0.3, x + r * 0.42, y + r * 0.1], "#8fd2ff", INK, 1);
}
function cake(c, t, wob = 0) {
	c.save(); c.rotate(Math.sin(t * 30) * 0.05 * wob); part(c, "torte", -44, -70, 44, 5, (p) => {
		form(p, [-40, 1, -40, -4, 0, -4, 40, -4, 40, 1, 0, 6, -40, 1], "#dfe8ff", INK, 1.6);
		for (const [w, y, h] of [[34, -2, 20], [22, -22, 18]]) { box(p, -w, y - h, w * 2, h, 5, "#e8954a"); line(p, INK, 1.8); for (let x = -w + 6; x < w - 3; x += 7) oval(p, x, y - 5 - (x % 3), 1.1, 0.9, "#b96a28"); path(p, [-w + 2, y - h / 2 + 1, w - 2, y - h / 2 + 1], false); line(p, "#fff6e6", 2.6); p.beginPath(); p.moveTo(-w - 1, y - h - 3); p.lineTo(w + 1, y - h - 3); const n = Math.round(w / 5.6), s = (w * 2 + 2) / n; for (let i = 0; i < n; i++) p.quadraticCurveTo(w + 1 - (i + 0.5) * s, y - h + 13 - (i % 2) * 4, w + 1 - (i + 1) * s, y - h + 3); p.closePath(); p.fillStyle = "#fff6e6"; p.fill(); line(p, INK, 1.5); for (let i = 0; i < n * 2; i++) box(p, -w + 3 + i * s * 0.5, y - h - 1 + (i % 2) * 2, 3, 1.4, 0.6, ["#ff7aa8", "#4fc4ff", "#7de08a", "#ffd84a"][i % 4]); }
		for (const x of [-12, 0, 12]) { for (const k of [-3, 0, 3]) { path(p, [x, -57, x + k * 1.3, -66 + Math.abs(k)], false); line(p, "#3fae52", 2); } form(p, [x - 4.4, -57, x, -60, x + 4.4, -57, x + 3, -48, x, -42, x - 3, -48, x - 4.4, -57], "#ff8a2a", INK, 1.3); path(p, [x - 2.6, -54, x + 1, -53.4], false); line(p, "#d9661a", 1); }
	}, 2.4); c.restore();
}
function bush(c) { part(c, "filmbusch", -48, -50, 48, 6, (p) => { leaves(p, [[-22, -12, 17], [20, -12, 18], [0, -22, 22], [0, -8, 18]], "#2f9e6a", 5); for (const [x, y] of [[-20, -20], [14, -28], [26, -9], [-4, -10]]) ball(p, x, y, 2.8, 2.8, "#ff5a6a", INK, 0.9); }); }
// Grandpa's kitchen chair. Its fourth leg is now a sword.
function chair(c, legs) {
	part(c, "stuhl" + legs, -24, -61, 22, 3, (p) => { for (const [i, x] of [-13, 11, -7].entries()) if (i < legs) { box(p, x - 2, -20, 5, 20, 1, "#a86a34"); line(p, INK, 1.5); box(p, x - 2.6, -11, 6.2, 3, 1, "#c98a4b"); line(p, INK, 0.9); } box(p, -17, -25, 34, 7, 3, "#c98a4b"); line(p, INK, 1.7); cur(p, [-12, -22, 0, -20.6, 13, -22], "#8f5a2a", 1.1); box(p, -18, -56, 6, 33, 2, "#c98a4b"); line(p, INK, 1.6); for (const y of [-48, -38, -30]) cur(p, [-16.4, y, -14.6, y + 3, -16.2, y + 6], "#8f5a2a", 1); box(p, -20, -57, 10, 9, 3, "#a86a34"); line(p, INK, 1.5); heart(p, -15, -53, 2.4); box(p, -14, -29, 29, 5, 2.4, "#ff8aa8"); line(p, INK, 1.3); }, 2);
}
function lamp(c, t) { const k = 1 + Math.sin(t * 2) * 0.07; c.save(); c.translate(0, -14); c.scale(k, k); halo(c, "nachtlicht", 0, 0, 40, "255,240,150"); c.restore(); part(c, "nachtlicht", -15, -29, 15, 4, (p) => { box(p, -7, -3, 14, 4, 2, "#8f5a2a"); line(p, INK, 1.4); star(p, 0, -14, 11.4, "#ffe45c"); line(p, INK, 1.6); for (const x of [-2.6, 2.6]) oval(p, x, -14.6, 1, 1.4, INK); cur(p, [-2, -11.4, 0, -9.8, 2, -11.4], INK, 1.1); for (const x of [-4.8, 4.8]) oval(p, x, -12, 1.2, 0.9, "#ff9a6a"); }, 1.6); }
// Stands on 0, points up. who: "lars", "rudi" or none
function rocket(c, t, fire, who, col = "#ff5a4a") {
	if (fire) at(c, 0, -8, () => { c.rotate(Math.PI); flameBody(c, 26 + Math.sin(t * 40) * 3, 44 * fire + Math.sin(t * 31) * 5, t * 2.4, FIRE); });
	part(c, "rakete" + col, -44, -118, 44, 6, (p) => {
		for (const s of [-1, 1]) { form(p, [s * 17, -44, s * 40, -30, s * 35, 1, s * 26, -8, s * 15, -11, s * 14, -30, s * 17, -44], col, INK, 2.2); cur(p, [s * 22, -36, s * 32, -24, s * 32, -8], lt(col, 0.4), 1.8); } box(p, -13, -12, 26, 9, 3, "#5d6ea8"); line(p, INK, 2); for (const x of [-7, 0, 7]) { path(p, [x, -10, x, -5], false); line(p, "#2a3358", 1.5); }
		const o = () => { p.beginPath(); p.moveTo(-20, -10); p.quadraticCurveTo(-32, -68, 0, -112); p.quadraticCurveTo(32, -68, 20, -10); p.closePath(); }; o(); p.fillStyle = "#f4f7ff"; p.fill();
		clipTo(p, o, () => { p.fillStyle = col; p.fillRect(-30, -120, 60, 34); p.fillRect(-30, -20, 60, 5); p.fillStyle = dk(col, 0.3); p.fillRect(-30, -87, 60, 2); for (const y of [-36, -76]) cur(p, [-28, y, 0, y + 5, 28, y], "#b9c5de", 1.4); for (let i = -2; i < 3; i++) { oval(p, i * 9, -31 + Math.abs(i) * -0.8, 1.2, 1.2, "#8f9ec4"); oval(p, i * 9, -81 + Math.abs(i) * -0.8, 1.1, 1.1, "#8f9ec4"); } }); o(); line(p, INK, 2.4); ball(p, 0, -26, 3.2, 3.2, "#ffc933", INK, 1.4); ball(p, 0, -112, 3, 3, "#ffc933", INK, 1.4);
	}, 3);
	c.save(); c.beginPath(); c.arc(0, -56, 14.5, 0, 7); c.fillStyle = "#8fd2ff"; c.fill(); c.clip();
	if (who === "lars") at(c, -1, -14, () => drawLars(c, { t, run: 0, weapon: -1, armor: 0, fit: 0, swing: -1, face: fire ? "joy" : "" }), 1, 1.02); else if (who === "rudi") at(c, -4, -31, () => drawRunner(c, { kind: "thief" }, t), 1, 0.95);
	c.restore(); c.beginPath(); c.arc(0, -56, 14.5, 0, 7); line(c, INK, 5.4); c.beginPath(); c.arc(0, -56, 14.5, 0, 7); line(c, "#ffc933", 2.8); c.beginPath(); c.arc(0, -56, 10, 3.5, 4.6); line(c, "rgba(255,255,255,.8)", 2.4);
}
function smoke(c, x, y, t, n = 7, r = 20, col = "255,255,255") { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1, q = r * (0.35 + k * 0.7), a = x + Math.sin(i * 2.4) * (r * 0.6 + k * r * 2.4), b = y - k * r * 0.9; oval(c, a, b, q, q, `rgba(${col},${0.75 * (1 - k)})`); if (FINE) oval(c, a - q * 0.28, b - q * 0.3, q * 0.5, q * 0.42, `rgba(255,255,255,${0.4 * (1 - k)})`); } }
function keepUp(c, kind, h) { // three buildings of the demon king
	const st = ["#5a3a78", "#6d4a55", "#3f3a6e"][kind], dark = "#22143a", win = (p, x, y) => { oval(p, x, y - 5, 8, 10, "rgba(255,170,60,.25)"); farWin(p, x, y, 8, 14, "#ffb03a"); path(p, [x, y - 13, x, y], false); line(p, dark, 1.2); }, bricks = (p, x, y, w, k) => { for (let i = 0; i < k; i++) { const a = x + 4 + rnd(i + x) * (w - 14), b = y + 6 + rnd(i * 3 + x) * -y * 0.9; box(p, a, b, 9, 5, 1, i % 2 ? lt(st, 0.13) : dk(st, 0.2)); } };
	part(c, "burg" + kind, -76, -150, 76, 6, (p) => {
		const gate = (w, y) => { form(p, [-w - 4, 1, -w - 4, -y * 0.7, 0, -y - 6, w + 4, -y * 0.7, w + 4, 1], "#8a6aa0", dark, 1.8); form(p, [-w, 1, -w, -y * 0.7, 0, -y, w, -y * 0.7, w, 1], "#1a0d26"); for (const x of [-w / 2, 0, w / 2]) { path(p, [x, 0, x, -y * 0.8], false); line(p, "#5a4a78", 1.6); } };
		if (kind === 1) { for (let i = 0; i < 4; i++) { const col = i % 2 ? "#7d5660" : st, x = -60 + i * 13, y = -26 - i * 24, w = 120 - i * 26; box(p, x, y, w, 27, 3, col); line(p, dark, 2.2); for (let k = 0; k < w / 15 - 1; k++) { box(p, x + 5 + k * 15, y + 7, 9, 6, 1, dk(col, 0.2)); oval(p, x + 9 + k * 15, y + 18, 2, 2, "#ffb03a"); } } gate(11, 28); for (const k of [-1, 1]) campfire(p, k * 34); return; }
		if (kind === 2) { form(p, [-70, 1, -66, -44, -40, -68, -22, -86, -8, -84, 20, -88, 38, -66, 62, -44, 70, 1], st, dark, 2.4); for (let i = 0; i < 9; i++) stone(p, -46 + rnd(i) * 92, -12 - rnd(i + 5) * 46, 5 + rnd(i + 9) * 5, i % 2 ? lt(st, 0.13) : dk(st, 0.16), i, null); form(p, [-26, 1, -25, -34, 0, -50, 25, -34, 26, 1], "#150a24", dark, 2); fangs(p, [-12, -38, -4, -42, 5, -42, 13, -38], 2.2, dark); for (const s of [-1, 1]) { oval(p, s * 8, -24, 5.4, 6.4, "rgba(255,216,74,.3)"); oval(p, s * 8, -24, 3.4, 4.4, "#ffd84a"); oval(p, s * 7.4, -23.4, 1.2, 2.6, dark); } return; }
		for (const [x, w, y] of [[-52, 28, 96], [24, 28, 84], [-24, 48, 124]]) { box(p, x, -y, w, y + 1, 2, st); line(p, dark, 2.2); bricks(p, x, -y, w, 7); for (let i = 0; i < 3; i++) { box(p, x - 2 + (i * (w - 5)) / 2, -y - 9, 9, 11, 1, lt(st, 0.1)); line(p, dark, 1.8); } win(p, x + w / 2, -y + 36); }
		farFlag(p, 0, -130, "#d92a4a"); gate(12, 34);
	}, 3);
}
// Big letters that always fit
function bigText(c, s, y, size, col = "#fff") {
	c.save(); c.textAlign = "center"; c.lineJoin = "round"; c.font = `${size}px 'Titan One', 'Arial Black', sans-serif`;
	const k = Math.min(1, (FX.W - 44) / c.measureText(s).width); c.translate(FX.W / 2, y); c.scale(k, k);
	c.lineWidth = size * 0.24; c.strokeStyle = INK; c.strokeText(s, 0, 3); c.fillStyle = col; c.fillText(s, 0, 0); c.restore();
}
const pop = (t, a) => { const k = clamp((t - a) / 0.45, 0, 1); return k === 0 ? 0 : 1 + Math.sin(k * Math.PI) * 0.18 - (1 - k) * (1 - k); };
function title(c, t, from, top, below) {
	const k = pop(t, from); if (k <= 0) return;
	const { W, H } = FX, y = H * (H > W ? 0.22 : 0.21), s = H > W ? 58 : Math.min(74, H * 0.145);
	c.save(); c.translate(W / 2, y); c.scale(k, k); c.translate(-W / 2, -y); bigText(c, top, y, s); if (below) bigText(c, below, y + s * 0.8, s * 0.48, "#ffe45c"); c.restore();
}
const foe = (c, type, x, y, t, dir = 1, s = 1.4, id = 0) => put(c, x, y, () => drawEnemy(c, { type, dir, id, t, ground: true, h: 26, w: 26, hp: 1, max: 1 }, t), 1, s);
const stars2 = (c, t, n = 60) => { for (let i = 0; i < n; i++) { const x = (i * 193.7) % FX.W, y = (i * 97.3) % (FX.g * 0.95), a = 0.45 + 0.4 * Math.sin(t * 2 + i); oval(c, x, y, 1 + (i % 3) * 0.5, 1 + (i % 3) * 0.5, `rgba(255,255,255,${a})`); } };
const moonAt = (c) => { const x = FX.W * 0.78, y = (FX.g + 70) * 0.2, r = Math.min(46, FX.g * 0.13); oval(c, x, y, r * 1.5, r * 1.5, "rgba(220,230,255,.14)"); oval(c, x, y, r, r, "#e6ebff"); oval(c, x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.2, "#c7cfee"); oval(c, x + r * 0.3, y + r * 0.35, r * 0.14, r * 0.14, "#c7cfee"); return [x, y, r]; };

// The four big films --------------------------------------------------------------

const FILMS = [
	{ name: "Wie alles begann", song: () => songFor(1), scenes: [
		{ say: "Im Land der Blue Blys war jeder Tag blau, friedlich und ein bisschen krümelig.", min: 6, snd: [[1, "talk"], [3, "pet"]], draw(c, t) {
			fsky(c, 0, 40 + t * 5, t); fland(c, 0);
			for (const [i, x] of [0.1, 0.36, 0.9].entries()) put(c, x, 0, () => cottage(c, i, t), 1, 1.25);
			for (let i = 0; i < 8; i++) put(c, 0.03 + i * 0.13, -4, () => drawDecor(c, "flower", ((i * 37) % 10) / 10, t), 1, 1.2);
			put(c, 0.6, 0, () => cake(c, t), 1, 1.3);
			bly(c, 0.22, t, 0, 1, 22, 1.4); bly(c, 0.48, t, 1, 1, 0, 1.4); bly(c, 0.73, t, 2, 1, 14, 1.3); bly(c, 0.82, t, 3, 1, 26, 1.1);
			if (t > 2.4 && t < 5.4) says(c, 0.48, 62, "Noch ein Stück?");
		} },
		{ say: "Bis eines Morgens der Himmel brannte.", min: 4.6, song: () => songFor(100, true), snd: [[0.6, "boom"], [1.5, "boom"], [2.4, "boom"], [3.3, "stomp"]], draw(c, t) {
			fshake(c, 7 * ease(t, 0.5, 1)); fsky(c, 0, 60, t, 0.5 * ease(t, 0, 2.5)); fland(c, 0);
			put(c, 0.1, 0, () => cottage(c, 0, t), 1, 1.25); put(c, 0.6, 0, () => cake(c, t, 1), 1, 1.3);
			for (let i = 0; i < 9; i++) { const k = (t * 0.75 + i * 0.37) % 1.25, x = (0.08 + ((i * 0.29) % 0.95)) * FX.W + (1 - k) * 90, y = k * FX.g; if (k < 1) at(c, x, y, () => { c.rotate(0.35); flameBody(c, 22, 46, t * 2 + i, FIRE); }, 1, FX.k); else smoke(c, (0.08 + ((i * 0.29) % 0.95)) * FX.W, FX.g, (k - 1) * 3, 4, 13, "255,190,90"); }
			bly(c, 0.24, t * 2, 0, -1, 30, 1.4); bly(c, 0.46, t * 2, 1, -1, 34, 1.4); bly(c, 0.8, t * 2, 2, -1, 28, 1.3);
		} },
		{ say: "Flamm Grudo, das große Feuermonster, wollte alles für sich: die Wiesen, die Wälder und vor allem den Möhrenkuchen.", min: 7, snd: [[0.8, "stomp"], [1.5, "stomp"], [2.2, "stomp"], [4.2, "boom"]], draw(c, t) {
			const up = ease(t, 0.3, 2.6); fshake(c, t < 2.6 ? 6 : 0); fsky(c, 0, 80, t, 0.45);
			for (let i = 0; i < 6; i++) pillar(c, FX.W * (0.42 + i * 0.11), FX.g + 14, (90 + (i % 3) * 50) * FX.k, t + i, HOT);
			at(c, FX.W * 0.68, FX.g + 8 + (1 - up) * 300 * FX.k, () => drawMonster(c, 9, t, { dir: -1, open: 0.4 + Math.abs(Math.sin(t * 7)) * 0.6 * ease(t, 3, 3.4), arm: 0.3 + Math.sin(t * 2) * 0.25 }), 1, 2.35 * FX.k);
			fland(c, 0);
			const away = ease(t, 2.6, 5) * 0.4; for (let i = 0; i < 3; i++) bly(c, 0.3 - i * 0.09 - away, t * 2, i, -1, 30, 1.4);
			const lift = ease(t, 4, 5.4); put(c, mix(0.44, 0.62, lift), lift * 112, () => cake(c, t, 1 - lift), 1, 1.2);
			if (t > 3.2 && t < 6.6) roars(c, 0.68, 170, 190, "MEINS! Sogar die Krümel!", "Flamm Grudo", 92);
		} },
		{ say: "Seine Monster sperrten die Blue Blys in Käfige. Einen nach dem anderen.", min: 6, snd: [[0.6, "lid"], [1.9, "lid"], [3.2, "lid"], [4.5, "lid"]], draw(c, t) {
			fsky(c, 0, 120 + t * 30, t, 0.32); fland(c, 0);
			for (let i = 0; i < 4; i++) { const x = -0.2 + t * 0.19 - i * 0.3 + 0.35; put(c, x, 27 + Math.abs(Math.sin(t * 8 + i)) * 4, () => drawCage(c, false, t + i), 1, 1.15); foe(c, i % 2 ? "frog" : "glut", x - 0.03, 0, t, 1, 1.3, i); foe(c, "glut", x + 0.05, 0, t + 0.4, 1, 1.3, i + 7); }
			if (t > 2 && t < 5.4) says(c, t * 0.19 - 0.15, 124, "Gibt es hier wenigstens WLAN?");
		} },
		{ say: "Nur einer hatte alles verschlafen: Lars. Opa Hase drückte ihm ein Schwert in die Hand. Es war vorher ein Stuhlbein.", min: 8, song: () => songFor(3), snd: [[1.4, "pet"], [3.2, "chest"], [5.4, "lid"]], draw(c, t) {
			fsky(c, 0, 200, t, 0.12); fland(c, 0); put(c, 0.14, 0, () => cottage(c, 0, t), 1, 1.7);
			const fall = ease(t, 5.2, 5.6); put(c, 0.42, 0, () => { c.rotate(fall * 1.45); chair(c, 2); }, 1, 1.5);
			put(c, 0.55, 0, () => FOLK_ART.opa(c, t, {}), 1, 1.7);
			const has = t > 3.2; hero(c, 0.76, 0, { t, weapon: has ? 0 : -1, swing: has && t < 3.7 ? (t - 3.2) * 2 : -1 }, -1, 1.9);
			if (!has) put(c, 0.63, 32 + ease(t, 2.2, 3.1) * 10, () => { c.rotate(0.9); drawWeapon(c, 0); }, 1, 1.5);
			if (t < 2.8) says(c, 0.76, 108, "Ist schon Mittwoch?", "Lars"); else if (t > 3.4 && t < 5.3) says(c, 0.55, 82, "Pass gut darauf auf. Ich sitze sonst so gern.", "Opa Hase"); else if (t > 5.7) says(c, 0.55, 82, "Egal. Stehen ist gesund.", "Opa Hase");
		} },
		{ say: "Hundert Level, zehn Bosse und ein sehr wütendes Feuer warten. Also los, Lars!", min: 7, snd: [[0.3, "swing"], [3, "win"]], draw(c, t) {
			fsky(c, 0, 300 + t * 160, t, 0.1); fland(c, 0, t * 210);
			for (let i = 0; i < 8; i++) { const x = ((i * 137 - t * 210) % (FX.W + 160) + FX.W + 160) % (FX.W + 160) - 80; at(c, x, fhill(x, t * 210) + 4, () => drawDecor(c, "flower", ((i * 37) % 10) / 10, t), 1, 1.3 * FX.k); }
			const x = 0.34 + Math.sin(t) * 0.03; at(c, x * FX.W, fhill(x * FX.W, t * 210) + 2, () => drawLars(c, { t, run: t * 13, weapon: 0, armor: 0, fit: 0, swing: t % 2 < 0.4 ? (t % 2) * 2.5 : -1 }), 1, 1.9 * FX.k);
			for (let i = 0; i < 5; i++) drawCoin(c, FX.W * (0.55 + i * 0.09), FX.g - 40 * FX.k - Math.sin(t * 3 + i) * 5, t);
			title(c, t, 2.8, "Blue World", "Teil 1: Das große Feuer");
		} },
	] },
	{ name: "Der König der Dämonen", song: () => songFor(5), scenes: [
		{ say: "Flamm Grudo war gelöscht. Übrig blieben ein Häufchen Asche und ein bisschen Dampf.", min: 6.4, snd: [[0.6, "orb"], [1.6, "orb"], [2.6, "orb"], [4, "pet"]], draw(c, t) {
			const k = 1 - ease(t, 0.8, 3.8); fsky(c, 9, 60, t); fland(c, 9);
			for (let i = 0; i < 26; i++) { const q = (t * 1.5 + i * 0.137) % 1, x = FX.W * (0.42 + ((i * 0.37) % 1) * 0.36); if (t < 4) { path(c, [x, q * FX.g - 14, x - 3, q * FX.g], false); line(c, "#8fe0ff", 3); } }
			if (k > 0.04) at(c, FX.W * 0.6, FX.g + 6, () => drawMonster(c, 9, t, { dir: -1, open: 0.3, arm: 0.1 + k * 0.5 }), 1, Math.max(0.3, 2.8 * k) * FX.k);
			else { put(c, 0.6, -2, () => { oval(c, 0, -2, 34, 9, "#6d6a80"); line(c, INK, 1.8); oval(c, -4, -9, 20, 8, "#8a879c"); line(c, INK, 1.6); path(c, [-12, -14, -15, -28, -7, -21, 0, -32, 7, -21, 15, -28, 12, -14]); c.fillStyle = "#ffc933"; c.fill(); line(c, "#5a2a0a", 1.8); }, 1, 1.4); }
			smoke(c, FX.W * 0.6, FX.g - 14, t, 9, 20 + k * 20);
			hero(c, 0.26, 0, { t, weapon: 9, armor: 2 });
			if (t > 4.2) says(c, 0.6, 50, "Pfffft.", "Flamm Grudo");
		} },
		{ say: "Die Blue Blys feierten drei Tage lang. Es gab Möhrenkuchen für alle und zum Frühstück noch einmal.", min: 6.4, song: () => songFor(9), snd: [[0.4, "win"], [3.4, "boing"]], draw(c, t) {
			fsky(c, 0, 30, t); fland(c, 0); for (const [i, x] of [0.06, 0.93].entries()) put(c, x, 0, () => cottage(c, i * 2, t), 1, 1.3);
			c.beginPath(); c.moveTo(0, FX.g * 0.34); c.quadraticCurveTo(FX.W / 2, FX.g * 0.56, FX.W, FX.g * 0.34); line(c, INK, 2); for (let i = 1; i < 14; i++) { const u = i / 14, x = u * FX.W, y = FX.g * (0.34 + 0.44 * u * (1 - u)); path(c, [x - 9, y, x + 9, y, x, y + 18]); c.fillStyle = ["#ff5a8a", "#ffe45c", "#7a5cff", "#5fdcae"][i % 4]; c.fill(); line(c, INK, 1.4); }
			for (let i = 0; i < 6; i++) bly(c, [0.15, 0.25, 0.35, 0.66, 0.76, 0.86][i], t, i, 1, 28, 1.35 - (i % 3) * 0.12);
			put(c, 0.5, 0, () => cake(c, t), 1, 1.7); hero(c, 0.575, Math.abs(Math.sin(t * 5)) * 10, { t, weapon: -1, armor: 2 }, -1, 1.8); put(c, 0.42, 0, () => FOLK_ART.opa(c, t, {}), 1, 1.5);
		} },
		{ say: "Doch am dritten Abend wurde der Mond dunkel.", min: 5, song: () => songFor(141), snd: [[1.6, "stomp"], [2.8, "stomp"], [4, "stomp"]], draw(c, t) {
			fshake(c, [1.6, 2.8, 4].some((a) => t > a && t < a + 0.25) ? 8 : 0); fsky(c, 0, 30, t); fdark(c, 0.62); stars2(c, t, 40);
			const [mx, my, r] = moonAt(c), s = ease(t, 0.8, 3); oval(c, mx + (1 - s) * r * 2.4, my, r * 1.06, r * 1.06, "#160d38"); if (s > 0.95) for (const k of [-1, 1]) { c.save(); c.translate(mx + k * r * 0.4, my); c.rotate(k * 0.35); oval(c, 0, 0, r * 0.24, r * (t % 2.2 < 0.12 ? 0.02 : 0.13), "#ffb03a"); c.restore(); }
			fland(c, 0); put(c, 0.5, 0, () => cake(c, t, 1), 1, 1.7); for (let i = 0; i < 4; i++) bly(c, [0.14, 0.26, 0.36, 0.84][i], t, i, -1, 0, 1.35); hero(c, 0.65, 0, { t, weapon: -1, armor: 2 }, 1, 1.8); fdark(c, 0.3);
			if (t > 3.2) says(c, 0.36, 60, "War das mein Bauch?");
		} },
		{ say: "Zornak, der König der Dämonen, war gekommen. Noch größer, noch böser und leider ohne Einladung.", min: 7, song: () => songFor(200, true), snd: [[0.7, "boom"], [2.6, "boom"]], draw(c, t) {
			const y = ease(t, 0, 0.7); fshake(c, t > 0.65 && t < 1.4 ? 14 : 0); fsky(c, 19, 30, t); fland(c, 19);
			at(c, FX.W * 0.66, FX.g + 8 - (1 - y) * FX.H, () => drawMonster(c, 19, t, { dir: -1, open: 0.3 + Math.abs(Math.sin(t * 6)) * 0.5 * ease(t, 2.4, 2.8), arm: 0.4 + Math.sin(t * 1.6) * 0.3 }), 1, 2 * FX.k);
			if (t > 0.7 && t < 2.6) smoke(c, FX.W * 0.66, FX.g, t - 0.7, 12, 40, "190,150,220");
			hero(c, 0.2, 0, { t, weapon: 9, armor: 2 }); bly(c, 0.1, t * 2, 0, -1, 10, 1.3); bly(c, 0.05, t * 2, 1, -1, 14, 1.1);
			if (t > 2.6 && t < 6.6) roars(c, 0.66, 170, 204, "Ich bin Zornak! Wo ist hier das Kuchenbüfett?", "Dämonenkönig Zornak", 64);
		} },
		{ say: "Er baute Tempel, Höhlen und Burgen, und überall stellte er seine Dämonen als Wachen auf.", min: 6.6, snd: [[0.5, "stomp"], [1.7, "stomp"], [2.9, "stomp"]], draw(c, t) {
			fshake(c, t < 3.6 ? 5 : 0); fsky(c, 18, 90, t); [[0.18, 2, 0.4], [0.5, 0, 1.6], [0.82, 1, 2.8]].forEach(([x, k, a]) => { const u = 1 - ease(t, a, a + 1.1); put(c, x, -u * 190, () => keepUp(c, k), 1, 1.25); if (u > 0 && u < 1) smoke(c, x * FX.W, FX.g, t, 8, 26, "200,170,190"); }); fland(c, 18);
			["shield", "imp", "lancer", "imp", "archer", "shield", "golem"].forEach((k, i) => { const x = -0.15 + ease(t, 2.2 + i * 0.25, 5 + i * 0.25) * (1.02 - i * 0.125); if (x > -0.12) foe(c, k, x, Math.abs(Math.sin(t * 7 + i)) * 4, t, 1, 1.35, i); });
			if (t > 4.4) says(c, -0.15 + ease(t, 2.7, 5.5) * 0.77, 66, "Gibt es hier eine Kantine?");
		} },
		{ say: "Lars packte sein Schwert und ein Pausenbrot ein. Das Land der Hasen brauchte ihn noch einmal.", min: 7.4, song: () => songFor(101), snd: [[0.4, "spring"], [2.8, "win"]], draw(c, t) {
			const v = t * 230; fsky(c, 10, 100 + t * 150, t); fland(c, 10, v);
			const x = FX.W * 0.36, y = fhill(x, v) + 2 - Math.abs(Math.sin(t * 6)) * 14 * FX.k; at(c, x, y, () => { drawMount(c, 1, t, t * 14, Math.abs(Math.sin(t * 6)) > 0.3); c.translate(-1, -SEAT[1] + 8); drawLars(c, { t, run: 0, weapon: 9, armor: 2, fit: 0, swing: -1, ride: true }); }, 1, 1.5 * FX.k);
			for (let i = 0; i < 6; i++) { const q = ((i * 151 - v) % (FX.W + 160) + FX.W + 160) % (FX.W + 160) - 80; at(c, q, fhill(q, v) + 4, () => drawDecor(c, WORLDS[10].decor, ((i * 37) % 10) / 10, t), 1, 1.3 * FX.k); }
			title(c, t, 2.6, "Teil 2", "Der König der Dämonen");
		} },
	] },
	{ name: "Die gestohlene Sonne", song: () => songFor(171), scenes: [
		{ say: "Zornak war besiegt. Er setzte sich hin und dachte über einen neuen Beruf nach.", min: 6.4, snd: [[0.7, "stomp"], [3.6, "talk"]], draw(c, t) {
			fsky(c, 10, 40, t); fland(c, 10); const s = 1 - ease(t, 0.4, 2) * 0.35; hero(c, 0.17, 0, { t, weapon: 18, armor: 4 });
			if (t < 3.6) { at(c, FX.W * 0.63, FX.g + 6, () => { c.scale(1 / Math.sqrt(s), s); drawMonster(c, 19, t, { dir: -1, open: 0.1, arm: 0 }); }, 1, 2.2 * FX.k); if (t > 1.4) says(c, 0.63, 150, "Was kann ich eigentlich außer Brüllen?", "Dämonenkönig Zornak"); }
			else { put(c, 0.63, 0, () => FOLK_ART.zorni(c, t, {}), 1, 2.3); says(c, 0.63, 150, "Eis! Ich verkaufe Eis!", "Zornak a. D."); }
			if (t > 3.5 && t < 4.2) smoke(c, FX.W * 0.63, FX.g - 30, t - 3.5, 10, 44);
		} },
		{ say: "Endlich schien überall die Sonne. Nur einer schaute sie ein bisschen zu lange an.", min: 6, snd: [[2.8, "steal"]], draw(c, t) {
			fsky(c, 0, 0, t); fland(c, 0); put(c, 0.14, 0, () => cottage(c, 1, t), 1, 1.4); bly(c, 0.3, t, 0, 1, 20, 1.35); bly(c, 0.4, t, 1, 1, 0, 1.3); bly(c, 0.5, t, 2, 1, 24, 1.2);
			const up = ease(t, 2, 2.8); thief(c, 0.735, up * 40 - 14, {}, t, 1, 1.7); put(c, 0.74, -4, () => bush(c), 1, 1.7);
			sunAt(c, FX.W * 0.78, (FX.g + 70) * 0.2, Math.min(38, FX.g * 0.11), t); if (t > 3) says(c, 0.735, 92, "Die glitzert ja!", "Rudi Raffzahn", -1, 34);
		} },
		{ say: "Er warf ein Seil, zog einmal kräftig, und dann machte es klick.", min: 5.6, snd: [[1, "swing"], [2.2, "spring"], [4, "lid"]], draw(c, t) {
			const off = t > 4; if (!off) { noSun(() => fsky(c, 0, 0, t)); fland(c, 0); } else { c.fillStyle = "#070a22"; c.fillRect(-30, -30, FX.W + 60, FX.H + 60); stars2(c, t, 50); }
			const rx = FX.W * 0.4, ry = fhill(rx) - 44 * FX.k, r = Math.min(38, FX.g * 0.11), k = ease(t, 2, 3.9), sx = mix(FX.W * 0.78, FX.W * 0.52, k), sy = mix((FX.g + 70) * 0.2, FX.g - 60 * FX.k, k) - Math.sin(k * 3.14) * 20, o = ease(t, 0.9, 1.6);
			if (!off) { if (o > 0) { c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo((rx + sx) / 2, Math.min(ry, sy) + (1 - k) * 20, mix(rx, sx, o), mix(ry, sy, o)); line(c, INK, 5); c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo((rx + sx) / 2, Math.min(ry, sy) + (1 - k) * 20, mix(rx, sx, o), mix(ry, sy, o)); line(c, "#c98a4b", 3); }
				sunAt(c, sx, sy, r, t); sunFace(c, sx, sy, r, true); thief(c, 0.37, 0, {}, t, 1, 1.9); if (t > 2.2) sayAt(c, sx, sy - r * 1.4, "He! Ich bin noch nicht fertig mit Scheinen!", "", 0, (r * 1.45) / FX.k); }
			else { for (const [x, y, n] of [[0.2, 34, 4], [0.32, 30, 5], [0.62, 62, 7], [0.76, 28, 3], [0.88, 36, 5]]) for (const q of [-1, 1]) { const w = (t * 1.3 + x * 7) % 2 < 0.12 ? 0.8 : n; oval(c, x * FX.W + q * n * 1.7 * FX.k, FX.g - y * FX.k, n * FX.k, w * 1.15 * FX.k, "#fff"); oval(c, x * FX.W + q * n * 1.7 * FX.k + 1, FX.g - y * FX.k, n * 0.45 * FX.k, Math.min(w, n * 0.6) * FX.k, INK); } if (t > 4.4) says(c, 0.32, 46, "Wer hat da den Schalter gedrückt?"); }
		} },
		{ say: "Rudi Raffzahn hatte die Sonne geklaut. Die ganze. Und dann flog er mit ihr davon.", min: 6.4, song: () => songFor(209), snd: [[0.3, "boom"], [3, "coin"]], draw(c, t) {
			fsky(c, 20, 40 + t * 40, t); const k = ease(t, 0, 6.6), x = mix(-0.05, 0.86, k) * FX.W, y = mix(FX.g * 0.95, FX.g * 0.22, k) + Math.sin(t * 3) * 6, r = 22 * FX.k, bx = x - 105 * FX.k, by = y + 62 * FX.k + Math.sin(t * 4) * 7;
			c.beginPath(); c.moveTo(x - 20 * FX.k, y + 12 * FX.k); c.quadraticCurveTo((x + bx) / 2, y + 60 * FX.k, bx, by); line(c, INK, 4.6); c.beginPath(); c.moveTo(x - 20 * FX.k, y + 12 * FX.k); c.quadraticCurveTo((x + bx) / 2, y + 60 * FX.k, bx, by); line(c, "#c98a4b", 2.6);
			sunAt(c, bx, by, r, t); sunFace(c, bx, by, r, true); at(c, x, y, () => { c.rotate(1.05); c.translate(0, 56); rocket(c, t, 1, "rudi", "#ffc933"); }, 1, FX.k * 1.05); fland(c, 20);
			if (t > 2.6 && t < 6) sayAt(c, x, y - 46 * FX.k, "Nur geliehen! Für immer!", "Rudi Raffzahn", 0, 34);
		} },
		{ say: "Zum Glück hatte Opa Hase noch eine Rakete im Schuppen. Er hatte sie bisher als Blumenvase benutzt.", min: 8, snd: [[1.2, "talk"], [2.2, "talk"], [3.2, "talk"], [4.4, "boom"], [5, "stomp"]], draw(c, t) {
			fshake(c, t > 4.2 && t < 7 ? 8 : 0); noSun(() => fsky(c, 0, 0, t)); fdark(c, 0.62); stars2(c, t, 50); fland(c, 0); put(c, 0.12, 0, () => cottage(c, 0, t), 1, 1.6); fdark(c, 0.22);
			const u = Math.pow(Math.max(0, t - 4.7), 2) * 70; if (t > 4) smoke(c, FX.W * 0.62, FX.g, t, 12, 34); put(c, 0.62, u, () => { rocket(c, t, t > 4.1 ? 1.2 : 0, "lars"); if (t < 4.6) for (const [x, a] of [[-5, -0.3], [3, 0.1], [8, 0.5]]) { c.save(); c.translate(x, -108); c.rotate(a); path(c, [0, 0, 0, -20], false); line(c, "#3fae52", 2.6); oval(c, 0, -23, 6, 6, "#ff8ac0"); line(c, INK, 1.4); oval(c, 0, -23, 2.4, 2.4, "#ffe45c"); c.restore(); } }, 1, 1.55);
			put(c, 0.33, 0, () => FOLK_ART.opa(c, t, {}), 1, 1.7); bly(c, 0.22, t, 2, 1, 12, 1.2);
			if (t > 1 && t < 6.4) says(c, 0.33, 82, t < 2 ? "Drei ..." : t < 3 ? "Zwei ..." : t < 4.2 ? "Äh. Was kommt vor null?" : "Das war es! Los!", "Opa Hase");
		} },
		{ say: "Also auf ins All, Lars. Und bring bitte die Sonne wieder mit!", min: 7.4, song: () => songFor(201), snd: [[2.6, "win"]], draw(c, t) {
			fsky(c, 24, 60 + t * 90, t); for (const [x, y, r, a, b] of [[0.2, 0.66, 30, "#ffd27a", "#e09a4a"], [0.84, 0.58, 44, "#b48ae0", "#7a58b0"]]) { const q = ((x * FX.W - t * 26) % (FX.W + 200) + FX.W + 200) % (FX.W + 200) - 60; oval(c, q, y * FX.g, r * FX.k, r * FX.k, a); line(c, INK, 2); oval(c, q - r * 0.3 * FX.k, y * FX.g - r * 0.2 * FX.k, r * 0.24 * FX.k, r * 0.2 * FX.k, b); oval(c, q + r * 0.3 * FX.k, y * FX.g + r * 0.35 * FX.k, r * 0.16 * FX.k, r * 0.14 * FX.k, b); }
			at(c, FX.W * (0.42 + Math.sin(t * 0.8) * 0.05), FX.g * 0.8 + Math.sin(t * 2) * 9, () => { c.rotate(1.4); c.translate(0, 56); rocket(c, t, 1.1, "lars"); }, 1, 1.2 * FX.k);
			title(c, t, 2.5, "Teil 3", "Die gestohlene Sonne");
		} },
	] },
	{ name: "Guten Morgen, Welt!", song: () => songFor(291), scenes: [
		{ say: "Der Riesenroboter machte „Pling“ und fiel auseinander. Heraus kletterte ein sehr kleiner Waschbär.", min: 6.6, snd: [[0.5, "hit"], [1, "hit"], [1.6, "boom"], [3.4, "pet"]], draw(c, t) {
			fshake(c, t < 1.8 ? 6 : 0); fsky(c, 29, 40, t); fland(c, 29); hero(c, 0.24, 0, { t, weapon: 22, armor: 6 });
			if (t < 1.7) at(c, FX.W * 0.65 + Math.sin(t * 50) * 3, FX.g + 6, () => drawMonster(c, 29, t, { dir: -1, open: 0.5, arm: 0.5 }), 1, 2.2 * FX.k);
			else { for (let i = 0; i < 9; i++) { const a = i * 0.7, d = ease(t, 1.7, 2.5); put(c, 0.65 + Math.cos(a) * 0.17 * d, 4 + Math.abs(Math.sin(a * 2)) * 10 + Math.sin(d * 3.14) * 90, () => { c.rotate(a * 2 + d * 4); if (i % 3) { box(c, -14, -8, 28, 16, 4, "#ffc933"); line(c, INK, 2); oval(c, -8, 0, 2, 2, INK); oval(c, 8, 0, 2, 2, INK); } else { oval(c, 0, 0, 10, 10, "#c9d2e6"); line(c, INK, 2); oval(c, 0, 0, 3.5, 3.5, INK); } }, 1, 1.3); }
				if (t < 2.8) smoke(c, FX.W * 0.65, FX.g - 30, t - 1.7, 12, 46); thief(c, 0.65, 0, {}, t, -1, 1.5); if (t > 3.4) says(c, 0.65, 76, "Ups.", "Rudi Raffzahn"); }
		} },
		{ say: "Rudi wollte die Sonne gar nicht verkaufen. Er hatte einfach Angst im Dunkeln.", min: 6.6, song: () => songFor(45), snd: [[3, "pet"]], draw(c, t) {
			c.fillStyle = "#0b0f33"; c.fillRect(-30, -30, FX.W + 60, FX.H + 60); stars2(c, t, 60); fland(c, 28); const x = FX.W * 0.5, y = FX.g - 40 * FX.k; const g = c.createRadialGradient(x, y, 10, x, y, 190 * FX.k); g.addColorStop(0, "rgba(255,236,150,.75)"); g.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = g; c.fillRect(0, 0, FX.W, FX.H);
			sunAt(c, x + 46 * FX.k, FX.g - 30 * FX.k, 28 * FX.k, t); sunFace(c, x + 46 * FX.k, FX.g - 30 * FX.k, 28 * FX.k, false); thief(c, 0.46, 0, {}, t, 1, 1.6);
			for (const [q, h] of [[0.12, 40], [0.86, 60]]) for (const s of [-1, 1]) if (Math.sin(t * 1.7 + q * 9) > -0.6) oval(c, q * FX.W + s * 7, FX.g - h, 4, 5, "#8f9cf0");
			if (t > 2.6) says(c, 0.46, 80, "Unter meinem Bett wohnt nämlich ein Monster.", "Rudi Raffzahn");
		} },
		{ say: "Da schenkte Lars ihm ein Nachtlicht. Und das Monster unter dem Bett war nur Fritz Funke.", min: 7, snd: [[1.6, "chest"], [4, "talk"]], draw(c, t) {
			fsky(c, 28, 20, t); fland(c, 28); const k = ease(t, 0.8, 1.7); hero(c, 0.3, 0, { t, weapon: -1, armor: 6 }); thief(c, 0.52, 0, {}, t, -1, 1.6); put(c, mix(0.36, 0.45, k), 34 + Math.sin(k * 3.14) * 16, () => lamp(c, t), 1, 1.3);
			put(c, 0.8, 0, () => { box(c, -56, -30, 6, 30, 2, "#8f5a2a"); line(c, INK, 1.8); box(c, 48, -44, 7, 44, 2, "#8f5a2a"); line(c, INK, 1.8); box(c, -54, -30, 106, 12, 3, "#c98a4b"); line(c, INK, 1.8); box(c, -52, -42, 74, 14, 6, "#7a5cff"); line(c, INK, 1.8); oval(c, 34, -40, 15, 8, "#fff"); line(c, INK, 1.6); if (t > 3) at(c, 0, 0, () => FOLK_ART.fritz(c, t, {}), 1, 0.5); }, 1, 1.4);
			if (t > 3.6) says(c, 0.76, 66, "Ich wohne hier nur zur Untermiete.", "Fritz Funke");
		} },
		{ say: "Gemeinsam brachten sie die Sonne nach Hause. Und zum ersten Mal seit Langem krähten die Hühner.", min: 7, song: () => songFor(1), snd: [[2.4, "win"], [3.6, "cluck"], [4.6, "cluck"], [5.6, "cluck"]], draw(c, t) {
			const k = ease(t, 0.6, 4), r = Math.min(46, (FX.g + 70) * 0.1), sx = FX.W * 0.78, sy = mix(FX.g + 30, (FX.g + 70) * 0.2, k); noSun(() => fsky(c, 0, 0, t)); fdark(c, 0.8 * (1 - k)); if (k < 0.8) stars2(c, t, 40 * (1 - k)); sunAt(c, sx, sy, r, t); sunFace(c, sx, sy, r, false); fland(c, 0);
			put(c, 0.13, 0, () => cottage(c, 0, t), 1, 1.4); put(c, 0.35, 0, () => cottage(c, 1, t), 1, 1.3); const f = ease(t, 0, 3.4); at(c, mix(1.1, 0.5, f) * FX.W, mix(FX.g * 0.2, FX.g * 0.42, f) + Math.sin(t * 2) * 6, () => { c.rotate(-0.5); c.translate(0, 40); rocket(c, t, 1, "lars"); }, 1, 0.8 * FX.k);
			for (let i = 0; i < 3; i++) put(c, 0.56 + i * 0.13, t > 3.4 + i ? Math.abs(Math.sin(t * 9)) * 14 : 0, () => PET_ART.hen(c, t + i, { run: 0, t }), i % 2 ? -1 : 1, 1.5); fdark(c, 0.45 * (1 - k)); if (t > 3.6) says(c, 0.56 + (Math.floor(t - 3.6) % 3) * 0.13, 50, "Gack!");
		} },
		{ say: "Und wenn sie nicht gestorben sind, dann essen sie noch heute Möhrenkuchen.", min: 9, song: () => songFor(9), snd: [[0.5, "win"], [3, "win"]], draw(c, t) {
			fsky(c, 0, 0, t); fland(c, 0); for (const [i, x] of [0.04, 0.96].entries()) put(c, x, 0, () => cottage(c, i + 2, t), 1, 1.3);
			for (let i = 0; i < 40; i++) { const x = (i * 71.3 + Math.sin(t + i) * 14) % FX.W, y = ((t * 60 + i * 47) % (FX.g + 20)); c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillStyle = ["#ff5a8a", "#ffe45c", "#7a5cff", "#5fdcae"][i % 4]; c.fillRect(-4, -2.5, 8, 5); c.restore(); }
			const hop = (i, h = 18) => (calm.matches ? 0 : Math.abs(Math.sin(t * 5 + i)) * h), tall = FX.H > FX.W, small = tall ? 0.8 : 1;
			put(c, 0.14, 0, () => FOLK_ART.zorni(c, t, {}), 1, 1.35 * small); put(c, 0.27, hop(1), () => FOLK_ART.opa(c, t, {}), 1, 1.35 * small); put(c, 0.36, hop(2), () => FOLK_ART.fritz(c, t, {}), 1, 1.2 * small);
			hero(c, 0.46, hop(3, 10), { t, weapon: -1, armor: 6 }, 1, 1.75 * small); put(c, 0.57, 0, () => cake(c, t), 1, 1.45 * small); put(c, 0.68, hop(4), () => FOLK_ART.lotte(c, t, {}), -1, 1.4 * small); put(c, 0.78, 26, () => lamp(c, t), 1, 1 * small); thief(c, 0.81, hop(5), {}, t, -1, 1.35 * small); bly(c, 0.9, t, 1, 1, 24, 1.2 * small);
			title(c, t, 2.8, "Ende", "Danke fürs Retten!");
		} },
	] },
];
const filmOpen = (i) => [true, save.won, save.won2, save.won3][i];

// The trip to the next world --------------------------------------------------------

const TAUNT = { 1: "Huhu! Ich stehe NICHT hinter dem Kristall!", 2: "Kommst du baden? Das Wasser kocht gerade.", 3: "Hust. Komm nur her. Hust, hust.", 4: "Ich taue dir gleich die Stiefel weg!", 5: "Zack! Bumm! Ha, erschrocken?", 6: "Hatschi! Diese Asche überall.", 7: "Ich bin hart. Frag meinen Friseur.", 8: "Bitte klopfen. Oder am besten gar nicht kommen.", 9: "Wer hat gesagt, dass du reindarfst?",
	11: "Vorsicht, frisch getropft!", 12: "Eintritt nur mit Dschungelpass!", 13: "Blubb. Das heißt: Verschwinde!", 14: "Buh! Das war nur die Probe.", 15: "Wachs du erst mal so schnell wie ich!", 16: "Ohne Sonnencreme kommst du hier nicht weit.", 17: "Schau nicht nach unten. Ich tu es auch nicht.", 18: "Aua, mein Rücken. Ich meine: ROAR!", 19: "Schon wieder du? Ich hatte doch gerade gewischt!",
	21: "Dieser Käse gehört mir. Auch die Löcher.", 22: "Quietsch. Hat jemand Öl dabei?", 23: "Halt! Haben Sie dafür ein Formular?", 24: "B-b-bleib ste-ste-stehen!", 25: "Yo! Hier entscheidet der Bass!", 26: "Fass mich an und du hast eine neue Frisur.", 27: "Uaaah. Können wir das morgen machen?", 28: "Ah, Besuch! Und Nachtisch!", 29: "Hier gibt es keine Sonne. Ehrlich. Schau nicht hinter mich." };
const gone = new Set(); // trips already seen since the game was opened
function trip(w) {
	const space = w > 19, ride = w > 9 && !space ? 1 + ((w - 1) % 4) : 0;
	return { id: "w" + w, name: `Welt ${w + 1}: ${WORLDS[w].name}`, song: () => songFor(w * 10 + 1), scenes: [{ say: `Welt ${w + 1}: ${WORLDS[w].name}`, also: `${WORLDS[w].boss}: ${TAUNT[w]}`, big: true, min: 6.8, snd: [[1.9, "swing"], [3.4, "stomp"]], draw(c, t) {
		const v = Math.min(t, 3.4 + ease(t, 3.4, 4.4) * 0.5) * 190, q = ease(t, 1.7, 2.7), { W, H } = FX, stand = t > 3.9;
		const world = (n) => { fsky(c, n, 200 + v * 0.7, t); fland(c, n, v); for (let i = 0; i < 6; i++) { const x = ((i * 167 - v) % (W + 200) + W + 200) % (W + 200) - 100; at(c, x, fhill(x, v) + 4, () => drawDecor(c, WORLDS[n].decor, ((i * 37) % 10) / 10, t), 1, 1.3 * FX.k); } };
		if (q < 1) world(w - 1);
		if (q > 0) {
			const x = mix(W + 80, -160, q); c.save(); c.beginPath(); c.moveTo(x + 80, -20); c.lineTo(W + 40, -20); c.lineTo(W + 40, H + 20); c.lineTo(x, H + 20); c.closePath(); c.clip(); world(w);
			const up = ease(t, 3.2, 3.9); if (up > 0) at(c, W * 0.75, FX.g + 8 + (1 - up) * 190 * FX.k, () => drawMonster(c, w, t, { dir: -1, open: 0.2 + Math.abs(Math.sin(t * 8)) * 0.6 * ease(t, 3.9, 4.1), arm: 0.3 + Math.sin(t * 2) * 0.2 }), 1, 1.9 * FX.k); if (up > 0 && up < 1) fland(c, w, v);
			c.restore(); if (q < 1) { path(c, [x + 80, -20, x, H + 20], false); line(c, "#fff", 9); }
		}
		const lx = W * (space ? 0.2 : 0.27), o = { t, weapon: save.eq, armor: save.armor, fit: save.wear, swing: -1 }, y = fhill(lx, v) + 2;
		if (space) at(c, lx, FX.g * 0.62 + Math.sin(t * 2.4) * 8, () => { c.rotate(1.45); c.translate(0, 56); rocket(c, t, stand ? 0.6 : 1.1, "lars"); }, 1, 1.15 * FX.k);
		else if (ride) at(c, lx, y, () => { drawMount(c, ride, t, stand ? 0 : t * 14, false); c.translate(-1, -SEAT[ride] + 8); drawLars(c, { ...o, run: 0, ride: true }); }, 1, 1.75 * FX.k);
		else at(c, lx, y, () => drawLars(c, { ...o, run: stand ? 0 : t * 13 }), 1, 1.95 * FX.k);
		if (t > 4) roars(c, 0.75, 156, 200, TAUNT[w], WORLDS[w].boss, 62);
	} }] };
}

// Showing a film ----------------------------------------------------------------------

function playFilm(f, done) {
	const len = (s) => (s.also || s.say).length;
	FILM = { id: f.id || "f" + FILMS.indexOf(f), scenes: f.scenes.map((s) => ({ ...s, len: Math.max(s.min, 1.8 + len(s) / 15) })), i: 0, t: 0, done, stop: false, song: f.song() };
	show("film"); filmLine();
}
function filmLine() { const s = FILM.scenes[FILM.i]; $("filmText").textContent = s.say; $("filmMore").textContent = s.also || ""; if (s.song) FILM.song = s.song(); }
function endFilm() { if (!FILM) return; const go = FILM.done; FILM = null; go(); }
function holdFilm(on = !FILM.stop) { FILM.stop = on; paint(); }
function stepFilm(dt) {
	const F = FILM; if (!F || F.stop) return;
	const s = F.scenes[F.i], t0 = F.t; F.t += dt;
	for (const [a, k] of s.snd || []) if (t0 < a && F.t >= a) playSound(k);
	if (F.t < s.len) return;
	if (++F.i >= F.scenes.length) { F.i--; endFilm(); return; }
	F.t = 0; filmLine();
}
// The lines of a text in the bar below the picture
function filmLines(c, s, size) {
	c.font = `800 ${size}px Nunito, 'Trebuchet MS', sans-serif`; 
	const wrap = (m) => { const out = []; let cur = ""; for (const w of tr(s).split(" ")) { if (cur && c.measureText(cur + " " + w).width > m) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; } out.push(cur); return out; };
	let m = Math.min(FX.W - 40, 640), out = wrap(m); // then lines of about the same length
	while (out.length > 1 && m > 150) { const q = wrap((m -= 20)); if (q.length > out.length || q.some((l) => c.measureText(l).width > m)) break; out = q; }
	return out;
}
function frameFilm(c, scenes, i, t, bars = true) {
	const W = VW, H = VH, s = scenes[i], size = bars ? clamp((16.5 * W) / Math.max(200, cv.clientWidth), 15, 26) : 0;
	const rows = bars ? Math.max(...scenes.map((q) => (q.big ? 1.6 : filmLines(c, q.say, size).length))) : 0, bar = bars ? rows * size * 1.32 + 22 : 0, top = bars ? Math.min(26, H * 0.06) : 0;
	// upright phones get a picture about as wide as high, with the text right below it
	const up = bars && H > W, high = up ? Math.min(H - bar - 60, W * 1.12) : H - bar, off = up ? Math.max(60, (H - bar - high) * 0.45) : 0, end = off + high;
	FX.W = W; FX.H = up ? high : H; FX.top = up ? 4 : top; FX.still = !bars; // little pictures get bigger letters
	 FX.g = high - Math.max(26, high * 0.1); FX.k = up ? clamp(W / 540, 0.6, 1.2) : clamp(Math.min(W / 640, FX.g / 250), 0.6, 1.5);
	c.save(); if (up) { c.beginPath(); c.rect(0, off, W, high); c.clip(); c.translate(0, off); } s.draw(c, t); c.restore(); c.globalAlpha = 1;
	if (!bars) return;
	const L = s.len, open = Math.min(ease(t, 0, 0.4), 1 - ease(t, L - 0.35, L)), my = up ? off + high / 2 : (top + end) / 2;
	if (open < 1 && !calm.matches) { c.beginPath(); c.rect(-5, -5, W + 10, H + 10); c.moveTo(W / 2 + Math.hypot(W, H) * 0.56 * open, my); c.arc(W / 2, my, Math.hypot(W, H) * 0.56 * open, 0, Math.PI * 2, true); c.fillStyle = "#070a22"; c.fill(); }
	c.fillStyle = "#070a22"; c.fillRect(0, 0, W, up ? off : top); c.fillRect(0, end, W, H - end + 1);
	c.textAlign = "center"; c.textBaseline = "alphabetic";
	c.globalAlpha = ease(t, 0.15, 0.6);
	if (s.big) { c.font = `${size * 1.7}px 'Titan One', 'Arial Black', sans-serif`; c.fillStyle = "#ffe45c"; c.fillText(s.say, W / 2, end + bar / 2 + size * 0.6, W - 30); }
	else { const l = filmLines(c, s.say, size), y = end + bar / 2 - ((l.length - 1) * size * 1.32) / 2 + size * 0.34; c.fillStyle = "#fff"; l.forEach((q, n) => c.fillText(q, W / 2, y + n * size * 1.32)); }
	c.globalAlpha = 1;
}
function drawFilm() {
	if (!FILM) return;
	const F = FILM, s = F.scenes[F.i], c = cx;
	c.setTransform(scale, 0, 0, scale, 0, 0);
	frameFilm(c, F.scenes, F.i, calm.matches ? s.len * 0.72 : F.t);
	if (F.stop) { fdark(c, 0.35); for (const x of [-15, 5]) { box(c, VW / 2 + x, VH / 2 - 22, 11, 44, 3, "#fff"); line(c, INK, 2.5); } }
}

// The cinema: every film once more
function buildFilms() {
	const when = ["", "Erst nach Level 100", "Erst nach Level 200", "Erst nach Level 300"];
	$("filmList").innerHTML = FILMS.map((f, i) => `<button data-film="${i}" ${filmOpen(i) ? "" : "disabled"} ${i ? "" : "data-first"}><canvas width="600" height="360" data-still="${i}" aria-hidden="true"></canvas><b>${filmOpen(i) ? f.name : "???"}</b><span>${filmOpen(i) ? "Ansehen" : when[i]}</span></button>`).join("");
	const old = [VW, VH];
	for (const e of document.querySelectorAll("[data-still]")) {
		const i = +e.dataset.still, c = e.getContext("2d"); VW = 600; VH = 360; 
		if (filmOpen(i)) frameFilm(c, FILMS[i].scenes, [2, 3, 3, 4][i], [5.2, 3.4, 3.4, 2][i], false); else { c.fillStyle = "#26357a"; c.fillRect(0, 0, VW, VH); FX.W = VW; bigText(c, "?", 230, 150, "#8fa4e8"); }
	}
	[VW, VH] = old;
}
