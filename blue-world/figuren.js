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
	c.roundRect(x, y, w, h, r);
	if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, color, w) {
	c.strokeStyle = color;
	c.lineWidth = w;
	c.lineJoin = c.lineCap = "round";
	c.stroke();
}

// Weapons are drawn pointing up, held at (0, 0).
function drawWeapon(c, k) {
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
	switch (k) {
		case 0: blade(3.5, 34, "#d59a5b", "#b0743a"); hilt("#8a5527", 7); break;
		case 1: blade(4, 37, "#ffb27a", "#d9773c"); hilt("#ffd76a"); break;
		case 2:
			path(c, [0, 8, 0, -8, -8, -20], false); line(c, INK, 7);
			path(c, [0, -8, 8, -20], false); line(c, INK, 7);
			path(c, [0, 8, 0, -8, -8, -20], false); line(c, "#a5652f", 4);
			path(c, [0, -8, 8, -20], false); line(c, "#a5652f", 4);
			oval(c, 0, -21, 6, 6, "#45c4ff"); line(c, INK, 1.4); oval(c, -2, -23, 2, 2, "#fff");
			break;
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
		case 7:
			c.beginPath(); c.arc(-10, -10, 26, -1.15, 1.15); line(c, INK, 7);
			c.beginPath(); c.arc(-10, -10, 26, -1.15, 1.15); line(c, "#8a7bff", 4);
			path(c, [0.6, -33.7, 0.6, 13.7], false); line(c, "#fff", 1.4);
			star(c, 9, -10, 7, "#fff");
			break;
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

// o: run (phase), air, swing (0..1 or -1), weapon, armor, t
function drawLars(c, o) {
	const run = o.run || 0, air = o.air, t = o.t || 0;
	const s = air ? 0.9 : Math.sin(run), bob = air || !run ? Math.sin(t * 3) * 0.6 : Math.abs(Math.cos(run)) * -2;
	c.save();
	c.lineJoin = c.lineCap = "round";
	// legs
	for (const k of [-1, 1]) {
		const a = air ? (k > 0 ? 0.7 : -0.5) : run ? s * k * 0.75 : 0;
		c.save();
		c.translate(k * 3.5, -15);
		c.rotate(-a);
		box(c, -4, 0, 8, 12, 3, k < 0 ? "#24408f" : "#2f55b8"); line(c, INK, 1.4);
		box(c, -4, 9, 12, 6.5, 3, "#7a451f"); line(c, INK, 1.4);
		c.restore();
	}
	c.translate(0, bob);
	// cape
	const wave = Math.sin(t * 7 + run) * 3 + (run ? 8 : 0) + (air ? 6 : 0);
	c.beginPath();
	c.moveTo(-3, -33);
	c.quadraticCurveTo(-14 - wave, -26, -13 - wave, -9 - (air ? 7 : 0));
	c.quadraticCurveTo(-7 - wave / 2, -6, -1, -12);
	c.closePath();
	c.fillStyle = HERO.cape; c.fill(); line(c, INK, 1.6);
	// body
	box(c, -9, -33, 18, 20, 6, HERO.shirt);
	c.save(); c.clip(); c.fillStyle = HERO.shade; c.fillRect(-9, -33, 6, 20);
	if (o.armor) {
		c.fillStyle = ["", "#b98048", "#8fdcff", "#7f8cff"][o.armor]; c.fillRect(-9, -31, 18, 11);
		c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(1, -31, 4, 11);
	}
	c.fillStyle = HERO.belt; c.fillRect(-9, -18, 18, 4); c.restore();
	box(c, -9, -33, 18, 20, 6); line(c, INK, 1.6);
	// head
	c.beginPath(); c.ellipse(2, -42, 11, 10.5, 0, 0, 7); c.fillStyle = HERO.skin; c.fill(); line(c, INK, 1.6);
	c.beginPath();
	c.moveTo(-9.5, -38);
	c.quadraticCurveTo(-13, -52, -2, -55);
	c.quadraticCurveTo(10, -58, 14, -47);
	c.quadraticCurveTo(6, -50, 0, -46);
	c.quadraticCurveTo(-5, -45, -5, -37);
	c.closePath();
	c.fillStyle = HERO.hair; c.fill(); line(c, INK, 1.6);
	// headband
	c.beginPath(); c.moveTo(-9, -46); c.quadraticCurveTo(2, -51, 13, -46.5); line(c, "#2fa8ff", 3.6);
	c.beginPath(); c.moveTo(-9, -46); c.quadraticCurveTo(-16, -48, -19 - wave * 0.4, -43 + Math.sin(t * 9) * 2); line(c, "#2fa8ff", 3);
	const blink = t % 3.4 < 0.12;
	oval(c, 5, -41, 1.7, blink ? 0.4 : 2.6, INK);
	oval(c, 10.5, -41, 1.5, blink ? 0.4 : 2.6, INK);
	path(c, [5, -36, 8, -35, 10, -36.5], false); line(c, INK, 1.4);
	// arm with weapon
	const q = o.swing >= 0 ? o.swing : -1, w = o.weapon || 0;
	const ranged = WEAPONS[w].shot && !WEAPONS[w].reach;
	let ang = 0.75;
	if (q >= 0) ang = ranged ? 1.2 + Math.sin(q * 3.14) * 0.3 : w === 4 ? 1.5 : -0.9 + 3.1 * Math.min(1, q * 1.5);
	c.translate(4, -26);
	if (w === 4 && q >= 0) c.translate(Math.sin(q * 3.14) * 14, 0);
	c.rotate(ang);
	c.save(); c.translate(0, -11); drawWeapon(c, w); c.restore();
	box(c, -3.2, -13, 6.4, 14, 3, HERO.shirt); line(c, INK, 1.4);
	oval(c, 0, -13, 3.6, 3.6, HERO.skin); line(c, INK, 1.2);
	c.restore();
}

// A Blue Bly: round, blue, two leaf antennae.
function drawBly(c, t, col = "#2d9bff", mood = 0) {
	const sq = 1 + Math.sin(t * 5) * 0.04;
	c.save();
	c.scale(1 / sq, sq);
	oval(c, -6, -1.5, 5, 3, INK); oval(c, 6, -1.5, 5, 3, INK);
	for (const k of [-1, 1]) {
		c.beginPath(); c.moveTo(k * 3, -25); c.quadraticCurveTo(k * 5, -33, k * 9, -35 + Math.sin(t * 4 + k) * 1.5); line(c, INK, 2);
		c.save(); c.translate(k * 10, -36 + Math.sin(t * 4 + k) * 1.5); c.rotate(k * 0.6); oval(c, 0, 0, 5, 3.2, "#8ff0ff"); line(c, INK, 1.2); c.restore();
	}
	oval(c, 0, -14, 14, 13, col);
	c.save(); c.clip(); oval(c, -5, -20, 14, 13, "rgba(255,255,255,.28)"); oval(c, 0, -3, 9, 7, "#d6f3ff"); c.restore();
	oval(c, 0, -14, 14, 13); line(c, INK, 1.8);
	for (const k of [-1, 1]) {
		oval(c, k * 5, -17, 3.8, 4.4, "#fff"); line(c, INK, 1.2);
		oval(c, k * 5 + 0.8, -16.5, 1.8, 2.4, INK);
		oval(c, k * 9, -11, 2, 1.3, "#ff9ec2");
	}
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
	oval(c, sx, vh * 0.2, r * 1.7, r * 1.7, "rgba(255,255,255,.12)");
	oval(c, sx, vh * 0.2, r * 1.3, r * 1.3, "rgba(255,255,255,.16)");
	oval(c, sx, vh * 0.2, r, r, w >= 8 ? "#ffd27a" : w === 7 ? "#dfe4ff" : "#fffbe6");
	for (let i = 0; i < 5; i++) {
		const x = ((i * 271 - camX * 0.06 - t * 5) % (vw + 220) + vw + 220) % (vw + 220) - 110, y = vh * (0.1 + ((i * 37) % 23) / 80);
		c.fillStyle = w > 5 ? "rgba(255,220,210,.2)" : "rgba(255,255,255,.72)";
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
