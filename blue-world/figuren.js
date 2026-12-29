"use strict";
// Blue World: everything that is painted. All figures stand with their feet at (0, 0).

const INK = "#0b1b52";
const HERO = { skin: "#f6c79e", hair: "#6a3d1c", shirt: "#ffffff", shade: "#cfe0fb", cape: "#1d4fd8", belt: "#ffc933" };

function path(c, pts, close = true) {
	c.beginPath();
	c.moveTo(pts[0], pts[1]);
	for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
	if (close) c.closePath();
}
function oval(c, x, y, rx, ry, fill) {
	c.beginPath();
	c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
	if (fill) { c.fillStyle = fill; c.fill(); }
}
function box(c, x, y, w, h, r, fill) {
	c.beginPath();
	if (c.roundRect) c.roundRect(x, y, w, h, r);
	else { // Safari before 16
		r = Math.max(0, Math.min(r, w / 2, h / 2));
		c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
	}
	if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, color, w) {
	c.strokeStyle = color;
	c.lineWidth = w;
	c.lineJoin = c.lineCap = "round";
	c.stroke();
}

// Weapons are drawn pointing up, held at (0, 0).
// pull: how far a bow or slingshot is drawn.
function drawWeapon(c, k, pull = 0) {
	const g = GLOWS[k]; if (g) halo(c, "waffe" + k, g[0], g[1], g[2], g[3]);
	if (k === 2 || k === 7 || k === 15) BOWS[k](c, pull); // these change with the string
	else part(c, "waffe" + k, -32, -102, 32, 24, (p) => (ARMS[k] || ARMS[9])(p), 1.4);
}

function star(c, x, y, r, fill) {
	const p = [];
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
		p.push(x + Math.cos(a) * q, y + Math.sin(a) * q);
	}
	path(c, p); c.fillStyle = fill; c.fill();
}

// Two-part arm or leg from a to b with a bend in the middle.
function limb(c, ax, ay, bx, by, len, bend, w, col) {
	const dx = bx - ax, dy = by - ay, d = Math.max(0.1, Math.hypot(dx, dy)), k = Math.min(1, (len * 1.98) / d);
	bx = ax + dx * k; by = ay + dy * k;
	const h = Math.sqrt(Math.max(0, len * len - ((d * k) / 2) ** 2)) * bend;
	const mx = (ax + bx) / 2 - (dy / d) * h, my = (ay + by) / 2 + (dx / d) * h;
	for (const [color, width] of [[INK, w + 3], [col, w]]) { path(c, [ax, ay, mx, my, bx, by], false); line(c, color, width); }
}

// How each weapon is carried and swung. Returns the hand, the angle of the weapon
// (0 points up, positive leans forward), the other hand and the layer.
const SHOULDER = [3, -31];
const HOLD = { 2: "sling", 4: "spear", 5: "staff", 6: "hammer", 7: "bow", 11: "hammer", 13: "staff", 15: "bow", 16: "bow", 17: "spear" };
function pose(w, q, step, t) {
	const kind = HOLD[w] || "sword", breath = Math.sin(t * 2.6) * 0.6, sway = step * 2.2;
	const along = (h, a, d) => [h[0] + Math.sin(a) * d, h[1] - Math.cos(a) * d];
	const ease = (x) => 1 - (1 - clamp(x, 0, 1)) ** 3;
	if (kind === "sling" || kind === "bow") {
		if (q < 0) return { kind, hand: [11 + sway, -19 + breath], a: kind === "bow" ? 0.55 : 0.7 };
		const pull = q < 0.45 ? 1 - q * 0.6 : 0;
		if (kind === "bow") return { kind, hand: [19, -27], a: 0, other: [19 - 0.84 * (11 + pull * 9), -27], pull: pull * 15 };
		return { kind, hand: [19, -19], a: 0, other: [Math.max(5, 19 - 13 * pull), -36], pull: pull * 13 };
	}
	if (kind === "spear") {
		if (q < 0) { const hand = [12 + sway * 0.5, -22 + breath], a = 0.16 + step * 0.05; return { kind, hand, a, slide: 12 }; }
		const push = Math.sin(clamp(q, 0, 1) * Math.PI), hand = [9 + push * 12, -25];
		return { kind, hand, a: 1.54, slide: 4, other: along(hand, 1.54, -12) };
	}
	if (kind === "staff") {
		if (q < 0) return { kind, hand: [13 + sway * 0.5, -21 + breath], a: 0.14 + step * 0.05, slide: 7 };
		const k = Math.sin(clamp(q, 0, 1) * Math.PI);
		return { kind, hand: [13 + k * 4, -25 - k * 3], a: 0.2 + k * 0.85, slide: 2, other: [6, -20] };
	}
	if (kind === "hammer" && q < 0) return { kind, hand: [10, -25 + breath + step], a: -0.98, back: true };
	if (q < 0) return { kind, hand: [12 + sway, -17 + breath], a: 1.12 + step * 0.1 };
	// big arc from over the head down to the front, then back to the guard
	const arc = -0.95 + 3 * ease(q * 1.5), s = arc * 0.95 + 0.1, hand = [SHOULDER[0] + Math.sin(s) * 14.5, SHOULDER[1] - Math.cos(s) * 14.5];
	const a = arc + 0.15;
	return { kind, hand, a, other: kind === "hammer" ? along(hand, a, -7) : null };
}

// o: run (phase), air, vy, swing (0..1 or -1), weapon, armor, fit (clothes), ride, t
function drawLars(c, o) { soft(c, -62, -132, 98, 14, (p) => lars(p, o), 2); }
function held(c, P, w) {
	if (w < 0) return;
	c.save(); c.translate(P.hand[0], P.hand[1]); c.rotate(P.a); c.translate(0, P.slide || 0);
	if (w === 7 || w === 15) c.scale(0.84, 0.84);
	if (w === 16) { c.rotate(P.pull === undefined ? 0 : 1.57); c.translate(0, 14); c.scale(0.9, 0.9); }
	drawWeapon(c, w, P.pull);
	c.restore();
}

// A Blue Bly: a round blue rabbit with long ears.
function drawBly(c, t, col = "#2d9bff", mood = 0) {
	const sq = 1 + Math.sin(t * 5) * 0.03, trait = TRAITS[col] || "", laugh = mood > 0 && (t + col.charCodeAt(2) * 0.37) % 4.6 < 0.7;
	const face = laugh ? "laugh" : blinks(t, col.charCodeAt(3)) ? "blink" : mood < 0 ? "sad" : "calm";
	c.save(); c.scale(1 / sq, sq);
	part(c, "blyL" + col, -21, -14, 15, 4, (p) => {
		fluff(p, -14, -7.5, 4.6, 4.6, 9, 0.2, lt(col, 0.6), INK, 1.4, 3);
		for (const k of [-1, 1]) { ball(p, k * 6.6, -1.9, 6.4, 3.9, col, INK, 1.6); for (const x of [-1.6, 1.2]) cur(p, [k * 7 + x + k * 1.6, 1.2, k * 7 + x + k * 1.6, 0.2, k * 7 + x + k * 1.2, -0.9], dk(col, 0.45), 0.8); }
	});
	for (const k of [-1, 1]) {
		c.save(); c.translate(k * 5.6, -24); c.rotate(k * (0.2 + Math.sin(t * 4 + k) * 0.08) + (mood < 0 ? k * (k > 0 ? 0.85 : 0.35) : 0)); c.scale(k, 1);
		part(c, "blyE" + col, -8, -30, 8, 5, (p) => {
			const ear = (s) => { p.beginPath(); p.moveTo(-3.6 * s, 2); p.bezierCurveTo(-7.8 * s, -9, -5 * s, -25, 0.6 * s, -26 * s - (1 - s) * 5); p.bezierCurveTo(5.4 * s, -24, 7.2 * s, -9, 3.6 * s, 2); p.closePath(); };
			ear(1); p.fillStyle = col; p.fill(); line(p, INK, 1.7); ear(0.55); p.fillStyle = "#ffb8d6"; p.fill(); for (const x of [-1.6, 0, 1.6]) cur(p, [x, 1, x * 1.5, -2.6, x * 1.2, x ? -5 : -7], "#fff", 0.8);
		}); c.restore();
	}
	part(c, "blyB" + col + face, -21, -34, 21, 5, (p) => {
		bunny(p); p.fillStyle = col; p.fill(); line(p, INK, 1.7);
		clipTo(p, () => bunny(p), () => {
			fluff(p, 0, -1.6, 9.4, 6.6, 15, 0.12, "#e9f8ff", null, 0, 7); hairs(p, [-4, -2.2, 0, -3.8, 4, -2.2], "#a9cfee", 1.1); hairs(p, [-11.4, -19, -12, -14.6, 11.2, -19, 12, -14.6, -9, -23.4, 9.2, -23.4], dk(col, 0.22), 1.1, 0.7);
			if (trait === "spots") for (const [x, y, r] of [[-7.6, -25, 3.2], [9.6, -23.6, 2.6], [12.6, -7.6, 2.8]]) oval(p, x, y, r, r * 0.8, dk(col, 0.2));
			for (const k of [-1, 1]) oval(p, k * 9.8, -10.6, 3, 1.9, "#ff93bd");
		});
		form(p, [-3.6, -25, -3.6, -29.6, -5.4, -31, -1.4, -31, -0.4, -28.4, 0.4, -32.4, 3, -33, 2.4, -29.4, 3, -28.4, 5, -30, 6, -29.4, 4.6, -26.4, 3.4, -25], lt(col, 0.18), INK, 1.2); oval(p, 0, -24.6, 4, 1.9, col);
		if (face === "laugh") for (const k of [-1, 1]) lid(p, k * 5.1, -15.2, 3.2, true); else if (face === "blink") for (const k of [-1, 1]) lid(p, k * 5.1, -16, 3, false);
		else for (const k of [-1, 1]) eye(p, k * 5.2, -16.2, 4.3, 5.1, "#5b5cf0", k * -0.4);
		if (trait === "lash" && face !== "laugh") for (const k of [-1, 1]) for (const [a, b] of [[8.4, -20], [9.4, -18.2]]) cur(p, [k * a, b, k * (a + 0.9), b - 0.5, k * (a + 1.6), b - 1.5], INK, 0.9);
		if (face === "sad") { for (const k of [-1, 1]) cur(p, [k * 7.6, -21.8, k * 5, -23.6, k * 2.4, -23.8], INK, 1.1); form(p, [9, -12.4, 7.2, -9.4, 9, -8.6, 10.8, -9.4, 9, -12.4], "#c8f2ff", "#3b8fe0", 0.7); }
		for (const k of [-1, 1]) for (const q of [0, 1]) cur(p, [k * 11.6, -11.6 + q * 1.9, k * 14.4, -12.4 + q * 2.6, k * 17, -12 + q * 3.8], INK, 0.5);
		form(p, [-1.7, -12, 0, -12.9, 1.7, -12, 1, -10.3, 0, -10, -1, -10.3, -1.7, -12], "#ff6f9f", INK, 0.7);
		if (face === "sad") cur(p, [-2.4, -6.8, 0, -9.4, 2.4, -6.8], INK, 1.2);
		else if (face === "laugh") { form(p, [-3.4, -9.2, 0, -8.2, 3.4, -9.2, 2.8, -4.4, 0, -4.2, -2.8, -4.4, -3.4, -9.2], "#8a2440", INK, 1); oval(p, 0, -5.4, 1.7, 1, "#ff8aa8"); box(p, -1.6, -8.9, 3.2, 1.8, 0.6, "#fff"); }
		else { const g = trait === "gap" || trait === "spots" ? 0.5 : 0; for (const k of [-1, 1]) { box(p, k < 0 ? -1.7 - g : g, -8.4, 1.7, 2.4, 0.6, "#fff"); line(p, INK, 0.6); } for (const k of [-1, 1]) cur(p, [0, -10.2, k * 0.6, -8.2, k * 2.2, -8.1, k * 3.9, -8.2, k * 4.2, -10.2], INK, 1.1); }
		if (trait === "gap" || trait === "spots") for (const k of [-1, 1]) for (const [x, y] of [[8.4, -12.6], [10, -13], [9.4, -11.2]]) oval(p, k * x, y, 0.42, 0.38, dk(col, 0.5));
		if (trait === "flower") petals(p, 9.6, -26, 4.4, 6, col === "#c9a0ff" ? "#fff" : "#ffd0e4", "#ffc933", INK, 0.8);
		if (trait === "scarf") { const f = "#ff6a7e"; form(p, [6, -3, 11, -4, 12.6, 0, 11.8, 3.6, 9, 4.2, 6.8, 3.4, 7.2, 0, 6, -3], f, INK, 1); cur(p, [6.8, 1.4, 9, 2, 12, 1.2], "#fff", 1); form(p, [-12.4, -7, 0, -0.8, 12.4, -7, 13.6, -4.8, 12, -2.8, 0, 3.6, -12, -2.8, -13.6, -4.8, -12.4, -7], f, INK, 1.2); for (let x = -9; x < 10; x += 3) cur(p, [x, -4.4 + (81 - x * x) * 0.03, x + 0.6, -3 + (81 - x * x) * 0.03, x, -0.8 + (81 - x * x) * 0.025], "#d9405a", 0.7); }
	});
	c.restore();
}

// Flame-shaped body, w wide and h high, with licking tips.
function flameBody(c, w, h, t, cols) {
	if (w > 60) { flameNow(c, w, h, t * 7, cols); return; } // guardians: large, but only one at a time
	const W = Math.max(8, Math.round(w / 4) * 4), H = Math.max(8, Math.round(h / 4) * 4), n = Math.floor((((t * 7) % TAU) + TAU) % TAU / TAU * 12);
	c.save(); c.scale(w / W, h / H); part(c, "fire" + W + "," + H + cols[0] + cols[1] + n, -W * 0.72, -H * 1.24, W * 0.72, 3, (p) => flameNow(p, W, H, (n / 12) * TAU, cols), 0); c.restore();
}
const FIRE = ["#f0431a", "#ff8a1f", "#ffd84a"];
const HOT = ["#d81f3c", "#ff5a2a", "#ffb53a"];
const SMOKE = ["#6d4a86", "#a062a0", "#ff9a5a"];


function drawEnemy(c, e, t) {
	const d = e.dir || 1, m = temper(e, t);
	if (FOES2[e.type]) { c.scale(d * (e.captain ? 1.25 : 1), e.captain ? 1.25 : 1); FOES2[e.type](c, e, t); return; }
	c.scale(d, 1);
	switch (e.type) {
		case "glut": {
			const q = Math.sin(t * 10 + e.id) * 2;
			halo(c, "glut", 0, -14, 26, "255,190,90");
			for (const [x, y] of [[-6, Math.max(0, q)], [6, Math.max(0, -q)]]) part(at0(c, x, -y), "glutF", -7, -8, 8, 3, (p) => { ball(p, 0.6, -2.4, 5.2, 3.4, "#8a2418", RED, 1.3); oval(p, -0.6, -3.8, 1.8, 0.8, "#e0704a"); }, 1.4), c.restore();
			c.save(); c.translate(0, -3); flameBody(c, 26, 27, t + e.id, FIRE); c.restore();
			for (const k of [-1, 1]) { const y = Math.sin(t * 6 + e.id + k) * 2; rope(c, [k * 10, -9, k * 14, -10, k * 15.4, -14 + y], "#ff8a1f", 2.4, RED, 2.2); }
			part(c, "glut" + m, -12, -22, 12, 0, (p) => {
				foeEyes(p, m, [[-3.6, -12.6, 3.3, 3.9], [4.6, -12.6, 3.3, 3.9]], "#d8501a", RED, 1.5);
				form(p, [-3, -7.4, 0.5, -8.6, 4, -7.4, 0.5, -2.8, -3, -7.4], "#7a1a2a", RED, 0.8); fangs(p, [-1, -7.7, 2.2, -7.7], 0.62, RED); for (const x of [-7.4, 8.2]) oval(p, x, -8.4, 1.8, 1.1, "#ff6a5a");
			}, 0); break;
		}
		case "frog": {
			const air = !e.ground;
			for (const k of [-1, 1]) { c.save(); c.translate(k * 10, -4); if (air) { c.translate(k * 2, 2); c.rotate(k * 0.7); } c.scale(k, 1); part(c, "frogL", -9, -8, 13, 6, (p) => { ball(p, 0, -1, 7.6, 5.6, "#b81f38", RED, 1.5); for (const x of [1, 5, 9]) ball(p, x, 3, 2.2, 1.6, "#ff9a4a", RED, 0.9); oval(p, -1.6, -3.4, 2.4, 1.3, "#ea6a6a"); }); c.restore(); }
			c.save(); c.translate(0, -1); if (air) c.scale(0.95, 1.14);
			part(c, "frog" + m, -20, -32, 20, 3, (p) => {
				form(p, [-15, -9, -16, -21, 0, -21, 16, -21, 15, -9, 14, 1, 0, 1, -14, 1, -15, -9], "#ef3f46", RED, 1.7);
				for (const k of [-1, 1]) ball(p, k * 7, -19.6, 5.9, 5.9, "#ef3f46", RED, 1.6); oval(p, 0, -15.6, 10, 5, "#ef3f46");
				clipTo(p, () => { p.beginPath(); p.ellipse(0, -9, 14.4, 9.4, 0, 0, TAU); }, () => { oval(p, 0, -2.6, 10.4, 6.6, "#ffc24a"); for (const y of [-6, -3.4, -0.8]) cur(p, [-8, y, 0, y + 2.2, 8, y], "#e8901a", 0.7); for (const [x, y, r] of [[-11.4, -11, 1.8], [11.4, -11, 1.8], [-12.6, -6.4, 1.2], [12.6, -6.6, 1.2], [0, -15.6, 1.5]]) oval(p, x, y, r, r * 0.85, "#ffa04a"); });
				if (m) foeEyes(p, m, [[-7, -20, 3.6, 3.8], [7, -20, 3.6, 3.8]], "#e8901a", RED, 0);
				else for (const k of [-1, 1]) { eye(p, k * 7, -19.8, 4.1, 4.3, "#e8901a", 0.5, RED); clipTo(p, () => { p.beginPath(); p.ellipse(k * 7, -19.8, 5, 5.2, 0, 0, TAU); }, () => shape(p, [k * 14, -26, k * 1, -26, k * 1.6, -20.4, k * 13, -23.4], "#c9253c", RED, 1.1)); }
				cur(p, [-7, -10.6, -3.4, -8.2, 0, -8.8, 3.4, -8.2, 7, -10.6], RED, 1.3); fangs(p, [-3.8, -9, 3.8, -9], 0.8, RED); for (const k of [-1, 1]) oval(p, k * 9.8, -11.6, 2, 1.2, "#ff8a7a"); for (const x of [-1.1, 1.1]) oval(p, x, -13, 0.45, 0.4, RED);
			}); c.restore(); break;
		}
		case "fly": {
			const f = Math.sin(t * 24 + e.id) * 0.7;
			for (const k of [-1, 1]) { c.save(); c.translate(k * 6, -13); c.rotate(k * f); c.scale(k, 1); part(c, "flyW", -4, -16, 25, 9, (p) => { form(p, [0, 0, 8, -16, 23, -9, 19, -3, 19.6, 2, 16, -1, 12.6, 4, 9, 1, 5, 7, 2, 5, 0, 0], "#c81f48", RED, 1.4); for (const q of [[20, -7], [16, 0], [9, 3]]) cur(p, [1.6, -1, q[0] * 0.5, -5 + q[1] * 0.4, q[0], q[1]], "#7a1030", 0.9); cur(p, [4, -7.4, 10, -11.4, 17, -9], "#ff7a94", 1); }); c.restore(); }
			part(c, "fly" + m, -14, -27, 15, 4, (p) => {
				rope(p, [-6, -4, -11, -1, -12, -5], "#ff7a1f", 1.8, RED, 2); shape(p, [-14, -5, -11.6, -9.6, -10, -4.6], "#ffd84a", RED, 1);
				for (const k of [-1, 1]) form(p, [k * 3, -19, k * 5, -26, k * 9.4, -26, k * 8.4, -21, k * 7.6, -17], "#ffe0b0", RED, 1.2); fluff(p, 0, -11, 10.4, 10, 22, 0.04, "#ff7f27", RED, 1.7); fluff(p, 0.6, -5.4, 6.4, 4.8, 12, 0.1, "#ffe07a"); hairs(p, [-7, -13, 8, -14, -1, -18.4], "#d9540f", 1);
				foeEyes(p, m, [[-2.8, -13, 3.1, 3.6], [4.8, -13, 3.1, 3.6]], "#c8301a", RED, 1.4); cur(p, [-1.8, -7.8, 1.2, -6, 4.4, -7.8], RED, 1.1); fangs(p, [0, -7.2, 2.8, -7.2], 0.7, RED); for (const k of [-1, 1]) shape(p, [k * 3 - 1.2, -1.6, k * 3, 1.6, k * 3 + 1.2, -1.6], "#ffe0b0", RED, 0.7);
			}); break;
		}
		case "spit": {
			const o = "#2a1230"; if (e.warn) halo(c, "spit", 0, -34, 24, "255,230,120");
			part(c, "spit" + m + (e.warn ? 1 : 0), -20, -44, 20, 4, (p) => {
				for (const [x, y, r] of [[-13, -3.6, 5.4], [13, -3.6, 5.4], [-6, -2.6, 4.6], [6, -2.6, 4.8], [0, -2, 4]]) stone(p, x, y, r, "#6a4a6e", x, o, 1.3);
				form(p, [-13, -5, -13.6, -22, -8.6, -33, -5, -35, 0, -34, 5, -35, 8.6, -33, 13.6, -22, 13, -5, 7, -2, 0, -3, -7, -2, -13, -5], "#8a5676", o, 1.7);
				clipTo(p, () => { p.beginPath(); p.rect(-12, -34, 24, 29); }, () => { for (const [a, b, w] of [[-7, -20, 3], [7.4, -24, 2.4], [1, -29, 2.2]]) { form(p, [a - w * 0.7, -35, a - w * 0.5, -28, a - w * 0.6, b, a, b + 4, a + w * 0.6, b, a + w * 0.5, -28, a + w * 0.7, -35], "#ff8a1f", "#c8401a", 0.8); } }); cracks(p, "#5a3450", 0.9, [-10, -14, -7.6, -11, -9, -7], [10, -12, 7.6, -8.6], [-10.6, -20, -8.6, -18]);
				ball(p, 0, -33.6, 9, 3.6, e.warn ? "#fff3a0" : "#ff8a1f", o, 1.6); oval(p, 0, -33.4, 5.4, 1.9, e.warn ? "#ffffff" : "#ffd84a"); for (let i = 0; i < 3; i++) oval(p, -5 + i * 4.6, -38.4 - (i % 2) * 2.6, 1.2 - i * 0.2, 1.2 - i * 0.2, "#ffb02e");
				foeEyes(p, m, [[-3.4, -18, 3.4, 3.8], [5.2, -18, 3.4, 3.8]], "#e86a1a", o, 1.6); if (e.warn) { ball(p, 1, -10, 3, 2.8, "#ff8a1f", o, 1.1); } else { cur(p, [-2.6, -10, 1, -12, 4.6, -10], o, 1.3); fangs(p, [-1, -10.8], 0.7, o); } leafBlob(p, 10, -8, 2.6, "#7fb05a", 2);
			}); break;
		}
		case "rock": {
			const q = Math.sin(t * 6 + e.id) * 1.5, o = "#2a1230";
			for (const [x, y] of [[-9, q], [9, -q]]) { c.save(); c.translate(x, 0); part(c, "rockF", -9, -10, 10, 3, (p) => { form(p, [-6.4, 0, -7.4, -8, 0, -8, 7.4, -8, 7, 0, 0, 1.6, -6.4, 0], "#54405e", o, 1.5); for (const a of [-3, 1, 5]) cur(p, [a, 0.6, a, -1, a + 0.4, -2.4], o, 0.8); }); c.restore(); }
			c.save(); c.translate(0, -Math.abs(q) * 0.4); part(c, "rock" + m, -29, -46, 29, -3, (p) => {
				for (const k of [-1, 1]) { stone(p, k * 20, -17, 6, "#6f5a72", k + 3, o, 1.5); }
				form(p, [-18, -7, -23, -20, -17, -30, -12, -40, 0, -40, 13, -40, 17, -29, 23, -18, 18, -7, 0, -4, -18, -7], "#7d6580", o, 2); clipTo(p, () => { p.beginPath(); p.rect(-22, -41, 44, 36); }, () => { shape(p, [-17, -29, -9, -26, -12, -8, -19, -8], "#654f6a"); shape(p, [8, -38, 16, -30, 9, -28, 2, -33], "#94799a"); });
				for (const pp of [[-3, -39, 1, -33, -3, -29, -1, -26.6], [18, -15, 13, -13, 14, -8], [-16, -14, -12, -12, -13, -9]]) cracks(p, "#c8401a", 2.8, pp), cracks(p, "#ffb03a", 1.3, pp);
				for (const [x, y, r] of [[-9, -38.6, 4], [-4, -40, 3], [12, -36, 3.4]]) leafBlob(p, x, y, r, "#7fb05a", x); foeEyes(p, m, [[-4.6, -20, 4.1, 4.4], [7.4, -20, 4.1, 4.4]], "#f08a1a", o, 2.2); cur(p, [-3.6, -11, 1.6, -13.2, 6.8, -11], o, 1.6); for (const x of [-1, 4]) { box(p, x, -11.6, 2.6, 2.6, 0.4, "#fff3dc"); line(p, o, 0.8); }
			}); c.restore(); break;
		}
		default: {
			c.save(); c.translate(0, Math.sin(t * 4 + e.id) * 3 - 4); c.globalAlpha *= 0.94;
			flameBody(c, 28, 34, t + e.id, SMOKE);
			for (const k of [-1, 1]) { const y = Math.sin(t * 5 + k) * 2; c.save(); c.translate(k * 14, -11 + y); part(c, "smokeA", -5, -5, 5, 5, (p) => { fluff(p, 0, 0, 3.6, 3.2, 7, 0.16, "#a062a0", "#3a1f4a", 1.2); }); c.restore(); }
			part(c, "smoke" + m, -14, -26, 15, 1, (p) => { for (const [x, y, r] of [[-7, -3, 4], [0, -2, 4.6], [7, -3, 4]]) fluff(p, x, y, r, r * 0.75, 8, 0.12, "#c79ac8"); foeEyes(p, m, [[-3.6, -14.6, 3.7, 4.3], [5.4, -14.6, 3.7, 4.3]], "#ff8a3a", "#3a1f4a", 1.5); ball(p, 1, -7, 2.8, 2.3, "#3a0f3a", "#3a1f4a", 0.7); oval(p, 1, -6, 1.6, 0.9, "#ff8a7a"); for (const x of [-7.6, 9.6]) oval(p, x, -9.6, 1.8, 1.1, "#ff9ab0"); }, 0); c.restore();
		}
	}
}

// Guardians and bosses share one body plan; look picks horns, crust, claws and crown.
const LOOKS = [
	{ cols: FIRE, horns: 1 }, { cols: ["#c3205a", "#f04a6a", "#ffb0a0"], horns: 3 }, { cols: HOT, claws: 1, horns: 0 },
	{ cols: SMOKE, crown: 1 }, { cols: ["#ff6a1f", "#ffa02f", "#fff0a0"], crust: 1 }, { cols: ["#ff4a7a", "#ff8a5a", "#fff0b0"], horns: 2, claws: 1 },
	{ cols: ["#7a5a6a", "#c0604a", "#ffb060"], horns: 2, crust: 1 }, { cols: ["#5a4a7a", "#e0503a", "#ffc04a"], crust: 1, claws: 1 },
	{ cols: ["#c0103a", "#ff4a2a", "#ffc94a"], horns: 3, claws: 1, crown: 1 }, { cols: ["#b50d24", "#f5401a", "#ffc531"], horns: 2, claws: 1, crown: 1, crust: 1, grudo: 1 },
];
function drawMonster(c, look, t, o) { if (look > 29) drawSeaBoss(c, look - 30, t, o); else if (look > 19) drawAlien(c, look - 20, t, o); else if (look > 9) drawDemon(c, look - 10, t, o); else soft(c, -80, -116, 80, 16, (p) => monster(p, look, t, o), 4); }

// Scenery -----------------------------------------------------------------

const LAYER_W = 960, LAYER_H = 460, LAYER_Q = 1.5;
const layerCache = {};
function layers(w) {
	if (layerCache[w]) return layerCache[w];
	if (LAYER_KEEP.length > 1) { const old = LAYER_KEEP.shift(); for (const e of layerCache[old] || []) e.width = e.height = 0; delete layerCache[old]; } // each world needs 12 megabytes
	LAYER_KEEP.push(w);
	const th = WORLDS[w], out = [], sky = th.sky[1];
	for (let i = 0; i < 3; i++) {
		const cv = document.createElement("canvas");
		cv.width = LAYER_W * LAYER_Q; cv.height = LAYER_H * LAYER_Q;
		const c = cv.getContext("2d");
		c.scale(LAYER_Q, LAYER_Q); c.lineCap = c.lineJoin = "round";
		const r = rng(w * 97 + i * 13 + 5), base = 250 + i * 55, amp = 46 - i * 9;
		const p1 = r() * 6, p2 = r() * 6;
		const y = (x) => base + Math.sin((x / LAYER_W) * Math.PI * 2 * (1 + i) + p1) * amp * 0.6 + Math.sin((x / LAYER_W) * Math.PI * 2 * (3 + i) + p2) * amp * 0.35;
		const things = [];
		for (let k = 0; k < 9 - i; k++) things.push({ x: ((k + r() * 0.7) / (9 - i)) * LAYER_W, s: (0.7 + r() * 0.7) * (0.75 + i * 0.35), v: r() });
		const col = th.hills[i], cloud = th.decor === "cloud";
		for (const o of things) for (const off of [-LAYER_W, 0, LAYER_W]) { if (Math.abs(o.x + off - LAYER_W / 2) > LAYER_W / 2 + 100 * o.s) continue; c.save(); c.translate(o.x + off, y(o.x) + 5); c.scale(o.s, o.s); far(c, th.decor, col, o.v); c.restore(); }
		const o = () => { c.beginPath(); c.moveTo(0, LAYER_H); if (cloud) { for (let x = 0; x <= LAYER_W; x += 60) { c.moveTo(x + 60, y(x)); c.arc(x, y(x), 60, 0, 7); } c.rect(0, base + 10, LAYER_W, LAYER_H); } else { for (let x = 0; x <= LAYER_W; x += 8) c.lineTo(x, y(x)); c.lineTo(LAYER_W, LAYER_H); c.closePath(); } };
		o(); const next = th.hills[Math.min(2, i + 1)]; c.fillStyle = lin(c, 0, base - amp, 0, LAYER_H, lt(col, 0.07), col, next); c.fill();
		clipTo(c, o, () => {
			if (cloud) for (let x = 0; x <= LAYER_W; x += 60) { oval(c, x - 12, y(x) - 14, 44, 38, lt(col, 0.35)); oval(c, x + 16, y(x) + 30, 50, 34, dk(col, 0.05)); }
			else {
				for (let k = 0; k < 15; k++) { const x = r() * LAYER_W, a = 30 + r() * 90, b = y(x) + 26 + r() * 120, tone = k % 2 ? lt(col, 0.09) : dk(col, 0.06); for (const off of [-LAYER_W, 0, LAYER_W]) oval(c, x + off, b, a, a * 0.24, tone); } // light and dark fields
				c.beginPath(); for (let x = 0; x <= LAYER_W; x += 8) c.lineTo(x, y(x) + 1.6); line(c, lt(col, 0.42), 3.4);
				for (let k = 0; k < 34; k++) { const x = 8 + r() * (LAYER_W - 16), d = r() * r() * 90, q = th.in === "station" || th.space ? 0 : r(); if (q > 0.45 && !/ash|lava|castle|dragon|palace|ore|void|crystal|comet/.test(th.decor)) gras(c, x, y(x) + d + 1, 0.6 + i * 0.2, k, [lt(col, 0.22), dk(col, 0.1)], 4); else { const s = 2 + r() * 4 + i; oval(c, x, y(x) + d + 4, s * 1.5, s * 0.7, dk(col, 0.12)); oval(c, x - s * 0.2, y(x) + d + 3, s, s * 0.45, lt(col, 0.2)); } }
			}
		});
		if (FINE) { c.save(); c.globalCompositeOperation = "source-atop"; c.globalAlpha = 0.36 - i * 0.11; c.fillStyle = lin(c, 0, 90, 0, LAYER_H, sky, sky, lt(sky, 0.3)); c.fillRect(0, 0, LAYER_W, LAYER_H); c.restore(); } // the air between the hills
		out.push(cv);
	}
	return (layerCache[w] = out);
}
function far(c, kind, col, v) { (FAR[kind] || FAR.castle)(c, col, v); }

function drawBackdrop(c, w, camX, vw, vh, t, fire = 0) {
	const th = WORLDS[w], dim_ = th.night || (w >= 6 && w <= 9) || w === 11 || w === 22;
	if (!th.space || !FINE) { c.fillStyle = FINE ? lin(c, 0, 0, 0, vh * 0.85, th.sky[0], mixc(th.sky[0], th.sky[1], 0.42), th.sky[1]) : lin(c, 0, 0, 0, vh * 0.85, th.sky[0], th.sky[1]); c.fillRect(0, 0, vw, vh); }
	if (th.night && !th.space && !th.sea) for (let i = 0; i < 26; i++) { const s = 0.7 + rnd(i) * 1.2; c.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.9 + i * 2)); oval(c, ((rnd(i + 40) * vw * 1.1 - camX * 0.01) % vw + vw) % vw, rnd(i + 80) * vh * 0.5, s, s, "#fff"); } c.globalAlpha = 1;
	const sx = vw * 0.78 - camX * 0.02, sy = vh * 0.2, r = Math.min(46, vh * 0.1);
	if (!drawBackdrop.noSun && !th.sea && (!th.space || w === 29)) { // in part 3 someone has taken the sun
		const col = th.sun ? th.sun : w >= 8 ? "#ffd27a" : w === 7 ? "#dfe4ff" : "#fffbe6"; c.save(); c.translate(sx, sy); c.scale(r / 46, r / 46);
		if (FINE) {
			if (!th.night && w !== 7 && w !== 11) { c.save(); part(c, "strahlen", -250, -250, 250, 250, (p) => { for (let i = 0; i < 14; i++) { p.save(); p.rotate((i / 14) * TAU); p.beginPath(); p.moveTo(0, 0); const a = 0.07 + rnd(i) * 0.08; p.lineTo(Math.cos(-a) * 250, Math.sin(-a) * 250); p.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); p.closePath(); p.fillStyle = rad(p, 0, 0, 170 + rnd(i + 5) * 80, "rgba(255,250,215,.34)", "rgba(255,250,215,.12)", "rgba(255,250,215,0)"); p.fill(); p.restore(); } }, 0); c.restore(); }
			part(c, "sonne" + col, -100, -100, 100, 100, (p) => { p.fillStyle = rad(p, 0, 0, 100, "rgba(255,255,255,.75)", "rgba(255,255,255,.3)", "rgba(255,255,255,0)"); p.fillRect(-100, -100, 200, 200); oval(p, 0, 0, 46, 46, rad(p, -10, -12, 62, lt(col, 0.5), col, mixc(col, th.night ? "#8a94d8" : "#ffc95a", 0.3))); if (th.night) for (const [x, y, q] of [[-14, -10, 9], [12, 8, 12], [16, -20, 6], [-18, 18, 7]]) { oval(p, x, y, q, q * 0.9, mixc(col, "#8a94c8", 0.32)); oval(p, x + 1, y + 1.4, q * 0.8, q * 0.66, mixc(col, "#8a94c8", 0.2)); } }, 0);
		} else { oval(c, 0, 0, 78, 78, "rgba(255,255,255,.12)"); oval(c, 0, 0, 60, 60, "rgba(255,255,255,.16)"); oval(c, 0, 0, 46, 46, col); } c.restore();
	}
	if (th.space) drawSpace(c, w, camX, vw, vh, t);
	else if (th.sea) drawDepth(c, w, camX, vw, vh, t);
	else for (let i = 0; i < 6; i++) {
		const s = 0.75 + ((i * 13) % 5) * 0.14, x = ((i * 271 - camX * 0.06 * s - t * 5) % (vw + 220) + vw + 220) % (vw + 220) - 110, y = vh * (0.09 + ((i * 37) % 23) / 80);
		const l = dim_ ? mixc(th.sky[1], "#ffffff", 0.12) : "#ffffff", d = dim_ ? mixc(th.sky[0], th.sky[1], 0.55) : mixc(th.sky[0], "#ffffff", 0.68);
		c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = dim_ ? 0.42 : 0.92; part(c, "wolke" + (i % 3) + l + d, -66, -40, 66, 32, (p) => cloudPic(p, i % 3, l, d), 0); c.restore();
	}
	const ls = layers(w), y = vh - LAYER_H + 14;
	for (let i = 0; i < 3; i++) {
		let x = -((camX * (0.12 + i * 0.16)) % LAYER_W);
		if (x > 0) x -= LAYER_W;
		const h = LAYER_H * [0.76, 0.86, 1][i]; // the rest is behind the next hill
		for (; x < vw; x += LAYER_W) c.drawImage(ls[i], 0, 0, ls[i].width, h * LAYER_Q, x, y, LAYER_W + 0.5, h);
	}
	if (FINE && !calm.matches) drawAir(c, th.decor, camX, vw, vh, t);
	if (fire) { c.fillStyle = `rgba(255,70,20,${fire})`; c.fillRect(0, 0, vw, vh); }
}

function drawDecor(c, kind, v, t) {
	const l = DECOR[kind] || DECOR.flower, n = l.length / 2, i = Math.min(n - 1, Math.floor(v * n)), how = l[i * 2], what = l[i * 2 + 1];
	if (how[0] === "*") {
		if (how === "*g") { c.save(); c.translate(0, -8); c.rotate(t * 0.6 + v); part(c, "zahnrad", -16, -16, 16, 16, (p) => { for (let k = 0; k < 8; k++) { p.save(); p.rotate(k * 0.785); box(p, -2.8, -13, 5.6, 7, 1, "#c3cee4"); line(p, DARK, 1.4); p.restore(); } ball(p, 0, 0, 9, 9, "#c3cee4", DARK, 1.4); ball(p, 0, 0, 3.4, 3.4, "#7a4634", DARK, 1.2); for (let k = 0; k < 4; k++) oval(p, Math.cos(k * 1.57) * 6, Math.sin(k * 1.57) * 6, 0.9, 0.9, "#7a869e"); }, 1.6); c.restore(); }
		else if (how === "*n") { const col = ["#ff5ad8", "#5affe0", "#ffe45c"][Math.floor(v * 97) % 3]; halo(c, "neon" + col, 0, -10, 26, [1, 3, 5].map((q) => parseInt(col.slice(q, q + 2), 16)).join(",")); box(c, -12, -2, 24, 4, 1.5, "#2c0f5c"); for (let k = 0; k < 3; k++) { const h = 8 + Math.abs(Math.sin(t * 5 + v * 9 + k * 1.3)) * 16; box(c, -9.4 + k * 7, -h, 5, h + 1, 1.5, col); line(c, "#2c0f5c", 1.2); } }
		else if (how === "*v") { c.save(); c.translate(0, -14 + Math.sin(t * 1.5 + v * 9) * 4); halo(c, "stein", 0, 0, 22, "150,100,255"); c.rotate(v * 6 + t * 0.2); part(c, "schwebt", -11, -11, 11, 11, (p) => { stone(p, 0, 0, 8, "#6a48a8", 5, "#1a0c38", 1.5); cracks(p, "#c4a0ff", 1.2, [-4, -2, 0, 1, 3, -2]); }, 1.6); c.restore(); }
		else { part(c, "fackel" + kind, -8, -26, 8, 4, (p) => { box(p, -2.4, -19, 4.8, 20, 1, "#7a4a3c"); line(p, DARK, 1.3); form(p, [-6, -21, -5, -15, 0, -14, 5, -15, 6, -21, 0, -19, -6, -21], "#a0808e", DARK, 1.3); }); flameOn(c, -18, 15 + v * 4, v, t, what()); }
		return;
	}
	c.save(); if (how === "~") c.rotate(Math.sin(t * 1.6 + v * 9) * 0.075); part(c, "deko" + kind + i, -20, -42, 20, 6, what, 1.7); c.restore();
}

function drawCage(c, open, t) {
	const bar = "#9aa3c8"; part(c, "kaefigB", -30, -10, 30, 4, (p) => { box(p, -27, -7, 54, 8, 2, "#7a5a3e"); line(p, INK, 1.6); for (const x of [-15, -2, 11]) cur(p, [x, -6, x + 0.6, -3, x, 0.4], "#4a3424", 1); for (const x of [-23, 23]) oval(p, x, -3, 1.3, 1.3, "#ffd977"); for (const x of [-18, -8, 6, 17]) cur(p, [x, -7, x + 2, -10, x + 5, -9], "#f0cf70", 1.2); });
	c.save(); c.translate(0, -6 - (open ? Math.abs(Math.sin(t * 6)) * 16 : 0)); drawBly(c, t, "#2d9bff", open ? 1 : -1); c.restore();
	if (open) return;
	part(c, "kaefig", -31, -80, 31, -2, (p) => { for (let x = -22; x <= 22; x += 11) { rope(p, [x, -6, x, -30, x, -52], bar, 2.6, INK, 2.4); path(p, [x - 0.7, -8, x - 0.7, -50], false); line(p, "#e6ebff", 0.8); } box(p, -26, -31, 52, 3.6, 1.6, bar); line(p, INK, 1.2); form(p, [-27, -51, -20, -66, 0, -68, 20, -66, 27, -51, 0, -48, -27, -51], "#6a4a78", INK, 1.7); for (const x of [-14, 0, 14]) cur(p, [x * 0.5, -66, x * 0.9, -60, x * 1.2, -51], "#4a3158", 1.1); cur(p, [-20, -56, -14, -63, -5, -65], "#b08ac0", 1.5); p.beginPath(); p.arc(0, -71, 4, 0, TAU); line(p, INK, 4); p.beginPath(); p.arc(0, -71, 4, 0, TAU); line(p, "#ffc933", 1.8); box(p, -5, -33, 10, 10, 2, "#ffc933"); line(p, INK, 1.3); oval(p, 0, -29, 1.5, 1.6, INK); path(p, [0, -29, 0, -25.6], false); line(p, INK, 1.3); });
}
