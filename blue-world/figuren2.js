"use strict";
// Blue World, part 2: clothes, mounts, demons, landscapes and buildings.
// All figures stand with their feet at (0, 0) and look to the right.

const DARK = "#241038";

// Clothes of Lars: colours and a hat in the coordinates of his head.
const dome = (c, col, top = -22) => { c.beginPath(); c.moveTo(-13.5, -1); c.quadraticCurveTo(-16, top, 0, top); c.quadraticCurveTo(15, top, 13, -6); c.quadraticCurveTo(0, -10, -13.5, -1); c.closePath(); c.fillStyle = col; c.fill(); line(c, INK, 1.7); };
const FITS = [
	{ shirt: "#ffffff", shade: "#cfe0fb", cape: "#1d4fd8", capeIn: "#1639a4", band: "#2fa8ff", scarf: "#3f78f0", legs: ["#1d3478", "#2c50b0"] },
	{ shirt: "#8fd36a", shade: "#5fa545", cape: "#2f7d46", capeIn: "#1f5a33", band: "#c98a3b", scarf: "#e8b04a", legs: ["#5b3a22", "#7d5230"], hat(c) {
		c.beginPath(); c.moveTo(-17, -5); c.quadraticCurveTo(-12, -10, -12, -14); c.quadraticCurveTo(-10, -25, 1, -23); c.quadraticCurveTo(8, -20, 9, -13); c.lineTo(20, -10); c.quadraticCurveTo(4, -5, -17, -5); c.closePath(); c.fillStyle = "#3b9654"; c.fill(); line(c, INK, 1.7);
		c.beginPath(); c.moveTo(-9, -12); c.quadraticCurveTo(-20, -20, -24, -32); c.quadraticCurveTo(-10, -28, -5, -14); c.closePath(); c.fillStyle = "#ff5a4a"; c.fill(); line(c, INK, 1.4); } },
	{ shirt: "#f3dca6", shade: "#d0b070", cape: "#8a6a3a", capeIn: "#654a24", band: "#ff9a3a", scarf: "#e8552e", legs: ["#5a5140", "#7c7058"], hat(c) {
		dome(c, "#ffc933", -23); path(c, [-14, -3, 17, -9], false); line(c, INK, 5); path(c, [-14, -3, 17, -9], false); line(c, "#e39a12", 2.4);
		oval(c, 9, -15, 5, 5, "#fff8c8"); line(c, INK, 1.6); } },
	{ shirt: "#dff1ff", shade: "#a9cdf5", cape: "#7fb8f5", capeIn: "#5a94d8", band: "#ff9ec2", scarf: "#ff9ec2", legs: ["#7fa9dd", "#a9cdf5"], hat(c) {
		for (const [x, a] of [[-6, -0.35], [3, 0.05]]) { c.save(); c.translate(x, -17); c.rotate(a); oval(c, 0, -14, 5, 15, "#bfe0ff"); line(c, INK, 1.6); oval(c, 0.6, -13, 2.2, 10, "#ff9ec2"); c.restore(); }
		dome(c, "#bfe0ff"); } },
	{ shirt: "#ffffff", shade: "#e35a5a", cape: "#8c1f33", capeIn: "#651423", band: "#e8323c", scarf: "#ffc933", legs: ["#2a2a3e", "#41415c"], hat(c) {
		c.beginPath(); c.moveTo(-19, -9); c.quadraticCurveTo(-14, -28, 1, -23); c.quadraticCurveTo(16, -27, 19, -10); c.quadraticCurveTo(0, -16, -19, -9); c.closePath(); c.fillStyle = "#2a2a3e"; c.fill(); line(c, "#ffc933", 1.8);
		oval(c, 1, -18.5, 3.4, 3, "#fff"); path(c, [-3, -13.8, 5, -15.4], false); line(c, "#fff", 1.6); } },
	{ shirt: "#8a5ae0", shade: "#6438b4", cape: "#432a94", capeIn: "#2e1b6d", band: "#ffc933", scarf: "#ffc933", legs: ["#3a2578", "#55399c"], hat(c) {
		c.beginPath(); c.moveTo(-12, -9); c.quadraticCurveTo(-10, -28, -17, -42); c.quadraticCurveTo(4, -34, 11, -11); c.closePath(); c.fillStyle = "#5a37b8"; c.fill(); line(c, INK, 1.7);
		c.save(); c.translate(0, -9); c.rotate(-0.08); oval(c, 0, 0, 20, 4.6, "#6f49d2"); line(c, INK, 1.7); c.restore(); star(c, -3, -20, 5, "#ffe45c"); } },
	{ shirt: "#3a4160", shade: "#272c46", cape: "#1f2338", capeIn: "#12152a", band: "#e8323c", scarf: "#e8323c", legs: ["#1c2036", "#2b3050"], hat(c) {
		dome(c, "#2b3050"); c.beginPath(); c.moveTo(-10, 3); c.quadraticCurveTo(4, 5, 11.6, 3.2); c.quadraticCurveTo(10, 9, 4, 10.4); c.quadraticCurveTo(-7, 10.6, -10, 3); c.closePath(); c.fillStyle = "#2b3050"; c.fill(); line(c, INK, 1.5);
		path(c, [-13, -6, 12.6, -8], false); line(c, "#e8323c", 3); } },
	{ shirt: "#cfd8ea", shade: "#93a3c4", cape: "#c22b3c", capeIn: "#8f1a2a", band: "#8b98b8", scarf: "#c22b3c", legs: ["#6c7a9c", "#93a3c4"], hat(c) {
		c.beginPath(); c.moveTo(-2, -22); c.quadraticCurveTo(-10, -38, -24, -30); c.quadraticCurveTo(-17, -28, -12, -17); c.closePath(); c.fillStyle = "#e8323c"; c.fill(); line(c, INK, 1.5);
		dome(c, "#dfe6f5", -23); c.beginPath(); c.moveTo(-13.5, -2); c.lineTo(-10, 9); c.lineTo(-3, 9); c.quadraticCurveTo(-5, 0, -2, -5); c.closePath(); c.fillStyle = "#b9c5de"; c.fill(); line(c, INK, 1.5); path(c, [12, -8, 13.6, -1], false); line(c, "#dfe6f5", 3); } },
];

// Mounts. step: running phase. seat: how high Lars sits.
const SEAT = [0, 23, 25, 31, 27];
function drawMount(c, k, t, step, air) {
	const s = step ? Math.sin(step) : 0, hop = k === 1 && step && !air ? -Math.abs(Math.sin(step * 0.8)) * 9 : 0;
	const leg = (x, y, sw, w, col, len = 14) => { path(c, [x, y, x + sw * 0.4, y + len * 0.5, x + sw, y + len], false); line(c, INK, w + 3); path(c, [x, y, x + sw * 0.4, y + len * 0.5, x + sw, y + len], false); line(c, col, w); };
	const eye = (x, y, r = 2.6) => { oval(c, x, y, r, r * 1.25, "#fff"); line(c, INK, 1.1); oval(c, x + 0.8, y + 0.3, r * 0.55, r * 0.8, INK); };
	const saddle = (y) => { c.beginPath(); c.moveTo(-10, y); c.quadraticCurveTo(0, y + 4, 10, y - 1); c.lineTo(8, y + 11); c.quadraticCurveTo(0, y + 14, -8, y + 11); c.closePath(); c.fillStyle = "#e8323c"; c.fill(); line(c, INK, 1.5); path(c, [-7, y + 8.5, 7, y + 8], false); line(c, "#ffc933", 2); };
	c.save(); c.translate(0, hop);
	if (k === 1) {
		oval(c, -25, -15, 7, 6.5, "#fff"); line(c, INK, 1.5);
		leg(12, -9, air ? 9 : s * 6, 6, "#7fb2ee", 8); leg(-12, -8, air ? -12 : -s * 9, 7, "#7fb2ee", 7);
		for (const [x, a] of [[17, -0.45], [23, -0.12]]) { c.save(); c.translate(x, -33); c.rotate(a + (air ? -0.5 : s * 0.06)); oval(c, 0, -13, 4.6, 15, "#9cc9fa"); line(c, INK, 1.6); oval(c, 0.8, -12, 2, 10, "#ff9ec2"); c.restore(); }
		c.beginPath(); c.ellipse(-3, -16, 22, 13, -0.06, 0, 7); c.fillStyle = "#9cc9fa"; c.fill(); line(c, INK, 1.8); oval(c, -12, -13, 11, 10, "#86baf4"); line(c, INK, 1.4);
		oval(c, 20, -27, 12, 10.5, "#9cc9fa"); line(c, INK, 1.8); oval(c, 26, -23, 6, 5, "#e8f5ff"); oval(c, 31, -26, 2, 1.6, "#ff7aa8"); eye(22, -30);
		box(c, 27, -20.5, 4, 4.5, 1, "#fff"); line(c, INK, 1); saddle(-28);
	} else if (k === 2) {
		leg(13, -12, -s * 7, 8, "#b9d3ea", 9); leg(-15, -12, s * 7, 8, "#b9d3ea", 9);
		c.beginPath(); c.ellipse(-2, -18, 25, 15, 0, 0, 7); c.fillStyle = "#eaf6ff"; c.fill(); line(c, INK, 1.8);
		leg(9, -11, s * 7, 9, "#eaf6ff", 8); leg(-10, -11, -s * 7, 9, "#eaf6ff", 8);
		oval(c, 17, -39, 4, 4, "#eaf6ff"); line(c, INK, 1.5); oval(c, 24, -28, 12.5, 11, "#eaf6ff"); line(c, INK, 1.8); oval(c, 32, -24, 7, 5.6, "#fff"); line(c, INK, 1.3); oval(c, 37, -26, 2.8, 2.2, INK); eye(25, -31); saddle(-32);
	} else if (k === 3) {
		c.beginPath(); c.moveTo(-22, -26); c.quadraticCurveTo(-42, -30 + s * 4, -38, -8); c.quadraticCurveTo(-30, -16, -22, -18); c.closePath(); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.5);
		leg(14, -17, -s * 11, 5, "#3a52b8", 14); leg(-16, -17, s * 11, 5, "#3a52b8", 14);
		c.beginPath(); c.moveTo(10, -30); c.lineTo(20, -52); c.quadraticCurveTo(26, -60, 38, -46); c.lineTo(36, -40); c.quadraticCurveTo(28, -42, 24, -26); c.closePath(); c.fillStyle = "#5877f0"; c.fill(); line(c, INK, 1.8);
		c.beginPath(); c.ellipse(-1, -25, 23, 11, 0, 0, 7); c.fillStyle = "#5877f0"; c.fill(); line(c, INK, 1.8);
		leg(10, -17, s * 11, 5.5, "#5877f0", 14); leg(-11, -17, -s * 11, 5.5, "#5877f0", 14);
		path(c, [8, -30, 6, -40, 12, -38, 11, -48, 17, -46, 17, -56, 24, -55, 20, -48, 14, -34]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.4); path(c, [21, -54, 22, -62, 27, -54]); c.fillStyle = "#5877f0"; c.fill(); line(c, INK, 1.3); eye(28, -49, 2.3); saddle(-37);
	} else {
		const f = Math.sin(t * (air ? 14 : 4)) * (air ? 0.7 : 0.2);
		c.beginPath(); c.moveTo(-16, -22); c.quadraticCurveTo(-34, -20, -44, -30 + s * 3); c.lineTo(-52, -26); c.lineTo(-46, -20); c.quadraticCurveTo(-32, -8, -12, -10); c.closePath(); c.fillStyle = "#2d9bff"; c.fill(); line(c, INK, 1.7);
		leg(8, -11, air ? -6 : s * 6, 7, "#1f78d6", 8); leg(-10, -11, air ? -8 : -s * 6, 7, "#1f78d6", 8);
		c.beginPath(); c.moveTo(6, -24); c.quadraticCurveTo(18, -30, 18, -42); c.quadraticCurveTo(20, -52, 32, -49); c.quadraticCurveTo(45, -46, 43, -39); c.quadraticCurveTo(36, -35, 28, -37); c.quadraticCurveTo(28, -22, 14, -12); c.closePath(); c.fillStyle = "#2d9bff"; c.fill(); line(c, INK, 1.8);
		c.beginPath(); c.ellipse(-2, -18, 21, 12, 0, 0, 7); c.fillStyle = "#2d9bff"; c.fill(); line(c, INK, 1.8); oval(c, 1, -12, 14, 5.5, "#c8f0ff");
		for (const x of [-26, -16]) { path(c, [x, -25, x + 4, -34, x + 9, -26]); c.fillStyle = "#ffc933"; c.fill(); line(c, INK, 1.2); }
		path(c, [22, -49, 17, -60, 27, -51]); c.fillStyle = "#ffc933"; c.fill(); line(c, INK, 1.3); eye(31, -44, 2.6); oval(c, 40, -43, 1.2, 1.2, INK); saddle(-30);
		c.save(); c.translate(-6, -28); c.rotate(f - 0.3); c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-8, -24, -34, -30); c.quadraticCurveTo(-28, -18, -32, -10); c.quadraticCurveTo(-22, -12, -20, -2); c.quadraticCurveTo(-12, -6, 0, 4); c.closePath(); c.fillStyle = "#7fd0ff"; c.fill(); line(c, INK, 1.7); c.restore();
	}
	c.restore();
}

// New weapons, pointing up like the others in drawWeapon.
const ARMS = {
	10(c) { path(c, [-4, -6, -9, -22, -6, -40, 6, -56, 5, -38, 9, -30, 5, -26, 7, -16, 4, -6]); c.fillStyle = "#e9fff0"; c.fill(); line(c, INK, 1.7); path(c, [0, -8, -2, -24, 3, -46], false); line(c, "#4fd0a0", 2.4); box(c, -10, -9, 20, 5, 2, "#2fae7f"); line(c, INK, 1.3); box(c, -2.2, -5, 4.4, 12, 2, "#235c48"); },
	11(c) { box(c, -2.2, -44, 4.4, 56, 2, "#6b3f1f"); line(c, INK, 1.2); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -46); c.quadraticCurveTo(s * 14, -56, s * 21, -48); c.quadraticCurveTo(s * 24, -36, s * 17, -24); c.quadraticCurveTo(s * 11, -32, s * 2, -30); c.closePath(); c.fillStyle = "#b7c7ea"; c.fill(); line(c, INK, 1.7); } path(c, [3, -48, -4, -38, 1, -38, -3, -28, 7, -40, 2, -40, 6, -48]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1); },
	12(c) { const m = () => { c.beginPath(); c.arc(0, -22, 21, 2.3, 7.1); c.arc(-1, -15, 16, 6.4, 3.0, true); c.closePath(); }; m(); c.fillStyle = "#d9d4ff"; c.fill(); line(c, INK, 1.8); star(c, 0, -39, 4, "#7a6cff"); box(c, -2, -8, 4, 12, 2, "#4a3bb8"); },
	13(c) { box(c, -2, -34, 4, 48, 2, "#5a37b8"); line(c, INK, 1.2); path(c, [3, -62, -9, -44, -1, -45, -6, -30, 10, -49, 2, -48, 9, -62]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.7); },
	14(c) { for (const a of [-0.22, 0.22]) { c.save(); c.rotate(a); path(c, [-3.4, -6, -4, -38, 0, -46, 4, -38, 3.4, -6]); c.fillStyle = a < 0 ? "#ffb0c8" : "#ff6a94"; c.fill(); line(c, INK, 1.6); c.restore(); } box(c, -9, -9, 18, 4.6, 2, "#ffc933"); line(c, INK, 1.2); box(c, -2.4, -5, 4.8, 11, 2, "#7a1f44"); },
	15(c, pull) { const bow = () => { c.beginPath(); c.moveTo(-15, -33); c.quadraticCurveTo(-4, -32, -3, -20); c.quadraticCurveTo(4, -9, 0, 0); c.quadraticCurveTo(4, 9, -3, 20); c.quadraticCurveTo(-4, 32, -15, 33); }; path(c, [-14, -32, -12 - pull * 0.6, 0, -14, 32], false); line(c, "#ffe9a8", 1.5); bow(); line(c, INK, 8); bow(); line(c, "#ff9a3a", 5); star(c, -14, -33, 4, "#ffe45c"); star(c, -14, 33, 4, "#ffe45c"); box(c, -2.5, -6, 5, 12, 2, "#a03a1a"); if (pull) { path(c, [-12 - pull * 0.6, 0, 9, 0], false); line(c, INK, 2); star(c, 11, 0, 8, "#ffe45c"); line(c, "#ff6a2a", 1.4); } },
	16(c) { box(c, -8, -40, 16, 44, 6, "#4f8fe0"); line(c, INK, 1.8); box(c, -10, -44, 20, 9, 3, "#bfe6ff"); line(c, INK, 1.8); box(c, -10, -14, 20, 6, 2, "#bfe6ff"); line(c, INK, 1.4); oval(c, 0, -26, 4.5, 4.5, "#eaffff"); line(c, INK, 1.2); },
	17(c) { box(c, -2, -54, 4, 72, 2, "#3a2a78"); line(c, INK, 1.2); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -50); c.quadraticCurveTo(s * 18, -52, s * 15, -70); c.quadraticCurveTo(s * 7, -62, 0, -62); c.closePath(); c.fillStyle = "#38b0ff"; c.fill(); line(c, INK, 1.5); } path(c, [-6, -56, 0, -86, 6, -56, 0, -50]); c.fillStyle = "#e6fbff"; c.fill(); line(c, INK, 1.6); },
	18(c) { path(c, [-7, -6, -6, -46, -11, -52, 0, -72, 11, -52, 6, -46, 7, -6]); c.fillStyle = "#fdfdff"; c.fill(); line(c, INK, 1.9); path(c, [0, -8, 0, -66], false); line(c, "#58b8ff", 3.4); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(s * 10, -2, s * 17, -14); c.quadraticCurveTo(s * 9, -14, 0, -11); c.closePath(); c.fillStyle = "#ffc933"; c.fill(); line(c, INK, 1.4); } star(c, 0, -7, 6, "#ffe45c"); line(c, INK, 1.1); box(c, -2.4, -2, 4.8, 11, 2, "#1d4fd8"); },
};

// Monsters of part 2 ----------------------------------------------------------------

const glow = (c, x, y, r = 2.6, col = "#ffe45c") => { for (const k of [-1, 1]) { path(c, [x + k * 4.4 - r, y - r * 0.7, x + k * 4.4 + r, y + (k < 0 ? 0.9 : -0.9) * r * -0.5, x + k * 4.4, y + r]); c.fillStyle = col; c.fill(); } };
// A small demon soldier: legs, body, head with horns. The rest is added by each type.
function soldier(c, e, t, o) {
	const q = e.walks ? Math.sin(t * 9 + e.id) * 3 : 0;
	for (const k of [-1, 1]) { box(c, k * 5 - 4 + k * q, -9, 8, 9, 3, o.leg || DARK); line(c, DARK, 1.4); }
	c.beginPath(); c.moveTo(-11, -8); c.quadraticCurveTo(-14, -24, -8, -28); c.lineTo(8, -28); c.quadraticCurveTo(14, -24, 11, -8); c.closePath(); c.fillStyle = o.coat; c.fill(); line(c, DARK, 1.8);
	for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 5, -38); c.quadraticCurveTo(k * 13, -41, k * 12, -51); c.quadraticCurveTo(k * 16, -40, k * 10, -33); c.closePath(); c.fillStyle = "#f0e2c4"; c.fill(); line(c, DARK, 1.4); }
	oval(c, 0, -32, 11.5, 10, o.skin); line(c, DARK, 1.8);
	glow(c, 2, -33); path(c, [-3, -26.5, 8, -26.5], false); line(c, DARK, 1.8); path(c, [0, -26.5, 1.4, -23.6, 3, -26.5]); c.fillStyle = "#fff"; c.fill(); path(c, [5, -26.5, 6.4, -23.6, 8, -26.5]); c.fill();
}
const hand = (c, x, y, col) => { oval(c, x, y, 4, 4, col); line(c, DARK, 1.4); };
function batWing(c, k, f, col, s = 1) {
	c.save(); c.translate(k * 5 * s, 0); c.rotate(k * f); c.scale(k * s, s);
	c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(6, -16, 24, -13); c.quadraticCurveTo(20, -4, 21, 3); c.quadraticCurveTo(15, -1, 12, 5); c.quadraticCurveTo(7, 1, 0, 8); c.closePath(); c.fillStyle = col; c.fill(); line(c, DARK, 1.6); c.restore();
}
const FOES2 = {
	imp(c, e, t) {
		const q = Math.sin(t * 16 + e.id) * 4;
		for (const k of [-1, 1]) { path(c, [k * 4, -8, k * 5 + k * q, 0], false); line(c, DARK, 5); }
		c.beginPath(); c.moveTo(-9, -9); c.quadraticCurveTo(-20, -10, -19, -20); path(c, [-9, -9, -17, -10, -20, -18], false); line(c, DARK, 2.4); path(c, [-24, -17, -20, -24, -16, -17]); c.fillStyle = "#ff4a6a"; c.fill(); line(c, DARK, 1.2);
		oval(c, 0, -13, 11, 10.5, "#ff5a78"); line(c, DARK, 1.8); for (const k of [-1, 1]) { path(c, [k * 3, -21, k * 9, -31, k * 9.5, -18]); c.fillStyle = "#ffe0b0"; c.fill(); line(c, DARK, 1.3); }
		glow(c, 2, -15, 3); c.beginPath(); c.arc(2, -10, 4.5, 0.2, 2.9); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, DARK, 1.2);
	},
	shield(c, e, t) {
		soldier(c, e, t, { skin: "#c94f6a", coat: "#5a6a94" });
		path(c, [-12, -14, -18, -40], false); line(c, DARK, 5); path(c, [-12, -14, -18, -40], false); line(c, "#d7e0f5", 2.6);
		c.beginPath(); c.moveTo(7, -31); c.quadraticCurveTo(16, -34, 23, -30); c.quadraticCurveTo(25, -12, 15, -4); c.quadraticCurveTo(6, -12, 7, -31); c.closePath(); c.fillStyle = e.captain ? "#ffc933" : "#8d9cc4"; c.fill(); line(c, DARK, 2); oval(c, 15, -20, 4, 4, "#e8323c"); line(c, DARK, 1.3);
	},
	lancer(c, e, t) {
		soldier(c, e, t, { skin: "#8a5ad0", coat: e.captain ? "#d99a1a" : "#2f7d8c" });
		const x = e.st === "tele" ? -8 : e.st === "dash" ? 8 : 0;
		path(c, [-18 + x, -17, 34 + x, -19], false); line(c, DARK, 5); path(c, [-18 + x, -17, 34 + x, -19], false); line(c, "#a5652f", 2.4); path(c, [32 + x, -25, 48 + x, -19.5, 32 + x, -13]); c.fillStyle = e.st === "tele" ? "#fff3a0" : "#e6f0ff"; c.fill(); line(c, DARK, 1.6); hand(c, 9 + x * 0.6, -18, "#8a5ad0");
	},
	archer(c, e, t) {
		soldier(c, e, t, { skin: "#5fae6a", coat: "#6b4a2a" });
		const p = e.warn ? 9 : 0; c.beginPath(); c.arc(8, -20, 15, -1.2, 1.2); line(c, DARK, 5); c.beginPath(); c.arc(8, -20, 15, -1.2, 1.2); line(c, "#d98a3a", 2.6); path(c, [13.4, -34, 11 - p, -20, 13.4, -6], false); line(c, "#fff", 1.2);
		if (e.warn) { path(c, [2, -20, 27, -20], false); line(c, DARK, 2.2); path(c, [26, -24, 33, -20, 26, -16]); c.fillStyle = "#ffd84a"; c.fill(); line(c, DARK, 1.2); } hand(c, 11 - p, -20, "#5fae6a");
	},
	mage(c, e, t) {
		c.save(); c.translate(0, Math.sin(t * 3 + e.id) * 2);
		c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-11, -26, 0, -34); c.quadraticCurveTo(11, -26, 14, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(10.5 - i * 7, -6, 7 - i * 7, 0); c.closePath(); c.fillStyle = "#3b2a7a"; c.fill(); line(c, DARK, 1.8);
		c.beginPath(); c.moveTo(-11, -28); c.quadraticCurveTo(-10, -50, 4, -54); c.quadraticCurveTo(14, -44, 11, -28); c.quadraticCurveTo(0, -22, -11, -28); c.closePath(); c.fillStyle = "#5a3fb4"; c.fill(); line(c, DARK, 1.8); oval(c, 2, -33, 7.5, 7, "#140a2a"); glow(c, 2, -33, 3, "#8ff0ff");
		path(c, [17, 0, 17, -42], false); line(c, DARK, 4); oval(c, 17, -46, e.warn ? 8 : 5, e.warn ? 8 : 5, e.warn ? "#f0b0ff" : "#b45aff"); line(c, DARK, 1.5); hand(c, 16, -22, "#8a7ad0"); c.restore();
	},
	bat(c, e, t) {
		if (e.st === "hang") { c.translate(0, -e.h + 1); c.scale(1, -1); c.translate(0, 0); oval(c, 0, -8, 7, 10, "#5a4a94"); line(c, DARK, 1.6); for (const k of [-1, 1]) { path(c, [k * 2, 0, k * 10, -8, k * 5, -20, 0, -14]); c.fillStyle = "#43367a"; c.fill(); line(c, DARK, 1.4); } glow(c, 0, -15, 1.8, "#ff7a9a"); return; }
		c.translate(0, -10); const f = Math.sin(t * 22 + e.id) * 0.7; batWing(c, 1, f, "#43367a"); batWing(c, -1, f, "#43367a");
		for (const k of [-1, 1]) { path(c, [k * 2, -8, k * 8, -18, k * 9, -5]); c.fillStyle = "#5a4a94"; c.fill(); line(c, DARK, 1.3); } oval(c, 0, 0, 10, 9.5, "#5a4a94"); line(c, DARK, 1.7); glow(c, 1, -2, 2.8, "#ff7a9a"); path(c, [-2, 4, 0, 8, 2, 4, 5, 4, 6.5, 8, 8, 4], false); line(c, "#fff", 1.5);
	},
	spider(c, e, t) {
		if (e.top < e.y - e.h) { path(c, [0, -e.h + 4, 0, e.top - e.y], false); line(c, "rgba(235,240,255,.75)", 1.4); }
		for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const a = Math.sin(t * 8 + i + e.id) * 2; path(c, [k * 7, -11, k * (15 + i), -21 + i * 5 + a, k * (18 + i * 0.6), -8 + i * 3 + a], false); line(c, DARK, 2.6); }
		oval(c, 0, -13, 12, 11, "#3b2f5e"); line(c, DARK, 1.8); oval(c, 0, -18, 5, 3.4, "#c94fd0"); for (const [x, y, r] of [[-5, -10, 3], [5, -10, 3], [-1.8, -6, 1.7], [1.8, -6, 1.7]]) oval(c, x, y, r, r, "#ff5a5a"); path(c, [-3, -3, -2, 1, 0, -3, 2, 1, 3, -3], false); line(c, "#fff", 1.4);
	},
	beetle(c, e, t) {
		const hot = e.fuse > 0 && Math.floor(t * 14) % 2; for (const x of [-8, 0, 8]) { path(c, [x, -4, x + Math.sin(t * 12 + x) * 3, 1], false); line(c, DARK, 3); }
		c.beginPath(); c.arc(0, -5, 14, Math.PI, 0); c.closePath(); c.fillStyle = hot ? "#fff3a0" : "#ff7a2a"; c.fill(); line(c, DARK, 1.8); path(c, [0, -19, 0, -5], false); line(c, DARK, 1.6); for (const x of [-7, 7]) oval(c, x, -11, 2.8, 2.8, DARK);
		oval(c, 14, -8, 6, 5.5, "#4a2a5a"); line(c, DARK, 1.5); oval(c, 16, -9, 2, 2.4, "#fff"); path(c, [0, -19, 3, -26, 8, -27], false); line(c, DARK, 2); if (e.fuse > 0) { star(c, 9, -28, 6, "#ffe45c"); line(c, "#ff5a1f", 1.2); }
	},
	worm(c, e, t) {
		const u = e.out || 0; oval(c, 0, 0, 20, 5, "#2a1a30");
		if (u > 0.02) { c.save(); c.beginPath(); c.rect(-40, -80, 80, 80); c.clip(); c.translate(Math.sin(t * 6) * 2, 46 * (1 - u)); for (let i = 0; i < 4; i++) { oval(c, Math.sin(t * 4 + i) * 1.6, -4 - i * 9, 13 - i * 0.6, 8, i % 2 ? "#e05a8a" : "#c63f74"); line(c, DARK, 1.6); } oval(c, 2, -40, 13, 11, "#e05a8a"); line(c, DARK, 1.8); oval(c, 4, -38, 8, 7, "#3a0618"); for (let i = 0; i < 6; i++) { const a = i * 1.05; path(c, [4 + Math.cos(a) * 8, -38 + Math.sin(a) * 7, 4 + Math.cos(a) * 3.5, -38 + Math.sin(a) * 3, 4 + Math.cos(a + 0.5) * 8, -38 + Math.sin(a + 0.5) * 7]); c.fillStyle = "#fff"; c.fill(); } glow(c, 0, -49, 2.4); c.restore(); }
		else if (e.warn) for (let i = 0; i < 4; i++) oval(c, Math.sin(t * 24 + i * 2) * 14, -3 - ((t * 60 + i * 9) % 18), 3, 3, "#b08a6a");
	},
	golem(c, e, t) {
		const up = e.warn ? -14 : 0, q = Math.sin(t * 5 + e.id) * 1.5, stone = "#8794ad", low = "#66728c";
		for (const k of [-1, 1]) { box(c, k * 11 - 8, -13 + k * q, 16, 13 - k * q, 4, low); line(c, DARK, 2); }
		path(c, [-24, -14, -28, -42, -14, -56, 14, -56, 28, -42, 24, -14]); c.fillStyle = stone; c.fill(); line(c, DARK, 2.2); path(c, [-24, -14, -28, -42, -16, -50, -12, -14]); c.fillStyle = low; c.fill();
		path(c, [6, -30, 0, -24, 8, -20, 3, -14], false); line(c, "#5ff0d0", 2.4); path(c, [-12, -46, 14, -46], false); line(c, DARK, 7); glow(c, 3, -46, 3.4, "#5ff0d0");
		for (const k of [-1, 1]) { path(c, [k * 26, -42, k * 34, -28 + up, k * 32, -16 + up], false); line(c, DARK, 12); path(c, [k * 26, -42, k * 34, -28 + up, k * 32, -16 + up], false); line(c, stone, 8); oval(c, k * 32, -13 + up, 8, 8, low); line(c, DARK, 1.8); }
	},
	wisp(c, e, t) {
		c.translate(0, -11); c.globalAlpha *= 0.35; oval(c, 0, 0, 18, 18, "#8ffcff"); c.globalAlpha /= 0.35; c.save(); c.translate(0, 10); flameBody(c, 22, 24, t * 1.4 + e.id, ["#1f9fd0", "#6fe8ff", "#f0ffff", "#0f4a7a"]); c.restore(); oval(c, -3.5, 1, 1.9, 3, INK); oval(c, 3.5, 1, 1.9, 3, INK); oval(c, 0, 6, 2, 1.6, INK);
	},
	mimic(c, e, t) {
		if (!e.woke) { drawChest(c, { open: false }, t); return; }
		const o = 8 + Math.abs(Math.sin(t * 9)) * 9; path(c, [4, -13, 22, -8 + Math.sin(t * 9) * 3, 24, -3], false); line(c, "#ff5a8a", 6);
		box(c, -16, -15, 32, 15, 3, "#a5652f"); line(c, DARK, 1.9); for (let x = -13; x < 14; x += 7) { path(c, [x, -15, x + 3.4, -22, x + 7, -15]); c.fillStyle = "#fff"; c.fill(); line(c, DARK, 1); }
		c.save(); c.translate(-14, -16); c.rotate(-o * 0.045); c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(0, -15, 14, -15); c.quadraticCurveTo(30, -15, 31, 0); c.closePath(); c.fillStyle = "#c98a4b"; c.fill(); line(c, DARK, 1.9); for (let x = 2; x < 28; x += 7) { path(c, [x, 0, x + 3.4, 7, x + 7, 0]); c.fillStyle = "#fff"; c.fill(); line(c, DARK, 1); } glow(c, 15, -7, 3.4, "#ff5a5a"); c.restore();
	},
	gargoyle(c, e, t) {
		const st = !e.woke, a = st ? "#8a94aa" : "#7a6ac0", b = st ? "#6a748a" : "#5a4a9c", f = st ? 0.5 : Math.sin(t * 12 + e.id) * 0.6;
		c.save(); c.translate(0, -22); batWing(c, -1, f, b, 1.15); batWing(c, 1, f, b, 1.15); c.restore();
		for (const k of [-1, 1]) { path(c, [k * 5, -8, k * 9, -3, k * 6, 0], false); line(c, DARK, 6); path(c, [k * 5, -8, k * 9, -3, k * 6, 0], false); line(c, a, 3); }
		oval(c, 0, -14, 10, 11, a); line(c, DARK, 1.7); for (const k of [-1, 1]) { path(c, [k * 4, -34, k * 13, -42, k * 10, -28]); c.fillStyle = a; c.fill(); line(c, DARK, 1.5); } oval(c, 1, -28, 10, 9, a); line(c, DARK, 1.7); glow(c, 2, -29, 2.6, st ? "#c8d0e0" : "#ffb02e"); path(c, [-2, -23, 0, -20, 2, -23, 5, -23, 6.5, -20, 8, -23], false); line(c, "#fff", 1.4);
	},
};

function drawChest(c, h, t) {
	box(c, -16, -15, 32, 15, 3, "#a5652f"); line(c, INK, 1.9); c.fillStyle = "#ffc933"; c.fillRect(-12, -14, 4, 13); c.fillRect(8, -14, 4, 13);
	c.save(); if (h.open) { c.translate(-16, -16); c.rotate(-1.1); c.translate(16, 16); }
	c.beginPath(); c.moveTo(-17, -15); c.quadraticCurveTo(-17, -28, -4, -28); c.lineTo(4, -28); c.quadraticCurveTo(17, -28, 17, -15); c.closePath(); c.fillStyle = "#c98a4b"; c.fill(); line(c, INK, 1.9); c.restore();
	if (!h.open) { box(c, -4, -19, 8, 9, 2, "#ffc933"); line(c, INK, 1.4); oval(c, 0, -15, 1.4, 1.8, INK); }
}
function drawPower(c, type, t) {
	const r = RIDES.indexOf(type);
	switch (type) {
		case "star": star(c, 0, 0, 12, "#ffe45c"); line(c, INK, 1.6); break;
		case "fury": path(c, [2, -13, -9, 2, -1, 2, -3, 13, 9, -4, 1, -4, 5, -13]); c.fillStyle = "#ff5a3a"; c.fill(); line(c, INK, 1.6); break;
		case "wings": for (const k of [-1, 1]) { c.save(); c.scale(k, 1); c.beginPath(); c.moveTo(1, 6); c.quadraticCurveTo(3, -10, 15, -10); c.quadraticCurveTo(14, -4, 11, -3); c.quadraticCurveTo(12, 1, 7, 3); c.quadraticCurveTo(7, 7, 1, 6); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.5); c.restore(); } break;
		case "giant": path(c, [0, -13, 11, -1, 5, -1, 5, 12, -5, 12, -5, -1, -11, -1]); c.fillStyle = "#5fd36a"; c.fill(); line(c, INK, 1.7); break;
		case "shield": c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(6, -9, 11, -10); c.quadraticCurveTo(12, 6, 0, 13); c.quadraticCurveTo(-12, 6, -11, -10); c.quadraticCurveTo(-6, -9, 0, -13); c.closePath(); c.fillStyle = "#3f9bff"; c.fill(); line(c, INK, 1.7); path(c, [0, -7, 0, 7], false); line(c, "#fff", 3); path(c, [-5, -2, 5, -2], false); line(c, "#fff", 3); break;
		case "freeze": for (let i = 0; i < 3; i++) { c.save(); c.rotate((i * Math.PI) / 3); path(c, [0, -12, 0, 12], false); line(c, INK, 5.5); path(c, [0, -12, 0, 12], false); line(c, "#bff4ff", 3); c.restore(); } break;
		case "gold": oval(c, 0, 0, 11, 11, "#ffc933"); line(c, INK, 1.7); star(c, 0, 0, 7, "#fff3a0"); break;
		default: c.save(); c.translate(-4, 11); c.scale(0.42, 0.42); drawMount(c, r, t, 0, false); c.restore();
	}
}
function drawBubble(c, type, t) {
	const y = Math.sin(t * 2.6) * 3; c.save(); c.translate(0, y);
	c.globalAlpha *= 0.35; oval(c, 0, 0, 20, 20, "#eaffff"); c.globalAlpha /= 0.35; drawPower(c, type, t); oval(c, 0, 0, 20, 20); line(c, "#fff", 2.2); c.beginPath(); c.arc(0, 0, 15, 3.6, 4.5); line(c, "#fff", 3); c.restore();
}

// Bosses and guardians: horns 0 curved, 1 ram, 2 antlers, 3 straight.
const DEMONS = [
	{ skin: "#c9653f", dark: "#8f3f28", belly: "#f0b27a", horn: 1, plate: "#7a8ab0" }, { skin: "#5f86a8", dark: "#3d5f80", belly: "#b9dcee", horn: 0, moss: "#8ff0ff" },
	{ skin: "#4fa060", dark: "#2f6e44", belly: "#d3e88a", horn: 2, plate: "#e0a63a", mask: 1 }, { skin: "#2f8fc0", dark: "#1d6390", belly: "#a8f0f0", horn: 3, fins: 1, plate: "#e8c25a" },
	{ skin: "#7a68b8", dark: "#4d3f88", belly: "#d8ccff", horn: 0, wings: "#33285e", cape: "#8c1f4a" }, { skin: "#a05ab8", dark: "#6c3688", belly: "#f7c4ee", horn: 2, moss: "#d5ff7a", cap: 1 },
	{ skin: "#e0a03a", dark: "#a86a20", belly: "#ffe9a8", horn: 3, plate: "#2f9fc0", mask: 1, crown: "#ffd84a" }, { skin: "#8fa6e8", dark: "#5f74c0", belly: "#f4f8ff", horn: 3, wings: "#ffffff", plate: "#dfe6f5", cape: "#c22b3c" },
	{ skin: "#c23a3a", dark: "#861f2c", belly: "#ffb46a", horn: 0, wings: "#5a1630", plate: "#4a3a52", spikes: 1 }, { skin: "#8a1f5e", dark: "#520f3c", belly: "#e0508a", horn: 0, wings: "#2a0a30", cape: "#3a0d4a", plate: "#ffc933", crown: "#ffc933", spikes: 1, king: 1 },
];
function drawDemon(c, look, t, o) {
	const k = DEMONS[look], d = o.dir || 1, open = o.open || 0, arm = o.arm || 0, br = Math.sin(t * 2.4);
	c.save(); c.scale(d, 1);
	if (k.wings) for (const s of [-1, 1]) { c.save(); c.translate(s * 14, -52); batWing(c, s, Math.sin(t * 3) * 0.16 - 0.35 - arm * 0.5, k.wings, 2.3); c.restore(); }
	if (k.cape) { c.beginPath(); c.moveTo(-18, -58); c.quadraticCurveTo(-46, -30, -40 + br * 2, 0); c.lineTo(26, 0); c.lineTo(18, -58); c.closePath(); c.fillStyle = k.cape; c.fill(); line(c, DARK, 2.2); }
	c.beginPath(); c.moveTo(-16, -14); c.quadraticCurveTo(-44, -10, -48, -30 + br * 3); path(c, [-14, -12, -36, -10, -46, -24 + br * 3], false); line(c, DARK, 8); path(c, [-14, -12, -36, -10, -46, -24 + br * 3], false); line(c, k.skin, 4.5); path(c, [-52, -24 + br * 3, -45, -37 + br * 3, -40, -23 + br * 3]); c.fillStyle = k.dark; c.fill(); line(c, DARK, 1.6);
	// far arm, legs, body, near arm
	const armOf = (x, up, col) => { const hx = x + 13, hy = -30 - up * 40; path(c, [x, -50, x + 12, -40 - up * 14, hx, hy], false); line(c, DARK, 16); path(c, [x, -50, x + 12, -40 - up * 14, hx, hy], false); line(c, col, 11.5); oval(c, hx, hy, 9, 8.5, col); line(c, DARK, 2); for (const i of [-1, 0, 1]) { path(c, [hx + 3 + i, hy + i * 5 - 2.4, hx + 13, hy + i * 6.5, hx + 3 + i, hy + i * 5 + 2.4]); c.fillStyle = "#fff2d0"; c.fill(); line(c, DARK, 1.2); } };
	armOf(16, arm * 0.8 + br * 0.03, k.dark);
	for (const s of [-1, 1]) { path(c, [s * 10, -20, s * 14, -5], false); line(c, DARK, 17); path(c, [s * 10, -20, s * 14, -5], false); line(c, k.dark, 12.5); box(c, s * 14 - 9, -7, 21, 7, 3, DARK); }
	c.beginPath(); c.moveTo(-17, -16); c.quadraticCurveTo(-32, -40, -25, -58); c.quadraticCurveTo(0, -68, 25, -58); c.quadraticCurveTo(32, -40, 17, -16); c.quadraticCurveTo(0, -9, -17, -16); c.closePath(); c.fillStyle = k.skin; c.fill(); line(c, DARK, 2.4);
	c.beginPath(); c.moveTo(-6, -17); c.quadraticCurveTo(-13, -36, 0, -50); c.quadraticCurveTo(20, -52, 20, -38); c.quadraticCurveTo(20, -20, 8, -15); c.closePath(); c.fillStyle = k.belly; c.fill(); for (const y of [-40, -31, -22]) { path(c, [-3, y, 14, y], false); line(c, "rgba(36,16,56,.3)", 2); }
	box(c, -20, -21, 40, 7, 2, k.plate || DARK); line(c, DARK, 1.8); oval(c, 4, -17.5, 5, 5, "#e8323c"); line(c, DARK, 1.6);
	if (k.plate) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 23, -55, 12, 9, s * 0.3, 0, 7); c.fillStyle = k.plate; c.fill(); line(c, DARK, 2); if (k.spikes) { path(c, [s * 20, -62, s * 28, -78, s * 31, -58]); c.fillStyle = "#f0e2c4"; c.fill(); line(c, DARK, 1.6); } }
	if (k.moss) for (const [x, y] of [[-20, -46], [-15, -32], [22, -50]]) oval(c, x, y, 4, 3, k.moss);
	// head
	c.save(); c.translate(6, -68 + br);
	for (const s of [-1, 1]) {
		c.save(); c.translate(s * 13, -10); c.scale(s, 1); c.beginPath();
		if (k.horn === 1) { c.moveTo(-3, 2); c.quadraticCurveTo(10, -18, 22, -6); c.quadraticCurveTo(28, 10, 14, 12); c.quadraticCurveTo(20, 2, 13, 1); c.quadraticCurveTo(8, 2, 5, 9); }
		else if (k.horn === 2) { c.moveTo(-4, 2); c.lineTo(2, -14); c.lineTo(-3, -24); c.lineTo(5, -19); c.lineTo(9, -32); c.lineTo(12, -16); c.lineTo(22, -22); c.lineTo(12, -6); c.lineTo(5, 5); }
		else if (k.horn === 3) { c.moveTo(-6, 0); c.lineTo(6, -32); c.lineTo(7, 6); }
		else { c.moveTo(-4, 3); c.quadraticCurveTo(16, -6, 10, -32); c.quadraticCurveTo(30, -10, 8, 10); }
		c.closePath(); c.fillStyle = "#f0e2c4"; c.fill(); line(c, DARK, 2); c.restore();
	}
	if (k.fins) for (const s of [-1, 1]) { path(c, [s * 17, -6, s * 31, -14, s * 28, -2, s * 32, 6, s * 17, 6]); c.fillStyle = k.belly; c.fill(); line(c, DARK, 1.7); }
	c.beginPath(); c.moveTo(-19, -8); c.quadraticCurveTo(-18, -23, 0, -23); c.quadraticCurveTo(20, -23, 21, -7); c.quadraticCurveTo(24, 6, 16, 12); c.quadraticCurveTo(0, 18, -14, 11); c.quadraticCurveTo(-21, 4, -19, -8); c.closePath(); c.fillStyle = k.skin; c.fill(); line(c, DARK, 2.4);
	if (k.cap) { c.beginPath(); c.moveTo(-28, -11); c.quadraticCurveTo(-22, -42, 2, -42); c.quadraticCurveTo(27, -42, 31, -11); c.quadraticCurveTo(2, -20, -28, -11); c.closePath(); c.fillStyle = "#ff6aa8"; c.fill(); line(c, DARK, 2.2); for (const [x, y, r] of [[-12, -26, 5], [8, -32, 6], [20, -20, 4]]) oval(c, x, y, r, r, "#fff"); }
	if (k.mask) { path(c, [-15, -16, 20, -16, 17, 0, 9, 3, 3, -3, -5, 3, -13, 0]); c.fillStyle = k.crown || "#ffd86a"; c.fill(); line(c, DARK, 1.7); }
	const rage = o.rage || 0; for (const x of [-6, 10]) { c.beginPath(); c.ellipse(x, -7, 6, 5, 0, 0, 7); c.fillStyle = rage > 1 ? "#ff8a5a" : "#fff3a0"; c.fill(); line(c, DARK, 1.6); oval(c, x + 1.6, -6, 2, 3.8, "#3a0620"); } path(c, [-14, -17, -1, -10], false); line(c, DARK, 4.4); path(c, [18, -17, 5, -10], false); line(c, DARK, 4.4);
	const m = 3 + open * 8; c.beginPath(); c.moveTo(-9, 2); c.quadraticCurveTo(4, 5, 17, 2); c.quadraticCurveTo(15, 3 + m, 4, 4 + m); c.quadraticCurveTo(-7, 3 + m, -9, 2); c.closePath(); c.fillStyle = "#3a0620"; c.fill(); line(c, DARK, 1.8); for (const x of [-6, 13]) { path(c, [x - 2.6, 3 + m * 0.6, x, -4, x + 2.6, 3 + m * 0.6]); c.fillStyle = "#fff8e0"; c.fill(); line(c, DARK, 1.1); }
	if (k.crown) { path(c, [-15, -20, -19, -37, -8, -28, 1, -43, 10, -28, 21, -37, 17, -20]); c.fillStyle = k.crown; c.fill(); line(c, DARK, 2); for (const x of [-9, 1, 11]) oval(c, x, -24, 2.6, 2.6, k.king ? "#ff3a8a" : "#2f9fff"); }
	c.restore();
	armOf(-24, arm + br * 0.04, k.skin);
	c.restore();
}

// Landscapes ---------------------------------------------------------------------------

function far2(c, kind, col, v) {
	const shade = "rgba(10,16,60,.16)"; c.fillStyle = col;
	if (FAR3[kind]) { FAR3[kind](c, col, v, shade); return; }
	switch (kind) {
		case "burrow": c.beginPath(); c.arc(0, 4, 46, Math.PI, 0); c.fill(); box(c, 14, -62, 10, 26, 2, col); oval(c, 0, -8, 11, 13, shade); c.fillRect(-11, -8, 22, 12); oval(c, -24, -18, 6, 6, "rgba(255,240,160,.6)"); break;
		case "stalag": for (const [x, w, h] of [[-26, 16, 70], [0, 22, 128], [28, 14, 54]]) { path(c, [x - w, 4, x - w * 0.3, -h * 0.6, x, -h, x + w * 0.35, -h * 0.55, x + w, 4]); c.fillStyle = col; c.fill(); path(c, [x, -h, x + w * 0.35, -h * 0.55, x + w, 4, x + w * 0.2, 4]); c.fillStyle = shade; c.fill(); } break;
		case "jungle": c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-2, -60, 4, -100); c.lineTo(11, -100); c.quadraticCurveTo(7, -50, 9, 4); c.fill(); for (let i = 0; i < 7; i++) { c.save(); c.translate(7, -99); c.rotate(-3.4 + i * 0.63); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(26, -20, 52, 6); c.quadraticCurveTo(24, 4, 0, 6); c.fill(); c.restore(); } break;
		case "ruin": for (const [x, h] of [[-34, 84], [0, 60 + v * 40], [34, 96]]) { c.fillRect(x - 8, -h, 16, h + 4); c.fillRect(x - 12, -h - 7, 24, 8); c.fillStyle = shade; c.fillRect(x + 2, -h, 6, h + 4); c.fillStyle = col; } if (v > 0.4) { c.fillRect(-46, -100, 60, 9); } break;
		case "grave": path(c, [-5, 4, -4, -50, -24, -84, -18, -86, -2, -62, 2, -104, 7, -104, 6, -66, 28, -92, 32, -88, 8, -46, 9, 4]); c.fill(); if (v > 0.5) { box(c, 28, -30, 24, 34, 11, col); box(c, 50, -20, 18, 24, 8, col); } break;
		case "shroom": c.beginPath(); c.moveTo(-8, 4); c.quadraticCurveTo(-3, -40, -7, -70); c.lineTo(8, -70); c.quadraticCurveTo(4, -40, 10, 4); c.fill(); c.beginPath(); c.moveTo(-46, -66); c.quadraticCurveTo(-34, -112, 0, -112); c.quadraticCurveTo(36, -112, 46, -66); c.quadraticCurveTo(0, -80, -46, -66); c.fill(); for (const [x, y, r] of [[-20, -86, 7], [6, -98, 8], [27, -82, 5]]) oval(c, x, y, r, r, `hsla(${Math.floor(v * 200 + 120)},90%,75%,.55)`); break;
		case "pyramid": path(c, [-84, 4, 0, -110, 84, 4]); c.fill(); path(c, [0, -110, 84, 4, 22, 4]); c.fillStyle = shade; c.fill(); for (let i = 1; i < 5; i++) { path(c, [-84 + i * 17, 4 - i * 23, 84 - i * 17, 4 - i * 23], false); line(c, shade, 2); } break;
		case "tower": { const h = 86 + v * 40; c.fillRect(-16, -h, 32, h + 4); c.fillRect(20, -h * 0.6, 20, h * 0.6 + 4); path(c, [-22, -h, 0, -h - 44, 22, -h]); c.fillStyle = "#6f8df0"; c.fill(); path(c, [16, -h * 0.6, 30, -h * 0.6 - 26, 44, -h * 0.6]); c.fill(); box(c, -5, -h + 16, 10, 18, 5, "rgba(80,100,200,.5)"); path(c, [0, -h - 44, 0, -h - 60, 14, -h - 54, 0, -h - 49]); c.fillStyle = "#ff7a9a"; c.fill(); break; }
		case "dragon": { path(c, [-80, 4, -30, -74, -18, -66, 4, -108, 20, -80, 34, -88, 84, 4]); c.fill(); path(c, [4, -108, 0, -70, 8, -40, 2, 4, 18, 4, 18, -44, 10, -72]); c.fillStyle = "#ff8a3a"; c.fill(); c.save(); c.translate(-48, -112 - v * 20); path(c, [-26, -10, -8, 0, -2, -4, 4, 0, 24, -12, 12, 6, 0, 4, -10, 8]); c.fillStyle = "rgba(30,8,30,.55)"; c.fill(); c.restore(); break; }
		default: { const h = 90 + v * 60; path(c, [-26, 4, -20, -h, -28, -h - 24, -12, -h - 8, 0, -h - 46, 12, -h - 8, 28, -h - 24, 20, -h, 26, 4]); c.fill(); for (const [x, y] of [[-8, 26], [8, 26], [0, 52]]) { path(c, [x - 4, -h + y, x, -h + y - 12, x + 4, -h + y, x, -h + y + 8]); c.fillStyle = "#ff4a94"; c.fill(); } }
	}
}
function decor2(c, kind, v, t) {
	const s = Math.sin(t * 1.6 + v * 9) * 2;
	if (DECOR3[kind]) { DECOR3[kind](c, v, s, t); return; }
	switch (kind) {
		case "burrow": if (v < 0.4) { path(c, [-3, 1, 0, 8, 3, 1]); for (const k of [-1, 0, 1]) { path(c, [0, -8, k * 5 + s * 0.4, -20 + Math.abs(k) * 3], false); line(c, "#2fae5f", 2.6); } path(c, [-5, -9, 5, -9, 1, 3, -1, 3]); c.fillStyle = "#ff9a3a"; c.fill(); line(c, INK, 1.2); } else { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -9, s, -16); line(c, "#1f9a6a", 2.2); for (let i = 0; i < 5; i++) oval(c, s + Math.cos(i * 1.257) * 4, -17 + Math.sin(i * 1.257) * 4, 3, 3, v < 0.7 ? "#fff" : "#ffb0d0"); oval(c, s, -17, 2.4, 2.4, "#ffd84a"); } break;
		case "stalag": path(c, [-10, 1, -6, -14, -3, -6, 1, -26, 5, -8, 9, 1]); c.fillStyle = "#5d87ab"; c.fill(); path(c, [1, -26, 5, -8, 9, 1, 3, 1]); c.fillStyle = "rgba(10,20,60,.25)"; c.fill(); break;
		case "jungle": for (const a of [-0.8, -0.3, 0.3, 0.8]) { c.save(); c.rotate(a + s * 0.02); oval(c, 0, -13, 4, 14, a < 0 ? "#2f9f5f" : "#47bf72"); c.restore(); } if (v < 0.35) { star(c, 0, -16, 8, "#ff6a94"); oval(c, 0, -16, 2.5, 2.5, "#ffd84a"); } break;
		case "ruin": if (v < 0.5) { box(c, -8, -18, 16, 19, 2, "#a8dfe6"); c.fillStyle = "rgba(10,40,90,.2)"; c.fillRect(2, -17, 5, 18); box(c, -11, -21, 22, 5, 2, "#c4f0f2"); } else for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, 1); c.quadraticCurveTo(x + s, -12, x - s, -24 + Math.abs(x)); line(c, "#2fae9a", 3); } break;
		case "grave": if (v < 0.5) { box(c, -9, -22, 18, 23, 8, "#6a6a98"); path(c, [0, -17, 0, -7], false); line(c, "#4a4a78", 2.4); path(c, [-4, -13, 4, -13], false); line(c, "#4a4a78", 2.4); } else { path(c, [-1, 1, -2, -14, -9, -22, -1, -18, 1, -28, 3, -16, 9, -20, 2, -10, 2, 1]); c.fillStyle = "#2a2850"; c.fill(); } break;
		case "shroom": { const col = ["#ff8ac0", "#8fdcff", "#d5ff7a"][Math.floor(v * 3)]; box(c, -3, -12, 6, 13, 2, "#f4ecff"); c.beginPath(); c.moveTo(-11, -10); c.quadraticCurveTo(-8, -23, 0, -23); c.quadraticCurveTo(8, -23, 11, -10); c.closePath(); c.fillStyle = col; c.fill(); oval(c, -3, -16, 2, 2, "#fff"); oval(c, 4, -14, 1.6, 1.6, "#fff"); break; }
		case "pyramid": if (v < 0.5) { box(c, -4, -24, 8, 25, 4, "#4fae6a"); box(c, -12, -17, 5, 9, 2.5, "#4fae6a"); box(c, -10, -11, 8, 4, 2, "#4fae6a"); box(c, 7, -20, 5, 9, 2.5, "#4fae6a"); box(c, 2, -14, 8, 4, 2, "#4fae6a"); } else { oval(c, 0, -5, 8, 7, "#e8cf94"); path(c, [-3, -10, 3, -10, 4, -15, -4, -15]); c.fillStyle = "#c79a55"; c.fill(); } break;
		case "tower": if (v < 0.6) { oval(c, 0, -3, 12, 6, "#fff"); oval(c, 6, -7, 7, 6, "#fff"); } else { path(c, [0, 1, 0, -28], false); line(c, "#c9d3f0", 2.6); path(c, [1, -28, 16 + s, -23, 1, -17]); c.fillStyle = "#ff7a9a"; c.fill(); } break;
		case "dragon": path(c, [-9, 1, -6, -11, 2, -20, 9, -8, 10, 1]); c.fillStyle = "#6b2a42"; c.fill(); path(c, [-2, 0, 0, -7, 4, -14], false); line(c, "#ff9a3a", 2.2); break;
		default: path(c, [-2, 1, -2, -20, 2, -20, 2, 1]); c.fillStyle = "#4a1a4e"; c.fill(); c.save(); c.translate(0, -18); flameBody(c, 11, 14 + v * 4, t + v * 9, ["#d0287a", "#ff6ab0", "#ffd0f0", "#4a0a3a"]); c.restore();
	}
}

// Back walls of caves, temples and castles: one picture per world, 8 tiles wide.
const WALL_W = 8 * 32, WALL_H = 17 * 32, walls = {};
function wallPicture(w) {
	if (walls[w]) return walls[w];
	const th = WORLDS[w], [a, b] = th.wall, cv = document.createElement("canvas"), q = 1.5, r = rng(w * 31 + 3); cv.width = WALL_W * q; cv.height = WALL_H * q;
	const c = cv.getContext("2d"); c.scale(q, q); c.fillStyle = a; c.fillRect(0, 0, WALL_W, WALL_H);
	if (th.in === "cave") {
		for (let i = 0; i < 26; i++) { const x = r() * WALL_W, y = r() * WALL_H, s = 18 + r() * 34; for (const o of [-WALL_W, 0, WALL_W]) oval(c, x + o, y, s, s * 0.7, i % 3 ? b : "rgba(255,255,255,.05)"); }
		for (let i = 0; i < 7; i++) { const x = 16 + r() * (WALL_W - 32), y = 190 + r() * 270; path(c, [x - 7, y, x - 2, y - 15, x + 2, y - 8, x + 6, y - 18, x + 9, y]); c.fillStyle = i % 2 ? "rgba(143,240,255,.5)" : "rgba(214,160,255,.45)"; c.fill(); }
	} else if (th.in === "station") {
		c.fillStyle = b; for (let y = 0; y < WALL_H; y += 64) { c.fillRect(0, y, WALL_W, 3); for (let x = (y / 64) % 2 ? 64 : 0; x < WALL_W; x += 128) { c.fillRect(x, y, 3, 64); } }
		c.fillStyle = "rgba(255,255,255,.12)"; for (let y = 8; y < WALL_H; y += 64) for (let x = 10; x < WALL_W; x += 32) c.fillRect(x, y, 4, 4);
		c.fillStyle = "rgba(0,0,30,.22)"; c.fillRect(0, 176, WALL_W, 12); c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(0, 177, WALL_W, 3); for (const x of [28, 160]) { c.fillStyle = b; c.fillRect(x, 0, 16, WALL_H); c.fillStyle = "rgba(255,255,255,.1)"; c.fillRect(x + 2, 0, 4, WALL_H); }
		for (const x of [100, 224]) { oval(c, x, 246, 25, 25, b); oval(c, x, 246, 20, 20, "#0a0f30"); for (let i = 0; i < 7; i++) oval(c, x - 14 + r() * 28, 234 + r() * 24, 1.2, 1.2, "#fff"); c.beginPath(); c.arc(x, 246, 16, 3.6, 4.6); line(c, "rgba(255,255,255,.45)", 3); }
		for (let i = 0; i < 10; i++) { c.fillStyle = ["#5affc0", "#ffe45c", "#ff5a8a"][i % 3]; c.globalAlpha = 0.6; c.fillRect(58 + (i % 5) * 7, 292 + (i > 4 ? 9 : 0), 4, 4); } c.globalAlpha = 1;
	} else {
		c.fillStyle = b;
		for (let y = 0, k = 0; y < WALL_H; y += 32, k++) { c.fillRect(0, y, WALL_W, 2.5); for (let x = (k % 2) * 32; x < WALL_W; x += 64) c.fillRect(x, y, 2.5, 32); }
		for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,30,.1)"; const k = Math.floor(r() * 17); c.fillRect(Math.floor(r() * 4) * 64 + (k % 2) * 32, k * 32, 64, 32); }
		if (th.in === "temple") {
			for (const x of [18, 146]) { c.fillStyle = b; c.fillRect(x, 0, 34, WALL_H); c.fillStyle = "rgba(255,255,255,.1)"; c.fillRect(x + 4, 0, 6, WALL_H); c.fillRect(x + 15, 0, 4, WALL_H); c.fillStyle = "rgba(0,0,30,.16)"; c.fillRect(x + 26, 0, 8, WALL_H); }
			for (let i = 0; i < 4; i++) { const x = 100 + (i % 2) * 118, y = 200 + i * 62; c.save(); c.translate(x, y); c.strokeStyle = "rgba(255,220,130,.5)"; c.lineWidth = 3; c.beginPath(); if (i === 0) { c.arc(0, 0, 10, 0, 7); c.moveTo(-16, 0); c.lineTo(16, 0); } else if (i === 1) { c.moveTo(-10, 10); c.lineTo(0, -12); c.lineTo(10, 10); c.closePath(); } else if (i === 2) { c.ellipse(0, 0, 13, 7, 0, 0, 7); c.moveTo(3, 0); c.arc(0, 0, 3, 0, 7); } else { c.rect(-9, -9, 18, 18); c.moveTo(-3, 0); c.lineTo(3, 0); } c.stroke(); c.restore(); }
		} else {
			for (const x of [40, 168]) { const y = 220, sky = th.night ? "#2a2f6a" : "#bfe0ff"; c.beginPath(); c.moveTo(x, y + 62); c.lineTo(x, y + 18); c.quadraticCurveTo(x + 3, y, x + 19, y - 8); c.quadraticCurveTo(x + 35, y, x + 38, y + 18); c.lineTo(x + 38, y + 62); c.closePath(); c.fillStyle = sky; c.fill(); line(c, b, 6); path(c, [x + 19, y - 8, x + 19, y + 62], false); line(c, b, 4); path(c, [x, y + 28, x + 38, y + 28], false); line(c, b, 4); }
			c.beginPath(); c.moveTo(108, 190); c.lineTo(146, 190); c.lineTo(146, 280); c.lineTo(127, 264); c.lineTo(108, 280); c.closePath(); c.fillStyle = w === 17 ? "#5f7be8" : w === 19 ? "#a0184f" : "#8c2440"; c.fill(); star(c, 127, 222, 11, "rgba(255,216,100,.8)");
		}
	}
	return (walls[w] = cv);
}
const TOP = -96; // how high the buildings rise above the level
function drawTorch(c, x, y, t, th) {
	path(c, [x - 4, y, x + 4, y, x + 2, y + 16, x - 2, y + 16]); c.fillStyle = "#6b3f1f"; c.fill(); line(c, DARK, 1.4);
	const r = 62 + Math.sin(t * 9 + x) * 3, g = c.createRadialGradient(x, y - 8, 6, x, y - 8, r);
	g.addColorStop(0, "rgba(255,210,122,.42)"); g.addColorStop(1, "rgba(255,210,122,0)"); c.fillStyle = g; c.fillRect(x - r, y - 8 - r, r * 2, r * 2);
	c.save(); c.translate(x, y + 2); flameBody(c, 13, 19, t + x, th.in === "station" || th.name === "Neonplanet" ? ["#1fb890", "#6fffd8", "#f0fffa", "#0f4a44"] : th.name === "Dämonenpalast" ? ["#d0287a", "#ff6ab0", "#ffd0f0", "#4a0a3a"] : th.name === "Versunkene Stadt" || th.name === "Tropfsteinhöhlen" ? ["#1f9fd0", "#6fe8ff", "#f0ffff", "#0f4a7a"] : FIRE); c.restore();
}
// Behind the figures: the back wall with torches.
function drawInside(c, L, x0, x1, t) {
	const { wall, g } = L, th = WORLDS[L.w], c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(g.length - 1, Math.ceil(x1 / T)), pic = wallPicture(L.w);
	for (let a = c0; a <= c1; a++) {
		if (!wall[a]) continue;
		let b = a; while (b < c1 && wall[b + 1] && (b + 1) % 8) b++;
		const sx = (a % 8) * 32, k = pic.width / WALL_W; c.drawImage(pic, sx * k, 0, (b - a + 1) * 32 * k, pic.height, a * T, TOP, (b - a + 1) * T + 0.6, WALL_H);
		a = b;
	}
	const s = c.createLinearGradient(0, 120, 0, 430); s.addColorStop(0, "rgba(6,6,30,.35)"); s.addColorStop(1, "rgba(6,6,30,0)"); c.fillStyle = s;
	for (let a = c0; a <= c1; a++) { if (!wall[a]) continue; let b = a; while (b < c1 && wall[b + 1]) b++; c.fillRect(a * T, TOP, (b - a + 1) * T, WALL_H); a = b; }
	for (let a = Math.floor(c0 / 8) * 8 + 3; a <= c1 + 2; a += 8) if (wall[a] && g[a] !== PIT && g[a] !== undefined) drawTorch(c, a * T + 16, Math.min(g[a], 12) * T - 96, t, th);
}
// In front of the wall: the ceiling, which is as solid as the ground.
function drawRoof(c, L, x0, x1) {
	const { roof, wall, g } = L, th = WORLDS[L.w], c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(g.length - 1, Math.ceil(x1 / T)), kind = th.in;
	const gr = c.createLinearGradient(0, TOP, 0, 260); gr.addColorStop(0, th.body); gr.addColorStop(1, th.dark);
	for (let a = c0; a <= c1; a++) {
		if (!roof[a]) continue;
		let b = a; while (b < c1 && roof[b + 1] === roof[a]) b++;
		const X = a * T, W = (b - a + 1) * T + 0.6, Y = roof[a] * T;
		c.fillStyle = gr; c.fillRect(X, TOP, W, Y - TOP);
		if (kind === "cave") { c.fillStyle = th.dark; c.beginPath(); c.moveTo(X, Y - 3); for (let k = a; k <= b; k++) { const v = (k * 7919) % 11; c.lineTo(k * T + 6, Y - 2); c.lineTo(k * T + 12 + (v % 5), Y + 5 + v * 1.4); c.lineTo(k * T + 24, Y - 2); } c.lineTo(X + W, Y - 3); c.closePath(); c.fill(); }
		else { c.fillStyle = "rgba(0,0,30,.18)"; for (let y = Y - 32, i = 0; y > TOP - 32; y -= 32, i++) { c.fillRect(X, Math.max(TOP, y), W, 2); for (let k = a; k <= b; k++) if ((k + i) % 2) c.fillRect(k * T, Math.max(TOP, y), 2, 32); } c.fillStyle = kind === "temple" ? "#e0b04a" : th.top; c.fillRect(X, Y - 7, W, 7); c.fillStyle = "rgba(0,0,30,.25)"; c.fillRect(X, Y - 1.5, W, 1.5); if (kind === "temple") { c.fillStyle = th.dark; for (let k = a; k <= b; k++) c.fillRect(k * T + 11, Y - 6, 10, 4); } }
		a = b;
	}
	// the outline against the sky, and the sides of the building
	for (let a = c0; a <= c1; a++) {
		if (!wall[a]) continue;
		let b = a; while (b < c1 && wall[b + 1]) b++;
		const X = a * T, W = (b - a + 1) * T;
		c.fillStyle = kind === "cave" ? th.top : th.body;
		if (kind === "cave") { c.beginPath(); c.moveTo(X, TOP + 6); for (let k = a; k <= b; k++) c.quadraticCurveTo(k * T + 16, TOP - 16 - ((k * 31) % 17), (k + 1) * T, TOP + 4); c.closePath(); c.fill(); }
		else if (kind === "castle") for (let k = a; k <= b; k++) { if (k % 2) c.fillRect(k * T, TOP - 20, T, 22); } else { c.fillRect(X, TOP - 12, W, 14); c.fillStyle = "#e0b04a"; c.fillRect(X, TOP - 2, W, 6); }
		a = b;
	}
}
// The entrance of a building, seen from outside.
function drawDoor(c, d, L, t) {
	const th = WORLDS[L.w], i = Math.floor(d.x / T) + (d.dir > 0 ? 0 : -1), top = (L.roof[i] || 1) * T;
	c.save(); c.translate(d.x, 0); c.scale(d.dir, 1);
	const kind = th.in, stone = kind === "temple" ? "#e0b04a" : kind === "cave" ? th.dark : th.top;
	box(c, -12, top - 14, 20, d.y - top + 14, 4, stone); line(c, DARK, 2.2); box(c, -20, top - 26, 34, 18, 5, stone); line(c, DARK, 2.2); box(c, -17, d.y - 12, 28, 12, 3, stone); line(c, DARK, 2);
	if (kind !== "cave") for (let y = top + 16; y < d.y - 24; y += 26) { path(c, [-11, y, 7, y], false); line(c, "rgba(20,10,40,.3)", 2); }
	oval(c, -3, top + 14, 9, 9, "#c22b3c"); line(c, DARK, 1.8); glow(c, -3, top + 13, 2.8); c.restore();
}
function drawGate(c, h, L, t) {
	const y = h.y - (h.y - Math.max(0, L.roof[Math.floor(h.x1 / T) - 1] * T)) * h.up, top = Math.max(TOP, L.roof[Math.floor(h.x1 / T) - 1] * T || 40);
	c.save(); c.beginPath(); c.rect(h.x1 - 30, top, 60, h.y - top + 2); c.clip(); c.translate(0, y - h.y);
	for (let x = h.x1 - 15; x <= h.x1 + 15; x += 10) { path(c, [x, top - 300, x, h.y - 5], false); line(c, DARK, 7); path(c, [x, top - 300, x, h.y - 5], false); line(c, "#a9b3cc", 3.6); path(c, [x - 5, h.y - 8, x, h.y + 1, x + 5, h.y - 8]); c.fillStyle = "#a9b3cc"; c.fill(); line(c, DARK, 1.4); }
	for (let k = h.y - 40; k > top - 300; k -= 44) { path(c, [h.x1 - 18, k, h.x1 + 18, k], false); line(c, DARK, 9); path(c, [h.x1 - 18, k, h.x1 + 18, k], false); line(c, "#7a85a5", 5); }
	oval(c, h.x1, h.y - 62, 13, 13, "#8c1f4a"); line(c, DARK, 2); glow(c, h.x1, h.y - 63, 3.6); c.restore();
}

// Traps
const axeAngle = (a, t) => Math.sin(t * 2.1 + a.off) * 1.15;
// 0 up, 1 about to fall, 2 down
function stampAt(s, t) { const k = (t + s.off) % 3; return k < 1.5 ? [0, 0] : k < 2 ? [1, 0.04] : k < 2.12 ? [2, (k - 2) / 0.12] : k < 2.5 ? [2, 1] : [0, 1 - (k - 2.5) / 0.5]; }
function drawTraps(c, L, t, seen) {
	drawGadgets(c, L, t, seen);
	for (const a of L.axes) if (seen(a.x, 220)) {
		c.save(); c.translate(a.x, a.y); c.rotate(-axeAngle(a, t)); path(c, [0, 0, 0, a.len - 14], false); line(c, DARK, 7); path(c, [0, 0, 0, a.len - 14], false); line(c, "#9a6a3a", 3.6); c.translate(0, a.len);
		c.beginPath(); c.moveTo(-5, -22); c.quadraticCurveTo(-26, -20, -25, 6); c.quadraticCurveTo(0, 20, 25, 6); c.quadraticCurveTo(26, -20, 5, -22); c.closePath(); c.fillStyle = "#c9d6f2"; c.fill(); line(c, DARK, 2); c.beginPath(); c.moveTo(-24, 5); c.quadraticCurveTo(0, 18, 24, 5); line(c, "#fff", 3); c.restore(); oval(c, a.x, a.y, 9, 7, "#6a748a"); line(c, DARK, 2);
	}
	for (const s of L.stamps) if (seen(s.x, 80)) { const [st, u] = stampAt(s, t), y = s.top + 40 + (s.y - s.top - 40) * u, sh = st === 1 ? Math.sin(t * 70) * 2 : 0; c.save(); c.translate(s.x + sh, 0); c.fillStyle = "#6a748a"; c.fillRect(-7, s.top - 4, 14, y - s.top - 30); box(c, -24, y - 40, 48, 32, 4, "#8d98b4"); line(c, DARK, 2.2); for (let x = -24; x < 20; x += 12) { path(c, [x, y - 10, x + 6, y, x + 12, y - 10]); c.fillStyle = "#dfe6f5"; c.fill(); line(c, DARK, 1.4); } glow(c, 0, y - 26, 4, st ? "#ff5a3a" : "#ffe45c"); c.restore(); }
	for (const d of L.drips) if (seen(d.x) && !d.gone) { const sh = d.t >= 0 && !d.v ? Math.sin(t * 60) * 2 : 0; path(c, [d.x - 10 + sh, d.y - 2, d.x - 4 + sh, d.y + 18, d.x + sh, d.y + 38, d.x + 5 + sh, d.y + 16, d.x + 10 + sh, d.y - 2]); c.fillStyle = "#a9c4de"; c.fill(); line(c, DARK, 1.6); }
	for (const b of L.bars) if (seen(b.x, 120)) { const a = t * b.sp + b.off; box(c, b.x - 13, b.y - 13, 26, 26, 5, "#6a748a"); line(c, DARK, 2); for (let i = 1; i <= b.n; i++) { const x = b.x + Math.cos(a) * i * 19, y = b.y + Math.sin(a) * i * 19; oval(c, x, y, 9, 9, "#f0431a"); line(c, "#5a0f12", 1.5); oval(c, x, y, 5, 5, "#ffd84a"); } }
	for (const d of L.darts) if (seen(d.x)) { box(c, d.x - 18, d.y - 14, 32, 32, 4, "#6a748a"); line(c, DARK, 2); oval(c, d.x - 9, d.y, 7, 7, "#1a1030"); glow(c, d.x + 2, d.y - 7, 2.4, "#ff5a3a"); }
	for (const h of L.chests) if (seen(h.x)) at(c, h.x, h.y, () => drawChest(c, h, t));
	for (const i of L.items) if (seen(i.x)) at(c, i.x, i.y, () => drawBubble(c, i.type, t + i.x));
}
function drawShot2(c, s, t) {
	switch (s.kind) {
		case "arrow": at(c, s.x, s.y, () => { path(c, [-14, 0, 10, 0], false); line(c, DARK, 4); path(c, [-14, 0, 10, 0], false); line(c, "#d98a3a", 2); path(c, [8, -5, 17, 0, 8, 5]); c.fillStyle = "#e6f0ff"; c.fill(); line(c, DARK, 1.3); path(c, [-14, -4, -8, 0, -14, 4], false); line(c, "#ff5a5a", 2); }, Math.sign(s.vx) || 1); break;
		case "orb": oval(c, s.x, s.y, 12, 12, "rgba(200,90,255,.35)"); oval(c, s.x, s.y, 8.5, 8.5, "#8a2ae0"); line(c, DARK, 1.6); oval(c, s.x - 2, s.y - 2, 3.4, 3.4, "#f0c8ff"); break;
		case "ball": c.save(); c.translate(s.x, s.y - 18); c.rotate(s.x / 20); oval(c, 0, 0, 20, 20, "#8a93a8"); line(c, DARK, 2.2); path(c, [-12, -6, -3, -9, 2, -2, 11, -5], false); line(c, "#5f687d", 2.6); oval(c, 6, 8, 4, 3, "#5f687d"); c.restore(); break;
		case "blade": c.save(); c.translate(s.x, s.y); c.rotate(t * 16); c.beginPath(); c.arc(0, 0, 16, 0.4, 3.6); c.quadraticCurveTo(0, 2, 14, 6); c.closePath(); c.fillStyle = "#ff8ac0"; c.fill(); line(c, DARK, 1.8); c.restore(); break;
		case "moon": c.save(); c.translate(s.x, s.y); c.rotate(t * 18); c.translate(0, 22); drawWeapon(c, 12); c.restore(); break;
		case "bolt": path(c, [s.x - 26, s.y + 3, s.x - 10, s.y - 7, s.x - 6, s.y + 3, s.x + 10, s.y - 7, s.x + 26 * Math.sign(s.vx), s.y], false); line(c, INK, 7); path(c, [s.x - 26, s.y + 3, s.x - 10, s.y - 7, s.x - 6, s.y + 3, s.x + 10, s.y - 7, s.x + 26 * Math.sign(s.vx), s.y], false); line(c, "#ffe45c", 4); break;
		case "bomb": oval(c, s.x, s.y, 11, 11, "#9fe6ff"); line(c, INK, 1.8); oval(c, s.x - 3, s.y - 3, 4, 3, "#fff"); break;
		case "quake": at(c, s.x, s.y + 2, () => flameBody(c, 26, 32, t * 2, ["#1d6bff", "#6fd0ff", "#f0ffff", INK])); break;
		default: return drawShot3(c, s, t);
	}
	return true;
}
