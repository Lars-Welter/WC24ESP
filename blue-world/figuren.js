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
	const blade = (w, h, a, b) => {
		path(c, [-w, -6, -w, -h + w * 1.6, 0, -h, w, -h + w * 1.6, w, -6]);
		c.fillStyle = a; c.fill();
		path(c, [0, -6, 0, -h, w, -h + w * 1.6, w, -6]);
		c.fillStyle = b; c.fill();
		path(c, [-w, -6, -w, -h + w * 1.6, 0, -h, w, -h + w * 1.6, w, -6]);
		line(c, INK, 1.6);
	};
	const hilt = (col, w = 8) => {
		box(c, -2.2, -5, 4.4, 12, 2, "#6b3f1f");
		box(c, -w, -8, w * 2, 4.5, 2, col); line(c, INK, 1.2);
	};
	const pole = (h, col) => { box(c, -2, -h, 4, h + 14, 2, col); line(c, INK, 1.2); };
	if (ARMS[k]) { ARMS[k](c, pull); return; }
	switch (k) {
		case 0: blade(3.5, 34, "#d59a5b", "#b0743a"); hilt("#8a5527", 7); break;
		case 1: blade(4, 37, "#ffb27a", "#d9773c"); hilt("#ffd76a"); break;
		case 2: {
			for (const [col, w] of [[INK, 7], ["#a5652f", 4]]) { path(c, [0, 9, 0, -7, -5, -12, -6, -19], false); line(c, col, w); path(c, [0, -7, 5, -12, 6, -19], false); line(c, col, w); }
			const y = -18, bx = -pull;
			path(c, [-6, y, bx, y + 1, 6, y], false); line(c, "#e8552e", 2);
			if (pull || pull === 0) { oval(c, bx, y - 1, 5, 5, "#45c4ff"); line(c, INK, 1.3); oval(c, bx - 1.5, y - 2.5, 1.6, 1.6, "#fff"); }
			break;
		}
		case 3: blade(4.5, 41, "#e9fbff", "#8fdcff"); hilt("#2f6fe8"); break;
		case 4:
			pole(48, "#7b4a26");
			path(c, [-6, -46, 0, -66, 6, -46, 0, -40]); c.fillStyle = "#bff0ff"; c.fill(); line(c, INK, 1.6);
			break;
		case 5:
			pole(32, "#3b62d6");
			c.beginPath(); c.arc(0, -40, 9, 0.6, 5.2); line(c, INK, 7);
			c.beginPath(); c.arc(0, -40, 9, 0.6, 5.2); line(c, "#6fe0ff", 4);
			oval(c, 0, -40, 4.5, 4.5, "#fff");
			break;
		case 6:
			pole(30, "#6b3f1f");
			box(c, -14, -46, 28, 18, 4, "#9fb4d8"); line(c, INK, 1.8);
			box(c, -14, -37, 28, 9, 4, "#6f88b8");
			path(c, [2, -45, -4, -37, 1, -37, -2, -30, 6, -39, 1, -39, 5, -45]); c.fillStyle = "#ffe45c"; c.fill();
			break;
		case 7: {
			// the grip sits at (0, 0), the belly points forward
			const bow = () => { c.beginPath(); c.moveTo(-13, -29); c.quadraticCurveTo(-7, -27, -4, -20); c.quadraticCurveTo(2, -9, 0, 0); c.quadraticCurveTo(2, 9, -4, 20); c.quadraticCurveTo(-7, 27, -13, 29); };
			path(c, [-12, -28, -11 - pull * 0.6, 0, -12, 28], false); line(c, "#7f92dc", 1.4);
			bow(); line(c, INK, 7); bow(); line(c, "#8a7bff", 4);
			box(c, -2.5, -6, 5, 12, 2, "#4a3bb8");
			if (pull) { path(c, [-11 - pull * 0.6, 0, 9, 0], false); line(c, INK, 2); star(c, 11, 0, 7, "#fff"); line(c, "#3b7bff", 1.4); }
			break;
		}
		case 8:
			blade(6, 47, "#ffffff", "#74c9ff"); hilt("#fff", 10);
			oval(c, 0, -6, 3, 3, "#1d4fd8");
			break;
		default:
			path(c, [-5, -6, -8, -20, -4, -30, -7, -42, 2, -56, 8, -42, 5, -30, 8, -20, 5, -6]);
			c.fillStyle = "#1e7bff"; c.fill(); line(c, INK, 1.8);
			path(c, [-1, -8, -3, -20, 0, -30, -2, -40, 2, -50, 3, -40, 2, -30, 4, -20, 2, -8]); c.fillStyle = "#c8f6ff"; c.fill();
			hilt("#ffc933", 11);
			oval(c, 0, -6, 3.2, 3.2, "#ff5a2a");
	}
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
function drawLars(c, o) {
	const run = o.run || 0, air = o.air, t = o.t || 0, w = o.weapon || 0, q = o.swing >= 0 ? o.swing : -1;
	const step = run && !air ? Math.sin(run) : 0, rise = air && (o.vy || 0) < 0;
	const bob = air ? 0 : run ? -Math.abs(Math.cos(run)) * 1.8 : Math.sin(t * 2.6) * 0.5;
	const H = FITS[o.fit || 0], P = pose(w, q, step, t), glove = "#8a5228", sleeve = H.shirt;
	c.save();
	c.lineJoin = c.lineCap = "round";
	c.scale(1, 1.02);
	if (run || air) { c.translate(0, -16); c.rotate(air ? 0.03 : 0.08); c.translate(0, 16); }

	// cape
	const blow = (run ? 9 : 0) + (air ? 6 : 0) + Math.sin(t * (run ? 9 : 2.2)) * (run ? 2.4 : 1.2), lift = air ? (rise ? -2 : 12) : run ? 5 : 0;
	const cape = () => {
		c.beginPath(); c.moveTo(3, -35 + bob); c.quadraticCurveTo(-9 - blow * 0.5, -34 + bob, -11 - blow, -21 - lift * 0.6);
		c.quadraticCurveTo(-12 - blow, -12 - lift, -16 - blow, -5 - lift);
		c.quadraticCurveTo(-10 - blow * 0.7, -7 - lift * 0.8, -7 - blow * 0.5, -4 - lift * 0.7); c.quadraticCurveTo(-3, -6 - lift * 0.4, 2, -11); c.closePath();
	};
	cape(); c.fillStyle = H.cape; c.fill();
	c.save(); c.clip(); c.beginPath(); c.moveTo(-1, -34); c.quadraticCurveTo(-5 - blow * 0.4, -20, -7 - blow * 0.5, -2 - lift * 0.7); c.lineTo(6, 0); c.lineTo(6, -34); c.closePath(); c.fillStyle = H.capeIn; c.fill(); c.restore();
	cape(); line(c, INK, 1.6);

	// far arm: swings against the legs, or helps to hold the weapon
	const free = !P.other;
	const far = P.other || (air ? [-9, rise ? -20 : -32] : run ? [-2 - step * 9, -20 - Math.abs(step) * 2.5] : [-7, -17]);
	if (free) { limb(c, -3, -30 + bob, far[0], far[1] + bob, 7.6, -0.9, 5, H.shade); oval(c, far[0], far[1] + bob, 3.4, 3.4, "#6b3d1c"); line(c, INK, 1.4); }

	// legs with knees
	for (const k of [-1, 1]) {
		const ph = run + (k > 0 ? 0 : Math.PI);
		let fx = k * 4.2 + 0.5, fy = -4, tilt = 0;
		if (o.ride) { fx = k > 0 ? 10 : 6; fy = -6; tilt = -0.15; } else if (air) { [fx, fy, tilt] = rise ? (k > 0 ? [8, -11, 0.1] : [-7, -5, 0.7]) : k > 0 ? [8, -5, -0.25] : [-5, -4, 0.3]; }
		else if (run) { fx = Math.sin(ph) * 11; const up = Math.max(0, Math.cos(ph)); fy = -4 - up * 6.5; tilt = fx < -2 ? 0.55 : fx > 5 ? -0.25 : 0.1; }
		limb(c, k * 2.6, -18 + bob * 0.6, fx, fy - 1, 7.6, -0.9, 5.4, k < 0 ? H.legs[0] : H.legs[1]);
		c.save(); c.translate(fx, fy); c.rotate(tilt);
		c.beginPath(); c.moveTo(-3.6, -3.6); c.lineTo(3, -3.6); c.quadraticCurveTo(3.4, -1.2, 5.8, -0.6); c.quadraticCurveTo(8.6, 0.2, 8, 4); c.lineTo(-3.8, 4); c.closePath();
		c.fillStyle = k < 0 ? "#643616" : "#8a4f24"; c.fill(); line(c, INK, 1.5);
		box(c, -4.4, -5.4, 8, 3, 1.4, k < 0 ? "#b98a4e" : "#e0b06a"); line(c, INK, 1.2);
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
	tunic(); line(c, INK, 1.6);
	box(c, 0.5, -22.5, 6, 5.6, 1.5, HERO.belt); line(c, INK, 1.2);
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
	curve([-6, -13, 0, -15.5, 6, -13.5], 2.6, "#9c6236");
	face(); c.fillStyle = HERO.skin; c.fill();
	c.save(); c.clip(); oval(c, -7.5, 6, 7, 9, "#e9b186"); oval(c, 1, 5.2, 2.4, 1.5, "#f7a58c"); oval(c, 10.4, 4.8, 1.8, 1.4, "#f7a58c"); c.restore();
	face(); line(c, INK, 1.6);
	const blink = t % 3.7 < 0.12;
	for (const [x, r] of [[2.8, 2.5], [8.4, 2]]) {
		if (blink) { path(c, [x - r, 0.8, x + r, 0.8], false); line(c, INK, 1.4); continue; }
		oval(c, x, 0.4, r, 3.5, "#fff"); line(c, INK, 1); oval(c, x + 0.5, 0.8, r * 0.7, 2.7, "#1d56c8"); oval(c, x + 0.6, 1.2, r * 0.38, 1.6, INK); oval(c, x, -0.6, 0.75, 0.95, "#fff");
	}
	const brow = q >= 0 ? 1.1 : 0;
	path(c, [0.2, -4.1 - brow * 0.3, 4.8, -4.1 + brow], false); line(c, "#4a2810", 1.6); path(c, [7.2, -3.9 + brow, 10, -4.3 - brow * 0.3], false); line(c, "#4a2810", 1.5);
	if (q >= 0) { oval(c, 6.4, 6, 1.8, 1.4, "#8a2c26"); line(c, INK, 1); } else curve([4.2, 5.6, 6.6, 7.6, 8.8, 5.4], 1.3, INK);
	// headband, then the fringe that falls over it
	curve([-10.4, -5, 1, -9.8, 11, -6.6], 5.6, INK); curve([-10.4, -5, 1, -9.8, 11, -6.6], 3.2, H.band);
	c.beginPath(); c.moveTo(-6, -12.5); c.quadraticCurveTo(-4, -7, -6.5, -2.5); c.quadraticCurveTo(-1.5, -4.5, -0.5, -8.5); c.quadraticCurveTo(0.8, -6, 0.2, -3.4); c.quadraticCurveTo(4.6, -5.5, 5, -9.4); c.quadraticCurveTo(6.6, -8, 6.6, -6); c.quadraticCurveTo(10, -9, 8.5, -13.5); c.closePath();
	c.fillStyle = HERO.hair; c.fill(); 
	c.beginPath(); c.moveTo(-5.4, -10.5); c.quadraticCurveTo(-4.6, -6, -6.5, -2.5); c.quadraticCurveTo(-1.5, -4.5, -0.5, -8.5); c.quadraticCurveTo(0.8, -6, 0.2, -3.4); c.quadraticCurveTo(4.6, -5.5, 5, -9.4); c.quadraticCurveTo(6.6, -8, 6.6, -6); c.quadraticCurveTo(8.8, -8, 8.8, -11); line(c, INK, 1.4);
	oval(c, -5.6, 2.4, 2.3, 3, HERO.skin); line(c, INK, 1.3);
	if (H.hat) H.hat(c);
	c.restore();

	// scarf over the collar
	c.beginPath(); c.moveTo(-6, -35); c.quadraticCurveTo(2, -31, 9, -35); line(c, INK, 6); c.beginPath(); c.moveTo(-6, -35); c.quadraticCurveTo(2, -31, 9, -35); line(c, H.scarf, 3.4);

	// the hand that helps comes from behind, the weapon arm lies on top
	if (!free) { limb(c, 5, -30, P.other[0], P.other[1], 8, 0.8, 4.6, H.shade); oval(c, P.other[0], P.other[1], 3.4, 3.4, "#6b3d1c"); line(c, INK, 1.4); }
	if (!P.back) held(c, P, w);
	limb(c, SHOULDER[0] - 3, SHOULDER[1] + 0.5, P.hand[0], P.hand[1], 8.4, 0.9, 5.4, sleeve);
	c.save(); c.translate(SHOULDER[0] - 3, SHOULDER[1]);
	c.beginPath(); c.ellipse(-0.5, 0, 5, 4.2, 0, 0, 7); c.fillStyle = ["#e9f1ff", "#c98f55", "#d3f4ff", "#a9a8ff", "#7fe0b4", "#ffd97a", "#c8f4ff"][o.armor || 0]; c.fill(); line(c, INK, 1.4); c.restore();
	c.save(); c.translate(P.hand[0], P.hand[1]); c.rotate(P.a);
	box(c, -3.9, -3.6, 7.8, 7.2, 3, glove); line(c, INK, 1.4); path(c, [-1.6, -1.2, 3, -1.2], false); line(c, "#5c3315", 0.9); path(c, [-1.6, 1.2, 3, 1.2], false); line(c, "#5c3315", 0.9);
	c.restore();
	c.restore();
}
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
	const sq = 1 + Math.sin(t * 5) * 0.04;
	c.save();
	c.scale(1 / sq, sq);
	oval(c, -6, -1.5, 6, 3.4, col); line(c, INK, 1.6); oval(c, 6, -1.5, 6, 3.4, col); line(c, INK, 1.6);
	for (const k of [-1, 1]) {
		c.save(); c.translate(k * 5.5, -24); c.rotate(k * (0.22 + Math.sin(t * 4 + k) * 0.08) + (mood < 0 && k > 0 ? 0.75 : 0));
		oval(c, 0, -11, 4.6, 13, col); line(c, INK, 1.7); oval(c, 0, -10.5, 2.1, 9, "#ffb3d1"); c.restore();
	}
	oval(c, 0, -14, 14, 13, col);
	c.save(); c.clip(); oval(c, -5, -20, 14, 13, "rgba(255,255,255,.28)"); oval(c, 0, -3, 9, 7, "#d6f3ff"); c.restore();
	oval(c, 0, -14, 14, 13); line(c, INK, 1.8);
	for (const k of [-1, 1]) {
		oval(c, k * 5, -17, 3.8, 4.4, "#fff"); line(c, INK, 1.2);
		oval(c, k * 5 + 0.8, -16.5, 1.8, 2.4, INK);
		oval(c, k * 9, -11, 2, 1.3, "#ff9ec2");
	}
	if (mood >= 0) { box(c, -2.2, -9, 4.4, 4, 1, "#fff"); line(c, INK, 0.9); }
	c.beginPath();
	if (mood < 0) c.arc(0, -7, 3, 3.6, 5.8); else c.arc(0, -11.5, 3.4, 0.3, 2.8);
	line(c, INK, 1.6);
	c.restore();
}

// Flame-shaped body, w wide and h high, with licking tips.
function flameBody(c, w, h, t, cols) {
	const layer = (k, col) => {
		const a = w * 0.5 * k, b = h * k, f = (i) => Math.sin(t * 7 + i * 1.9) * w * 0.05;
		c.beginPath();
		c.moveTo(0, 0);
		c.bezierCurveTo(-a * 1.25, 0, -a * 1.3, -b * 0.42, -a * 0.86, -b * 0.62);
		c.quadraticCurveTo(-a * 0.9, -b * 0.78, -a * 0.72 + f(1), -b * 0.92);
		c.quadraticCurveTo(-a * 0.42, -b * 0.82, -a * 0.34, -b * 0.76);
		c.quadraticCurveTo(-a * 0.18, -b * 0.98, f(2), -b * 1.12);
		c.quadraticCurveTo(a * 0.3, -b * 0.95, a * 0.32, -b * 0.76);
		c.quadraticCurveTo(a * 0.5, -b * 0.8, a * 0.74 + f(3), -b * 0.94);
		c.quadraticCurveTo(a * 0.9, -b * 0.78, a * 0.86, -b * 0.62);
		c.bezierCurveTo(a * 1.3, -b * 0.42, a * 1.25, 0, 0, 0);
		c.closePath();
		c.fillStyle = col; c.fill();
	};
	layer(1, cols[0]);
	line(c, cols[3] || "#5a0f12", Math.max(1.6, w * 0.035));
	layer(0.78, cols[1]);
	layer(0.5, cols[2]);
}
const FIRE = ["#f0431a", "#ff8a1f", "#ffd84a"];
const HOT = ["#d81f3c", "#ff5a2a", "#ffb53a"];
const SMOKE = ["#6d4a86", "#a062a0", "#ff9a5a"];

function angryEyes(c, x, y, r, dx = 0) {
	for (const k of [-1, 1]) {
		c.beginPath(); c.ellipse(k * x, y, r, r * 1.05, 0, 0, 7); c.fillStyle = "#fff8d8"; c.fill();
		line(c, "#5a0f12", r * 0.25);
		oval(c, k * x + dx * r * 0.35, y + r * 0.15, r * 0.42, r * 0.55, "#3a0610");
		c.beginPath(); c.moveTo(k * (x + r * 1.2), y - r * 1.5); c.lineTo(k * (x - r * 0.9), y - r * 0.55);
		line(c, "#5a0f12", r * 0.55);
	}
}

function drawEnemy(c, e, t) {
	const d = e.dir || 1;
	if (FOES2[e.type]) { c.scale(d * (e.captain ? 1.25 : 1), e.captain ? 1.25 : 1); FOES2[e.type](c, e, t); return; }
	switch (e.type) {
		case "glut": {
			const q = Math.sin(t * 10 + e.id) * 2;
			box(c, -10, -5 + Math.max(0, q), 8, 5, 2, "#5a0f12"); box(c, 2, -5 + Math.max(0, -q), 8, 5, 2, "#5a0f12");
			c.translate(0, -3); flameBody(c, 26, 27, t + e.id, FIRE); angryEyes(c, 5, -12, 3.6, d);
			break;
		}
		case "frog": {
			const air = !e.ground;
			oval(c, -10, -4, 7, air ? 7 : 4, "#8f1530"); oval(c, 10, -4, 7, air ? 7 : 4, "#8f1530");
			c.beginPath(); c.ellipse(0, -11, 15, air ? 13 : 10, 0, 0, 7); c.fillStyle = "#e8323c"; c.fill(); line(c, "#5a0f12", 1.8);
			oval(c, 0, -7, 9, 5, "#ffb53a");
			for (const k of [-1, 1]) { oval(c, k * 7, -21, 5.5, 5.5, "#fff3c0"); line(c, "#5a0f12", 1.6); oval(c, k * 7 + d * 1.5, -21, 2, 3.4, "#3a0610"); }
			break;
		}
		case "fly": {
			const f = Math.sin(t * 24 + e.id) * 0.7;
			for (const k of [-1, 1]) {
				c.save(); c.translate(k * 6, -13); c.rotate(k * f);
				c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * 10, -16, k * 22, -7); c.quadraticCurveTo(k * 17, 1, k * 13, 0); c.quadraticCurveTo(k * 9, 6, 0, 4); c.closePath();
				c.fillStyle = "#b0183a"; c.fill(); line(c, "#5a0f12", 1.4); c.restore();
			}
			oval(c, 0, -11, 10, 10, "#ff7a1f"); line(c, "#5a0f12", 1.8); oval(c, 0, -7, 6, 4.5, "#ffd84a");
			angryEyes(c, 4, -13, 3, d);
			break;
		}
		case "spit": {
			box(c, -15, -9, 30, 9, 4, "#4d3350"); line(c, "#2a1230", 1.6);
			c.beginPath(); c.moveTo(-12, -8); c.quadraticCurveTo(-13, -26, -8, -33); c.lineTo(8, -33); c.quadraticCurveTo(13, -26, 12, -8); c.closePath();
			c.fillStyle = "#7d4a6a"; c.fill(); line(c, "#2a1230", 1.8);
			oval(c, 0, -33, 9, 3.6, e.warn ? "#fff3a0" : "#ff8a1f"); line(c, "#2a1230", 1.6);
			path(c, [-9, -28, -6, -20, -7, -13], false); line(c, "#ff8a1f", 2);
			angryEyes(c, 4.5, -19, 3.4, d);
			break;
		}
		case "rock": {
			const q = Math.sin(t * 6 + e.id) * 1.5;
			box(c, -15, -8 + q, 12, 8 - q, 3, "#3a2a3e"); box(c, 3, -8 - q, 12, 8 + q, 3, "#3a2a3e");
			path(c, [-19, -8, -21, -24, -10, -38, 8, -39, 20, -26, 19, -8]); c.fillStyle = "#6b5468"; c.fill();
			path(c, [-19, -8, -21, -24, -13, -34, -9, -8]); c.fillStyle = "#54405a"; c.fill();
			path(c, [-19, -8, -21, -24, -10, -38, 8, -39, 20, -26, 19, -8]); line(c, "#2a1230", 2);
			path(c, [-4, -38, 0, -31, -5, -27], false); line(c, "#ff8a1f", 2.4);
			path(c, [17, -14, 11, -12, 12, -8], false); line(c, "#ff8a1f", 2.4);
			angryEyes(c, 6.5, -21, 4, d);
			break;
		}
		default:
			c.save(); c.translate(0, Math.sin(t * 4 + e.id) * 3 - 4); c.globalAlpha *= 0.92;
			flameBody(c, 28, 34, t + e.id, SMOKE); angryEyes(c, 5.5, -15, 4, d);
			oval(c, 0, -7, 3, 2.4, "#3a0610"); c.restore();
	}
}

// Guardians and bosses share one body plan; look picks horns, crust, claws and crown.
const LOOKS = [
	{ cols: FIRE, horns: 1 }, { cols: ["#c3205a", "#f04a6a", "#ffb0a0"], horns: 3 }, { cols: HOT, claws: 1, horns: 0 },
	{ cols: SMOKE, crown: 1 }, { cols: ["#ff6a1f", "#ffa02f", "#fff0a0"], crust: 1 }, { cols: ["#ff4a7a", "#ff8a5a", "#fff0b0"], horns: 2, claws: 1 },
	{ cols: ["#7a5a6a", "#c0604a", "#ffb060"], horns: 2, crust: 1 }, { cols: ["#5a4a7a", "#e0503a", "#ffc04a"], crust: 1, claws: 1 },
	{ cols: ["#c0103a", "#ff4a2a", "#ffc94a"], horns: 3, claws: 1, crown: 1 }, { cols: ["#b50d24", "#f5401a", "#ffc531"], horns: 2, claws: 1, crown: 1, crust: 1, grudo: 1 },
];
function drawMonster(c, look, t, o) {
	if (look > 19) { drawAlien(c, look - 20, t, o); return; }
	if (look > 9) { drawDemon(c, look - 10, t, o); return; }
	const k = LOOKS[look], d = o.dir || 1, open = o.open || 0, arm = o.arm || 0;
	// Drawn about 74 wide and 78 high at size 1.
	for (const s of [-1, 1]) {
		c.save();
		c.translate(s * 32, -36 + Math.sin(t * 3 + s) * 2);
		c.rotate(s * (0.35 - arm * 1.9));
		c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(s * 16, 0, s * 9, 22); c.lineTo(s * -4, 20); c.quadraticCurveTo(s * 2, 8, -4, 6); c.closePath();
		c.fillStyle = k.cols[0]; c.fill(); line(c, "#5a0f12", 2.4);
		oval(c, s * 4, 24, 10, 9, k.crust ? "#54405a" : k.cols[1]); line(c, "#5a0f12", 2.4);
		if (k.claws) for (const i of [-1, 0, 1]) { path(c, [s * 4 + i * 6 - 2.5, 30, s * 4 + i * 7, 40, s * 4 + i * 6 + 2.5, 30]); c.fillStyle = "#fff0c8"; c.fill(); line(c, "#5a0f12", 1.4); }
		c.restore();
	}
	box(c, -23, -9, 18, 9, 4, "#4a0c18"); box(c, 5, -9, 18, 9, 4, "#4a0c18");
	if (k.horns) for (const s of [-1, 1]) for (let i = 0; i < k.horns; i++) {
		c.save(); c.translate(s * (19 + i * 6), -56 + i * 11); c.rotate(s * (0.35 + i * 0.4));
		c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-5 * s, -14, s * 6, -24); c.quadraticCurveTo(8, -8, 7, 4); c.closePath();
		c.fillStyle = "#3f2444"; c.fill(); line(c, "#22101f", 2); c.restore();
	}
	c.save(); c.translate(0, -5); flameBody(c, 70, 70, t, k.cols); c.restore();
	if (k.crust) {
		for (const s of [-1, 1]) { path(c, [s * 38, -34, s * 30, -50, s * 18, -47, s * 21, -36, s * 33, -28]); c.fillStyle = "#54405a"; c.fill(); line(c, "#22101f", 2); }
		path(c, [-20, -10, -12, -19, 12, -19, 20, -10, 12, -5, -12, -5]); c.fillStyle = "#54405a"; c.fill(); line(c, "#22101f", 2);
	}
	if (k.crown) {
		path(c, [-20, -62, -24, -84, -11, -72, 0, -90, 11, -72, 24, -84, 20, -62]); c.fillStyle = k.grudo ? "#ffc933" : "#d8dff2"; c.fill(); line(c, "#5a2a0a", 2.4);
		oval(c, 0, -69, 4, 4, "#1d6bff"); line(c, "#5a2a0a", 1.4);
	}
	c.translate(d * 4, 0);
	angryEyes(c, 13, -42, 8.5, d);
	const mh = 5 + open * 9;
	c.beginPath(); c.moveTo(-17, -27); c.quadraticCurveTo(0, -22, 17, -27); c.quadraticCurveTo(13, -25 + mh * 1.8, 0, -24 + mh * 1.8); c.quadraticCurveTo(-13, -25 + mh * 1.8, -17, -27); c.closePath();
	c.fillStyle = "#3a0610"; c.fill(); line(c, "#5a0f12", 2);
	for (const x of [-11, -3.5, 4, 11]) { path(c, [x - 3, -25, x, -18, x + 3, -25]); c.fillStyle = "#fff8e0"; c.fill(); }
}

// Scenery -----------------------------------------------------------------

const LAYER_W = 960, LAYER_H = 460, LAYER_Q = 1.5;
const layerCache = {};
function layers(w) {
	if (layerCache[w]) return layerCache[w];
	const th = WORLDS[w], out = [];
	for (let i = 0; i < 3; i++) {
		const cv = document.createElement("canvas");
		cv.width = LAYER_W * LAYER_Q; cv.height = LAYER_H * LAYER_Q;
		const c = cv.getContext("2d");
		c.scale(LAYER_Q, LAYER_Q);
		const r = rng(w * 97 + i * 13 + 5), base = 250 + i * 55, amp = 46 - i * 9;
		const p1 = r() * 6, p2 = r() * 6;
		const y = (x) => base + Math.sin((x / LAYER_W) * Math.PI * 2 * (1 + i) + p1) * amp * 0.6 + Math.sin((x / LAYER_W) * Math.PI * 2 * (3 + i) + p2) * amp * 0.35;
		const things = [];
		for (let k = 0; k < 9 - i; k++) things.push({ x: ((k + r() * 0.7) / (9 - i)) * LAYER_W, s: (0.7 + r() * 0.7) * (0.75 + i * 0.35), v: r() });
		const col = th.hills[i];
		for (const o of things) for (const off of [-LAYER_W, 0, LAYER_W]) { c.save(); c.translate(o.x + off, y(o.x) + 5); c.scale(o.s, o.s); far(c, th.decor, col, o.v); c.restore(); }
		c.beginPath(); c.moveTo(0, LAYER_H);
		if (th.decor === "cloud") {
			for (let x = 0; x <= LAYER_W; x += 60) { c.moveTo(x + 60, y(x)); c.arc(x, y(x), 60, 0, 7); }
			c.rect(0, base + 10, LAYER_W, LAYER_H);
		} else {
			for (let x = 0; x <= LAYER_W; x += 8) c.lineTo(x, y(x));
			c.lineTo(LAYER_W, LAYER_H);
		}
		const gr = c.createLinearGradient(0, base - amp, 0, LAYER_H);
		gr.addColorStop(0, col); gr.addColorStop(1, th.hills[Math.min(2, i + 1)]);
		c.fillStyle = gr; c.fill();
		out.push(cv);
	}
	return (layerCache[w] = out);
}
function far(c, kind, col, v) {
	c.fillStyle = col;
	if (WORLDS.findIndex((w) => w.decor === kind) > 9) { far2(c, kind, col, v); return; }
	const shade = "rgba(10,20,80,.13)";
	switch (kind) {
		case "flower": case "reed":
			c.fillRect(-4, -46, 8, 50); oval(c, 0, -62, 26, 30, col); oval(c, 16, -48, 18, 20, col); oval(c, -16, -48, 18, 18, col);
			c.save(); oval(c, 0, -62, 26, 30); c.clip(); oval(c, 14, -52, 24, 32, shade); c.restore(); break;
		case "crystal":
			for (const [x, w, h, a] of [[0, 13, 96, 0], [-19, 9, 62, -0.3], [19, 10, 70, 0.28]]) {
				c.save(); c.translate(x, 0); c.rotate(a); path(c, [-w, 0, -w, -h * 0.75, 0, -h, w, -h * 0.75, w, 0]); c.fillStyle = col; c.fill();
				path(c, [0, 0, 0, -h, w, -h * 0.75, w, 0]); c.fillStyle = shade; c.fill(); c.restore();
			} break;
		case "palm":
			c.beginPath(); c.moveTo(-5, 2); c.quadraticCurveTo(2, -40, 14, -74); c.lineTo(20, -72); c.quadraticCurveTo(9, -36, 6, 2); c.fill();
			for (let i = 0; i < 6; i++) { c.save(); c.translate(17, -73); c.rotate(-2.9 + i * 0.6); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -13, 40, 5); c.quadraticCurveTo(18, 0, 0, 5); c.fill(); c.restore(); } break;
		case "ice": case "ash":
			path(c, [-62, 4, -14, -84, -4, -72, 8, -104, 64, 4]); c.fill();
			if (kind === "ice") { path(c, [-23, -68, -14, -84, -4, -72, 8, -104, 25, -70, 12, -58, 4, -66, -8, -56]); c.fillStyle = "#fff"; c.fill(); }
			path(c, [8, -104, 64, 4, 14, 4]); c.fillStyle = shade; c.fill(); break;
		case "cloud": break;
		case "lava":
			path(c, [-70, 4, -20, -86, -8, -80, 8, -88, 22, -82, 72, 4]); c.fill();
			path(c, [-6, -82, -10, -52, 0, -36, -4, 4, 8, 4, 8, -38, 2, -54, 8, -86]); c.fillStyle = "#ff8a3a"; c.fill(); break;
		case "ore":
			c.fillRect(-6, -90, 9, 94); c.fillRect(-34, -90, 66, 8); c.fillRect(26, -90, 6, 20);
			box(c, 24, -70, 10, 15, 3, "#8fc4ff"); break;
		default: {
			const h = 70 + v * 50;
			c.fillRect(-20, -h, 40, h + 4); for (const x of [-22, -7, 8]) c.fillRect(x, -h - 12, 13, 14);
			path(c, [-5, -h + 40, -5, -h + 24, 0, -h + 18, 5, -h + 24, 5, -h + 40]); c.fillStyle = "#ff9a3a"; c.fill();
		}
	}
}

function drawBackdrop(c, w, camX, vw, vh, t, fire = 0) {
	const th = WORLDS[w], g = c.createLinearGradient(0, 0, 0, vh * 0.85);
	g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
	c.fillStyle = g; c.fillRect(0, 0, vw, vh);
	const sx = vw * 0.78 - camX * 0.02, r = Math.min(46, vh * 0.1);
	if (!drawBackdrop.noSun && (!th.space || w === 29)) { // in part 3 someone has taken the sun
		oval(c, sx, vh * 0.2, r * 1.7, r * 1.7, "rgba(255,255,255,.12)");
		oval(c, sx, vh * 0.2, r * 1.3, r * 1.3, "rgba(255,255,255,.16)");
		oval(c, sx, vh * 0.2, r, r, th.sun ? th.sun : w >= 8 ? "#ffd27a" : w === 7 ? "#dfe4ff" : "#fffbe6");
	}
	if (th.space) drawSpace(c, w, camX, vw, vh, t);
	else for (let i = 0; i < 5; i++) {
		const x = ((i * 271 - camX * 0.06 - t * 5) % (vw + 220) + vw + 220) % (vw + 220) - 110, y = vh * (0.1 + ((i * 37) % 23) / 80);
		c.fillStyle = th.night || w === 6 || w === 7 || w === 8 || w === 9 ? "rgba(255,220,210,.2)" : "rgba(255,255,255,.72)";
		c.beginPath(); c.ellipse(x, y, 42, 9, 0, 0, 7); c.ellipse(x - 12, y - 8, 17, 13, 0, 0, 7); c.ellipse(x + 12, y - 6, 21, 11, 0, 0, 7); c.fill();
	}
	const ls = layers(w), y = vh - LAYER_H + 14;
	for (let i = 0; i < 3; i++) {
		let x = -((camX * (0.12 + i * 0.16)) % LAYER_W);
		if (x > 0) x -= LAYER_W;
		for (; x < vw; x += LAYER_W) c.drawImage(ls[i], x, y, LAYER_W + 0.5, LAYER_H);
	}
	if (fire) { c.fillStyle = `rgba(255,70,20,${fire})`; c.fillRect(0, 0, vw, vh); }
}

function drawDecor(c, kind, v, t) {
	if (WORLDS.findIndex((w) => w.decor === kind) > 9) { decor2(c, kind, v, t); return; }
	switch (kind) {
		case "flower": {
			const s = Math.sin(t * 1.6 + v * 9) * 2;
			c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -9, s, -16); line(c, "#1b8fb8", 2.2);
			for (let i = 0; i < 5; i++) oval(c, s + Math.cos(i * 1.257) * 4, -17 + Math.sin(i * 1.257) * 4, 3, 3, v < 0.5 ? "#fff" : "#a9b4ff");
			oval(c, s, -17, 2.4, 2.4, "#ffd84a"); break;
		}
		case "crystal": path(c, [-6, 1, -8, -10, -3, -16, 1, -9, 5, -24, 10, -14, 8, 1]); c.fillStyle = v < 0.5 ? "#c4f4ff" : "#a7b6ff"; c.fill(); path(c, [5, -24, 10, -14, 8, 1, 4, 1]); c.fillStyle = "rgba(20,40,140,.2)"; c.fill(); break;
		case "palm": if (v < 0.5) star(c, 0, -5, 8, "#ff9fb0"); else { oval(c, 0, -5, 9, 7, "#fff"); oval(c, 0, -4, 4, 4, "#dff0ff"); } break;
		case "reed": for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, 1); c.quadraticCurveTo(x, -14, x + Math.sin(t + v * 9 + x) * 2, -20 - x); line(c, "#2f7f7a", 2); } oval(c, 0, -20, 2.6, 6, "#6b4a3a"); break;
		case "ice": path(c, [-9, 1, -5, -13, -1, -3, 3, -21, 9, 1]); c.fillStyle = "#c9ecff"; c.fill(); break;
		case "cloud": oval(c, 0, -3, 12, 6, "#fff"); oval(c, 6, -7, 7, 6, "#fff"); break;
		case "ash": path(c, [-2, 1, -3, -16, -10, -23, -2, -19, 1, -29, 2, -17, 9, -21, 3, -12, 3, 1]); c.fillStyle = "#4b3c50"; c.fill(); break;
		case "ore": path(c, [-10, 1, -7, -9, 1, -13, 9, -7, 10, 1]); c.fillStyle = "#4b4e96"; c.fill(); oval(c, -1, -6, 2.6, 2.6, "#8ff0ff"); oval(c, 5, -4, 2, 2, "#8ff0ff"); break;
		case "lava": path(c, [-9, 1, -6, -11, 2, -17, 9, -8, 10, 1]); c.fillStyle = "#6b2a42"; c.fill(); path(c, [-2, 0, 0, -7, 4, -12], false); line(c, "#ff9a3a", 2); break;
		default: c.fillStyle = "#4a2436"; c.fillRect(-2, -20, 4, 21); c.save(); c.translate(0, -18); flameBody(c, 11, 14 + v * 4, t + v * 9, FIRE); c.restore();
	}
}

function drawCage(c, open, t) {
	box(c, -26, -6, 52, 6, 2, "#4a3550"); line(c, INK, 1.6);
	c.save(); c.translate(0, -6 - (open ? Math.abs(Math.sin(t * 6)) * 16 : 0)); drawBly(c, t, "#2d9bff", open ? 1 : -1); c.restore();
	if (open) return;
	for (let x = -22; x <= 22; x += 11) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x, -52); line(c, INK, 5); c.beginPath(); c.moveTo(x, -6); c.lineTo(x, -52); line(c, "#8b93b8", 2.6); }
	c.beginPath(); c.moveTo(-26, -52); c.quadraticCurveTo(0, -74, 26, -52); c.closePath(); c.fillStyle = "#4a3550"; c.fill(); line(c, INK, 1.8);
}
