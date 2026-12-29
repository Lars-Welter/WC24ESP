"use strict";
// Blue World: the paint box. Colours, eyes, fur, leaves, and two ways to give a picture body:
// part() paints something once with light and shadow and then only copies it,
// soft() does the same for figures that look different in every frame.

const LOOK_KEY = "blue-world-grafik";
// 1 rich pictures, 0 simple ones for older devices
let FINE = (() => { try { return localStorage.getItem(LOOK_KEY) === "0" ? 0 : 1; } catch { return 1; } })();

const TAU = Math.PI * 2;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mixes = {};
// a mixed with b, both like #rrggbb
function mixc(a, b, k) {
	const key = a + b + k; if (mixes[key]) return mixes[key];
	const p = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), q = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return (mixes[key] = "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""));
}
const dk = (s, k = 0.3) => mixc(s, "#1a1040", k), lt = (s, k = 0.35) => mixc(s, "#ffffff", k);
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const cur = (c, p, col, w) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); line(c, col, w); };
// A closed curve: x, y, then control point and point in turn
const form = (c, p, fill, col, w) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (col) line(c, col, w); };
const shape = (c, p, fill, col, w) => { path(c, p); if (fill) { c.fillStyle = fill; c.fill(); } if (col) line(c, col, w); };
const ball = (c, x, y, rx, ry, fill, col, w) => { oval(c, x, y, rx, ry, fill); if (col) line(c, col, w); };
const clipTo = (c, fn, inner) => { c.save(); fn(); c.clip(); inner(); c.restore(); };
// Lines with an outline: arms, tails, ropes
const rope = (c, p, col, w, rim = INK, more = 2.8) => { cur(c, p, rim, w + more); cur(c, p, col, w); };

// Pictures that are painted once -----------------------------------------------------------

const SPRITES = new Map(), STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 13, 16];
let spritePx = 0;
const sheet = (w, h) => { const e = document.createElement("canvas"); e.width = w; e.height = h; return e; };
function dropSprites() { for (const s of SPRITES.values()) s.width = s.height = 0; SPRITES.clear(); spritePx = 0; }

// Light from the upper left, shadow at the lower right. s: a sheet, z: pixels per unit, r: how deep.
let dim = null;
const FEW = [0.8, 2], MANY = [0.5, 1, 1.6, 2.3];
function shadeOn(s, w, h, z, r, flip = 1, steps = MANY) {
	const W = Math.ceil(w / 2), H = Math.ceil(h / 2), c = s.getContext("2d");
	if (!dim) dim = [sheet(1, 1), sheet(1, 1)];
	for (const e of dim) if (e.width < W + 2 || e.height < H + 2) { e.width = Math.max(e.width, W + 2); e.height = Math.max(e.height, H + 2); }
	const [m, e] = dim, mc = m.getContext("2d"), ec = e.getContext("2d"), u = (r * z) / 2;
	for (const q of [mc, ec]) { q.save(); q.beginPath(); q.rect(0, 0, W + 2, H + 2); q.clip(); } // only the part that is needed, with a clean edge
	mc.clearRect(0, 0, W + 2, H + 2); mc.drawImage(s, 0, 0, w, h, 0, 0, W, H);
	for (const [dir, col, mode, a] of [[-1, "#2a1262", "multiply", 0.46], [1, "#fffbe0", "overlay", 0.6]]) {
		ec.globalAlpha = 1; ec.globalCompositeOperation = "source-over"; ec.clearRect(0, 0, W + 2, H + 2); ec.drawImage(m, 0, 0, W, H, 0, 0, W, H);
		ec.globalCompositeOperation = "source-in"; ec.fillStyle = col; ec.fillRect(0, 0, W, H);
		ec.globalCompositeOperation = "destination-out"; ec.globalAlpha = steps === FEW ? 0.6 : 0.36;
		for (const k of steps) ec.drawImage(m, 0, 0, W, H, dir * k * u * flip, dir * k * u, W, H);
		c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = a; c.drawImage(e, 0, 0, W, H, 0, 0, w, h); c.restore();
	}
	mc.restore(); ec.restore();
}
// key: everything the picture depends on. The box must hold all of it.
function part(c, key, x0, y0, x1, y1, fn, r = 2.4) {
	const m = c.getTransform(), q = Math.hypot(m.a, m.b) || 1, z = STEPS.find((v) => v >= q * 0.96) || 16, flip = m.a < 0 ? -1 : 1, k = key + "|" + z + (FINE && r ? (flip < 0 ? "<" : ">") : "");
	let s = SPRITES.get(k);
	if (!s) {
		const w = Math.ceil((x1 - x0) * z), h = Math.ceil((y1 - y0) * z);
		if (spritePx + w * h > 14e6) dropSprites(); // old telephones have little memory
		s = sheet(w, h); s.lw = w / z; s.lh = h / z; spritePx += w * h;
		const p = s.getContext("2d"); p.scale(z, z); p.translate(-x0, -y0); p.lineJoin = p.lineCap = "round"; fn(p);
		if (FINE && r) shadeOn(s, w, h, z, r, flip);
		SPRITES.set(k, s);
	}
	c.drawImage(s, x0, y0, s.lw, s.lh);
}
const desks = []; let depth = 0;
function soft(c, x0, y0, x1, y1, fn, r = 2.6) {
	if (!FINE) { fn(c); return; }
	const m = c.getTransform(), z = Math.min(Math.hypot(m.a, m.b) || 1, Math.sqrt(9e5 / ((x1 - x0) * (y1 - y0)))), w = Math.ceil((x1 - x0) * z), h = Math.ceil((y1 - y0) * z);
	const s = desks[depth] || (desks[depth] = sheet(1, 1)); if (s.width < w + 2 || s.height < h + 2) { s.width = Math.max(s.width, w + 2); s.height = Math.max(s.height, h + 2); }
	const p = s.getContext("2d"); depth++;
	p.save(); p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = 1; p.globalCompositeOperation = "source-over"; p.clearRect(0, 0, w + 2, h + 2); p.setTransform(z, 0, 0, z, -x0 * z, -y0 * z); p.lineJoin = p.lineCap = "round";
	try { fn(p); } finally { p.restore(); depth--; }
	shadeOn(s, w, h, z, r, m.a < 0 ? -1 : 1, FEW);
	c.drawImage(s, 0, 0, w, h, x0, y0, w / z, h / z);
}

// Faces -----------------------------------------------------------------------------------

// Big round shiny eyes. look: -1 to 1, where they look. rim: colour of the line around
function eye(c, x, y, rx, ry, col, look = 0, rim = INK) {
	oval(c, x, y, rx, ry, "#fff");
	c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
	const ix = x + rx * 0.16 * look, iy = y + ry * 0.08;
	oval(c, ix, iy, rx * 0.84, ry * 0.86, dk(col, 0.62)); oval(c, ix, iy + ry * 0.16, rx * 0.68, ry * 0.62, col); oval(c, ix, iy + ry * 0.46, rx * 0.46, ry * 0.3, lt(col, 0.45));
	oval(c, ix, iy - ry * 0.04, rx * 0.44, ry * 0.5, "#140c30");
	oval(c, ix - rx * 0.26, iy - ry * 0.36, rx * 0.32, ry * 0.29, "#fff"); oval(c, ix + rx * 0.3, iy + ry * 0.34, rx * 0.15, ry * 0.13, "#fff");
	c.restore(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); line(c, rim, Math.max(0.7, rx * 0.26));
}
const blinks = (t, k = 0) => (t + k) % 3.7 < 0.13;
const lid = (c, x, y, rx, up, col = INK) => cur(c, [x - rx, y, x, y + (up ? -rx * 1.15 : rx * 0.9), x + rx, y], col, Math.max(1, rx * 0.36));
// A ring of little tufts instead of a smooth edge
function fluff(c, x, y, rx, ry, n, d, fill, col, w, seed = 0) {
	c.beginPath();
	for (let i = 0; i <= n; i++) { const a = (i / n) * TAU - 1.57, b = a - Math.PI / n, k = (1 + d * (0.6 + rnd((i % n) + seed) * 0.8)) * 1.05, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(x + Math.cos(b) * rx * k, y + Math.sin(b) * ry * k, px, py); }
	c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (col) line(c, col, w);
}
// Short hairs: x, y in turn
const hairs = (c, p, col, s = 1, w = 0.6) => { for (let i = 0; i < p.length; i += 2) cur(c, [p[i] - s, p[i + 1] - s * 0.4, p[i], p[i + 1] + s, p[i] + s, p[i + 1] - s * 0.4], col, w); };
const fangs = (c, p, s = 1, col = INK) => { for (let i = 0; i < p.length; i += 2) shape(c, [p[i] - 1.5 * s, p[i + 1], p[i], p[i + 1] + 3 * s, p[i] + 1.5 * s, p[i + 1]], "#fff", col, 0.6); };
const scales = (c, x0, y0, x1, y1, s, col, w = 0.6) => { for (let y = y0, k = 0; y <= y1; y += s * 0.8, k++) for (let x = x0 + (k % 2 ? s / 2 : 0); x <= x1; x += s) cur(c, [x - s / 2, y, x, y + s * 0.8, x + s / 2, y], col, w); };

// Plants and stones ------------------------------------------------------------------------

function leafBlob(c, x, y, r, col, seed) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rnd(seed) * 6, q = r * (0.55 + rnd(seed + i) * 0.16); c.moveTo(x, y); c.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85, r * 0.46, r * 0.3, a, 0, TAU); } c.moveTo(x, y); c.ellipse(x, y, r * 0.7, r * 0.6, 0, 0, TAU); c.fill(); }
// A bush or crown made of leaves in three tones. blobs: [x, y, r]
function leaves(c, blobs, col, seed = 1, rim = INK, w = 3) {
	if (rim) { c.beginPath(); for (const [x, y, r] of blobs) { c.moveTo(x + r * 0.96, y); c.arc(x, y, r * 0.96, 0, TAU); } line(c, rim, w); }
	for (const [k, col2, d, n] of [[1, dk(col, 0.26), 0, 5], [0.84, col, -0.12, 5], [0.55, lt(col, 0.26), -0.34, 3], [0.28, lt(col, 0.5), -0.52, 2]]) blobs.forEach(([x, y, r], b) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + seed + b, q = r * k * 0.5 * (n > 1 ? 1 : 0); leafBlob(c, x + Math.cos(a) * q + d * r, y + Math.sin(a) * q + d * r, r * k * 0.62, col2, seed + b * 7 + i); } });
}
function gras(c, x, y, s, seed, cols, n = 7) { for (let i = 0; i < n; i++) { const m = (n - 1) / 2, a = (i - m) * 0.3 + (rnd(seed + i) - 0.5) * 0.3, h = (9 + rnd(seed + i * 3) * 8) * s, p = x + (i - m) * 1.6 * s; c.beginPath(); c.moveTo(p - s, y + 2 * s); c.quadraticCurveTo(p, y - h * 0.5, p + Math.sin(a) * h * 0.7, y - h); c.quadraticCurveTo(p + s, y - h * 0.4, p + s, y + 2 * s); c.fillStyle = cols[i % cols.length]; c.fill(); } }
function stone(c, x, y, r, col, seed = 0, rim = INK, w = 1.4) { const p = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + rnd(seed) * 2, q = 0.86 + rnd(seed + i) * 0.24; p.push([x + Math.cos(a) * r * q, y + Math.sin(a) * r * 0.72 * q]); } c.beginPath(); for (let i = 0; i < 7; i++) { const a = p[i], b = p[(i + 1) % 7], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) { const z = p[6]; c.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } c.quadraticCurveTo(a[0], a[1], mx, my); } c.closePath(); c.fillStyle = col; c.fill(); if (rim) line(c, rim, w); cur(c, [x - r * 0.5, y - r * 0.12, x - r * 0.2, y - r * 0.46, x + r * 0.3, y - r * 0.36], "rgba(255,255,255,.45)", Math.max(0.7, r * 0.12)); }
function petals(c, x, y, r, n, col, mid = "#ffd23a", rim = INK, w = 0.8, turn = 0) { for (let i = 0; i < n; i++) { c.save(); c.translate(x, y); c.rotate((i / n) * TAU + turn); c.beginPath(); c.ellipse(r * 0.62, 0, r * 0.5, r * 0.33, 0, 0, TAU); c.fillStyle = col; c.fill(); if (rim) line(c, rim, w); cur(c, [r * 0.34, 0, r * 0.6, 0, r * 0.86, 0], lt(col, 0.5), w * 0.7); c.restore(); } oval(c, x, y, r * 0.36, r * 0.36, mid); if (rim) line(c, rim, w * 0.8); oval(c, x - r * 0.1, y - r * 0.1, r * 0.12, r * 0.1, "#fff"); }
const cracks = (c, col, w, ...ps) => { for (const p of ps) { path(c, p, false); line(c, col, w); } };
const star4 = (c, x, y, r, col = "#fff") => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.26 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); };
// Soft light around something
const halo = (c, key, x, y, r, col) => { if (!FINE) return; c.save(); c.translate(x, y); part(c, "halo" + key + r, -r, -r, r, r, (p) => { p.fillStyle = rad(p, 0, 0, r, `rgba(${col},.62)`, `rgba(${col},.2)`, `rgba(${col},0)`); p.fillRect(-r, -r, r * 2, r * 2); }, 0); c.restore(); };

// The colour decides which little thing makes this rabbit special.
const TRAITS = { "#4a7dff": "spots", "#28c3f0": "flower", "#6f8bff": "scarf", "#ff9ec2": "lash", "#8fd36a": "spots", "#ffb35a": "gap", "#c9a0ff": "flower" };
// Round, with little tufts at the cheeks
const bunny = (c) => { c.beginPath(); for (let i = 0; i <= 30; i++) { const a = (i / 30) * TAU - 1.57, b = a - Math.PI / 30, k = Math.abs(Math.cos(a)) > 0.82 && Math.sin(a) > -0.3 && i % 30 ? 1.1 : 1.008, r = 1 + Math.max(0, Math.sin(a)) * 0.04, x = Math.cos(a) * 14 * r, y = -13.8 + Math.sin(a) * 12.9; if (!i) c.moveTo(x, y); else c.quadraticCurveTo(Math.cos(b) * 14 * r * k, -13.8 + Math.sin(b) * 12.9 * k, x, y); } c.closePath(); };
const lotteBow = (c) => part(c, "bow", -12, -40, 12, -22, (p) => { for (const k of [-1, 1]) { form(p, [0, -30, k * 3, -37.4, k * 9, -36.4, k * 10.4, -31, k * 8.6, -25.6, k * 3, -25, 0, -30], "#ffe45c", INK, 1.2); cur(p, [k * 2, -30.2, k * 5, -31.6, k * 7.4, -31], "#d9a81a", 0.8); } ball(p, 0, -30, 2.6, 2.6, "#fff6c0", INK, 1); });
function lars(c, o) {
	const run = o.run || 0, air = o.air, t = o.t || 0, w = o.weapon || 0, q = o.swing >= 0 ? o.swing : -1;
	const step = run && !air ? Math.sin(run) : 0, rise = air && (o.vy || 0) < 0;
	const bob = air ? 0 : run ? -Math.abs(Math.cos(run)) * 1.8 : Math.sin(t * 2.6) * 0.5;
	const H = FITS[o.fit || 0], P = pose(w, q, step, t), glove = "#8a5228", sleeve = H.shirt;
	c.save();
	c.lineJoin = c.lineCap = "round";
	c.scale(1, 1.02);
	if (o.swim) { c.translate(0, -20); c.rotate(o.swim * 0.62); c.translate(0, 20); } else if (run || air) { c.translate(0, -16); c.rotate(air ? 0.03 : 0.08); c.translate(0, 16); }

	// cape
	const blow = (run ? 9 : 0) + (air ? 6 : 0) + Math.sin(t * (run ? 9 : 2.2)) * (run ? 2.4 : 1.2), lift = air ? (rise ? -2 : 12) : run ? 5 : 0;
	const cape = () => {
		c.beginPath(); c.moveTo(3, -35 + bob); c.quadraticCurveTo(-9 - blow * 0.5, -34 + bob, -11 - blow, -21 - lift * 0.6);
		c.quadraticCurveTo(-12 - blow, -12 - lift, -16 - blow, -5 - lift);
		c.quadraticCurveTo(-10 - blow * 0.7, -7 - lift * 0.8, -7 - blow * 0.5, -4 - lift * 0.7); c.quadraticCurveTo(-3, -6 - lift * 0.4, 2, -11); c.closePath();
	};
	cape(); c.fillStyle = H.cape; c.fill();
	c.save(); c.clip(); c.beginPath(); c.moveTo(-1, -34); c.quadraticCurveTo(-5 - blow * 0.4, -20, -7 - blow * 0.5, -2 - lift * 0.7); c.lineTo(6, 0); c.lineTo(6, -34); c.closePath(); c.fillStyle = H.capeIn; c.fill(); c.restore();
	clipTo(c, cape, () => {
		const d = dk(H.cape, 0.3), l = lt(H.cape, 0.3); cur(c, [-3, -33, -9 - blow * 0.6, -22, -11 - blow * 0.8, -3], d, 1.2); cur(c, [0, -33, -5 - blow * 0.3, -20, -6 - blow * 0.4, -3], d, 1); cur(c, [-6, -32, -11 - blow * 0.7, -22, -14 - blow, -5], l, 0.9);
		c.setLineDash([1.6, 2.4]); cape(); line(c, "#ffd977", 4.6); c.setLineDash([]); cape(); line(c, H.cape, 3);
	});
	cape(); line(c, INK, 1.6);

	// far arm: swings against the legs, or helps to hold the weapon
	const free = !P.other;
	const far = P.other || (air ? [-9, rise ? -20 : -32] : run ? [-2 - step * 9, -20 - Math.abs(step) * 2.5] : [-7, -17]);
	if (free) { limb(c, -3, -30 + bob, far[0], far[1] + bob, 7.6, -0.9, 5, H.shade); oval(c, far[0], far[1] + bob, 3.4, 3.4, "#6b3d1c"); line(c, INK, 1.4); }

	// legs with knees
	for (const k of [-1, 1]) {
		const ph = run + (k > 0 ? 0 : Math.PI);
		let fx = k * 4.2 + 0.5, fy = -4, tilt = 0;
		if (o.ride) { if (k < 0) continue; fx = 7; fy = -1.5; tilt = -0.1; } else if (o.swim) { const s = Math.sin(t * 13 + (k > 0 ? 0 : Math.PI)); fx = k * 2 - 4 + s * 5.5; fy = -4 - Math.max(0, -s) * 3; tilt = 0.85; } else if (air) // the other leg is behind the animal
			 { [fx, fy, tilt] = rise ? (k > 0 ? [8, -11, 0.1] : [-7, -5, 0.7]) : k > 0 ? [8, -5, -0.25] : [-5, -4, 0.3]; }
		else if (run) { fx = Math.sin(ph) * 11; const up = Math.max(0, Math.cos(ph)); fy = -4 - up * 6.5; tilt = fx < -2 ? 0.55 : fx > 5 ? -0.25 : 0.1; }
		limb(c, k * 2.6, -18 + bob * 0.6, fx, fy - 1, 7.6, -0.9, 5.4, k < 0 ? H.legs[0] : H.legs[1]);
		c.save(); c.translate(fx, fy); c.rotate(tilt);
		c.beginPath(); c.moveTo(-3.6, -3.6); c.lineTo(3, -3.6); c.quadraticCurveTo(3.4, -1.2, 5.8, -0.6); c.quadraticCurveTo(8.6, 0.2, 8, 4); c.lineTo(-3.8, 4); c.closePath();
		c.fillStyle = k < 0 ? "#643616" : "#8a4f24"; c.fill(); line(c, INK, 1.5);
		path(c, [-3.4, 2.7, 7.4, 2.7], false); line(c, "#4a2510", 0.9); for (const x of [-0.6, 1.2]) { path(c, [x, -2.2, x + 1.5, -1.2], false); line(c, "#f0cf96", 0.6); } if (k > 0) cur(c, [4.6, 0.5, 5.8, 0.5, 6.6, 1.2], "#c98a55", 0.8);
		fluff(c, -0.4, -4, 4.4, 1.7, 9, 0.2, k < 0 ? "#c9a878" : "#f3dcb0", INK, 1.1);
		c.restore();
	}
	c.translate(0, bob);

	// tunic with skirt, belt and collar
	const tunic = () => {
		c.beginPath(); c.moveTo(-6.5, -34); c.quadraticCurveTo(1, -36, 7, -33.5); c.quadraticCurveTo(9.5, -27, 7.6, -20);
		c.lineTo(9.6 + step, -14.8); c.quadraticCurveTo(1, -12, -8.8 + step, -14.8); c.lineTo(-7, -20); c.quadraticCurveTo(-9, -28, -6.5, -34); c.closePath();
	};
	tunic(); c.fillStyle = H.shirt; c.fill();
	c.save(); c.clip();
	c.fillStyle = H.shade; c.beginPath(); c.moveTo(-12, -36); c.lineTo(-3, -36); c.quadraticCurveTo(-5, -24, -2, -8); c.lineTo(-14, -8); c.closePath(); c.fill();
	c.fillStyle = H.band; c.beginPath(); c.moveTo(-12, -16.6); c.quadraticCurveTo(1, -13.8, 13, -16.6); c.lineTo(13, -8); c.lineTo(-12, -8); c.closePath(); c.fill();
	if (o.armor) {
		const [m, hi, lo] = [, ["#b87c45", "#dba66c", "#8c5a2c"], ["#a9e4ff", "#f0fcff", "#6fb9e6"], ["#8d8bff", "#d3d6ff", "#5f5bd6"], ["#3fb58a", "#a8f0cc", "#24805e"], ["#ffc24a", "#fff0b0", "#c98a1a"], ["#5fd0ff", "#ffffff", "#2f8fe0"]][o.armor];
		c.fillStyle = m; c.fillRect(-12, -33, 26, 12.5);
		c.fillStyle = lo; c.fillRect(-12, -33, 7.5, 12.5);
		path(c, [2, -33, 7, -33, 4.5, -21, 0, -21]); c.fillStyle = hi; c.fill();
	}
	c.fillStyle = "#7a451f"; c.fillRect(-12, -21.5, 26, 4);
	c.restore();
	clipTo(c, tunic, () => {
		if (!o.armor) {
			const d = dk(H.shirt, 0.24); cur(c, [6.5, -32, 5, -27, 6.6, -22.5], d, 0.7); cur(c, [-1, -22.4, 0.4, -26, -1.6, -29], d, 0.7);
			c.setLineDash([1.1, 1.6]); path(c, [2.4, -33, 1.8, -22], false); line(c, dk(H.shirt, 0.36), 0.6); c.setLineDash([]); for (const y of [-30.5, -27.5, -24.6]) ball(c, 3.8, y, 0.8, 0.8, "#ffc933", "#a06a10", 0.4);
		} else { path(c, [-12, -26.6, 0, -25.4, 14, -26.6], false); line(c, "rgba(20,16,60,.35)", 0.8); for (const [x, y] of [[-4, -31], [7, -31], [-4.6, -23.4], [6.4, -23.4]]) ball(c, x, y, 0.8, 0.8, "#fff", "rgba(20,16,60,.5)", 0.4); star4(c, 3.4, -28.6, 2.4, "#fff"); }
		cur(c, [3.6, -17, 3.4, -15, 4.4, -13], dk(H.shirt, 0.24), 0.7); cur(c, [-3, -17, -3.4, -15, -2.6, -13], dk(H.shirt, 0.24), 0.7);
		c.setLineDash([1, 1.6]); path(c, [-12, -20.8, 14, -20.8], false); line(c, "#d9a066", 0.5); path(c, [-12, -18.2, 14, -18.2], false); line(c, "#d9a066", 0.5); c.setLineDash([]);
	});
	tunic(); line(c, INK, 1.6);
	box(c, -7, -21.9, 4.8, 5.4, 1.4, "#a8653a"); line(c, INK, 0.9); path(c, [-7, -19.6, -2.2, -19.6], false); line(c, "#5c3315", 0.6); oval(c, -4.6, -19.2, 0.7, 0.7, "#ffd977");
	box(c, 0.5, -22.5, 6, 5.6, 1.5, HERO.belt); line(c, INK, 1.2); box(c, 2.2, -21, 2.6, 2.6, 0.6, "#7a451f"); cur(c, [1.4, -21.6, 2.4, -21.9, 3.6, -21.9], "#fff6c0", 0.6);
	if (P.back) held(c, P, w);

	// head: neck, ear, face, hair
	c.save();
	c.translate(2, -45.6); c.rotate(run ? -0.04 : air ? (rise ? -0.1 : 0.08) : Math.sin(t * 1.3) * 0.02);
	const tail = Math.sin(t * 8) * 1.6, wind = run ? 5 : air ? 3 : 0;
	for (const [dy, len] of [[0, 9], [2.5, 7]]) { c.beginPath(); c.moveTo(-9.5, -2); c.quadraticCurveTo(-13 - wind * 0.4, -4 + dy, -10 - len - wind, 1 + dy * 2 + tail - wind * 0.5); line(c, INK, 5); c.beginPath(); c.moveTo(-9.5, -2); c.quadraticCurveTo(-13 - wind * 0.4, -4 + dy, -10 - len - wind, 1 + dy * 2 + tail - wind * 0.5); line(c, H.band, 2.6); }
	const face = () => { c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(10, -14, 11, -2.5); c.quadraticCurveTo(13.2, 0.6, 11, 2.2); c.quadraticCurveTo(10.6, 8, 4, 9.8); c.quadraticCurveTo(-6, 10.4, -9, 2); c.closePath(); };
	const curve = (p, w, col) => { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); line(c, col, w); };
	// back of the hair
	c.beginPath(); c.moveTo(-4, 6); c.quadraticCurveTo(-9, 7, -13, 4.5); c.quadraticCurveTo(-10.5, 2.5, -10.8, 0.5); c.quadraticCurveTo(-13, 0.5, -15, -2); c.quadraticCurveTo(-12, -3, -11.5, -6);
	c.quadraticCurveTo(-13, -8, -13.5, -11.5); c.quadraticCurveTo(-9.5, -10.5, -8, -12.5); c.quadraticCurveTo(-7, -17, -10, -20); c.quadraticCurveTo(-3, -18.5, 0, -16.5); c.quadraticCurveTo(3, -18.5, 3, -21);
	c.quadraticCurveTo(7.5, -18, 8.5, -14); c.quadraticCurveTo(11, -14, 13, -15); c.quadraticCurveTo(13, -9, 10.5, -5); c.lineTo(0, 0); c.closePath();
	c.fillStyle = HERO.hair; c.fill(); line(c, INK, 1.6);
	for (const [p, w, col] of [[[-6, -13, 0, -16, 6, -13.8], 2.2, "#a5673a"], [[-9, -18.6, -6, -16, -5.6, -13], 0.8, "#4a280c"], [[2.4, -19.6, 2.2, -17, 0.6, -14.4], 0.8, "#4a280c"], [[11.6, -13.6, 9.6, -12, 8.6, -9], 0.8, "#4a280c"], [[-13, -10.6, -10, -9, -8.6, -6], 0.8, "#4a280c"], [[-14, -1.8, -11, -2, -8.8, -3.6], 0.8, "#4a280c"], [[-11.6, 4.2, -9, 4.4, -7, 2.8], 0.8, "#4a280c"], [[-3, -17.4, 1, -17.6, 4, -15.6], 0.8, "#cf9058"], [[4, -19, 6, -17, 6.8, -14.6], 0.7, "#cf9058"]]) curve(p, w, col);
	face(); c.fillStyle = HERO.skin; c.fill();
	c.save(); c.clip(); oval(c, -7.5, 6, 7, 9, "#e9b186"); oval(c, 1, 5.2, 2.4, 1.5, "#f7a58c"); oval(c, 10.4, 4.8, 1.8, 1.4, "#f7a58c"); c.restore();
	face(); line(c, INK, 1.6);
	const mood = o.face || (q >= 0 ? "fight" : air && (o.vy || 0) > 420 ? "fear" : "calm"), wide = mood === "wow" || mood === "fear" ? 1.16 : 1;
	if (mood === "joy") { lid(c, 2.6, 1.6, 2.5, true); lid(c, 8.8, 1.6, 1.9, true); }
	else if (mood !== "fear" && blinks(t)) { lid(c, 2.8, 0.6, 2.4, false); lid(c, 8.8, 0.6, 1.8, false); }
	else { eye(c, 2.6, -0.1, 2.85 * wide, 3.7 * wide, "#2f7df0", 0.6); eye(c, 8.7, -0.1, 2.1 * wide, 3.45 * wide, "#2f7df0", 0.6); }
	for (const [x, y] of [[-1.7, 4.6], [-0.4, 5.4], [0.9, 4.6]]) oval(c, x, y, 0.38, 0.34, "#d5875a");
	const up = mood === "wow" || mood === "fear" ? 1.8 : 0, brow = mood === "fight" ? 1.2 : mood === "fear" ? -1.1 : 0;
	path(c, [0, -4.7 - up - brow * 0.3, 4.8, -4.9 - up + brow], false); line(c, "#4a2810", 1.5); path(c, [7.3, -4.7 - up + brow, 10.2, -4.7 - up - brow * 0.3], false); line(c, "#4a2810", 1.4);
	if (mood === "fight") { form(c, [4.2, 5.2, 6.6, 4.6, 9, 5.2, 8.4, 8, 6.4, 8.2, 4.6, 8, 4.2, 5.2], "#8a2c36", INK, 0.9); box(c, 4.9, 5.3, 3.6, 1, 0.3, "#fff"); }
	else if (mood === "wow") { ball(c, 6.4, 6.9, 1.7, 2, "#8a2c36", INK, 0.9); oval(c, 6.4, 7.9, 1, 0.7, "#ff8a9a"); }
	else if (mood === "fear") cur(c, [4, 7.2, 4.9, 5.8, 5.8, 6.8, 6.7, 7.8, 7.6, 6.7, 8.2, 6, 8.8, 6.9], INK, 1.1);
	else if (mood === "joy") { form(c, [3.6, 5, 6.4, 5.8, 9.2, 4.8, 8.8, 8.6, 6.4, 8.8, 4, 8.6, 3.6, 5], "#9c2f3a", INK, 0.9); oval(c, 6.4, 7.8, 1.5, 0.9, "#ff8a9a"); box(c, 4.8, 5.5, 3.2, 1, 0.3, "#fff"); }
	else form(c, [3.9, 5.2, 6.6, 6.7, 9, 5, 7.4, 8.4, 6, 8, 4.6, 7.4, 3.9, 5.2], "#9c2f3a", INK, 0.8);
	// headband, then the fringe that falls over it
	curve([-10.4, -5, 1, -9.8, 11, -6.6], 5.6, INK); curve([-10.4, -5, 1, -9.8, 11, -6.6], 3.2, H.band);
	c.beginPath(); c.moveTo(-6, -12.5); c.quadraticCurveTo(-4, -7, -6.5, -2.5); c.quadraticCurveTo(-1.5, -4.5, -0.5, -8.5); c.quadraticCurveTo(0.8, -6, 0.2, -3.4); c.quadraticCurveTo(4.6, -5.5, 5, -9.4); c.quadraticCurveTo(6.6, -8, 6.6, -6); c.quadraticCurveTo(10, -9, 8.5, -13.5); c.closePath();
	c.fillStyle = HERO.hair; c.fill(); 
	c.beginPath(); c.moveTo(-5.4, -10.5); c.quadraticCurveTo(-4.6, -6, -6.5, -2.5); c.quadraticCurveTo(-1.5, -4.5, -0.5, -8.5); c.quadraticCurveTo(0.8, -6, 0.2, -3.4); c.quadraticCurveTo(4.6, -5.5, 5, -9.4); c.quadraticCurveTo(6.6, -8, 6.6, -6); c.quadraticCurveTo(8.8, -8, 8.8, -11); line(c, INK, 1.4);
	for (const [p, w, col] of [[[-4.4, -11.6, -3.4, -7.5, -5, -4.4], 0.7, "#4a280c"], [[-2.4, -12, -1.6, -9, -2.6, -6.2], 0.8, "#a5673a"], [[1.2, -12.6, 2.4, -9.6, 1.6, -6], 0.7, "#4a280c"], [[3.2, -13, 4, -10.6, 3, -7.4], 0.8, "#a5673a"], [[6.6, -13, 7.4, -11, 7, -8.6], 0.7, "#4a280c"]]) curve(p, w, col);
	oval(c, -5.6, 2.4, 2.3, 3, HERO.skin); line(c, INK, 1.3); curve([-6.5, 1.3, -4.6, 1.1, -5.4, 3.8], 0.7, "#c98258");
	if (o.hat) hutOn(c, o.hat, t); else if (H.hat) H.hat(c);
	if (o.sea && (o.hat || (o.fit !== 11 && o.fit !== 4))) helm4(c, 1, -6, o.hat ? 24 : 21);
	c.restore();

	// scarf over the collar
	c.beginPath(); c.moveTo(-6, -35); c.quadraticCurveTo(2, -31, 9, -35); line(c, INK, 6); c.beginPath(); c.moveTo(-6, -35); c.quadraticCurveTo(2, -31, 9, -35); line(c, H.scarf, 3.4); for (const x of [-4, -1, 2, 5]) cur(c, [x, -35.2 + (x + 4) * (5 - x) * 0.09, x + 0.7, -34, x + 0.4, -32.4 + (x + 4) * (5 - x) * 0.05], dk(H.scarf, 0.3), 0.6); cur(c, [-4.6, -35, 2, -32, 7.6, -35.2], lt(H.scarf, 0.4), 0.7);

	// the hand that helps comes from behind, the weapon arm lies on top
	if (!free) { limb(c, 5, -30, P.other[0], P.other[1], 8, 0.8, 4.6, H.shade); oval(c, P.other[0], P.other[1], 3.4, 3.4, "#6b3d1c"); line(c, INK, 1.4); }
	if (!P.back) held(c, P, w);
	limb(c, SHOULDER[0] - 3, SHOULDER[1] + 0.5, P.hand[0], P.hand[1], 8.4, 0.9, 5.4, sleeve);
	c.save(); c.translate(SHOULDER[0] - 3, SHOULDER[1]);
	c.beginPath(); c.ellipse(-0.5, 0, 5, 4.2, 0, 0, 7); c.fillStyle = ["#e9f1ff", "#c98f55", "#d3f4ff", "#a9a8ff", "#7fe0b4", "#ffd97a", "#c8f4ff"][o.armor || 0]; c.fill(); line(c, INK, 1.4); if (o.armor) { cur(c, [-3.4, -1.4, -0.6, -3, 2.4, -2], "#fff", 0.9); oval(c, -0.4, 1.4, 0.8, 0.7, "rgba(20,16,60,.5)"); } else cur(c, [-3.6, 1.6, -0.4, 3, 3, 1.8], dk(H.shirt, 0.3), 0.7); c.restore();
	c.save(); c.translate(P.hand[0], P.hand[1]); c.rotate(P.a);
	box(c, -3.9, -3.6, 7.8, 7.2, 3, glove); line(c, INK, 1.4); path(c, [-1.6, -1.2, 3, -1.2], false); line(c, "#5c3315", 0.9); path(c, [-1.6, 1.2, 3, 1.2], false); line(c, "#5c3315", 0.9);
	c.restore();
	c.restore();
}
function flameNow(c, w, h, u, cols) {
	const layer = (k, a0) => {
		const a = w * 0.5 * k, b = h * k, f = (i) => Math.sin(u + i * 1.9) * w * 0.05;
		c.beginPath(); c.moveTo(0, a0); c.bezierCurveTo(-a * 1.25, a0, -a * 1.3, -b * 0.42, -a * 0.86, -b * 0.62);
		c.quadraticCurveTo(-a * 0.9, -b * 0.78, -a * 0.72 + f(1), -b * 0.92); c.quadraticCurveTo(-a * 0.42, -b * 0.82, -a * 0.34, -b * 0.76); c.quadraticCurveTo(-a * 0.18, -b * 0.98, f(2), -b * 1.12);
		c.quadraticCurveTo(a * 0.3, -b * 0.95, a * 0.32, -b * 0.76); c.quadraticCurveTo(a * 0.5, -b * 0.8, a * 0.74 + f(3), -b * 0.94); c.quadraticCurveTo(a * 0.9, -b * 0.78, a * 0.86, -b * 0.62); c.bezierCurveTo(a * 1.3, -b * 0.42, a * 1.25, a0, 0, a0); c.closePath();
	};
	const rim = cols[3] || "#5a0f12";
	layer(1, 0); c.fillStyle = lin(c, 0, -h, 0, 0, lt(cols[0], 0.12), cols[0], dk(cols[0], 0.18)); c.fill(); line(c, rim, Math.max(1.5, w * 0.036));
	layer(0.8, -h * 0.03); c.fillStyle = lin(c, 0, -h * 0.9, 0, 0, cols[1], lt(cols[1], 0.14)); c.fill();
	layer(0.55, -h * 0.05); c.fillStyle = lin(c, 0, -h * 0.6, 0, 0, cols[2], lt(cols[2], 0.3)); c.fill();
	if (w > 15) { layer(0.3, -h * 0.07); c.fillStyle = lt(cols[2], 0.6); c.fill(); for (const k of [-1, 1]) cur(c, [k * w * 0.42, -h * 0.26, k * w * 0.46, -h * 0.44, k * w * 0.32, -h * 0.6 + Math.sin(u + k) * h * 0.03], lt(cols[1], 0.45), w * 0.03); }
	if (w > 20) for (let i = 0; i < 4; i++) { const k = ((u / TAU) + i * 0.27) % 1; oval(c, (rnd(i) - 0.5) * w * 0.9, -h * (0.62 + k * 0.56), w * 0.026 * (1.3 - k), w * 0.026 * (1.3 - k), cols[2]); }
}
// The mood of a monster: x when it was hit, b while it blinks
const temper = (e, t) => (e.flash > 0 ? "x" : blinks(t, (e.id || 0) * 0.7) ? "b" : "");
// Grumpy but dear. list: [x, y, rx, ry], from left to right
function foeEyes(c, m, list, col, rim, browW = 1.5, look = 0.5) {
	const mid = list.reduce((a, q) => a + q[0], 0) / list.length;
	for (const [x, y, rx, ry] of list) {
		const k = list.length > 1 ? Math.sign(x - mid) : 0;
		if (m === "x") { path(c, [x + (k || 1) * rx * 0.8, y - ry * 0.7, x - (k || 1) * rx * 0.7, y, x + (k || 1) * rx * 0.8, y + ry * 0.7], false); line(c, rim, Math.max(1.2, rx * 0.4)); continue; }
		if (m === "b") { lid(c, x, y, rx * 0.8, false, rim); continue; }
		eye(c, x, y, rx, ry, col, look, rim);
		if (browW) { path(c, [x + k * rx * 1.25, y - ry * 1.42, x - k * rx * 0.95, y - ry * (k ? 0.78 : 1.3)], false); line(c, rim, browW); }
	}
}
const RED = "#5a0f12";
// moves the paper; the caller restores it
const at0 = (c, x, y) => { c.save(); c.translate(x, y); return c; };
// The striped tail of a raccoon, from the body to the left
const ringTail = (c, a, b) => part(c, "tail" + a, -28, -9, 7, 9, (p) => { fluff(p, -11, 0, 15, 6.6, 22, 0.07, a, INK, 1.5); clipTo(p, () => fluff(p, -11, 0, 15, 6.6, 22, 0.07), () => { for (const x of [-4, -12, -20]) shape(p, [x - 2, -9, x + 2, -9, x + 1, 9, x - 3, 9], b); p.fillStyle = b; p.fillRect(-30, -9, 6.4, 18); }); });
function monster(c, look, t, o) {
	const k = LOOKS[look], d = o.dir || 1, open = o.open || 0, arm = o.arm || 0;
	// Drawn about 74 wide and 78 high at size 1.
	for (const s of [-1, 1]) {
		c.save();
		c.translate(s * 32, -36 + Math.sin(t * 3 + s) * 2);
		c.rotate(s * (0.35 - arm * 1.9));
		c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(s * 16, 0, s * 9, 22); c.lineTo(s * -4, 20); c.quadraticCurveTo(s * 2, 8, -4, 6); c.closePath();
		c.fillStyle = k.cols[0]; c.fill(); line(c, "#5a0f12", 2.4); cur(c, [s * 5, -1, s * 9, 6, s * 5, 16], lt(k.cols[1], 0.2), 2.2);
		oval(c, s * 4, 24, 10, 9, k.crust ? "#6a5472" : k.cols[1]); line(c, "#5a0f12", 2.4); for (const i of [-1, 1]) cur(c, [s * 4 + i * 3, 31, s * 4 + i * 3.4, 28, s * 4 + i * 2.4, 25], "#5a0f12", 1.4); cur(c, [s * 4 - 5, 20, s * 4 - 2, 17, s * 4 + 3, 17.4], "rgba(255,255,255,.5)", 1.6);
		if (k.claws) for (const i of [-1, 0, 1]) { path(c, [s * 4 + i * 6 - 2.5, 30, s * 4 + i * 7, 40, s * 4 + i * 6 + 2.5, 30]); c.fillStyle = "#fff0c8"; c.fill(); line(c, "#5a0f12", 1.4); }
		c.restore();
	}
	for (const s of [-1, 1]) { form(c, [s * 14 - 10, 0, s * 14 - 11, -10, s * 14, -11, s * 14 + 11, -10, s * 14 + 10, 0, s * 14, 2.4, s * 14 - 10, 0], "#7a1c26", "#3a0610", 2); for (const i of [-5, 0, 5]) shape(c, [s * 14 + i - 2, -1.6, s * 14 + i, 2.6, s * 14 + i + 2, -1.6], "#ffe9c4", "#3a0610", 0.9); }
	if (k.horns) for (const s of [-1, 1]) for (let i = 0; i < k.horns; i++) {
		c.save(); c.translate(s * (19 + i * 6), -56 + i * 11); c.rotate(s * (0.35 + i * 0.4));
		c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-5 * s, -14, s * 6, -24); c.quadraticCurveTo(8, -8, 7, 4); c.closePath();
		c.fillStyle = "#5a3a62"; c.fill(); line(c, "#22101f", 2); c.clip(); for (const y of [0, -6, -12]) cur(c, [-5 + y * 0.1, y, 1, y + 2.4, 6 + y * 0.1, y - 1], "#a583b0", 1.2); c.restore();
	}
	c.save(); c.translate(0, -5); flameBody(c, 70, 70, t, k.cols); c.restore();
	if (k.crust) {
		for (const s of [-1, 1]) { path(c, [s * 38, -34, s * 30, -50, s * 18, -47, s * 21, -36, s * 33, -28]); c.fillStyle = "#6a5472"; c.fill(); line(c, "#22101f", 2); cracks(c, "#ff8a3a", 1.6, [s * 34, -34, s * 28, -39, s * 29, -44]); leafBlob(c, s * 22, -47, 3.6, "#7fb05a", 1); }
		path(c, [-20, -10, -12, -19, 12, -19, 20, -10, 12, -5, -12, -5]); c.fillStyle = "#6a5472"; c.fill(); line(c, "#22101f", 2); cracks(c, "#ff8a3a", 1.6, [-10, -17, -6, -12, -9, -7], [9, -18, 6, -13, 11, -10]);
	}
	if (k.crown) {
		path(c, [-20, -62, -24, -84, -11, -72, 0, -90, 11, -72, 24, -84, 20, -62]); c.fillStyle = k.grudo ? "#ffc933" : "#d8dff2"; c.fill(); line(c, "#5a2a0a", 2.4);
		oval(c, 0, -69, 4, 4, "#1d6bff"); line(c, "#5a2a0a", 1.4); oval(c, -1.2, -70.4, 1.2, 1.1, "#fff"); for (const s of [-1, 1]) { ball(c, s * 12, -67, 2.6, 2.6, "#ff5a8a", "#5a2a0a", 1); ball(c, s * 24, -85, 2.4, 2.4, "#fff3b0", "#5a2a0a", 1); } ball(c, 0, -91, 2.8, 2.8, "#fff3b0", "#5a2a0a", 1); cur(c, [-19, -64, 0, -60.6, 19, -64], "#fff6c8", 1.2);
	}
	c.translate(d * 4, 0);
	const m = o.flash > 0 ? "x" : blinks(t, look) ? "b" : ""; foeEyes(c, m, [[-13, -42, 8.6, 9.4], [13, -42, 8.6, 9.4]], k.horns === 3 ? "#d83a8a" : "#e8701a", "#5a0f12", 4.4, d * 0.8);
	for (const s of [-1, 1]) oval(c, s * 24, -31, 4, 2.4, "rgba(255,90,90,.75)"); for (const s of [-1, 1]) oval(c, s * 2.4, -32.6, 1.1, 1, "#5a0f12");
	const mh = 5 + open * 9;
	c.beginPath(); c.moveTo(-17, -27); c.quadraticCurveTo(0, -22, 17, -27); c.quadraticCurveTo(13, -25 + mh * 1.8, 0, -24 + mh * 1.8); c.quadraticCurveTo(-13, -25 + mh * 1.8, -17, -27); c.closePath();
	c.fillStyle = "#3a0610"; c.fill(); line(c, "#5a0f12", 2); if (mh > 7) { c.save(); c.clip(); oval(c, 0, -21 + mh * 1.8, 9, 5, "#ff6a7a"); c.restore(); }
	for (const x of [-11, -3.5, 4, 11]) { path(c, [x - 3, -25, x, -18, x + 3, -25]); c.fillStyle = "#fff8e0"; c.fill(); line(c, "#5a0f12", 0.9); }
}
function demon(c, look, t, o) {
	const k = DEMONS[look], d = o.dir || 1, open = o.open || 0, arm = o.arm || 0, br = Math.sin(t * 2.4);
	c.save(); c.scale(d, 1);
	if (k.wings) for (const s of [-1, 1]) { c.save(); c.translate(s * 14, -52); batWing(c, s, Math.sin(t * 3) * 0.16 - 0.35 - arm * 0.5, k.wings, 2.3); c.restore(); }
	if (k.cape) { c.beginPath(); c.moveTo(-18, -58); c.quadraticCurveTo(-46, -30, -40 + br * 2, 0); c.lineTo(26, 0); c.lineTo(18, -58); c.closePath(); c.fillStyle = k.cape; c.fill(); line(c, DARK, 2.2); for (const x of [-32, -22, -11]) cur(c, [x * 0.5 - 2, -54, x - 4, -30, x + br * 1.6, -3], dk(k.cape, 0.35), 1.6); path(c, [-37 + br * 2, -3, 25, -3], false); line(c, "#ffc933", 2); }
	c.beginPath(); c.moveTo(-16, -14); c.quadraticCurveTo(-44, -10, -48, -30 + br * 3); path(c, [-14, -12, -36, -10, -46, -24 + br * 3], false); line(c, DARK, 8); path(c, [-14, -12, -36, -10, -46, -24 + br * 3], false); line(c, k.skin, 4.5); cur(c, [-18, -13.6, -36, -12, -44, -24 + br * 3], lt(k.skin, 0.35), 1.2); path(c, [-52, -24 + br * 3, -45, -37 + br * 3, -40, -23 + br * 3]); c.fillStyle = k.dark; c.fill(); line(c, DARK, 1.6);
	// far arm, legs, body, near arm
	const armOf = (x, up, col) => { const hx = x + 13, hy = -30 - up * 40; path(c, [x, -50, x + 12, -40 - up * 14, hx, hy], false); line(c, DARK, 16); path(c, [x, -50, x + 12, -40 - up * 14, hx, hy], false); line(c, col, 11.5); oval(c, hx, hy, 9, 8.5, col); line(c, DARK, 2); cur(c, [x + 2, -52, x + 11, -46 - up * 14, hx - 3, hy - 3], lt(col, 0.32), 2.2); if (k.plate) { path(c, [(x + 12 + hx) / 2 - 7, (-40 - up * 14 + hy) / 2 + 2, (x + 12 + hx) / 2 + 7, (-40 - up * 14 + hy) / 2 + 2], false); line(c, DARK, 7); path(c, [(x + 12 + hx) / 2 - 6.6, (-40 - up * 14 + hy) / 2 + 2, (x + 12 + hx) / 2 + 6.6, (-40 - up * 14 + hy) / 2 + 2], false); line(c, k.plate, 4); } for (const i of [-1, 0, 1]) { path(c, [hx + 3 + i, hy + i * 5 - 2.4, hx + 13, hy + i * 6.5, hx + 3 + i, hy + i * 5 + 2.4]); c.fillStyle = "#fff2d0"; c.fill(); line(c, DARK, 1.2); } };
	armOf(16, arm * 0.8 + br * 0.03, k.dark);
	for (const s of [-1, 1]) { path(c, [s * 10, -20, s * 14, -5], false); line(c, DARK, 17); path(c, [s * 10, -20, s * 14, -5], false); line(c, k.dark, 12.5); form(c, [s * 14 - 9, 0, s * 14 - 10, -8, s * 14, -8.4, s * 14 + 11, -8, s * 14 + 13, 0, s * 14 + 3, 2, s * 14 - 9, 0], k.dark, DARK, 2); for (const i of [2, 7, 11]) shape(c, [s * 14 + i - 1.8, -1.8, s * 14 + i + 1, 2.4, s * 14 + i + 2.2, -1.8], "#fff2d0", DARK, 0.9); }
	c.beginPath(); c.moveTo(-17, -16); c.quadraticCurveTo(-32, -40, -25, -58); c.quadraticCurveTo(0, -68, 25, -58); c.quadraticCurveTo(32, -40, 17, -16); c.quadraticCurveTo(0, -9, -17, -16); c.closePath(); c.fillStyle = k.skin; c.fill(); clipTo(c, () => { c.beginPath(); c.ellipse(0, -38, 27, 27, 0, 0, TAU); }, () => { scales(c, -26, -56, -8, -18, 6, dk(k.skin, 0.22), 1.1); scales(c, 18, -56, 28, -22, 6, dk(k.skin, 0.22), 1.1); }); c.beginPath(); c.moveTo(-17, -16); c.quadraticCurveTo(-32, -40, -25, -58); c.quadraticCurveTo(0, -68, 25, -58); c.quadraticCurveTo(32, -40, 17, -16); c.quadraticCurveTo(0, -9, -17, -16); c.closePath(); line(c, DARK, 2.4);
	c.beginPath(); c.moveTo(-6, -17); c.quadraticCurveTo(-13, -36, 0, -50); c.quadraticCurveTo(20, -52, 20, -38); c.quadraticCurveTo(20, -20, 8, -15); c.closePath(); c.fillStyle = k.belly; c.fill(); for (const y of [-40, -31, -22]) { cur(c, [-5, y, 5, y + 3.4, 17, y], dk(k.belly, 0.28), 1.7); }
	box(c, -20, -21, 40, 7, 2, k.plate || DARK); line(c, DARK, 1.8); for (const x of [-16, -9, 13]) ball(c, x, -17.5, 1.5, 1.5, "#ffe9a8", DARK, 0.7); oval(c, 4, -17.5, 5.4, 5.4, "#e8323c"); line(c, DARK, 1.6); oval(c, 2.4, -19.4, 1.6, 1.3, "#ffd0d0");
	if (k.plate) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 23, -55, 12, 9, s * 0.3, 0, 7); c.fillStyle = k.plate; c.fill(); line(c, DARK, 2); cur(c, [s * 23 - 7, -57, s * 23 - 2, -61.4, s * 23 + 4, -60.6], lt(k.plate, 0.6), 1.7); cur(c, [s * 23 - 8, -52, s * 23, -49, s * 23 + 8, -52], dk(k.plate, 0.35), 1.2); if (k.spikes) { path(c, [s * 20, -62, s * 28, -78, s * 31, -58]); c.fillStyle = "#f0e2c4"; c.fill(); line(c, DARK, 1.6); } }
	if (k.moss) for (const [x, y] of [[-20, -46], [-15, -32], [22, -50]]) { leafBlob(c, x, y, 5, k.moss, x); star4(c, x + 2, y - 4, 2, "#fff"); }
	// head
	c.save(); c.translate(6, -68 + br);
	for (const s of [-1, 1]) {
		c.save(); c.translate(s * 13, -10); c.scale(s, 1); c.beginPath();
		if (k.horn === 1) { c.moveTo(-3, 2); c.quadraticCurveTo(10, -18, 22, -6); c.quadraticCurveTo(28, 10, 14, 12); c.quadraticCurveTo(20, 2, 13, 1); c.quadraticCurveTo(8, 2, 5, 9); }
		else if (k.horn === 2) { c.moveTo(-4, 2); c.lineTo(2, -14); c.lineTo(-3, -24); c.lineTo(5, -19); c.lineTo(9, -32); c.lineTo(12, -16); c.lineTo(22, -22); c.lineTo(12, -6); c.lineTo(5, 5); }
		else if (k.horn === 3) { c.moveTo(-6, 0); c.lineTo(6, -32); c.lineTo(7, 6); }
		else { c.moveTo(-4, 3); c.quadraticCurveTo(16, -6, 10, -32); c.quadraticCurveTo(30, -10, 8, 10); }
		c.closePath(); c.fillStyle = "#f6ead0"; c.fill(); line(c, DARK, 2); c.clip(); if (k.horn === 0 || k.horn === 3) for (const y of [-2, -9, -16]) cur(c, [4 - y * 0.24, y, 9 - y * 0.24, y + 1.6, 13 - y * 0.2, y - 1], "#c9b080", 1.3); else if (k.horn === 1) for (const [a, b] of [[4, -4], [12, -7], [19, -3], [22, 4]]) cur(c, [a, b, a + 1, b + 3, a - 1, b + 5.4], "#c9b080", 1.3); c.restore();
	}
	if (k.fins) for (const s of [-1, 1]) { path(c, [s * 17, -6, s * 31, -14, s * 28, -2, s * 32, 6, s * 17, 6]); c.fillStyle = k.belly; c.fill(); line(c, DARK, 1.7); }
	c.beginPath(); c.moveTo(-19, -8); c.quadraticCurveTo(-18, -23, 0, -23); c.quadraticCurveTo(20, -23, 21, -7); c.quadraticCurveTo(24, 6, 16, 12); c.quadraticCurveTo(0, 18, -14, 11); c.quadraticCurveTo(-21, 4, -19, -8); c.closePath(); c.fillStyle = k.skin; c.fill(); line(c, DARK, 2.4); oval(c, 5, 6, 13, 6, lt(k.skin, 0.2)); for (const [x, y] of [[-13, -15], [-9, -18], [-15, -9.6], [12, -19]]) oval(c, x, y, 1.7, 1.3, dk(k.skin, 0.24)); for (const x of [-12, 18]) oval(c, x, 1, 3, 1.9, "rgba(255,90,120,.6)"); for (const x of [2.6, 6]) oval(c, x, -0.6, 1, 0.9, DARK);
	if (k.cap) { c.beginPath(); c.moveTo(-28, -11); c.quadraticCurveTo(-22, -42, 2, -42); c.quadraticCurveTo(27, -42, 31, -11); c.quadraticCurveTo(2, -20, -28, -11); c.closePath(); c.fillStyle = "#ff6aa8"; c.fill(); line(c, DARK, 2.2); for (const [x, y, r] of [[-12, -26, 5], [8, -32, 6], [20, -20, 4]]) { oval(c, x, y, r, r, "#fff"); cur(c, [x - r * 0.6, y + r * 0.5, x, y + r, x + r * 0.7, y + r * 0.4], "#ffc0dc", 1.2); } cur(c, [-19, -20, -14, -34, -2, -38], "#ffc8e2", 2); }
	if (k.mask) { path(c, [-15, -16, 20, -16, 17, 0, 9, 3, 3, -3, -5, 3, -13, 0]); c.fillStyle = k.crown || "#ffd86a"; c.fill(); line(c, DARK, 1.7); cur(c, [-12, -14, 3, -11.4, 17, -14], "#fff6c8", 1.3); ball(c, 2, -13.6, 1.9, 1.9, "#3fd0a0", DARK, 0.8); }
	const rage = o.rage || 0; foeEyes(c, o.flash > 0 ? "x" : blinks(t, look) ? "b" : "", [[-6, -7.4, 5.8, 6.2], [10, -7.4, 5.8, 6.2]], rage > 1 ? "#ff3a2a" : "#e8901a", DARK, 0, 0.7); path(c, [-14, -17, -1, -11], false); line(c, DARK, 4); path(c, [18, -17, 5, -11], false); line(c, DARK, 4);
	const m = 3 + open * 8; c.beginPath(); c.moveTo(-9, 2); c.quadraticCurveTo(4, 5, 17, 2); c.quadraticCurveTo(15, 3 + m, 4, 4 + m); c.quadraticCurveTo(-7, 3 + m, -9, 2); c.closePath(); c.fillStyle = "#3a0620"; c.fill(); line(c, DARK, 1.8); if (m > 5) { c.save(); c.clip(); oval(c, 4, 4 + m, 7, m * 0.45, "#ff6a8a"); c.restore(); } for (const x of [-6, 13]) { path(c, [x - 2.6, 3 + m * 0.6, x, -4, x + 2.6, 3 + m * 0.6]); c.fillStyle = "#fff8e0"; c.fill(); line(c, DARK, 1.1); }
	if (k.crown) { path(c, [-15, -20, -19, -37, -8, -28, 1, -43, 10, -28, 21, -37, 17, -20]); c.fillStyle = k.crown; c.fill(); line(c, DARK, 2); for (const x of [-9, 1, 11]) { ball(c, x, -24, 2.6, 2.6, k.king ? "#ff3a8a" : "#2f9fff", DARK, 0.8); oval(c, x - 0.8, -24.8, 0.8, 0.7, "#fff"); } for (const [x, y] of [[-19, -38], [1, -44], [21, -38]]) ball(c, x, y, 2.3, 2.3, "#fff3b0", DARK, 1); cur(c, [-13, -21, 1, -19.4, 15, -21], "#fff6c8", 1.2); }
	c.restore();
	armOf(-24, arm + br * 0.04, k.skin);
	c.restore();
}
function alien(c, look, t, o) {
	const k = ALIENS[look], d = o.dir || 1, open = o.open || 0, arm = o.arm || 0, br = Math.sin(t * 2.4), rage = o.rage || 0;
	c.save(); c.scale(d, 1);
	const jaw = (x, y, w) => { const m = 3 + open * 9; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 4, x + w, y); c.quadraticCurveTo(x + w * 0.8, y + m + 3, x, y + m + 4); c.quadraticCurveTo(x - w * 0.8, y + m + 3, x - w, y); c.closePath(); c.fillStyle = "#3a0620"; c.fill(); line(c, DARK, 2); if (k.teeth || open > 0.3) for (const q of [-0.6, 0, 0.6]) { path(c, [x + q * w - 3, y + 1.4, x + q * w, y + 7, x + q * w + 3, y + 1.4]); c.fillStyle = "#fff"; c.fill(); line(c, DARK, 1); } };
	if (k.metal) {
		alienArm(c, 22, arm * 0.8, k.dark, k.dark, k.claw, 1);
		if (k.wheels) for (const x of [-18, 0, 18]) { oval(c, x, -8, 10, 9, "#3a3f55"); line(c, DARK, 2); oval(c, x, -8, 4.4, 4.4, "#b9c5de"); line(c, DARK, 1); for (let i = 0; i < 5; i++) oval(c, x + Math.cos(t * 2 + i * 1.257) * 6.8, -8 + Math.sin(t * 2 + i * 1.257) * 6.2, 1, 1, "#8a93b0"); } else for (const s of [-1, 1]) { box(c, s * 14 - 10, -14, 21, 14, 4, k.dark); line(c, DARK, 2.2); cur(c, [s * 14 - 7, -10, s * 14, -12, s * 14 + 7, -10], lt(k.dark, 0.4), 1.6); path(c, [s * 14 - 9, -4, s * 14 + 10, -4], false); line(c, DARK, 1.3); }
		c.beginPath(); c.moveTo(-26, -14); c.lineTo(-29, -50); c.quadraticCurveTo(-26, -62, 0, -62); c.quadraticCurveTo(26, -62, 29, -50); c.lineTo(26, -14); c.closePath(); c.fillStyle = k.metal; c.fill(); line(c, DARK, 2.6); for (const s of [-1, 1]) for (const y of [-20, -50]) { ball(c, s * 22, y, 2.2, 2.2, lt(k.metal, 0.35), DARK, 0.9); } cur(c, [-22, -48, -20, -57, -8, -59], "rgba(255,255,255,.6)", 2.4); cracks(c, dk(k.metal, 0.3), 1.2, [-25, -30, -20, -32, -22, -37], [24, -28, 19, -31, 21, -35]); path(c, [-27, -25, -20, -25], false); line(c, dk(k.metal, 0.3), 1.2); path(c, [20, -25, 27, -25], false); line(c, dk(k.metal, 0.3), 1.2); if (look === 2) { shape(c, [-25, -46, -16, -47, -17, -39, -25, -38], "#c98a5a", DARK, 1); for (const [x, y] of [[-23.4, -44], [-18, -45], [-18.6, -40.4], [-23.4, -40]]) oval(c, x, y, 0.8, 0.8, DARK); for (const [x, y, r] of [[23, -40, 3], [-22, -30, 2.6], [15, -57, 2.6]]) leafBlob(c, x, y, r, "#8a4a24", x); }
		if (k.speaker) for (const [x, y, r] of [[2, -38, 13], [2, -19, 6]]) { const q = r + Math.abs(Math.sin(t * 7)) * 2; oval(c, x, y, q, q, "#1a0a30"); line(c, DARK, 2); oval(c, x, y, q * 0.62, q * 0.62, k.belly); oval(c, x, y, q * 0.26, q * 0.26, "#fff"); }
		else if (k.rudi) { c.beginPath(); c.arc(2, -38, 17, 0, 7); c.fillStyle = "#bff0ff"; c.fill(); line(c, DARK, 2.6); c.save(); c.beginPath(); c.arc(2, -38, 16, 0, 7); c.clip(); c.translate(-1, -18); c.scale(0.92, 0.92); drawRunner(c, { kind: "thief", run: 0, st: 0 }, t); c.restore(); c.beginPath(); c.arc(2, -38, 12.5, 3.6, 4.5); line(c, "#fff", 3); }
		else { box(c, -12, -46, 28, 22, 4, k.belly); line(c, DARK, 2); for (let i = 0; i < 6; i++) oval(c, -5 + (i % 3) * 7, -40 + (i > 2 ? 9 : 0), 2.4, 2.4, Math.floor(t * 5 + i * 1.7) % 3 ? k.dark : "#ff5a5a"); }
		c.save(); c.translate(3, -62 + br * 0.8);
		if (k.rudi) { for (const s of [-1, 1]) { path(c, [s * 9, -20, s * 21, -38, s * 24, -14]); c.fillStyle = k.metal; c.fill(); line(c, DARK, 2.2); path(c, [s * 13, -20, s * 20, -31, s * 21, -17]); c.fillStyle = "#ff9ec2"; c.fill(); } }
		box(c, -21, -25, 43, 27, 9, k.metal); line(c, DARK, 2.6); cur(c, [-18, -14, -17.4, -21.6, -9, -22.4], "rgba(255,255,255,.65)", 2); for (const x of [-17.6, 18.4]) ball(c, x, -2, 1.5, 1.5, lt(k.metal, 0.4), DARK, 0.8);
		if (k.rudi) { box(c, -21, -20, 43, 11, 5, "#2a2f45"); oval(c, 20, -5, 4, 3.4, "#2a2f45"); for (let i = 0; i < 3; i++) { path(c, [14, -3 + i, 30, -8 + i * 5], false); line(c, DARK, 1.4); } }
		const mt = o.flash > 0 ? "x" : blinks(t, look) ? "b" : ""; for (const x of [-7, 10]) { oval(c, x, -13.6, 6.6, 5.8, "#1a1030"); const ec = rage > 1 ? "#ff3a3a" : k.eye; if (mt === "x") { path(c, [x - 3, -16.4, x + 2.6, -13.6, x - 3, -10.6], false); line(c, ec, 2.2); } else if (mt === "b") lid(c, x, -13.6, 3.6, false, ec); else { oval(c, x + 1, -13.4, 4.4, 4.6, ec); oval(c, x + 1.6, -13, 2, 2.6, dk(ec, 0.7)); oval(c, x - 0.6, -15, 1.5, 1.4, "#fff"); } } path(c, [-14, -22, -1, -18], false); line(c, DARK, 3.6); path(c, [18, -22, 5, -18], false); line(c, DARK, 3.6); jaw(2, -6, 11);
		if (k.hat === "light") { box(c, -8, -35, 19, 10, 4, Math.floor(t * 5) % 2 ? "#ff4a5a" : "#4a9bff"); line(c, DARK, 2); } if (k.hat === "cap") { c.beginPath(); c.moveTo(-23, -23); c.quadraticCurveTo(-18, -42, 2, -40); c.quadraticCurveTo(22, -42, 26, -23); c.closePath(); c.fillStyle = "#2a3358"; c.fill(); line(c, DARK, 2); cur(c, [-17, -27, -13, -36, -2, -37], "#6f7fb8", 1.8); path(c, [-10, -22, 30, -22], false); line(c, DARK, 6); star(c, 3, -31, 6, "#ffc933"); }
		if (k.hat === "phones") { c.beginPath(); c.arc(1, -16, 25, Math.PI * 1.06, Math.PI * 1.94); line(c, DARK, 8); c.beginPath(); c.arc(1, -16, 25, Math.PI * 1.06, Math.PI * 1.94); line(c, "#8ff0ff", 4); for (const s of [-1, 1]) { box(c, 1 + s * 24 - 6, -21, 12, 18, 5, "#ff5ad8"); line(c, DARK, 2); } }
		if (k.rudi) { path(c, [-13, -25, -16, -41, -6, -33, 2, -46, 10, -33, 20, -41, 17, -25]); c.fillStyle = "#ff8a2a"; c.fill(); line(c, DARK, 2.2); oval(c, 2, -30, 3, 3, "#fff"); }
		c.restore(); alienArm(c, -24, arm, k.metal, k.dark, k.claw, -1);
	} else {
		if (k.cloud) for (const [x, y, r] of [[-28, -14, 15], [-8, -9, 17], [14, -10, 17], [30, -16, 13]]) { oval(c, x, y + br, r + 1.6, r * 0.8 + 1.6, DARK); } else for (const s of [-1, 1]) { oval(c, s * 14, -5, 13, 7, k.dark); line(c, DARK, 2.2); for (const q of [3, 8]) cur(c, [s * 14 + q, 0.6, s * 14 + q + 0.8, -1.6, s * 14 + q, -3.4], DARK, 1.2); }
		alienArm(c, 20, arm * 0.8, k.dark, k.dark, 0, 1);
		if (k.spikes) for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.44; path(c, [Math.cos(a - 0.14) * 30, -38 + Math.sin(a - 0.14) * 34, Math.cos(a) * 47, -38 + Math.sin(a) * 50, Math.cos(a + 0.14) * 30, -38 + Math.sin(a + 0.14) * 34]); c.fillStyle = k.spikes; c.fill(); line(c, DARK, 1.8); }
		c.beginPath(); c.moveTo(-26, -7); c.quadraticCurveTo(-39, -40, -24, -62 + br); c.quadraticCurveTo(0, -80 + br, 25, -62 + br); c.quadraticCurveTo(39, -40, 26, -7); c.quadraticCurveTo(0, 2, -26, -7); c.closePath(); c.fillStyle = k.skin; c.fill(); line(c, DARK, 2.6); cur(c, [-25, -36, -26, -56, -16, -65 + br], lt(k.skin, 0.6), 3); for (const [x, y, r] of [[-27, -20, 2], [-22, -13, 1.6], [27, -26, 1.8], [22, -62, 1.8]]) oval(c, x, y, r, r * 0.8, dk(k.skin, 0.16));
		if (k.cloud) for (const [x, y, r] of [[-28, -14, 15], [-8, -9, 17], [14, -10, 17], [30, -16, 13]]) oval(c, x, y + br, r, r * 0.8, "#f0eeff");
		if (k.holes) for (const [x, y, r] of [[-22, -28, 5], [-15, -58, 4], [25, -38, 4], [-24, -44, 3]]) { oval(c, x, y, r, r * 0.8, dk(k.holes, 0.24)); oval(c, x + r * 0.2, y + r * 0.22, r * 0.72, r * 0.54, k.holes); } if (k.bolt) { path(c, [-24, -48, -30, -34, -24, -34, -30, -20, -16, -38, -22, -38, -18, -48]); c.fillStyle = k.bolt; c.fill(); line(c, DARK, 1.5); }
		if (k.hole) { for (let i = 0; i < 3; i++) { c.save(); c.translate(3, -26); c.rotate(-0.25); c.beginPath(); c.ellipse(0, 0, 40 + i * 6, 9 + i * 2, 0, t * 2 + i, t * 2 + i + 4.4); line(c, ["#ff7a3a", "#ffd84a", "#c98aff"][i], 3); c.restore(); } } else { fluff(c, 5, -20, 18, 12, 18, 0.06, k.belly); for (const y of [-22, -16]) cur(c, [-3, y, 5, y + 3, 13, y], dk(k.belly, 0.16), 1.4); }
		const n = k.eyes, y = -50 + br; for (let i = 0; i < n; i++) { const x = 5 + (i - (n - 1) / 2) * (n > 2 ? 15 : 18), r = n === 1 ? 13 : n > 2 ? 7 : 8.5; foeEyes(c, o.flash > 0 ? "x" : blinks(t, look) ? "b" : "", [[x, y - (n === 3 && i === 1 ? 7 : 0), r, r * 1.08]], ["#3a8ad8", "#8a5a2a", "#fff", "#fff", "#2f8fc0", "#fff", "#5a3ad8", "#8a4ad0", "#ff5a2a"][look], DARK, 0, 0.7); if (k.sleepy) { c.save(); c.beginPath(); c.rect(x - r - 2, y - r * 1.4 - 8, r * 2 + 4, r * 1.3 + 8 - open * 5); c.clip(); oval(c, x, y - (i === 1 ? 7 : 0), r + 0.6, r * 1.1 + 0.6, k.dark); c.restore(); } else { path(c, [x - r, y - r * (i === n - 1 && n > 1 ? 0.6 : 1.1), x + r, y - r * (i === n - 1 && n > 1 ? 1.1 : 0.6)], false); line(c, DARK, 4); } if (rage > 1) { c.globalAlpha *= 0.3; oval(c, x, y, r, r, "#ff3a3a"); c.globalAlpha /= 0.3; } }
		if (k.mono) { oval(c, 14, y, 11, 11.5); line(c, "#fff", 2.6); path(c, [22, y + 8, 26, y + 26], false); line(c, "#fff", 1.5); } jaw(5, k.hole ? -30 : -31 + br, 14);
		if (k.scarf) { path(c, [-28, -18, 0, -11, 30, -19], false); line(c, DARK, 12); path(c, [-28, -18, 0, -11, 30, -19], false); line(c, k.scarf, 8); }
		c.save(); c.translate(2, -68 + br);
		if (k.crown) { path(c, [-15, 2, -19, -16, -8, -7, 0, -22, 9, -7, 20, -16, 16, 2]); c.fillStyle = k.crown; c.fill(); line(c, DARK, 2.2); for (const [x, y] of [[-19, -17], [0, -23], [20, -17]]) ball(c, x, y, 2.3, 2.3, "#fff6c8", DARK, 1); ball(c, 0.6, -4, 2.6, 2.6, "#ff5a8a", DARK, 1); cur(c, [-13, 0, 0, 1.6, 14, 0], "#fff6c8", 1.2); } if (k.hat === "top") { box(c, -12, -27, 25, 27, 3, "#3a3158"); line(c, DARK, 2); cur(c, [-9, -24, -9.6, -18, -9, -11], "#8a7fc0", 1.6); c.fillStyle = "#e8323c"; c.fillRect(-11, -9, 23, 5); box(c, -21, -4, 43, 6, 3, "#2a2340"); line(c, DARK, 2); }
		if (k.hat === "night") { c.beginPath(); c.moveTo(-23, 5); c.quadraticCurveTo(-14, -26, 8, -26); c.quadraticCurveTo(32, -22, 36, 6 + br); c.quadraticCurveTo(26, -8, 22, 4); c.quadraticCurveTo(0, -4, -23, 5); c.closePath(); c.fillStyle = "#6f8bff"; c.fill(); line(c, DARK, 2.2); oval(c, 36, 9 + br, 6, 6, "#fff"); line(c, DARK, 1.7); star(c, 0, -13, 5, "#ffe45c"); star(c, 17, -14, 4, "#ffe45c"); } c.restore();
		alienArm(c, -25, arm, k.skin, k.dark, 0, -1);
	}
	c.restore();
}
// Animals ----------------------------------------------------------------------------------
const petEye = (c, x, y, r, m, col = "#5a3a2a") => { if (m === "b") lid(c, x, y, r, false); else { oval(c, x, y, r * 1.02, r * 1.22, INK); oval(c, x + r * 0.05, y + r * 0.35, r * 0.62, r * 0.6, col); oval(c, x - r * 0.32, y - r * 0.42, r * 0.42, r * 0.44, "#fff"); oval(c, x + r * 0.36, y + r * 0.5, r * 0.18, r * 0.18, "#fff"); } };
const GLOWS = { 5: [0, -40, 26, "111,224,255"], 8: [0, -28, 34, "160,220,255"], 9: [0, -34, 38, "90,170,255"], 12: [0, -26, 32, "180,170,255"], 13: [0, -46, 30, "255,236,130"], 17: [0, -62, 32, "120,215,255"], 18: [0, -38, 40, "255,240,190"], 19: [2, -60, 34, "140,220,255"], 20: [0, -40, 40, "90,255,192"], 21: [0, -52, 36, "255,190,120"], 22: [0, -36, 44, "255,220,90"] };
function gem(c, x, y, r, col) { path(c, [x - r, y, x - r * 0.5, y - r * 0.9, x + r * 0.5, y - r * 0.9, x + r, y, x, y + r * 1.1]); c.fillStyle = col; c.fill(); shape(c, [x - r, y, x - r * 0.5, y - r * 0.9, x, y, x, y + r * 1.1], lt(col, 0.35)); path(c, [x - r, y, x - r * 0.5, y - r * 0.9, x + r * 0.5, y - r * 0.9, x + r, y, x, y + r * 1.1]); line(c, INK, 1); }
function grip(c, h, col, w = 4.8) { // wrapped handle with a pommel
	box(c, -w / 2, -h, w, h + 9, 1.8, col); line(c, INK, 1.2); for (let y = -h + 3; y < 8; y += 3.2) cur(c, [-w / 2, y + 1.4, 0, y + 0.6, w / 2, y - 1], dk(col, 0.4), 0.9);
}
function sword(c, w, h, a, b, more) { // blade with a groove and a bright edge
	const o = () => path(c, [-w, -6, -w * 0.94, -h + w * 1.8, 0, -h, w * 0.94, -h + w * 1.8, w, -6]);
	o(); c.fillStyle = a; c.fill(); shape(c, [0, -6, 0, -h, w * 0.94, -h + w * 1.8, w, -6], b); path(c, [0, -9, 0, -h + w * 2.4], false); line(c, dk(b, 0.22), Math.max(1, w * 0.3)); path(c, [-w * 0.6, -9, -w * 0.58, -h + w * 2.1], false); line(c, lt(a, 0.8), 0.9); if (more) more(); o(); line(c, INK, 1.7);
}
function guard(c, w, col, stone) { form(c, [-w, -4.6, -w - 1.4, -8.6, -w * 0.5, -8, 0, -9, w * 0.5, -8, w + 1.4, -8.6, w, -4.6, 0, -3.4, -w, -4.6], col, INK, 1.4); cur(c, [-w * 0.7, -7, 0, -7.8, w * 0.7, -7], lt(col, 0.6), 0.9); if (stone) gem(c, 0, -6, 2.9, stone); }
function staff(c, top, bottom, col, w = 4.2) { box(c, -w / 2, top, w, bottom - top, 1.6, col); line(c, INK, 1.3); for (let y = top + 6; y < -7; y += 11) cur(c, [-w * 0.2, y, w * 0.12, y + 3, -w * 0.06, y + 6], dk(col, 0.35), 0.8); box(c, -w / 2 - 0.6, -5, w + 1.2, 10, 1.6, dk(col, 0.35)); line(c, INK, 1.1); for (const y of [-2.4, 0.4, 3.2]) cur(c, [-w / 2, y + 0.8, 0, y, w / 2, y - 0.8], lt(col, 0.3), 0.8); box(c, -w / 2 - 0.6, bottom - 3, w + 1.2, 3.4, 1, "#ffc933"); line(c, INK, 1); }
const moonEdge = (c, col, w) => { c.beginPath(); c.arc(0, -22, 19, 3.4, 5.4); line(c, col, w); };
const BOWS = {
	2(c, pull) {
		for (const [col, w] of [[INK, 7.4], ["#b8733a", 4.2]]) { path(c, [0, 9, 0, -7, -5, -12, -6, -19], false); line(c, col, w); path(c, [0, -7, 5, -12, 6, -19], false); line(c, col, w); } cur(c, [-1.2, -6, -5.6, -12, -6.8, -18], "#e8ac70", 1.1); for (const y of [0, 3, 6]) cur(c, [-2.6, y + 1, 0, y, 2.6, y - 1], "#e8323c", 1.5); for (const x of [-6, 6]) { path(c, [x - 2.4, -16.6, x + 2.4, -16.6], false); line(c, "#fff0c8", 1.6); }
		const y = -18, bx = -pull; path(c, [-6, y, bx, y + 1, 6, y], false); line(c, INK, 3); path(c, [-6, y, bx, y + 1, 6, y], false); line(c, "#ff6a3e", 1.6); ball(c, bx, y - 1, 5, 5, "#45c4ff", INK, 1.3); oval(c, bx + 1, y + 1.4, 2.6, 1.4, "#1f8fd6"); oval(c, bx - 1.6, y - 2.8, 1.6, 1.4, "#fff");
	},
	7(c, pull) { bowOf(c, pull, 29, -13, "#8a7bff", "#5a48d0", "#7f92dc", "#4a3bb8", () => { star(c, 11, 0, 7, "#fff"); line(c, "#3b7bff", 1.4); }); for (const y of [-29, 29]) gem(c, -13, y, 3, "#6fe0ff"); },
	15(c, pull) { bowOf(c, pull, 33, -15, "#ff9a3a", "#d9601a", "#ffe9a8", "#a03a1a", () => { star(c, 11, 0, 8, "#ffe45c"); line(c, "#ff6a2a", 1.4); }); for (const y of [-33, 33]) { star(c, -14, y, 5, "#ffe45c"); line(c, INK, 1); } for (const y of [-18, 18]) gem(c, -1.6, y, 2.4, "#ff4a4a"); },
};
// The grip sits at (0, 0), the belly points forward.
function bowOf(c, pull, h, x, col, dark, string, hold, arrow) {
	const o = () => { c.beginPath(); c.moveTo(x, -h); c.bezierCurveTo(x * 0.4, -h, x * 0.2, -h * 0.8, -2, -h * 0.55); c.quadraticCurveTo(4, -h * 0.28, 0, 0); c.quadraticCurveTo(4, h * 0.28, -2, h * 0.55); c.bezierCurveTo(x * 0.2, h * 0.8, x * 0.4, h, x, h); };
	path(c, [x + 1, -h + 1, x + 2 - pull * 0.6, 0, x + 1, h - 1], false); line(c, string, 1.4); o(); line(c, INK, 8); o(); line(c, dark, 5); c.save(); c.translate(0.9, 0); o(); line(c, col, 3); c.restore(); for (const k of [-1, 1]) cur(c, [2, k * 9, 1.6, k * 14, -1, k * 19], lt(col, 0.6), 1);
	box(c, -3, -7, 6, 14, 2, hold); line(c, INK, 1.3); for (const y of [-4, -1, 2, 5]) cur(c, [-3, y + 0.8, 0, y, 3, y - 0.8], lt(hold, 0.35), 0.9);
	if (pull) { path(c, [x + 2 - pull * 0.6, 0, 9, 0], false); line(c, INK, 3); path(c, [x + 2 - pull * 0.6, 0, 9, 0], false); line(c, "#ffe9c8", 1.3); for (const k of [-1, 1]) shape(c, [x + 2 - pull * 0.6, 0, x - 2 - pull * 0.6, k * 3.4, x + 3 - pull * 0.6, k * 3.4, x + 7 - pull * 0.6, 0], "#ff6a94", INK, 0.7); arrow(); }
}
const lidOf = (c) => part(c, "deckel", -20, -31, 20, -12, (p) => { const o = () => { p.beginPath(); p.moveTo(-17, -15); p.quadraticCurveTo(-17.4, -28.6, -4, -28.6); p.lineTo(4, -28.6); p.quadraticCurveTo(17.4, -28.6, 17, -15); p.closePath(); }; o(); p.fillStyle = "#cf9050"; p.fill(); line(p, INK, 1.9); clipTo(p, o, () => { for (const y of [-24.6, -20]) { path(p, [-17, y, 17, y], false); line(p, "#9a5f2c", 1); } for (const x of [-13, 8.6]) { p.fillStyle = "#ffc933"; p.fillRect(x, -29, 4.6, 15); path(p, [x, -29, x, -15], false); line(p, INK, 1); path(p, [x + 4.6, -29, x + 4.6, -15], false); line(p, INK, 1); for (const y of [-25, -18]) oval(p, x + 2.3, y, 0.9, 0.9, "#fff6c0"); } cur(p, [-7, -27, 0, -27.4, 6, -27], "#f7c890", 1.1); }); o(); line(p, INK, 1.7); });
const POWER_ART = {
	star(c) { star(c, 0, 0.6, 13.4, "#ffd93a"); line(c, INK, 1.7); star(c, -0.6, 0, 7, "#fff3a0"); for (const x of [-2.6, 2.6]) oval(c, x, 0.4, 1.2, 1.7, INK); cur(c, [-1.8, 3.4, 0, 5, 1.8, 3.4], INK, 1); },
	fury(c) { form(c, [-8, 5, -10, -3, -5, -6, -5, -11, 1, -14, 1, -8, 6, -8, 11, -1, 8, 6, 4, 13, 0, 13, -5, 13, -8, 5], "#ff5a2a", INK, 1.7); form(c, [-4, 6, -5, 0, -1, -4, 1, 0, 4, -1, 5, 6, 0, 12, -4, 6], "#ffd84a"); shape(c, [1.6, -4, -3, 3.4, 0.4, 3.4, -1, 9, 4, 1.4, 1, 1.4, 3, -4], "#fff", INK, 0.7); },
	wings(c) { for (const k of [-1, 1]) { c.save(); c.scale(k, 1); form(c, [1, 6, 1, -6, 8, -11, 13, -13, 15, -10, 15, -6, 12, -4, 13, 0, 9, 2, 9, 5, 5, 6, 3, 8, 1, 6], "#ffffff", INK, 1.5); for (const q of [[13, -7], [10, 0], [6, 4.4]]) cur(c, [2, 1, q[0] * 0.5, q[1] * 0.7 - 3, q[0], q[1]], "#a9c8f0", 1); c.restore(); } gem(c, 0, 2, 3, "#5fb4ff"); },
	giant(c) { shape(c, [0, -14, 12, -1, 5.6, -1, 5.6, 12.6, -5.6, 12.6, -5.6, -1, -12, -1], "#5fd36a", INK, 1.8); shape(c, [0, -11, 6.4, -4, 0, -4, -6.4, -4], "#a6f0a0"); for (const y of [3, 7.6]) { path(c, [-3, y + 1.6, 0, y - 1, 3, y + 1.6], false); line(c, "#e6ffe0", 1.5); } },
	shield(c) { const o = () => { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(6, -9.6, 11.6, -10.6); c.quadraticCurveTo(12.4, 6.4, 0, 14); c.quadraticCurveTo(-12.4, 6.4, -11.6, -10.6); c.quadraticCurveTo(-6, -9.6, 0, -14); c.closePath(); }; o(); c.fillStyle = "#cfe0ff"; c.fill(); line(c, INK, 1.7); c.save(); c.scale(0.76, 0.76); o(); c.fillStyle = "#3f8ff8"; c.fill(); line(c, "#1d4fa8", 1.2); c.restore(); star(c, 0, 0, 6, "#fff"); for (const [x, y] of [[-9.4, -8.4], [9.4, -8.4], [0, 11.6]]) oval(c, x, y, 0.9, 0.9, "#6f8fd0"); },
	freeze(c) { for (const [col, w] of [[INK, 5.6], ["#c4f6ff", 3]]) for (let i = 0; i < 6; i++) { c.save(); c.rotate((i * Math.PI) / 3); path(c, [0, 0, 0, -13], false); line(c, col, w); path(c, [-3.8, -11.4, 0, -7.6, 3.8, -11.4], false); line(c, col, w * 0.8); c.restore(); } gem(c, 0, 0, 3.4, "#6fcfff"); },
	gold(c) { ball(c, 0, 0, 12, 12, "#ffcf3a", INK, 1.7); c.beginPath(); c.arc(0, 0, 9.4, 0, TAU); line(c, "#d9951a", 1.3); star(c, 0, 0, 7, "#fff3a0"); line(c, "#d9951a", 1); cur(c, [-9, -4, -6.4, -8.4, -2, -10], "#fff", 1.2); },
};
// Hats ---------------------------------------------------------------------------------------
const helmet = (c, col, top) => { dome(c, col, top); cur(c, [-9, -13, -4, -19, 3, -19.4], lt(col, 0.7), 1.7); };
const HATS = {
	1(c) { c.beginPath(); c.moveTo(-9, -12); c.quadraticCurveTo(-20, -20, -24, -33); c.quadraticCurveTo(-10, -29, -5, -14); c.closePath(); c.fillStyle = "#ff5a4a"; c.fill(); line(c, INK, 1.5); cur(c, [-8, -14, -15, -21, -21.6, -30], "#ffc0b0", 1.2); for (const [x, y] of [[-14, -23], [-11, -19]]) cur(c, [x, y, x + 2.6, y - 1.4, x + 4, y - 3], "#c42a2a", 0.9);
		c.beginPath(); c.moveTo(-17, -5); c.quadraticCurveTo(-12, -10, -12, -14); c.quadraticCurveTo(-10, -25, 1, -23); c.quadraticCurveTo(8, -20, 9, -13); c.lineTo(20, -10); c.quadraticCurveTo(4, -5, -17, -5); c.closePath(); c.fillStyle = "#43a55e"; c.fill(); line(c, INK, 1.8); cur(c, [-12, -10, 0, -11, 9, -13.4], "#256a3c", 2); cur(c, [-8, -15, -6.4, -20.6, 0, -20.6], "#9adf9a", 1.3); for (const x of [-9, -4, 1, 6]) cur(c, [x, -7, x + 1.4, -7.6, x + 2.8, -7.4], "#9adf9a", 0.8); },
	2(c) { helmet(c, "#ffc933", -23); cur(c, [1, -21.8, 2, -15, 1.4, -9], "#e39a12", 1.8); path(c, [-14, -3, 17, -9], false); line(c, INK, 5.4); path(c, [-14, -3, 17, -9], false); line(c, "#f0a81c", 2.8); ball(c, 9, -15, 5.4, 5.4, "#8b98b8", INK, 1.5); oval(c, 9, -15, 3.6, 3.6, "#fffbd8"); if (FINE) { c.globalAlpha *= 0.3; oval(c, 10, -15, 8, 8, "#fff3a0"); c.globalAlpha /= 0.3; } },
	3(c) { for (const [x, a] of [[-6, -0.35], [3, 0.05]]) { c.save(); c.translate(x, -17); c.rotate(a); ball(c, 0, -14, 5.2, 15, "#c4e4ff", INK, 1.6); ball(c, 0.6, -13, 2.4, 10, "#ffb0d0"); c.restore(); } helmet(c, "#c4e4ff"); fluff(c, 0, -5, 14, 3, 12, 0.2, "#ffffff", INK, 1.3); },
	4(c) { c.beginPath(); c.moveTo(-19, -9); c.quadraticCurveTo(-14, -28, 1, -23); c.quadraticCurveTo(16, -27, 19, -10); c.quadraticCurveTo(0, -16, -19, -9); c.closePath(); c.fillStyle = "#343450"; c.fill(); line(c, INK, 3); line(c, "#ffc933", 1.5); cur(c, [-13, -15, -8, -21, -2, -21.4], "#7a7aa8", 1.3); oval(c, 1, -18.6, 3.6, 3.2, "#fff"); for (const x of [-0.4, 2.4]) oval(c, x, -18.8, 0.9, 1.1, INK); path(c, [-3, -13.8, 5, -15.4], false); line(c, "#fff", 1.7); path(c, [-2.4, -15.8, 4.6, -13.4], false); line(c, "#fff", 1.4); ball(c, -15, 2, 2.2, 2.2, "#ffc933", INK, 0.9); },
	5(c) { c.beginPath(); c.moveTo(-12, -9); c.quadraticCurveTo(-10, -28, -17, -42); c.quadraticCurveTo(4, -34, 11, -11); c.closePath(); c.fillStyle = "#6a45cc"; c.fill(); line(c, INK, 1.8); cur(c, [-8, -14, -8, -26, -12.6, -36], "#a88af0", 1.6); cur(c, [2, -13, 0, -22, -6, -30], "#432a94", 1.1); cur(c, [-11.6, -13, 0, -15, 10, -14.4], "#ffc933", 2.2); c.save(); c.translate(0, -9); c.rotate(-0.08); ball(c, 0, 0, 20, 4.8, "#7f58e2", INK, 1.8); cur(c, [-15, -1, 0, -3, 14, -1], "#b49af5", 1); c.restore(); star(c, -3, -21, 5.4, "#ffe45c"); line(c, INK, 0.9); star4(c, 3.4, -18, 2.2, "#ffe45c"); star4(c, -8, -29, 2.2, "#ffe45c"); ball(c, -17, -42, 2.6, 2.6, "#ffe45c", INK, 1); },
	6(c) { helmet(c, "#333a60"); c.beginPath(); c.moveTo(-10, 3); c.quadraticCurveTo(4, 5, 11.6, 3.2); c.quadraticCurveTo(10, 9, 4, 10.4); c.quadraticCurveTo(-7, 10.6, -10, 3); c.closePath(); c.fillStyle = "#333a60"; c.fill(); line(c, INK, 1.6); cur(c, [-6, 6, 2, 7.4, 9, 5.8], "#59628e", 1); path(c, [-13, -6, 12.6, -8], false); line(c, INK, 5); path(c, [-13, -6, 12.6, -8], false); line(c, "#e8323c", 3); box(c, 1, -9.6, 6, 4.4, 1, "#dfe6f5"); line(c, INK, 0.9); for (const y of [0, 4]) rope(c, [-13, -6 + y * 0.5, -19, -5 + y, -24, -8 + y * 1.6], "#e8323c", 1.8, INK, 1.8); },
	7(c) { c.beginPath(); c.moveTo(-2, -22); c.quadraticCurveTo(-10, -39, -25, -31); c.quadraticCurveTo(-18, -28, -12, -17); c.closePath(); c.fillStyle = "#f0404a"; c.fill(); line(c, INK, 1.6); cur(c, [-5, -22, -12, -30, -20, -30], "#ffb0a8", 1.3); helmet(c, "#e6ecf9", -23); c.beginPath(); c.moveTo(-13.5, -2); c.lineTo(-10, 9); c.lineTo(-3, 9); c.quadraticCurveTo(-5, 0, -2, -5); c.closePath(); c.fillStyle = "#c3cee4"; c.fill(); line(c, INK, 1.6); path(c, [-13, -5.4, 13, -8.4], false); line(c, "#8b98b8", 1.6); for (const [x, y] of [[-10, -8], [-4, -9.4], [3, -10], [9, -10.6], [-9, 5]]) oval(c, x, y, 0.9, 0.9, "#6c7a9c"); path(c, [12, -8, 13.6, -1], false); line(c, INK, 4.6); path(c, [12, -8, 13.6, -1], false); line(c, "#e6ecf9", 2.6); },
	8(c) { path(c, [-12, -22, -16, -31], false); line(c, INK, 2.6); ball(c, -16, -32, 3.2, 3.2, "#ff4a4a", INK, 1.3); oval(c, -17, -33, 1, 0.9, "#fff"); oval(c, 1, -6, 21, 21, rad(c, -4, -12, 24, "rgba(255,255,255,.05)", "rgba(150,215,255,.42)")); line(c, INK, 2.8); c.beginPath(); c.arc(1, -6, 19.4, 0, TAU); line(c, "#fff", 1.7); c.beginPath(); c.arc(1, -6, 15.6, 3.7, 4.5); line(c, "#fff", 3); oval(c, -4, -21, 1.3, 1.2, "#fff"); form(c, [-13, 11, 1, 7, 15, 11, 13, 16, 1, 18, -11, 16, -13, 11], "#c3cee4", INK, 1.6); for (const x of [-7, 1, 9]) oval(c, x, 13.6, 1, 1, "#ff8a2a"); },
	9(c) { fluff(c, -1, -15, 13, 10.4, 11, 0.16, "#5a3420", INK, 1.7); for (const [x, y] of [[-10, -13], [-6, -20], [1, -22], [7, -17], [-2, -14]]) { c.beginPath(); c.arc(x, y, 2.6, 3.4, 5.8); line(c, "#8f5f3e", 1.2); } path(c, [-13, -8, 13, -9.4], false); line(c, INK, 4.6); path(c, [-13, -8, 13, -9.4], false); line(c, "#ff5ad8", 2.6); path(c, [-1, 1.5, 12.5, 0], false); line(c, INK, 7.4); for (const [a, b] of [[0, 5], [8, 12]]) { path(c, [a, 1.4 - a * 0.1, b, 1.4 - b * 0.1], false); line(c, "#ffe45c", 3.8); path(c, [a + 0.6, 0.2 - a * 0.1, b - 2, 0.2 - b * 0.1], false); line(c, "#fff", 1); } },
	10(c) { for (let i = 0; i < 7; i++) { c.save(); c.translate(0, -8); c.rotate(-1.35 + i * 0.45); form(c, [-5, -13, -4, -20, 0, -29, 4, -20, 5, -13], i % 2 ? "#ff9a2a" : "#ffd84a", INK, 1.5); path(c, [0, -16, 0, -24], false); line(c, i % 2 ? "#ffd08a" : "#fff6c0", 1.3); c.restore(); } helmet(c, "#ffc933"); gem(c, 5.4, -13.6, 4, "#ff5a5a"); for (const x of [-7, -1.4]) ball(c, x, -9.6, 1.4, 1.4, "#fff6c0", INK, 0.8); },
};
function tiled(c, o, x0, y0, x1, y1, col, s = 7, w = 2.2) {
	o(); c.fillStyle = dk(col, 0.25); c.fill(); clipTo(c, o, () => {
		let r = 0; for (let y = y1 + s * 0.4; y > y0 - s; y -= s * 0.74, r++) for (let x = x0 - s + (r % 2 ? s / 2 : 0); x < x1 + s; x += s) { const q = rnd(x * 0.37 + r * 7.3); c.beginPath(); c.moveTo(x, y - s * 1.1); c.lineTo(x, y); c.quadraticCurveTo(x + s / 2, y + s * 0.62, x + s, y); c.lineTo(x + s, y - s * 1.1); c.closePath(); c.fillStyle = q > 0.6 ? lt(col, (q - 0.6) * 0.7) : dk(col, (0.6 - q) * 0.26); c.fill(); line(c, dk(col, 0.42), s * 0.12); cur(c, [x + s * 0.24, y + s * 0.02, x + s * 0.44, y + s * 0.26, x + s * 0.7, y + s * 0.12], lt(col, 0.4), s * 0.08); }
	}); o(); line(c, INK, w);
}
const timber = (c, x, y, w, h, col = "#a8683a") => { box(c, x, y, w, h, 0.8, col); line(c, INK, 1.3); if (h > w) cur(c, [x + w * 0.4, y + 3, x + w * 0.65, y + h / 2, x + w * 0.45, y + h - 3], dk(col, 0.35), 0.8); else cur(c, [x + 3, y + h * 0.45, x + w / 2, y + h * 0.7, x + w - 3, y + h * 0.4], dk(col, 0.35), 0.8); };
const ROOF_OUT = 9;
// A chimney stands in the roof: painted before the roof, and its foot ends deep below the slope.
// x, y, w, h: the same numbers as the roof. at: 0 to 1 along the roof. up: how far it looks out
function chimney(c, x, y, w, h, at, up, wide, col = "#c98a7a") {
	const m = x + w / 2, px = x + w * at, half = w / 2 + ROOF_OUT, slope = (q) => y - h * (1 - Math.abs(q - m) / half), top = Math.min(slope(px - wide / 2), slope(px + wide / 2)) - up;
	box(c, px - wide / 2, top, wide, y - top + 2, 1, col); line(c, INK, 1.8); let r = 0; for (let b = top + 5; b < y; b += 4.6, r++) { path(c, [px - wide / 2, b, px + wide / 2, b], false); line(c, dk(col, 0.35), 0.8); const q = px + (r % 2 ? -wide * 0.2 : wide * 0.18); path(c, [q, b, q, b + 4.6], false); line(c, dk(col, 0.35), 0.8); }
	box(c, px - wide / 2 - 2, top - 3.6, wide + 4, 5, 1.2, dk(col, 0.2)); line(c, INK, 1.7); return [px, top - 4];
}
const chimneyTop = (x, y, w, h, at, up, wide) => { const m = x + w / 2, px = x + w * at, half = w / 2 + ROOF_OUT, s = (q) => y - h * (1 - Math.abs(q - m) / half); return [px, Math.min(s(px - wide / 2), s(px + wide / 2)) - up - 4]; };
function plume(c, x, y, t, s = 1, col = "255,255,255") { for (let i = 0; i < 4; i++) { const k = (t * 0.28 + i / 4) % 1; oval(c, x + (Math.sin(t * 0.9 + i * 1.7) * 3 + k * 9) * s, y - (3 + k * 38) * s, (3 + k * 7) * s, (2.6 + k * 6) * s, `rgba(${col},${(0.8 * (1 - k)).toFixed(2)})`); } }
function flowerBox(c, x, y, w) { const n = Math.round(w / 3.6); for (let i = 0; i < n; i++) { const a = x + 2 + (i / (n - 1)) * (w - 4), h = 3.4 + rnd(i + x) * 3; cur(c, [a, y, a + 1, y - h * 0.6, a, y - h], "#3fa05c", 1.4); leafBlob(c, a, y - 1.4, 1.8, "#5fc46a", i); petals(c, a, y - h, 2.2, 5, ["#ff6f9c", "#ffe45c", "#ffffff", "#c9a0ff"][i % 4], "#ff9a1a", null); } box(c, x, y - 1, w, 5, 1, "#b8713a"); line(c, INK, 1.2); }
const ivy = (c, x, y, h, seed = 0) => { for (let i = 0; i < h / 3; i++) leafBlob(c, x + Math.sin(i * 1.3 + seed) * 2.8, y - i * 3, 3.2 - i * 0.06, i % 2 ? "#4fb374" : "#74cf88", i + seed); };
const shrub = (c, x, y, r, col = "#5fbf72", seed = 1) => { leaves(c, [[x - r * 0.8, y - r * 0.5, r * 0.62], [x + r * 0.8, y - r * 0.5, r * 0.6], [x, y - r * 0.85, r * 0.85]], col, seed, INK, 2.6); };
// The part of a house that never moves is one cached picture.
const house = (c, id, fn, y0 = -130, x = 84) => part(c, "haus" + id, -x, y0, x, 6, fn, 2.6);
