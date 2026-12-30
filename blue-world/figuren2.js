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
	const s = step ? Math.sin(step) : 0, hop = (k === 1 || k === 5) && step && !air ? -Math.abs(Math.sin(step * 0.8)) * 9 : 0, m = blinks(t) ? "b" : "";
	// A leg is one cached picture that swings from the hip.
	const leg = (x, y, sw, w, col, len = 14, hoof = 0) => {
		c.save(); c.translate(x, y); c.rotate(-Math.atan2(sw, len));
		part(c, "bein" + w + col + len + hoof, -w * 1.5, -w, w * 1.8, len + w + 2, (p) => {
			const b = len + w * 0.5; form(p, [-w * 0.62, 0, -w * 0.78, len * 0.5, -w * 0.5, b, 0, b, w * 0.56, b, w * 0.72, len * 0.5, w * 0.62, 0, 0, -w * 0.5, -w * 0.62, 0], col, INK, 1.6);
			if (hoof) { form(p, [-w * 0.8, b + 1, -w * 0.7, b - 4, 0, b - 4, w * 0.8, b - 4, w, b + 1, 0, b + 1.6, -w * 0.8, b + 1], hoof, INK, 1.3); cur(p, [-w * 0.4, b - 1.6, 0, b - 2.4, w * 0.5, b - 1.8], lt(hoof, 0.4), 0.9); for (const q of [-0.5, 0, 0.5]) cur(p, [w * q, b - 3, w * q - 0.6, b - 5, w * q, b - 6.6], lt(col, 0.35), 1); }
			else { form(p, [-w * 0.72, b, -w * 0.8, b - w * 0.55, 0, b - w * 0.6, w * 0.95, b - w * 0.6, w * 1.05, b, w * 0.2, b + 1.4, -w * 0.72, b], lt(col, 0.12), INK, 1.5); for (const q of [0.05, 0.5]) cur(p, [w * q, b + 0.6, w * q + 0.3, b - w * 0.16, w * q, b - w * 0.3], INK, 0.9); hairs(p, [-w * 0.2, len * 0.35, w * 0.2, len * 0.6], dk(col, 0.16), 1.1, 0.7); }
		}, w * 0.3); c.restore();
	};
	const eyes = (p, x, y, r, col) => { if (m) lid(p, x, y, r * 0.9, false); else eye(p, x, y, r, r * 1.2, col, 0.4); };
	const saddle = (p, y) => { form(p, [-10, y, 0, y + 4, 10, y - 1, 9, y + 5, 8, y + 11, 0, y + 14, -8, y + 11, -9, y + 5, -10, y], "#e8323c", INK, 1.5); cur(p, [-8, y + 8.6, 0, y + 11.6, 8, y + 8], "#ffc933", 1.8); cur(p, [-8.6, y + 3, 0, y + 6.4, 9, y + 2.4], "#ff8a8a", 0.9); star(p, 0, y + 6.6, 2.3, "#ffe45c"); for (let i = -3; i < 4; i++) cur(p, [i * 2.4, y + 12.6 - Math.abs(i) * 0.4, i * 2.5, y + 14, i * 2.6, y + 15.4 - Math.abs(i) * 0.4], "#ffc933", 1); ball(p, 0, y + 0.6, 1, 1, "#ffc933", INK, 0.6); };
	c.save(); c.translate(0, hop);
	if (k === 1) {
		leg(12, -9, air ? 9 : s * 6, 6, "#7fb2ee", 8); leg(-12, -8, air ? -12 : -s * 9, 7, "#7fb2ee", 7);
		for (const [x, a] of [[17, -0.45], [23, -0.12]]) { c.save(); c.translate(x, -33); c.rotate(a + (air ? -0.5 : s * 0.06)); part(c, "m1ohr", -8, -31, 8, 5, (p) => { form(p, [-3.6, 2, -8, -14, 0, -28, 8, -14, 3.6, 2], "#a6d0fc", INK, 1.6); form(p, [-1.6, -1, -4, -13, 0.4, -23, 4.6, -13, 2, -1], "#ffb0d0"); }); c.restore(); }
		part(c, "m1" + m, -36, -44, 38, 2, (p) => { fluff(p, -26, -15, 7.6, 7, 11, 0.16, "#ffffff", INK, 1.4); fluff(p, -3, -16, 22, 13, 24, 0.05, "#a6d0fc", INK, 1.7); ball(p, -12, -12.6, 11, 9.6, "#93c2f6", INK, 1.3); oval(p, 3, -7, 11, 4, "#e4f3ff"); hairs(p, [-16, -20, 6, -24, 12, -18, -12, -15], "#7fb2ee", 1.4, 0.8); fluff(p, 20, -27, 12.6, 11, 20, 0.05, "#a6d0fc", INK, 1.7); form(p, [13, -36, 13, -42, 16, -40, 18, -43.6, 20, -40, 22.6, -41.6, 23, -36.6], "#c4e2ff", INK, 1); eyes(p, 17.6, -29, 3.7, "#5b5cf0"); eyes(p, 27.6, -29, 3.4, "#5b5cf0");
			fluff(p, 23.6, -22, 6.4, 4.4, 12, 0.08, "#ffffff"); form(p, [21.4, -24.8, 23.4, -26, 25.4, -24.8, 23.4, -22.8, 21.4, -24.8], "#ff7aa8", INK, 0.9); box(p, 22, -20.8, 3, 2.9, 0.7, "#fff"); line(p, INK, 0.8); cur(p, [23.4, -22.8, 22.4, -20.4, 19.4, -21.6], INK, 1); cur(p, [23.4, -22.8, 24.4, -20.4, 27.4, -21.6], INK, 1); for (const x of [12.8, 31]) oval(p, x, -23.6, 2.2, 1.4, "#ff9ec2"); for (const q of [0, 2]) cur(p, [30, -22 + q, 33, -22 + q, 36, -23 + q * 1.4], INK, 0.6); saddle(p, -28); });
	} else if (k === 2) {
		leg(13, -12, -s * 7, 8, "#bcd6ee", 9); leg(-15, -12, s * 7, 8, "#bcd6ee", 9);
		part(c, "m2", -32, -36, 28, 0, (p) => { ball(p, -26, -20, 4, 4, "#eef8ff", INK, 1.4); fluff(p, -2, -18, 25, 15, 24, 0.05, "#eef8ff", INK, 1.8); hairs(p, [-18, -20, -14, -12, 10, -10, 4, -24, 16, -18], "#bcd6ee", 1.8, 1); });
		leg(9, -11, s * 7, 9, "#eef8ff", 8); leg(-10, -11, -s * 7, 9, "#eef8ff", 8);
		part(c, "m2k" + m, -13, -46, 44, -6, (p) => { for (const x of [16, 28]) { ball(p, x, -38.4, 4.4, 4.4, "#eef8ff", INK, 1.5); oval(p, x, -38, 2.2, 2.2, "#ffc4d8"); } fluff(p, 24, -28, 12.8, 11.4, 20, 0.045, "#eef8ff", INK, 1.8); ball(p, 32, -24, 7.2, 5.6, "#ffffff", INK, 1.2); oval(p, 37, -26.4, 3, 2.3, INK); oval(p, 36, -27.4, 0.9, 0.7, "#fff"); cur(p, [36.6, -24, 35, -21, 31.6, -22], INK, 1.1); eyes(p, 25, -30.6, 3.4, "#3a8ad8"); oval(p, 22, -24.4, 2.4, 1.5, "#ffb0c8"); saddle(p, -32); form(p, [13, -20, 20, -14, 30, -17, 31, -13.6, 21, -10, 12, -16], "#3f9bff", INK, 1.2); for (const [x, y] of [[17, -15.4], [21.6, -13], [26.4, -14.6]]) oval(p, x, y, 1, 1, "#fff"); form(p, [16, -14, 13, -8, 17, -7, 21, -7.6, 20, -12], "#3f9bff", INK, 1.1); });
	} else if (k === 3) {
		c.save(); c.translate(-22, -24); c.rotate(s * 0.12); part(c, "m3s", -20, -8, 4, 24, (p) => { form(p, [2, -2, -18, -8, -17, 8, -17, 14, -13, 20, -11, 14, -8, 14, -9, 6, 2, 5], "#ffe45c", INK, 1.5); cur(p, [-2, 0, -12, 0, -13, 14], "#d9a81a", 1); cur(p, [-2, 2, -9, 4, -9.6, 11], "#fff6c0", 1); }); c.restore();
		leg(14, -17, -s * 11, 5, "#3a52b8", 14, "#2a2f55"); leg(-16, -17, s * 11, 5, "#3a52b8", 14, "#2a2f55");
		part(c, "m3", -27, -66, 44, -10, (p) => { form(p, [10, -30, 14, -46, 20, -52, 26, -60, 38, -46, 39, -42, 36, -40, 28, -42, 24, -26], "#5f80fa", INK, 1.8); p.beginPath(); p.ellipse(-1, -25, 23, 11, 0, 0, TAU); p.fillStyle = "#5f80fa"; p.fill(); line(p, INK, 1.8); oval(p, -1, -18.6, 16, 3.6, "#86a0ff"); star4(p, -15, -27, 3.4, "#ffe45c"); star4(p, 12, -22, 2.4, "#ffe45c"); star4(p, -10, -21, 1.8, "#fff"); });
		leg(10, -17, s * 11, 5.5, "#5f80fa", 14, "#2a2f55"); leg(-11, -17, -s * 11, 5.5, "#5f80fa", 14, "#2a2f55");
		part(c, "m3k" + m, -12, -68, 44, -18, (p) => { form(p, [8, -30, 4, -39, 9, -40, 7, -47, 12, -48, 12, -56, 18, -57, 24, -60, 26, -53, 20, -50, 19, -44, 15, -40, 14, -33], "#ffe45c", INK, 1.4); cur(p, [12, -36, 12, -45, 19, -53], "#d9a81a", 1); for (const x of [19.6, 25]) form(p, [x, -54, x + 1, -62, x + 3, -63, x + 6, -58, x + 5, -53], "#5f80fa", INK, 1.2); eyes(p, 28, -49, 3, "#6a4ad8"); ball(p, 36.4, -43.6, 4, 3.4, "#9ab0ff", INK, 1); oval(p, 37.6, -44.4, 0.8, 0.9, INK); cur(p, [38, -41.4, 35.6, -40.4, 33.6, -41.6], INK, 0.9); oval(p, 30, -44, 2, 1.2, "#ff9ec2"); cur(p, [31, -51.6, 33.6, -45, 31, -39.6], "#e8323c", 1.5); cur(p, [32.4, -44, 24, -38, 13, -34], "#e8323c", 1.3); ball(p, 32.4, -44, 1.2, 1.2, "#ffc933", INK, 0.7); saddle(p, -37); });
	} else if (k === 4) {
		const f = Math.sin(t * (air ? 14 : 4)) * (air ? 0.7 : 0.2);
		c.save(); c.translate(-16, -17); c.rotate(s * 0.08); part(c, "m4s", -42, -18, 8, 14, (p) => { form(p, [2, -6, -18, -4, -27, -12, -31, -14, -36, -17, -36, -11, -37, -7, -32, -6, -30, -3, -16, 8, 4, 8], "#2d9bff", INK, 1.7); for (const x of [-22, -13, -5]) shape(p, [x - 3, -7 - (x + 5) * -0.16, x, -14 - (x + 5) * -0.16, x + 4, -5.4 - (x + 5) * -0.16], "#ffc933", INK, 1.1); cur(p, [-26, -5, -14, 3, 0, 4], "#9fd6ff", 2); }); c.restore();
		leg(8, -11, air ? -6 : s * 6, 7, "#1f78d6", 8); leg(-10, -11, air ? -8 : -s * 6, 7, "#1f78d6", 8);
		part(c, "m4" + m, -28, -66, 48, 0, (p) => { for (const [x, y] of [[-14, -29], [12, -30], [16.6, -38]]) shape(p, [x - 4, y + 5, x, y - 5, x + 5, y + 3], "#ffc933", INK, 1.1); form(p, [6, -24, 18, -30, 18, -42, 20, -52, 32, -49.4, 45, -46, 43.4, -39, 36, -35, 28, -37, 28, -22, 14, -12], "#2d9bff", INK, 1.8); p.beginPath(); p.ellipse(-2, -18, 21, 12.4, 0, 0, TAU); p.fillStyle = "#2d9bff"; p.fill(); line(p, INK, 1.8); clipTo(p, () => { p.beginPath(); p.ellipse(-2, -18, 20, 11.6, 0, 0, TAU); }, () => { oval(p, 2, -9.6, 15, 6, "#cdf2ff"); for (const y of [-12, -9]) cur(p, [-8, y, 2, y + 2.4, 13, y], "#8fd0ee", 1); scales(p, -20, -26, -10, -16, 5, "#1a78d0", 1); }); cur(p, [20, -38, 20, -28, 11, -20], "#cdf2ff", 3); for (const x of [21, 27]) form(p, [x, -48, x - 5, -55, x - 5, -61, x + 1, -57, x + 4, -50], "#ffe9b0", INK, 1.2); eyes(p, 31, -44.4, 3.4, "#e8901a"); for (const x of [39.4, 41.6]) oval(p, x, -43.6, 0.8, 0.9, INK); cur(p, [42, -39.8, 36, -37, 32, -39.4], INK, 1.1); fangs(p, [38.6, -38.8], 0.7); oval(p, 33.6, -39.8, 2, 1.1, "#8fd0ff"); saddle(p, -30); });
		c.save(); c.translate(-6, -28); c.rotate(f - 0.3); part(c, "m4f", -38, -34, 4, 8, (p) => { form(p, [0, 4, -8, -24, -34, -30, -28, -18, -32, -10, -22, -12, -20, -2, -12, -6, 0, 4], "#8fd8ff", INK, 1.7); for (const q of [[-32, -28], [-30, -11], [-20, -3]]) cur(p, [-2, 1, q[0] * 0.5, q[1] * 0.75 - 3, q[0], q[1]], "#2d9bff", 1.3); shape(p, [-33, -29, -37, -33, -31, -32], "#ffe9b0", INK, 0.9); }); c.restore();
	} else if (k === 5) {
		for (const [x, q, w] of [[-15, -s, 0], [14, s, 0], [-9, s, 1], [9, -s, 1]]) leg(x, -14, q * 5, 7, w ? "#fbfcff" : "#cdd5f0", 10, "#5a486c");
		rope(c, [-22, -24, -30, -26, -32, -14 + s * 3], "#f6f8ff", 2, INK, 2.2); fluff(c, -32, -11 + s * 3, 3.6, 4.4, 8, 0.2, "#9a8ae8", INK, 1.2);
		part(c, "m5" + m, -29, -56, 40, -3, (p) => { ball(p, -8, -9, 6, 4.4, "#ff9ec2", INK, 1.3); for (const x of [-11, -8, -5]) oval(p, x, -5.4, 1, 1.4, "#e8709a"); p.beginPath(); p.ellipse(-2, -21, 24, 13, 0, 0, TAU); p.fillStyle = "#fbfcff"; p.fill(); line(p, INK, 1.8); clipTo(p, () => { p.beginPath(); p.ellipse(-2, -21, 23, 12, 0, 0, TAU); }, () => { for (const [x, y, a] of [[-16, -24, 6], [3, -13, 5], [12, -28, 5], [-6, -31, 4]]) { stone(p, x, y, a + 1, "#b0a6ee", x, null); oval(p, x + 1, y + 0.6, a * 0.4, a * 0.3, "#988ce0"); } });
			for (const [x, d] of [[17, -1], [29, 1]]) { rope(p, [x, -42, x + d * 2, -46, x + d * 5, -50], "#ffe45c", 2, INK, 2.2); ball(p, x + d * 5, -51, 2.2, 2.2, "#fff6c0", INK, 1); } form(p, [14, -38, 5, -41, 6, -34, 9, -32, 14, -34], "#b0a6ee", INK, 1.4); form(p, [32, -38, 38, -41, 38, -36, 36, -33, 32, -34], "#b0a6ee", INK, 1.4); ball(p, 23, -33, 11.4, 11, "#fbfcff", INK, 1.8); clipTo(p, () => { p.beginPath(); p.ellipse(23, -33, 10.6, 10.2, 0, 0, TAU); }, () => stone(p, 16, -39, 6, "#b0a6ee", 2, null)); ball(p, 27, -26.6, 8.6, 6, "#ffb0cc", INK, 1.4); for (const x of [24.6, 30]) oval(p, x, -27.6, 1.2, 1.5, "#a84a72"); cur(p, [23.6, -23.4, 27, -21.6, 30.6, -23.4], INK, 1); eyes(p, 20, -35, 3, "#5a7ad8"); eyes(p, 28, -35, 2.8, "#5a7ad8"); cur(p, [12, -26, 14, -21, 20, -22], "#e8323c", 2.4); ball(p, 15, -19, 4, 4.4, "#ffc933", INK, 1.3); cur(p, [12.4, -18, 15, -17, 17.6, -18], "#a06a10", 1); oval(p, 15, -15.4, 1, 0.9, INK); });
	} else if (k === 7) drawSeahorse(c, t, step);
	else {
		c.translate(0, -5 + Math.sin(t * 4) * 1.5); if (air || step) { c.fillStyle = lin(c, 0, 0, 0, 24, "rgba(143,240,255,.7)", "rgba(143,240,255,0)"); path(c, [-14, 0, 14, 0, 24, 24, -24, 24]); c.fill(); }
		part(c, "m6", -36, -30, 38, 6, (p) => { rope(p, [23, -13, 27, -20, 31, -25], "#c9c0ff", 1.2, INK, 2); ball(p, 31, -25.6, 3.2, 3.2, "#5fd36a", INK, 1.2); oval(p, 30, -26.6, 1, 0.9, "#fff"); form(p, [-10, 0, 0, 5, 10, 0, 0, 3, -10, 0], "#5a48b8", INK, 1.4); p.beginPath(); p.ellipse(0, -8, 33, 10, 0, 0, TAU); p.fillStyle = "#9684f6"; p.fill(); line(p, INK, 1.9); cur(p, [-29, -9.6, -18, -16, 0, -16.8], "#d9d0ff", 1.6); p.beginPath(); p.ellipse(0, -12, 22, 7, 0, 0, TAU); p.fillStyle = "#cfc6ff"; p.fill(); line(p, INK, 1.6); p.beginPath(); p.ellipse(0, -12.6, 15, 4.4, 0, 0, TAU); p.fillStyle = "#e8405a"; p.fill(); line(p, INK, 1.1); for (const x of [-7, 0, 7]) oval(p, x, -12.4, 0.9, 0.7, "#ffc933"); path(p, [-31, -6, 31, -6], false); line(p, "#7462d8", 1); });
		for (let i = 0; i < 5; i++) ball(c, -24 + i * 12, -4.4 - Math.abs(i - 2) * 1.6 + 1.6, 2.8, 2.8, Math.floor(t * 5 + i) % 3 ? "#ffe45c" : "#ff5a8a", INK, 0.8);
	}
	c.restore();
}

// New weapons, pointing up like the others in drawWeapon.
const ARMS = {
	10(c) { form(c, [-4, -6, -10, -18, -8, -28, -5, -34, -7, -42, 0, -50, 6, -58, 7, -48, 5, -40, 9, -33, 6, -28, 8, -18, 4, -6], "#e2fbe9", INK, 1.8); cur(c, [0, -8, -2.4, -24, 3, -48], "#3fbf90", 2.4); for (const [a, b, d] of [[-14, -5.6, -18], [-24, 5, -28], [-30, -4.4, -35]]) cur(c, [0, a, b * 0.5, a - 1, b, d], "#3fbf90", 1.1); grip(c, 5, "#235c48"); guard(c, 9, "#2fae7f"); leafBlob(c, -8.6, -7, 3, "#5fd36a", 1); leafBlob(c, 8.6, -7, 3, "#5fd36a", 2); },
	11(c) { staff(c, -48, 14, "#7a4a28"); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -46); c.quadraticCurveTo(s * 14, -57, s * 21, -49); c.quadraticCurveTo(s * 25, -36, s * 17, -23); c.quadraticCurveTo(s * 11, -32, s * 2, -30); c.closePath(); c.fillStyle = "#bccbec"; c.fill(); line(c, INK, 1.8); cur(c, [s * 19.4, -46, s * 22, -36, s * 17, -26.4], "#f4f8ff", 2); cur(c, [s * 5, -42, s * 10, -45, s * 14, -43, s * 11, -39, s * 13, -35], "#7f95c0", 1.2); oval(c, s * 5, -34, 1.1, 1.1, "#7f95c0"); } ball(c, 0, -38, 6, 6, "#ffc933", INK, 1.4); shape(c, [2, -43, -3, -37.4, 0.4, -37.4, -1.6, -33, 4, -38.8, 0.8, -38.8, 3.4, -43], "#fff", INK, 0.7); shape(c, [-3, -47, 0, -55, 3, -47], "#dfe6f5", INK, 1.2); },
	12(c) { const m = () => { c.beginPath(); c.arc(0, -22, 21, 2.3, 7.1); c.arc(-1, -15, 16, 6.4, 3.0, true); c.closePath(); }; m(); c.fillStyle = "#e2deff"; c.fill(); line(c, INK, 1.9); moonEdge(c, "#fff", 1.6); for (const [x, y, r] of [[-15, -30, 1.6], [13, -33, 1.4], [16, -22, 1.2], [-17, -20, 1.1]]) oval(c, x, y, r, r * 0.9, "#b6acf0"); star(c, 0, -39.4, 4, "#7a6cff"); rope(c, [-13.4, -7.4, 0, -11.4, 13.4, -7.4], "#ffc933", 2.4, INK, 2.4); grip(c, 9, "#4a3bb8", 5); gem(c, 0, -9.4, 2.8, "#6fe0ff"); },
	13(c) { staff(c, -36, 14, "#6a45c8"); shape(c, [3, -63, -10, -44, -1.4, -45, -7, -29, 11, -49.4, 2.4, -48, 10, -63], "#ffe45c", INK, 1.8); shape(c, [4, -60, -5, -46.6, 0.6, -47, -2.4, -38, 6, -47.6, 0, -47, 7, -60], "#fffbd0"); box(c, -3.8, -36, 7.6, 4.4, 1.4, "#ffc933"); line(c, INK, 1.1); for (const k of [-1, 1]) path(c, [k * 11, -58, k * 14, -55, k * 12, -51, k * 16, -47], false), line(c, "#fff3a0", 1.3); },
	14(c) { for (const a of [-0.24, 0.24]) { c.save(); c.rotate(a); path(c, [-3.8, -6, -4.4, -38, 0, -47, 4.4, -38, 3.8, -6]); c.fillStyle = a < 0 ? "#ffc0d4" : "#ff7aa2"; c.fill(); shape(c, [0, -6, 0, -46, 4.4, -38, 3.8, -6], a < 0 ? "#ff9cba" : "#e8507e"); path(c, [-2.2, -10, -2.5, -36], false); line(c, "#fff", 1); for (const y of [-14, -20, -26]) oval(c, 0.4, y, 1, 1, "#fff0f5"); path(c, [-3.8, -6, -4.4, -38, 0, -47, 4.4, -38, 3.8, -6]); line(c, INK, 1.7); c.restore(); } grip(c, 5, "#7a1f44", 5.2); guard(c, 9, "#ffc933", "#ff3f6c"); },
	15(c, pull) { const bow = () => { c.beginPath(); c.moveTo(-15, -33); c.quadraticCurveTo(-4, -32, -3, -20); c.quadraticCurveTo(4, -9, 0, 0); c.quadraticCurveTo(4, 9, -3, 20); c.quadraticCurveTo(-4, 32, -15, 33); }; path(c, [-14, -32, -12 - pull * 0.6, 0, -14, 32], false); line(c, "#ffe9a8", 1.5); bow(); line(c, INK, 8); bow(); line(c, "#ff9a3a", 5); star(c, -14, -33, 4, "#ffe45c"); star(c, -14, 33, 4, "#ffe45c"); box(c, -2.5, -6, 5, 12, 2, "#a03a1a"); if (pull) { path(c, [-12 - pull * 0.6, 0, 9, 0], false); line(c, INK, 2); star(c, 11, 0, 8, "#ffe45c"); line(c, "#ff6a2a", 1.4); } },
	16(c) { box(c, -8.6, -40, 17.2, 45, 6, "#5b9aec"); line(c, INK, 1.9); for (const y of [-34, -19, -5]) { cur(c, [-7.6, y, 0, y + 1.6, 7.6, y], "#3a6fc0", 1.2); } box(c, -10.6, -45, 21.2, 9.4, 3, "#cdeeff"); line(c, INK, 1.8); oval(c, 0, -42, 7, 2.2, "#17407a"); box(c, -10.6, -14, 21.2, 6, 2, "#cdeeff"); line(c, INK, 1.4); for (const x of [-7, 0, 7]) oval(c, x, -11, 1, 1, "#4f8fe0"); ball(c, 0, -26, 5, 5, "#eaffff", INK, 1.3); for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -26); c.rotate(i * 1.047); path(c, [0, -3.4, 0, 3.4], false); line(c, "#3fa8f0", 1.1); c.restore(); } cur(c, [-6, -32, -6.4, -26, -6, -18], "#c4e4ff", 1.4); for (const x of [-6, 5]) shape(c, [x - 1.6, -36, x, -31, x + 1.6, -36], "#eaffff", INK, 0.7); },
	17(c) { staff(c, -56, 18, "#4a3896"); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -50); c.quadraticCurveTo(s * 19, -52, s * 16, -72); c.quadraticCurveTo(s * 7, -62, 0, -62); c.closePath(); c.fillStyle = "#4fbcff"; c.fill(); line(c, INK, 1.6); cur(c, [s * 4, -54.6, s * 12, -57, s * 14, -66], "#d6f4ff", 1.3); } form(c, [-6, -56, -5, -66, 0, -87, 5, -66, 6, -56, 0, -48, -6, -56], "#eefcff", INK, 1.8); shape(c, [0, -84, 4.6, -64, 5, -57, 0, -51], "#a6e0fb"); gem(c, 0, -57, 3.6, "#2f8fff"); for (const y of [-44, -39]) cur(c, [-3, y, 0, y + 1, 3, y], "#ffc933", 1.6); },
	18(c) { path(c, [-7, -6, -6, -46, -11, -52, 0, -73, 11, -52, 6, -46, 7, -6]); c.fillStyle = "#ffffff"; c.fill(); shape(c, [0, -8, 0, -70, 11, -52, 6, -46, 7, -6], "#dfe9ff"); path(c, [-7, -6, -6, -46, -11, -52, 0, -73, 11, -52, 6, -46, 7, -6]); line(c, INK, 2); path(c, [0, -10, 0, -64], false); line(c, "#58b8ff", 3.6); path(c, [0, -12, 0, -60], false); line(c, "#d6f3ff", 1.1); for (const y of [-20, -30, -40]) { path(c, [-3.6, y, 0, y - 3, 3.6, y], false); line(c, "#ffc933", 1.2); } for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(s * 10, -1, s * 19, -15); c.quadraticCurveTo(s * 9, -14.6, 0, -11); c.closePath(); c.fillStyle = "#ffc933"; c.fill(); line(c, INK, 1.5); cur(c, [s * 5, -9.4, s * 11, -9.6, s * 15, -12.4], "#fff6c0", 1.1); } grip(c, 2, "#1d4fd8", 5.4); star(c, 0, -7, 7, "#ffe45c"); line(c, INK, 1.2); oval(c, 0, -7, 2, 2, "#ff5a5a"); ball(c, 0, 10, 3, 2.8, "#ffc933", INK, 1.2); },
	0(c) { sword(c, 4, 35, "#e0a868", "#b97a3e", () => { for (const [x, y] of [[-1.8, -14], [1.6, -22], [-1, -28]]) cur(c, [x, y, x + 0.8, y + 3, x, y + 6], "#8f5a2a", 0.8); c.beginPath(); c.arc(1.4, -17, 1.4, 0, TAU); line(c, "#8f5a2a", 0.8); }); grip(c, 5, "#7a4a28"); guard(c, 7, "#9a6236"); for (const y of [-7.4, -4.8]) cur(c, [-3, y, 0, y + 0.6, 3, y], "#f0d9a0", 0.9); },
	1(c) { sword(c, 4.4, 38, "#ffc08e", "#dd7f44", () => { for (const y of [-14, -20, -26]) cur(c, [-2, y, 0, y - 2, 2, y], "#a8542a", 0.8); }); grip(c, 5, "#6b3f1f"); guard(c, 8, "#ffd76a", "#ff8a3a"); ball(c, 0, 9.6, 2.6, 2.4, "#ffd76a", INK, 1.1); },
	3(c) { sword(c, 5, 42, "#f2fdff", "#9adfff", () => { for (const y of [-14, -21, -28]) star4(c, 0, y, 2.4, "#4fb0f0"); }); grip(c, 5, "#274a9a"); guard(c, 9, "#3f7ff0", "#bff4ff"); ball(c, 0, 9.8, 2.8, 2.6, "#3f7ff0", INK, 1.1); },
	4(c) { staff(c, -46, 14, "#8a5530"); form(c, [-3, -40, -9, -48, -4, -46, -6, -58, 0, -69, 6, -58, 4, -46, 9, -48, 3, -40, 0, -36, -3, -40], "#c4f2ff", INK, 1.7); shape(c, [0, -66, 4.4, -56, 2.6, -44, 0, -39], "#86cdee"); path(c, [0, -64, 0, -42], false); line(c, "#4f9fc8", 1); cur(c, [-3, -46, -4, -55, -1.6, -62], "#fff", 1); for (const [x, y] of [[-3, -34], [3, -34]]) rope(c, [x, y - 2, x * 1.8, y + 4, x * 1.2, y + 9], "#ff5a6a", 1.6, INK, 1.8); box(c, -3.6, -38, 7.2, 4, 1.4, "#ffc933"); line(c, INK, 1.1); },
	5(c) { staff(c, -32, 14, "#4a72e0"); c.beginPath(); c.arc(0, -40, 9.6, 0.7, 5.6); line(c, INK, 7.6); c.beginPath(); c.arc(0, -40, 9.6, 0.7, 5.6); line(c, "#3fbfe8", 4.6); c.beginPath(); c.arc(0, -40, 10, 2.6, 4.8); line(c, "#c4f6ff", 1.3); ball(c, 0, -40, 5, 5, "#e9ffff", INK, 1); oval(c, 1.2, -38.6, 2.8, 2, "#8fe4ff"); for (const [x, y, r] of [[11, -49, 2.6], [-11, -52, 2.2], [14, -36, 1.8]]) star4(c, x, y, r * 1.4, "#fff"); box(c, -3.8, -32, 7.6, 4, 1.4, "#ffc933"); line(c, INK, 1.1); },
	6(c) { staff(c, -30, 14, "#7a4a28"); box(c, -15, -47, 30, 19, 4.4, "#aebfde"); line(c, INK, 1.9); box(c, -13.6, -36, 27.2, 7, 3, "#7f95c0"); for (const k of [-1, 1]) { path(c, [k * 9.4, -46, k * 9.4, -29], false); line(c, "#5a6f9a", 1.4); for (const y of [-43, -32]) oval(c, k * 12, y, 1.1, 1.1, "#e6eeff"); } cur(c, [-12, -41, -11.4, -44.6, -4, -45], "#fff", 1.4); shape(c, [2.6, -46, -5, -37.4, 0.4, -37.4, -2.4, -29, 6.4, -39, 1.4, -39, 5.6, -46], "#ffe45c", INK, 1.1); },
	8(c) { sword(c, 6.4, 48, "#ffffff", "#8ad4ff", () => { for (const y of [-16, -24, -32]) { star4(c, 0, y, 3, "#2f7fe8"); } }); grip(c, 5, "#2f55b8", 5.4); form(c, [-11, -3, -14, -12, -6, -8.6, 0, -10, 6, -8.6, 14, -12, 11, -3, 0, -2.6, -11, -3], "#f4f8ff", INK, 1.5); gem(c, 0, -6, 3.4, "#2f6fff"); ball(c, 0, 10, 3, 2.8, "#f4f8ff", INK, 1.2); },
	9(c) { const o = () => { c.beginPath(); c.moveTo(-5.4, -6); c.bezierCurveTo(-11, -16, -2, -22, -5.6, -30); c.bezierCurveTo(-10, -40, -1, -46, 2, -59); c.bezierCurveTo(3, -48, 11, -44, 6.6, -34); c.bezierCurveTo(3, -26, 11, -18, 5.4, -6); c.closePath(); }; o(); c.fillStyle = lin(c, 0, -58, 0, -6, "#5fb4ff", "#1660e8"); c.fill(); line(c, INK, 1.9); c.beginPath(); c.moveTo(-2, -8); c.bezierCurveTo(-5, -18, 1, -24, -1.6, -32); c.bezierCurveTo(-3, -40, 1, -44, 2, -51); c.bezierCurveTo(3, -44, 6, -40, 3, -32); c.bezierCurveTo(0, -24, 5, -18, 2.6, -8); c.closePath(); c.fillStyle = "#d6f9ff"; c.fill(); cur(c, [0.4, -12, -1, -22, 1.4, -34], "#7fcfff", 1.2); grip(c, 5, "#6b3f1f", 5.4); guard(c, 11, "#ffc933", "#ff5a2a"); ball(c, 0, 10, 3, 2.8, "#ffc933", INK, 1.2); },
};

// Monsters of part 2 ----------------------------------------------------------------

const glow = (c, x, y, r = 2.6, col = "#ffe45c") => { for (const k of [-1, 1]) { path(c, [x + k * 4.4 - r, y - r * 0.7, x + k * 4.4 + r, y + (k < 0 ? 0.9 : -0.9) * r * -0.5, x + k * 4.4, y + r]); c.fillStyle = col; c.fill(); } };
// A small demon soldier: legs, body, head with horns. The rest is added by each type.
function soldier(c, e, t, o) {
	const q = e.walks ? Math.sin(t * 9 + e.id) * 3 : 0, m = temper(e, t);
	for (const k of [-1, 1]) { c.save(); c.translate(k * 5 + k * q, 0); part(c, "solL" + (o.leg || DARK), -6, -12, 8, 3, (p) => { box(p, -3.4, -10, 7, 8, 2, dk(o.coat, 0.4)); line(p, DARK, 1.3); form(p, [-4.4, 1, -5, -5, 0, -4.6, 4, -4.6, 6.6, 0.4, 2, 1.8, -4.4, 1], "#6a4a3a", DARK, 1.3); cur(p, [-2, -3, 0.6, -2.2, 2.4, -3], "#a8805a", 0.8); }); c.restore(); }
	part(c, "sol" + o.skin + o.coat + m, -18, -56, 18, -4, (p) => {
		rope(p, [-9, -11, -15, -9, -15, -16], o.skin, 1.8, DARK, 2); shape(p, [-17.6, -15, -15, -20.6, -12.8, -15], "#ff5a6a", DARK, 1);
		form(p, [-11, -8, -14, -24, -8, -28, 0, -30, 8, -28, 14, -24, 11, -8, 8, -5.6, 5.4, -8, 2.6, -5.6, 0, -8, -2.6, -5.6, -5.4, -8, -8, -5.6, -11, -8], o.coat, DARK, 1.7); cur(p, [-5, -26, -6, -18, -5.4, -10], dk(o.coat, 0.3), 0.8); cur(p, [6, -26, 7, -18, 6.4, -10], dk(o.coat, 0.3), 0.8);
		box(p, -11.6, -14.6, 23.4, 4, 1.4, "#8f5a2a"); line(p, DARK, 1.1); box(p, -2, -15.6, 6, 5.8, 1.4, "#ffc933"); line(p, DARK, 1.1); oval(p, 1, -12.8, 1.2, 1.2, "#e8323c"); for (const [x, y] of [[-7, -23], [9, -22]]) oval(p, x, y, 1, 1, lt(o.coat, 0.5));
		for (const k of [-1, 1]) { form(p, [k * 5, -37, k * 11, -40, k * 12, -51, k * 18, -41, k * 10.6, -32, k * 7, -33, k * 5, -37], "#f6ead0", DARK, 1.4); cur(p, [k * 9.6, -38.4, k * 11.6, -38, k * 13.4, -39.4], "#c9b080", 0.8); form(p, [k * 10, -34, k * 16, -36, k * 17, -32, k * 14, -29, k * 10, -29.6], o.skin, DARK, 1.2); }
		ball(p, 0, -31.6, 12, 10.4, o.skin, DARK, 1.7); oval(p, 2, -26.4, 7.6, 4.4, lt(o.skin, 0.2)); for (const [x, y] of [[-7, -37], [-4, -39], [-8.4, -33.6]]) oval(p, x, y, 0.9, 0.7, dk(o.skin, 0.25));
		foeEyes(p, m, [[-2.2, -33, 3.2, 3.6], [6.2, -33, 3.2, 3.6]], "#e8a01a", DARK, 1.6); oval(p, 2.4, -29.4, 1.5, 1, dk(o.skin, 0.4)); cur(p, [-2.6, -26, 2.4, -24.4, 7.4, -26.4], DARK, 1.3); fangs(p, [-0.2, -25.4, 5, -25.6], 0.8, DARK); for (const x of [-6.6, 10]) oval(p, x, -28.6, 1.6, 1, "#ff9a9a");
	});
}
const hand = (c, x, y, col) => { oval(c, x, y, 4.2, 4, col); line(c, DARK, 1.4); cur(c, [x - 1, y - 1, x + 0.6, y - 1.6, x + 2, y - 1], dk(col, 0.35), 0.8); };
function batWing(c, k, f, col, s = 1) {
	c.save(); c.translate(k * 5 * s, 0); c.rotate(k * f); c.scale(k * s, s);
	part(c, "bw" + col, -3, -20, 28, 11, (p) => { form(p, [0, 2, 6, -16, 24, -13, 20, -4, 21, 3, 15, -1, 12, 5, 7, 1, 0, 8, -1, 5, 0, 2], col, DARK, 1.6); for (const q of [[21, -11], [19, 1], [11, 3]]) cur(p, [1.6, 1, q[0] * 0.45, -7 + q[1] * 0.5, q[0], q[1]], dk(col, 0.45), 1); cur(p, [4, -7, 10, -13, 19, -12], lt(col, 0.35), 1); shape(p, [22, -12, 25.6, -17, 24.6, -11.6], "#f6ead0", DARK, 0.8); }, 1.6); c.restore();
}
const FOES2 = {
	imp(c, e, t) {
		const q = Math.sin(t * 16 + e.id) * 4, m = temper(e, t);
		for (const k of [-1, 1]) { rope(c, [k * 4, -7, k * 4.6 + k * q * 0.4, -4, k * 5 + k * q, -1], "#e0405e", 2.6, DARK, 2.4); oval(c, k * 5 + k * q + 1, -0.6, 3, 1.8, DARK); }
		const w = Math.sin(t * 7 + e.id) * 2; rope(c, [-8, -9, -17, -7, -19, -18 + w], "#e0405e", 1.6, DARK, 2); shape(c, [-23, -17 + w, -19.4, -24.6 + w, -15.4, -17 + w], "#ff4a6a", DARK, 1.1);
		part(c, "imp" + m, -15, -36, 16, 1, (p) => {
			for (const k of [-1, 1]) { form(p, [k * 3, -21, k * 5, -28, k * 8.6, -32, k * 11, -25, k * 9.5, -18], "#ffe9c4", DARK, 1.3); cur(p, [k * 5, -23.6, k * 7, -23, k * 9.6, -24.4], "#d9b080", 0.8); form(p, [k * 9.6, -15, k * 15, -19, k * 15, -13, k * 12, -9.6, k * 9.6, -11], "#ff5a78", DARK, 1.2); }
			ball(p, 0, -13, 11.2, 10.6, "#ff5a78", DARK, 1.7); fluff(p, 1, -5.6, 7, 4.6, 12, 0.1, "#ffc0c0"); for (const [x, y] of [[-6, -20], [-8, -16.6], [7.6, -20]]) oval(p, x, y, 1.1, 0.9, "#d92f56");
			foeEyes(p, m, [[-2.6, -15.4, 3.5, 4], [6, -15.4, 3.5, 4]], "#e8a01a", DARK, 1.5); form(p, [-3.6, -9.4, 2, -7.6, 7.4, -9.8, 6, -4, 2, -4, -2.4, -4.4, -3.6, -9.4], "#7a1030", DARK, 1); fangs(p, [-1.4, -8.8, 5, -9], 0.8, DARK); oval(p, 2, -5.4, 2, 1, "#ff8aa0"); shape(p, [-1.4, -22.6, 0.6, -27, 2.4, -22.8], "#ff8a3a", DARK, 0.9);
		});
	},
	shield(c, e, t) {
		soldier(c, e, t, { skin: "#d95f78", coat: "#6a7aa8" });
		rope(c, [-12, -15, -15, -26, -18, -39], "#d7e0f5", 2.8, DARK, 2.4); cur(c, [-13, -18, -15.6, -28, -18, -38], "#fff", 0.9); rope(c, [-15.4, -17, -12, -15.4, -9, -15], "#ffc933", 2, DARK, 2);
		part(c, "schild" + (e.captain ? 1 : 0), 4, -37, 28, 0, (p) => { const a = e.captain ? "#ffc933" : "#9babd4"; form(p, [7, -31, 11, -33.6, 15, -34, 19, -33.6, 23, -30, 25, -12, 15, -3, 5, -12, 7, -31], a, DARK, 1.9); form(p, [9.4, -29, 15, -31.4, 20.8, -28.4, 22, -13, 15, -6.4, 8, -13, 9.4, -29], lt(a, 0.3), dk(a, 0.4), 0.9); cur(p, [15, -30.6, 15.2, -20, 15, -7.4], dk(a, 0.3), 1.2); cur(p, [8.6, -20, 15, -18.4, 21.8, -20], dk(a, 0.3), 1.2); ball(p, 15, -19.6, 4.4, 4.4, "#e8323c", DARK, 1.2); glow(p, 15, -20, 1.5, "#ffe45c"); for (const [x, y] of [[9.6, -30], [21, -29.6], [15, -5.6]]) oval(p, x, y, 0.9, 0.9, "#fff"); });
	},
	lancer(c, e, t) {
		soldier(c, e, t, { skin: "#9a6ae0", coat: e.captain ? "#d99a1a" : "#2f8c9c" });
		const x = e.st === "tele" ? -8 : e.st === "dash" ? 8 : 0;
		rope(c, [-18 + x, -17, 8 + x, -18, 34 + x, -19], "#b8763a", 2.6, DARK, 2.4); for (let i = 0; i < 5; i++) cur(c, [-14 + x + i * 8, -18.4, -13 + x + i * 8, -17.4, -12.6 + x + i * 8, -16], "#7a451f", 0.8);
		shape(c, [29 + x, -18.8, 25 + x, -27, 34 + x, -21], "#ff5a6a", DARK, 1.1); shape(c, [32 + x, -25, 48 + x, -19.5, 32 + x, -13, 35 + x, -19.2], e.st === "tele" ? "#fff3a0" : "#e6f0ff", DARK, 1.6); path(c, [36 + x, -19.4, 45 + x, -19.4], false); line(c, "#9ab0d8", 1); hand(c, 9 + x * 0.6, -18, "#9a6ae0");
	},
	archer(c, e, t) {
		soldier(c, e, t, { skin: "#6fc07a", coat: "#7a5630" });
		const p = e.warn ? 9 : 0; part(c, "koecher", -24, -40, 0, -8, (q) => { q.save(); q.translate(-11, -22); q.rotate(-0.35); for (const x of [-2.4, 0, 2.4]) { path(q, [x, -6, x, -11], false); line(q, "#e0b06a", 1); shape(q, [x - 1.4, -10, x, -13.6, x + 1.4, -10], "#ff5a5a", DARK, 0.6); } box(q, -4, -7, 8, 13, 2, "#a05c2a"); line(q, DARK, 1.2); q.restore(); }, 1);
		c.beginPath(); c.arc(8, -20, 15, -1.2, 1.2); line(c, DARK, 5.2); c.beginPath(); c.arc(8, -20, 15, -1.2, 1.2); line(c, "#d98a3a", 2.8); c.beginPath(); c.arc(7.6, -20, 15, -0.9, 0.2); line(c, "#ffc98a", 0.9); path(c, [13.4, -34, 11 - p, -20, 13.4, -6], false); line(c, "#fff", 1.2);
		if (e.warn) { path(c, [2, -20, 27, -20], false); line(c, DARK, 2.4); shape(c, [26, -24, 33, -20, 26, -16], "#ffd84a", DARK, 1.2); } hand(c, 11 - p, -20, "#6fc07a");
	},
	mage(c, e, t) {
		const m = temper(e, t); c.save(); c.translate(0, Math.sin(t * 3 + e.id) * 2);
		part(c, "mage" + m, -20, -60, 20, 5, (p) => {
			form(p, [-14, 0, -11, -26, 0, -34, 11, -26, 14, 0, 10.5, -5, 7, 0, 3.5, -5, 0, 0, -3.5, -5, -7, 0, -10.5, -5, -14, 0], "#46339a", DARK, 1.7); for (const x of [-7, 0, 7]) cur(p, [x * 0.5, -26, x, -16, x * 1.2, -5], "#2f2070", 0.9); cur(p, [-12.4, -5.4, 0, -9.4, 12.4, -5.4], "#ffc933", 1.3); for (const [x, y] of [[-6, -14], [6, -17], [1, -11.4]]) star4(p, x, y, 2.4, "#ffe45c");
			form(p, [-11.6, -27, -12, -44, -3, -49, 1, -57, 7, -54, 9, -50, 5, -48.6, 13, -42, 11.6, -27, 0, -21, -11.6, -27], "#6a4cc8", DARK, 1.7); cur(p, [-7, -45, -9.4, -38, -9, -30], "#9a84e8", 1.1); ball(p, 1.6, -33, 8, 7.4, "#140a2a", DARK, 1); for (const x of [-1.8, 5.4]) { if (m === "x") { path(p, [x - 1.6, -35, x + 1.4, -32, x - 1.6, -31], false); line(p, "#8ff0ff", 1.3); } else if (m === "b") lid(p, x, -33.4, 1.8, false, "#8ff0ff"); else { oval(p, x, -33.4, 2.6, 3, "#8ff0ff"); oval(p, x + 0.4, -33, 1.2, 1.6, "#1c5a9a"); oval(p, x - 0.5, -34.6, 0.8, 0.8, "#fff"); } } cur(p, [-0.4, -28.4, 1.8, -27.4, 4, -28.4], "#8ff0ff", 0.9); ball(p, 0, -24, 2.4, 2.4, "#ffc933", DARK, 1);
		});
		rope(c, [17, 1, 17.8, -20, 17, -41], "#8a5a34", 1.8, DARK, 2.2); for (const k of [-1, 1]) cur(c, [17, -39, 17 + k * 6, -41, 17 + k * 5, -47], DARK, 1.6); const r = e.warn ? 8 : 5.4; halo(c, "orb", 17, -47, 20, "200,120,255"); ball(c, 17, -47, r, r, e.warn ? "#f0b0ff" : "#b45aff", DARK, 1.4); oval(c, 15.4, -49, r * 0.34, r * 0.28, "#fff"); hand(c, 16, -22, "#9a8ae0"); c.restore();
	},
	bat(c, e, t) {
		const m = temper(e, t);
		if (e.st === "hang") {
			c.translate(0, -e.h + 1); c.scale(1, -1); part(c, "batH", -12, -24, 12, 6, (p) => { ball(p, 0, -8, 7.4, 10.4, "#6a5aa8", DARK, 1.5); for (const k of [-1, 1]) { form(p, [k * 2, 0, k * 8, 0, k * 10.6, -8, k * 9, -16, k * 5, -20, k * 3, -16, k * 0.6, -13, k * 1.6, -6, k * 2, 0], "#4d3f88", DARK, 1.3); cur(p, [k * 4, -2, k * 6.4, -8, k * 5, -16], "#33285e", 0.9); shape(p, [k * 2, -20, k * 6, -23.6, k * 6, -17], "#6a5aa8", DARK, 1); rope(p, [k * 2, 1, k * 2.4, 3, k * 1.6, 5], "#ffc98a", 1, DARK, 1.6); } for (const k of [-1, 1]) lid(p, k * 2.6, -15.6, 1.7, true); }); return;
		}
		c.translate(0, -10); const f = Math.sin(t * 22 + e.id) * 0.7; batWing(c, 1, f, "#5a4a9c"); batWing(c, -1, f, "#5a4a9c");
		part(c, "bat" + m, -13, -22, 13, 14, (p) => {
			for (const k of [-1, 1]) { form(p, [k * 1.6, -8, k * 5, -18, k * 9, -19, k * 11, -12, k * 9.4, -4], "#6a5aa8", DARK, 1.4); form(p, [k * 4, -9, k * 6, -15, k * 8, -16, k * 9, -12, k * 7.6, -7], "#ff9ec2"); } fluff(p, 0, 0, 10.4, 10, 24, 0.045, "#6a5aa8", DARK, 1.6); fluff(p, 0.6, 5.4, 6, 4.4, 12, 0.12, "#b9a8e8");
			foeEyes(p, m, [[-3, -2.4, 3.6, 4.1], [5, -2.4, 3.6, 4.1]], "#ff5a8a", DARK, 1.3); shape(p, [0, 1.6, 1.2, 3, 2.4, 1.6], "#ff7aa8", DARK, 0.6); cur(p, [-2.4, 4, 1.2, 5.6, 4.8, 4], DARK, 1); fangs(p, [-0.8, 4.6, 3.2, 4.6], 0.9, DARK); for (const k of [-1, 1]) rope(p, [k * 3, 9, k * 3.4, 10.6, k * 2.6, 12.4], "#ffc98a", 1, DARK, 1.5);
		});
	},
	spider(c, e, t) {
		const m = temper(e, t); if (e.top < e.y - e.h) { path(c, [0, -e.h + 4, 0, e.top - e.y], false); line(c, "rgba(235,240,255,.8)", 1.4); for (let y = -e.h - 12; y > e.top - e.y; y -= 22) oval(c, 0, y, 1.3, 1.6, "rgba(255,255,255,.7)"); }
		for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const a = Math.sin(t * 8 + i + e.id) * 2, pp = [k * 7, -11, k * (15 + i), -21 + i * 5 + a, k * (18 + i * 0.6), -8 + i * 3 + a]; path(c, pp, false); line(c, DARK, 3.8); path(c, pp, false); line(c, i % 2 ? "#8a6ac8" : "#5a4a86", 1.7); oval(c, pp[4], pp[5], 1.7, 1.4, "#ff9ac8"); }
		part(c, "spin" + m, -15, -28, 15, 4, (p) => {
			fluff(p, 0, -13, 12, 11, 26, 0.045, "#54437f", DARK, 1.7); star(p, 0, -20, 3.6, "#e07ae8"); hairs(p, [-8, -15, 8, -15, -6, -20, 6, -20], "#7d68b8", 1.1); for (const [x, y] of [[-3.4, -15.6], [3.4, -15.6]]) { ball(p, x, y, 1.7, 1.7, "#ff8a8a", DARK, 0.7); oval(p, x - 0.4, y - 0.5, 0.5, 0.5, "#fff"); }
			foeEyes(p, m, [[-4.6, -9.4, 3.8, 4.2], [4.6, -9.4, 3.8, 4.2]], "#e8405a", DARK, 1.3, 0); cur(p, [-2.4, -3.8, 0, -2.4, 2.4, -3.8], DARK, 0.9); fangs(p, [-1.2, -3.4, 1.2, -3.4], 0.8, DARK); for (const k of [-1, 1]) oval(p, k * 9, -6.4, 1.6, 1, "#ff9ac8");
		});
	},
	beetle(c, e, t) {
		const hot = e.fuse > 0 && Math.floor(t * 14) % 2, m = temper(e, t); for (const x of [-8, 0, 8]) { const q = Math.sin(t * 12 + x) * 3; path(c, [x, -5, x + q * 0.4 - 1, -2, x + q, 1], false); line(c, DARK, 3); }
		part(c, "kaefer" + hot + m, -18, -24, 26, 0, (p) => {
			ball(p, 14, -8, 6.4, 6, "#5f3a78", DARK, 1.5); for (const k of [0, 3]) { cur(p, [14 + k, -13, 16 + k, -18, 19 + k, -18.6], DARK, 1.1); oval(p, 19.4 + k, -18.8, 1.3, 1.3, "#ffd84a"); }
			p.beginPath(); p.moveTo(-15, -4.6); p.bezierCurveTo(-15, -24, 12, -24, 13, -4.6); p.closePath(); p.fillStyle = hot ? "#fff3a0" : "#ff7f2e"; p.fill(); line(p, DARK, 1.8); cur(p, [-1, -19, 0.6, -12, -1, -5], DARK, 1.4); for (const [x, y, r] of [[-7, -12, 2.9], [6, -12, 2.9], [-10.6, -7, 1.7], [9, -7, 1.7], [-3.6, -16.8, 1.4]]) { oval(p, x, y, r, r, DARK); oval(p, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, "#8a7ab8"); } cur(p, [-10, -14, -7, -18, -3, -18.6], "#ffe0a8", 1.3);
			foeEyes(p, m, [[15.6, -9.4, 3.2, 3.6]], "#e8a01a", DARK, 0); cur(p, [14, -4.6, 16, -3.6, 18.4, -5], DARK, 1);
		});
		cur(c, [-1, -19, 1, -26, 7, -27], DARK, 2.4); cur(c, [-1, -19, 1, -26, 7, -27], "#c9b080", 1); if (e.fuse > 0) { halo(c, "funke", 9, -28, 16, "255,220,90"); star(c, 9, -28, 6, "#ffe45c"); line(c, "#ff5a1f", 1.2); }
	},
	worm(c, e, t) {
		const u = e.out || 0, m = temper(e, t); part(c, "wurmloch", -26, -9, 26, 8, (p) => { for (const [x, y, r] of [[-18, 0, 4], [-12, -2.6, 3.4], [12, -2.6, 3.6], [18, 0, 4], [0, -3.6, 3]]) stone(p, x, y, r, "#9a7656", x, DARK, 1); oval(p, 0, 0, 19, 4.8, "#2a1a30"); oval(p, 0, 0.6, 14, 3, "#140a1a"); }, 1.4);
		if (u > 0.02) {
			c.save(); c.beginPath(); c.rect(-40, -80, 80, 80); c.clip(); c.translate(Math.sin(t * 6) * 2, 46 * (1 - u));
			for (let i = 0; i < 4; i++) { c.save(); c.translate(Math.sin(t * 4 + i) * 1.6, -4 - i * 9); part(c, "wurmR" + (i % 2), -16, -10, 16, 10, (p) => { ball(p, 0, 0, 13, 8, i % 2 ? "#ee6f9a" : "#d4507f", DARK, 1.6); cur(p, [-10, 2, 0, 6.4, 10, 2], i % 2 ? "#d4507f" : "#b03a68", 1.1); for (const x of [-7, 7]) oval(p, x, -1, 1.4, 1, "#ffc0d4"); }); c.restore(); }
			part(c, "wurmK" + m, -14, -58, 20, -26, (p) => { for (const k of [-1, 1]) { rope(p, [k * 5, -48, k * 7, -53, k * 10, -54], "#ee6f9a", 1.4, DARK, 1.8); oval(p, k * 10.4, -54, 2, 2, "#ffe45c"); } ball(p, 2, -40, 13.4, 11.6, "#ee6f9a", DARK, 1.7); for (const [x, y] of [[-7, -44], [-8, -38], [11, -47]]) oval(p, x, y, 1.4, 1.1, "#ffa8c4"); ball(p, 4, -35.4, 7.6, 5.6, "#3a0618", DARK, 1.1); oval(p, 4, -32.4, 4, 2, "#ff8aa8"); for (let i = 0; i < 5; i++) shape(p, [-2.6 + i * 2.7, -39.4 + Math.abs(i - 2) * 0.9, -1.2 + i * 2.7, -35.8, 0.2 + i * 2.7, -39.4 + Math.abs(i - 2) * 0.9], "#fff", DARK, 0.6); foeEyes(p, m, [[-2.2, -45, 3.3, 3.7], [6.4, -45, 3.3, 3.7]], "#7a5ad8", DARK, 1.3); }); c.restore();
		} else if (e.warn) for (let i = 0; i < 4; i++) stone(c, Math.sin(t * 24 + i * 2) * 14, -3 - ((t * 60 + i * 9) % 18), 3, "#b08a6a", i, DARK, 0.8);
	},
	golem(c, e, t) {
		const up = e.warn ? -14 : 0, q = Math.sin(t * 5 + e.id) * 1.5, m = temper(e, t), low = "#76839e";
		for (const k of [-1, 1]) { c.save(); c.translate(k * 11, k * q * 0.5); part(c, "golF", -11, -16, 12, 3, (p) => { form(p, [-8, 0, -9, -12, 0, -13, 9, -12, 9, 0, 0, 2, -8, 0], low, DARK, 1.9); cur(p, [-6, -9.6, 0, -11, 5, -10], "#a5b2cc", 1.2); for (const a of [-3, 2, 6]) cur(p, [a, 0.6, a, -1.6, a + 0.4, -3], DARK, 0.9); }); c.restore(); }
		part(c, "golem" + m, -32, -64, 32, -6, (p) => {
			form(p, [-23, -14, -30, -32, -26, -44, -21, -57, 0, -57, 21, -57, 26, -44, 30, -32, 23, -14, 0, -8, -23, -14], "#98a6c0", DARK, 2.1); clipTo(p, () => { p.beginPath(); p.rect(-26, -56, 52, 44); }, () => { shape(p, [-26, -44, -15, -40, -13, -14, -23, -14], "#7d8ba6"); shape(p, [10, -56, 22, -50, 16, -40, 4, -46], "#b9c5da"); });
			cracks(p, DARK, 1.1, [-16, -30, -9, -28, -10, -20], [20, -34, 14, -32, 16, -25], [-14, -52, -9, -49]);
			for (const pp of [[8, -34, 2, -28, 9, -24, 4, -17]]) { path(p, pp, false); line(p, "#1f7a70", 4); path(p, pp, false); line(p, "#7ffbe0", 2); } ball(p, -4, -24, 3.6, 3.6, "#5ff0d0", DARK, 1.2); oval(p, -5, -25, 1.1, 1, "#fff");
			for (const [x, y, r] of [[-15, -55, 5], [-8, -57, 4.4], [14, -55, 4], [-24, -42, 4], [21, -18, 3.4]]) leafBlob(p, x, y, r, "#76b85f", x); petals(p, -12, -58, 3, 5, "#fff", "#ffd84a", DARK, 0.6);
			box(p, -13, -51, 28, 11.4, 5, "#39435c"); line(p, DARK, 1.5); for (const x of [-4.4, 8]) { if (m === "x") { path(p, [x - 2.4, -48, x + 2, -45.4, x - 2.4, -43], false); line(p, "#7ffbe0", 1.8); } else if (m === "b") lid(p, x, -45.4, 2.8, false, "#7ffbe0"); else { oval(p, x, -45.4, 3.6, 4.2, "#7ffbe0"); oval(p, x + 0.6, -45, 1.7, 2.3, "#0f5a58"); oval(p, x - 0.8, -47, 1.1, 1.1, "#fff"); } } cur(p, [-3, -36.4, 1.6, -38.4, 6.4, -36.4], DARK, 1.6);
		});
		for (const k of [-1, 1]) { rope(c, [k * 25, -42, k * 35, -32 + up, k * 32, -16 + up], "#98a6c0", 8, DARK, 3.6); c.save(); c.translate(k * 32, -13 + up); part(c, "golH", -12, -12, 12, 12, (p) => { stone(p, 0, 0, 9.4, low, 4, DARK, 1.7); for (const x of [-3, 1, 5]) cur(p, [x, 5.6, x, 3, x - 0.6, 1], DARK, 0.9); }); c.restore(); }
	},
	wisp(c, e, t) {
		const m = temper(e, t); c.translate(0, -11); halo(c, "wisp", 0, 0, 24, "143,252,255"); c.save(); c.translate(0, 10); flameBody(c, 22, 24, t * 1.4 + e.id, ["#1f9fd0", "#6fe8ff", "#f0ffff", "#0f4a7a"]); c.restore();
		part(c, "wisp" + m, -10, -8, 10, 10, (p) => { foeEyes(p, m, [[-3.4, 0.4, 2.9, 3.7], [3.8, 0.4, 2.9, 3.7]], "#1f7ad0", "#0f4a7a", 1.1); ball(p, 0.2, 6, 1.8, 1.4, "#0f4a7a"); for (const x of [-6.6, 7]) oval(p, x, 4, 1.5, 0.9, "#8ab8ff"); }, 0); for (let i = 0; i < 3; i++) star4(c, Math.cos(t * 2 + i * 2.1) * 14, Math.sin(t * 2.6 + i * 2.1) * 11 - 2, 2, "#fff");
	},
	mimic(c, e, t) {
		if (!e.woke) { drawChest(c, { open: false }, t); return; }
		const o = 8 + Math.abs(Math.sin(t * 9)) * 9, m = temper(e, t); rope(c, [2, -12, 16, -15, 22, -6 + Math.sin(t * 9) * 3, 24, -2, 27, -3], "#ff6a94", 5, DARK, 2.4); for (const x of [-9, 9]) { oval(c, x, -0.6, 4.4, 2.6, "#5a2a4a"); line(c, DARK, 1.2); }
		part(c, "mimic", -20, -26, 20, 3, (p) => { oval(p, 0, -15, 14, 4, "#3a0618"); box(p, -16, -15, 32, 15, 3, "#a5652f"); line(p, DARK, 1.8); for (const y of [-10.4, -5.4]) cur(p, [-15, y, 0, y + 0.7, 15, y], "#7a451f", 0.9); for (const x of [-12, 8]) { box(p, x, -15, 4.4, 15, 0.6, "#ffc933"); line(p, DARK, 1); for (const y of [-12, -3]) oval(p, x + 2.2, y, 0.8, 0.8, "#fff6c0"); } for (let x = -13; x < 14; x += 7) shape(p, [x, -14.6, x + 3.4, -22, x + 7, -14.6], "#fff", DARK, 1); });
		c.save(); c.translate(-14, -16); c.rotate(-o * 0.045); part(c, "mimicD" + m, -5, -19, 34, 9, (p) => { form(p, [-2, 0, 0, -16, 14, -16, 30, -16, 31, 0, 14, 2, -2, 0], "#c98a4b", DARK, 1.8); cur(p, [1, -5, 14, -7, 28.6, -5], "#9a5f2c", 0.9); for (const x of [2.4, 22]) { box(p, x, -13.6, 4.4, 13.4, 0.6, "#ffc933"); line(p, DARK, 1); } for (let x = 2; x < 28; x += 7) shape(p, [x, 0, x + 3.4, 7, x + 7, 0], "#fff", DARK, 1); foeEyes(p, m, [[10.6, -7.6, 3.2, 3.6], [18.6, -7.6, 3.2, 3.6]], "#ff5a5a", DARK, 1.3); }); c.restore();
	},
	gargoyle(c, e, t) {
		const st = !e.woke, a = st ? "#9aa4ba" : "#8a78d4", b = st ? "#76809a" : "#5f4ea6", f = st ? 0.5 : Math.sin(t * 12 + e.id) * 0.6, m = temper(e, t);
		c.save(); c.translate(0, -22); batWing(c, -1, f, b, 1.15); batWing(c, 1, f, b, 1.15); c.restore();
		part(c, "garg" + st + (st ? "" : m), -16, -48, 16, 4, (p) => {
			for (const k of [-1, 1]) { ball(p, k * 6, -2, 4.6, 3, a, DARK, 1.3); for (const q of [-2, 0, 2]) shape(p, [k * 7 + q - 0.8, -1, k * 7 + q + 0.4, 2, k * 7 + q + 1, -1], "#f6ead0", DARK, 0.5); } ball(p, 0, -13.4, 10.4, 11, a, DARK, 1.6); oval(p, 1.4, -10.4, 6.4, 7.4, lt(a, 0.28)); for (const y of [-14, -10.6, -7.2]) cur(p, [-3.4, y, 1.4, y + 1.6, 6.4, y], dk(a, 0.16), 0.8); for (const k of [-1, 1]) rope(p, [k * 8, -18, k * 11, -13, k * 7, -9], a, 3, DARK, 2.2);
			for (const k of [-1, 1]) { form(p, [k * 4, -34, k * 10, -37, k * 13, -43, k * 14, -34, k * 10, -28], a, DARK, 1.4); form(p, [k * 6, -34, k * 10, -36, k * 11.8, -39, k * 11.6, -34, k * 9.4, -31], st ? "#76809a" : "#ffb0d0"); shape(p, [k * 2, -36, k * 3.4, -41, k * 5.4, -35.4], "#f6ead0", DARK, 1); } ball(p, 1, -28, 10.6, 9.4, a, DARK, 1.6);
			if (st) { for (const x of [-2.6, 5.4]) lid(p, x, -28.4, 2.6, false, DARK); cracks(p, "#6a748a", 1, [-7, -32, -4, -30, -5, -27], [7, -17, 4, -14, 6, -11]); leafBlob(p, -6, -36, 3, "#76b85f", 1); leafBlob(p, 7, -5, 2.6, "#76b85f", 3); } else foeEyes(p, m, [[-2.6, -29, 3.4, 3.8], [5.6, -29, 3.4, 3.8]], "#ff9a1a", DARK, 1.5); cur(p, [-2.4, -22.8, 1.6, -21.4, 6, -23], DARK, 1.1); fangs(p, [-0.6, -22.2, 4, -22.4], 0.8, DARK);
		});
	},
};

function drawChest(c, h, t) {
	part(c, "truhe", -20, -20, 20, 3, (p) => { box(p, -16, -15, 32, 15, 3, "#b06e36"); line(p, INK, 1.9); for (const y of [-10.4, -5.4]) { path(p, [-15.4, y, 15.4, y], false); line(p, "#7a451f", 1); } for (const [x, y] of [[-4, -13], [2, -7.8], [-3, -3]]) cur(p, [x, y, x + 2, y + 0.8, x + 5, y], "#8a5226", 0.8); for (const x of [-13, 8.6]) { box(p, x, -15, 4.6, 15, 0.6, "#ffc933"); line(p, INK, 1.1); for (const y of [-12, -3]) oval(p, x + 2.3, y, 0.9, 0.9, "#fff6c0"); } for (const x of [-15.6, 11.6]) { shape(p, [x, 0, x, -4, x + 4, 0], "#ffc933", INK, 0.9); } });
	if (h.open) { c.save(); c.translate(-16, -16); c.rotate(-1.1); c.translate(16, 16); lidOf(c); c.restore(); halo(c, "truhe", 0, -16, 24, "255,225,120"); part(c, "schatz", -15, -23, 15, -11, (p) => { for (const [x, y] of [[-9, -15], [-3, -17], [4, -16.4], [10, -15], [0, -14.6]]) { ball(p, x, y, 4, 3, "#ffcf3a", "#9a5a08", 1); oval(p, x - 1, y - 0.8, 1.4, 0.8, "#fff6c0"); } gem(p, 6, -18, 2.6, "#ff5a8a"); gem(p, -7, -18.4, 2.4, "#5fd0ff"); }); star4(c, 8, -26 + Math.sin(t * 5) * 2, 3.4, "#fff"); return; }
	lidOf(c); part(c, "schloss", -7, -22, 7, -7, (p) => { box(p, -4.6, -19.6, 9.2, 10, 2.4, "#ffc933"); line(p, INK, 1.5); oval(p, 0, -15.6, 1.6, 1.8, INK); path(p, [0, -15, 0, -12], false); line(p, INK, 1.5); cur(p, [-3, -12, -3, -17, -1, -18], "#fff6c0", 1); }, 1);
}
function drawPower(c, type, t) {
	const r = RIDES.indexOf(type);
	if (r >= 0) { c.save(); c.translate(-4, 11); c.scale(0.42, 0.42); drawMount(c, r, t, 0, false); c.restore(); return; }
	part(c, "kraft" + type, -17, -17, 17, 17, (p) => POWER_ART[type] && POWER_ART[type](p), 2);
}
function drawBubble(c, type, t) {
	const y = Math.sin(t * 2.6) * 3; c.save(); c.translate(0, y); halo(c, "blase", 0, 0, 32, "200,245,255");
	part(c, "blaseB", -23, -23, 23, 23, (p) => { oval(p, 0, 0, 20, 20, rad(p, -5, -6, 24, "rgba(255,255,255,.05)", "rgba(160,225,255,.5)")); }, 0); c.save(); c.rotate(Math.sin(t * 2) * 0.08); drawPower(c, type, t); c.restore();
	part(c, "blaseV", -23, -23, 23, 23, (p) => { p.beginPath(); p.arc(0, 0, 20, 0, TAU); line(p, "#fff", 2.2); p.beginPath(); p.arc(0, 0, 18.4, 0.2, 1.7); line(p, "rgba(255,190,240,.8)", 1.5); p.beginPath(); p.arc(0, 0, 18.4, 1.9, 2.8); line(p, "rgba(160,240,255,.9)", 1.5); p.beginPath(); p.arc(0, 0, 15.6, 3.6, 4.5); line(p, "#fff", 3); oval(p, -4, -15.6, 1.3, 1.2, "#fff"); }, 0); c.restore();
}

// Bosses and guardians: horns 0 curved, 1 ram, 2 antlers, 3 straight.
const DEMONS = [
	{ skin: "#c9653f", dark: "#8f3f28", belly: "#f0b27a", horn: 1, plate: "#7a8ab0" }, { skin: "#5f86a8", dark: "#3d5f80", belly: "#b9dcee", horn: 0, moss: "#8ff0ff" },
	{ skin: "#4fa060", dark: "#2f6e44", belly: "#d3e88a", horn: 2, plate: "#e0a63a", mask: 1 }, { skin: "#2f8fc0", dark: "#1d6390", belly: "#a8f0f0", horn: 3, fins: 1, plate: "#e8c25a" },
	{ skin: "#7a68b8", dark: "#4d3f88", belly: "#d8ccff", horn: 0, wings: "#33285e", cape: "#8c1f4a" }, { skin: "#a05ab8", dark: "#6c3688", belly: "#f7c4ee", horn: 2, moss: "#d5ff7a", cap: 1 },
	{ skin: "#e0a03a", dark: "#a86a20", belly: "#ffe9a8", horn: 3, plate: "#2f9fc0", mask: 1, crown: "#ffd84a" }, { skin: "#8fa6e8", dark: "#5f74c0", belly: "#f4f8ff", horn: 3, wings: "#ffffff", plate: "#dfe6f5", cape: "#c22b3c" },
	{ skin: "#c23a3a", dark: "#861f2c", belly: "#ffb46a", horn: 0, wings: "#5a1630", plate: "#4a3a52", spikes: 1 }, { skin: "#8a1f5e", dark: "#520f3c", belly: "#e0508a", horn: 0, wings: "#2a0a30", cape: "#3a0d4a", plate: "#ffc933", crown: "#ffc933", spikes: 1, king: 1 },
];
function drawDemon(c, look, t, o) { soft(c, -126, -152, 126, 14, (p) => demon(p, look, t, o), 4); }

// Landscapes ---------------------------------------------------------------------------

// Back walls of caves, temples and castles: one picture per world, 8 tiles wide.
const WALL_W = 8 * 32, WALL_H = 17 * 32, walls = {};
function wallPicture(w) {
	if (walls[w]) return walls[w];
	const th = WORLDS[w], [a, b] = th.wall, cv = document.createElement("canvas"), q = 1.5, r = rng(w * 31 + 3); cv.width = WALL_W * q; cv.height = WALL_H * q;
	const c = cv.getContext("2d"), l = lt(a, 0.13), both = (fn) => { for (const o of [-WALL_W, 0, WALL_W]) { c.save(); c.translate(o, 0); fn(); c.restore(); } }; c.scale(q, q); c.lineCap = c.lineJoin = "round"; c.fillStyle = a; c.fillRect(0, 0, WALL_W, WALL_H);
	if (th.in === "cave") {
		for (let i = 0; i < 30; i++) { const x = r() * WALL_W, y = r() * WALL_H, s = 16 + r() * 30, col = [b, mixc(a, b, 0.5), l][i % 3]; both(() => { stone(c, x, y, s, col, i, null); cur(c, [x - s * 0.6, y - s * 0.24, x - s * 0.3, y - s * 0.56, x + s * 0.2, y - s * 0.56], lt(col, 0.13), 2); }); }
		for (let i = 0; i < 6; i++) { const x = 16 + r() * (WALL_W - 32), h = 20 + r() * 34, y = 120 + r() * 40; both(() => { shape(c, [x - 9, y - 26, x - 3, y - 2, x, y + h, x + 4, y - 4, x + 9, y - 26], b); path(c, [x - 5, y - 20, x - 1, y + 4], false); line(c, l, 2); }); }
		for (let i = 0; i < 7; i++) { const x = 18 + r() * (WALL_W - 36), y = 190 + r() * 270; c.save(); c.translate(x, y); c.globalAlpha = 0.55; shards(i % 2 ? "#8ff0ff" : "#d6a0ff", 18)(c); c.restore(); }
		for (let i = 0; i < 5; i++) { const x = 14 + r() * (WALL_W - 28), y = 230 + r() * 230; c.save(); c.translate(x, y); c.globalAlpha = 0.5; c.scale(0.7, 0.7); cap_(["#7ff0d0", "#ff9ec2"][i % 2], 9, 8)(c); c.restore(); }
	} else if (th.in === "station") {
		for (let y = 0; y < WALL_H; y += 64) for (let x = (y / 64) % 2 ? -64 : 0; x < WALL_W; x += 128) { box(c, x + 2, y + 2, 124, 60, 6, r() > 0.5 ? mixc(a, l, 0.6) : mixc(a, b, 0.25)); line(c, b, 2.4); cur(c, [x + 9, y + 6, x + 60, y + 5.4, x + 118, y + 6], l, 1.6); bolt4(c, x + 9, y + 10, x + 119, y + 54, l); }
		for (let i = 0; i < 3; i++) { const x = [72, 72, 200][i], y = [100, 356, 420][i]; box(c, x - 22, y - 13, 44, 26, 4, b); for (let k = 0; k < 5; k++) { path(c, [x - 17, y - 8 + k * 4, x + 17, y - 8 + k * 4], false); line(c, l, 1.4); } }
		for (const [y, h, col] of [[176, 12, l], [196, 6, "#c97a4a"]]) { c.fillStyle = lin(c, 0, y, 0, y + h, lt(col, 0.2), col, dk(col, 0.4)); c.fillRect(0, y, WALL_W, h); }
		for (const x of [28, 160]) { c.fillStyle = lin(c, x, 0, x + 16, 0, l, b, dk(b, 0.3)); c.fillRect(x, 0, 16, WALL_H); for (let y = 30; y < WALL_H; y += 90) { box(c, x - 3, y, 22, 9, 2, l); line(c, b, 1.4); } }
		for (const x of [100, 224]) { oval(c, x, 246, 27, 27, b); oval(c, x, 246, 24, 24, l); oval(c, x, 246, 19.6, 19.6, "#0a0f30"); for (let i = 0; i < 8; i++) { const u = i * 0.785; oval(c, x + Math.cos(u) * 22, 246 + Math.sin(u) * 22, 1.2, 1.2, b); } for (let i = 0; i < 9; i++) oval(c, x - 13 + r() * 26, 235 + r() * 22, 1, 1, "#fff"); oval(c, x + 5, 252, 5.4, 5.4, x > 200 ? "#ffb35a" : "#6fb8ff"); c.beginPath(); c.arc(x, 246, 15, 3.6, 4.6); line(c, "rgba(255,255,255,.5)", 3); }
		box(c, 50, 284, 44, 28, 4, b); line(c, l, 1.6); for (let i = 0; i < 10; i++) { c.fillStyle = ["#5affc0", "#ffe45c", "#ff5a8a"][i % 3]; c.globalAlpha = 0.75; c.fillRect(57 + (i % 5) * 7, 291 + (i > 4 ? 9 : 0), 4, 4); } c.globalAlpha = 1;
	} else {
		for (let y = 0, k = 0; y < WALL_H; y += 32, k++) for (let x = (k % 2) * 32 - 32; x < WALL_W; x += 64) { const col = [mixc(a, b, 0.16), a, mixc(a, l, 0.5), mixc(a, b, 0.3)][Math.floor(rnd((x + 32) % 256 * 3 + k) * 4)]; box(c, x + 1.6, y + 1.6, 61, 29, 5, col); cur(c, [x + 6, y + 5, x + 30, y + 4, x + 54, y + 5], lt(col, 0.13), 1.6); if (rnd(x + k * 9) > 0.7 && x > 0 && x < 190) cracks(c, b, 1.6, [x + 20, y + 3, x + 26, y + 12, x + 22, y + 18, x + 29, y + 26]); }
		c.globalCompositeOperation = "destination-over"; c.fillStyle = b; c.fillRect(0, 0, WALL_W, WALL_H); c.globalCompositeOperation = "source-over";
		if (th.in === "temple") {
			for (const x of [18, 146]) { c.fillStyle = lin(c, x, 0, x + 34, 0, l, mixc(a, b, 0.4), dk(b, 0.25)); c.fillRect(x, 0, 34, WALL_H); for (const k of [8, 17, 26]) { path(c, [x + k, 0, x + k, WALL_H], false); line(c, b, 2); } for (const y of [150, 330]) { box(c, x - 4, y, 42, 12, 3, "#c99a4a"); line(c, b, 1.6); for (let k = 0; k < 4; k++) oval(c, x + 4 + k * 9, y + 6, 2, 2, "#ffe9a0"); } }
			const gold = "rgba(255,220,130,.62)";
			for (let i = 0; i < 4; i++) { const x = 100 + (i % 2) * 118, y = 200 + i * 62; c.save(); c.translate(x, y); c.beginPath(); if (i === 0) { c.arc(0, 0, 8, 0, TAU); for (let k = 0; k < 8; k++) { const u = k * 0.785; c.moveTo(Math.cos(u) * 11, Math.sin(u) * 11); c.lineTo(Math.cos(u) * 16, Math.sin(u) * 16); } } else if (i === 1) { c.moveTo(-12, 10); c.lineTo(0, -12); c.lineTo(12, 10); c.closePath(); c.moveTo(-4, 4); c.lineTo(4, 4); } else if (i === 2) { c.ellipse(0, 0, 13, 7, 0, 0, TAU); c.moveTo(3, 0); c.arc(0, 0, 3, 0, TAU); c.moveTo(-3, 8); c.quadraticCurveTo(-5, 14, -10, 13); } else { c.ellipse(-3, 3, 7, 5, 0, 0, TAU); c.moveTo(4, 0); c.lineTo(6, -9); c.moveTo(8, 0); c.lineTo(13, -8); c.moveTo(3, 7); c.lineTo(5, 12); } c.strokeStyle = gold; c.lineWidth = 2.6; c.stroke(); c.restore(); }
			for (const x of [66, 200, 236]) { const h = 50 + rnd(x) * 90; cur(c, [x, 90, x + 6, 90 + h / 2, x, 90 + h], mixc(b, "#3fae6e", 0.5), 2.6); for (let y = 96; y < 90 + h; y += 11) leafBlob(c, x + (y % 2 ? 4 : -3), y, 4.6, mixc(a, "#4fc07a", 0.45), y); }
		} else {
			for (const x of [40, 168]) { const y = 220, night = th.night, o = (g) => { c.beginPath(); c.moveTo(x - g, y + 62 + g); c.lineTo(x - g, y + 18); c.quadraticCurveTo(x + 3 - g, y - g, x + 19, y - 8 - g); c.quadraticCurveTo(x + 35 + g, y - g, x + 38 + g, y + 18); c.lineTo(x + 38 + g, y + 62 + g); c.closePath(); }; o(7); c.fillStyle = b; c.fill(); o(4); c.fillStyle = l; c.fill(); o(0); c.fillStyle = night ? lin(c, 0, y, 0, y + 62, "#1c2058", "#4a4a9a") : lin(c, 0, y, 0, y + 62, "#8fc8ff", "#e4f4ff"); c.fill(); clipTo(c, () => o(0), () => { if (night) { oval(c, x + 27, y + 14, 6, 6, "#ffe9b0"); for (let i = 0; i < 6; i++) oval(c, x + 4 + rnd(i) * 30, y + 8 + rnd(i + 5) * 40, 0.8, 0.8, "#fff"); } else for (const [u, v] of [[8, 40], [26, 24]]) { oval(c, x + u, y + v, 9, 5, "#fff"); oval(c, x + u + 6, y + v + 2, 7, 4, "#fff"); } }); path(c, [x + 19, y - 8, x + 19, y + 62], false); line(c, b, 3); path(c, [x, y + 28, x + 38, y + 28], false); line(c, b, 3); box(c, x - 8, y + 62, 54, 8, 2, l); line(c, b, 1.6); }
			const col = w === 17 ? "#5f7be8" : w === 19 ? "#a0184f" : "#a03048"; box(c, 102, 183, 50, 6, 3, "#c99a4a"); line(c, b, 1.4); for (const x of [102, 152]) oval(c, x, 186, 4, 4, "#ffd86a"); form(c, [108, 189, 127, 190, 146, 189, 144, 236, 146, 280, 136, 274, 127, 264, 118, 274, 108, 280, 110, 236, 108, 189], col, b, 1.6); path(c, [112, 192, 113, 268], false); line(c, "rgba(255,216,100,.7)", 1.8); path(c, [142, 192, 141, 268], false); line(c, "rgba(255,216,100,.7)", 1.8); star(c, 127, 222, 11, "rgba(255,216,100,.9)"); for (const x of [118, 136]) cur(c, [x, 192, x + 2, 230, x, 264], dk(col, 0.2), 1.6);
			for (const x of [18, 230]) { cur(c, [x, 100, x + 1, 130, x, 152], b, 3); for (let y = 104; y < 150; y += 8) { c.beginPath(); c.ellipse(x, y, 2.6, 4, 0, 0, TAU); line(c, l, 1.5); } }
		}
	}
	return (walls[w] = cv);
}
const TOP = -96; // how high the buildings rise above the level
function drawTorch(c, x, y, t, th) {
	const cols = th.in === "station" || th.name === "Neonplanet" ? ["#1fb890", "#6fffd8", "#f0fffa", "#0f4a44"] : TORCHES[th.name] || FIRE, light = [1, 3, 5].map((i) => parseInt(cols[1].slice(i, i + 2), 16)).join(",");
	c.save(); c.translate(x, y - 8); const k = 1 + Math.sin(t * 9 + x) * 0.04; c.scale(k, k); c.globalAlpha = 0.62; halo(c, "fackel" + light, 0, 0, 66, light); c.restore();
	c.save(); c.translate(x, y); part(c, "wandfackel", -10, -6, 10, 24, (p) => { box(p, -5, 10, 10, 11, 2, "#6a748a"); line(p, DARK, 1.3); shape(p, [-4, 0, 4, 0, 2, 17, -2, 17], "#8a5a34", DARK, 1.4); path(p, [-3, 6, 3, 8], false); line(p, "#c98a4b", 1.4); form(p, [-7, -3, -6, 3, 0, 4, 6, 3, 7, -3, 0, -1, -7, -3], "#a9b3cc", DARK, 1.3); }, 1.6); c.restore();
	c.save(); c.translate(x, y + 1); flameBody(c, 13, 19, t + x, cols); c.restore();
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
	const { roof, wall, g } = L, th = WORLDS[L.w], c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(g.length - 1, Math.ceil(x1 / T)), kind = th.in, rim = dk(th.dark, 0.45);
	const gr = c.createLinearGradient(0, TOP, 0, 260); gr.addColorStop(0, th.body); gr.addColorStop(1, th.dark);
	for (let a = c0; a <= c1; a++) {
		if (!roof[a]) continue;
		let b = a; while (b < c1 && roof[b + 1] === roof[a]) b++;
		const X = a * T, W = (b - a + 1) * T + 0.6, Y = roof[a] * T;
		c.fillStyle = gr; c.fillRect(X, TOP, W, Y - TOP - 3);
		for (let k = Math.floor(a / 8); k <= Math.floor(b / 8); k++) { const p = Math.max(a, k * 8), q = Math.min(b, k * 8 + 7); c.save(); c.beginPath(); c.rect(p * T, TOP, (q - p + 1) * T + 0.4, Y - TOP + 26); c.clip(); if (kind === "cave") { c.save(); c.beginPath(); c.rect(p * T, TOP, (q - p + 1) * T + 0.4, Y - TOP - 5); c.clip(); c.translate(k * 256, TOP - 6); caveStone(c, L.w); c.restore(); } c.translate(k * 256, Y); roofStone(c, L.w); c.restore(); }
		for (const [x, o] of [[X, a > 0 && wall[a - 1] && (roof[a - 1] || 0) < roof[a]], [X + W, wall[b + 1] && (roof[b + 1] || 0) < roof[a]]]) if (o) { path(c, [x, Y - 1, x, Math.max(TOP, (roof[x === X ? a - 1 : b + 1] || 0) * T)], false); line(c, rim, 2); }
		a = b;
	}
	// the outline against the sky, and the sides of the building
	for (let a = c0; a <= c1; a++) {
		if (!wall[a]) continue;
		let b = a; while (b < c1 && wall[b + 1]) b++;
		const X = a * T, W = (b - a + 1) * T;
		if (kind === "cave") { c.beginPath(); c.moveTo(X, TOP + 8); for (let k = a; k <= b; k++) c.quadraticCurveTo(k * T + 16, TOP - 16 - ((k * 31) % 17), (k + 1) * T, TOP + 4); c.lineTo(X + W, TOP + 12); c.lineTo(X, TOP + 12); c.closePath(); c.fillStyle = th.top; c.fill(); for (let k = a; k <= b; k++) if (k % 2) gras(c, k * T + 16, TOP - 7 - ((k * 31) % 17) / 2, 0.8, k, [dk(th.top, 0.2), lt(th.top, 0.2)], 5); }
		else if (kind === "castle") { for (let k = a; k <= b; k++) if (k % 2) { box(c, k * T, TOP - 22, T, 24, 3, th.body); line(c, rim, 1.8); box(c, k * T - 2, TOP - 25, T + 4, 7, 2, th.top); line(c, rim, 1.6); } c.fillStyle = th.top; c.fillRect(X, TOP - 3, W, 6); path(c, [X, TOP + 3, X + W, TOP + 3], false); line(c, rim, 1.6); }
		else { c.fillStyle = th.body; c.fillRect(X, TOP - 12, W, 14); c.fillStyle = "#e0b04a"; c.fillRect(X, TOP - 3, W, 7); path(c, [X, TOP - 3, X + W, TOP - 3], false); line(c, "#fff0b0", 1.6); path(c, [X, TOP + 4, X + W, TOP + 4], false); line(c, rim, 1.6); }
		a = b;
	}
}
// The entrance of a building, seen from outside.
function drawDoor(c, d, L, t) {
	const th = WORLDS[L.w], i = Math.floor(d.x / T) + (d.dir > 0 ? 0 : -1), top = (L.roof[i] || 1) * T, kind = th.in, col = kind === "temple" ? "#e0b04a" : kind === "cave" ? dk(th.body, 0.12) : th.top, h = d.y - top;
	c.save(); c.translate(d.x, top); c.scale(d.dir, 1);
	part(c, "tor" + L.w + "/" + h, -26, -32, 20, h + 5, (p) => {
		box(p, -12, -14, 20, h + 14, 4, lin(p, -12, 0, 8, 0, lt(col, 0.3), col, dk(col, 0.3))); line(p, DARK, 2.2); box(p, -20, -26, 34, 18, 5, col); line(p, DARK, 2.2); box(p, -17, h - 12, 28, 13, 3, col); line(p, DARK, 2); cur(p, [-16, -22, -3, -23.4, 10, -22], lt(col, 0.5), 1.8);
		if (kind !== "cave") for (let y = 34, k = 0; y < h - 18; y += 24, k++) { path(p, [-11, y, 7, y], false); line(p, dk(col, 0.45), 1.8); path(p, [k % 2 ? -4 : 1, y, k % 2 ? -4 : 1, Math.min(h - 13, y + 24)], false); line(p, dk(col, 0.4), 1.5); }
		else for (let y = 30; y < h - 20; y += 22) stone(p, -3 + (y % 4), y, 6, lt(col, 0.13), y, dk(col, 0.4), 1.2);
		for (let k = 0; k < 4; k++) leafBlob(p, 5 - k, h - 16 - k * 9, 4.4 - k * 0.6, "#4fae7a", k); ball(p, -3, 14, 9.6, 9.6, "#c22b3c", DARK, 1.8); shape(p, [-9, 8, -13, 1, -6, 5], "#ffe9c4", DARK, 1); shape(p, [3, 8, 7, 1, 0, 5], "#ffe9c4", DARK, 1); fangs(p, [-6, 17, 0, 17], 0.9, DARK);
	}, 2.4); glow(c, -3, 13, 2.8); c.restore();
}
function drawGate(c, h, L, t) {
	const y = h.y - (h.y - Math.max(0, L.roof[Math.floor(h.x1 / T) - 1] * T)) * h.up, top = Math.max(TOP, L.roof[Math.floor(h.x1 / T) - 1] * T || 40), H = 340;
	c.save(); c.beginPath(); c.rect(h.x1 - 30, top, 60, h.y - top + 2); c.clip(); c.translate(h.x1, y);
	part(c, "gitter", -28, -H, 28, 4, (p) => {
		const m = "#a9b3cc"; for (let x = -15; x <= 15; x += 10) { box(p, x - 2.6, -H - 9, 5.2, H, 2, m); line(p, DARK, 1.7); shape(p, [x - 5, -11, x, 1, x + 5, -11], m, DARK, 1.6); }
		for (let k = -40; k > -H; k -= 44) { box(p, -20, k - 4, 40, 8, 2, "#7a85a5"); line(p, DARK, 1.8); for (let x = -15; x <= 15; x += 10) oval(p, x, k, 1.6, 1.6, "#dfe6f5"); }
		ball(p, 0, -62, 14, 14, "#8c1f4a", DARK, 2); for (const k of [-1, 1]) form(p, [k * 9, -72, k * 17, -76, k * 16, -84, k * 8, -80, k * 4, -74], "#ffe9c4", DARK, 1.4); fangs(p, [-5, -57, 0, -56, 5, -57], 1, DARK);
	}, 2.2); glow(c, 0, -63, 3.6); c.restore();
}

// Traps
const axeAngle = (a, t) => Math.sin(t * 2.1 + a.off) * 1.15;
// 0 up, 1 about to fall, 2 down
function stampAt(s, t) { const k = (t + s.off) % 3; return k < 1.5 ? [0, 0] : k < 2 ? [1, 0.04] : k < 2.12 ? [2, (k - 2) / 0.12] : k < 2.5 ? [2, 1] : [0, 1 - (k - 2.5) / 0.5]; }
function drawTraps(c, L, t, seen) {
	drawGadgets(c, L, t, seen); if (L.sea) drawSea(c, L, t, seen);
	for (const a of L.axes) if (seen(a.x, 220)) {
		c.save(); c.translate(a.x, a.y); c.rotate(-axeAngle(a, t));
		part(c, "pendel" + a.len, -30, -3, 30, a.len + 20, (p) => {
			box(p, -3, -2, 6, a.len - 10, 2, "#9a6a3a"); line(p, DARK, 1.6); for (let y = 14; y < a.len - 26; y += 24) { box(p, -4, y, 8, 5, 1, "#8d98b4"); line(p, DARK, 1.2); } p.translate(0, a.len);
			const o = () => { p.beginPath(); p.moveTo(-5, -22); p.quadraticCurveTo(-26, -20, -25, 6); p.quadraticCurveTo(0, 20, 25, 6); p.quadraticCurveTo(26, -20, 5, -22); p.closePath(); }; o(); p.fillStyle = "#b4c2e4"; p.fill(); clipTo(p, o, () => { p.beginPath(); p.moveTo(-28, 0); p.quadraticCurveTo(0, 13, 28, 0); p.lineTo(28, 30); p.lineTo(-28, 30); p.closePath(); p.fillStyle = "#f4f9ff"; p.fill(); shape(p, [8, -24, 30, -20, 30, 20, 14, 20], "rgba(60,60,130,.16)"); }); o(); line(p, DARK, 2); ball(p, 0, -8, 5.4, 5.4, "#8c1f4a", DARK, 1.4); oval(p, -1.4, -9.6, 1.6, 1.3, "#ffb0c8"); for (const k of [-1, 1]) cur(p, [k * 9, -9, k * 15, -10, k * 17, -3], "#7f8fbe", 1.5);
		}, 2.2); c.restore(); c.save(); c.translate(a.x, a.y); part(c, "lager", -14, -11, 14, 11, (p) => { ball(p, 0, 0, 11, 8.4, "#6a748a", DARK, 2); oval(p, 0, 0, 3.4, 3, "#dfe6f5"); }, 2); c.restore();
	}
	for (const s of L.stamps) if (seen(s.x, 80)) {
		const [st, u] = stampAt(s, t), y = s.top + 40 + (s.y - s.top - 40) * u, sh = st === 1 ? Math.sin(t * 70) * 2 : 0; c.save(); c.translate(s.x + sh, 0); c.fillStyle = "#4a5270"; c.fillRect(-8, s.top - 4, 16, y - s.top - 30); c.fillStyle = "#8d98b4"; c.fillRect(-6, s.top - 4, 12, y - s.top - 30); c.fillStyle = "#c9d3ea"; c.fillRect(-4, s.top - 4, 3, y - s.top - 30); c.translate(0, y);
		part(c, "stampfer", -28, -46, 28, 4, (p) => { for (let x = -24; x < 20; x += 12) shape(p, [x, -11, x + 6, 1, x + 12, -11], "#e6edfa", DARK, 1.4); box(p, -25, -41, 50, 32, 5, "#8d98b4"); line(p, DARK, 2.2); box(p, -25, -19, 50, 7, 1, "#ffd84a"); clipTo(p, () => box(p, -25, -19, 50, 7, 1, "#ffd84a"), () => { for (let x = -30; x < 30; x += 12) shape(p, [x, -12, x + 6, -19, x + 11, -19, x + 5, -12], "#2a2440"); }); path(p, [-25, -19, 25, -19], false); line(p, DARK, 1.2); bolt4(p, -20, -36, 20, -24, "#4a5270"); cur(p, [-20, -39, 0, -40, 20, -39], "#dfe6f5", 1.6); }, 2.4); glow(c, 0, -28, 4.2, st ? "#ff5a3a" : "#ffe45c"); c.restore();
	}
	for (const d of L.drips) if (seen(d.x) && !d.gone) { const sh = d.t >= 0 && !d.v ? Math.sin(t * 60) * 2 : 0; c.save(); c.translate(d.x + sh, d.y); part(c, "zapfen", -13, -5, 13, 42, (p) => { shape(p, [-10, -2, -6, 6, -4, 18, 0, 38, 5, 16, 7, 6, 10, -2], "#a9c4de", DARK, 1.7); shape(p, [2, -2, 9, -1, 6, 6, 4, 16, 0, 35], "#7f9ec4"); cur(p, [-6, 2, -3, 12, -1, 24], "#eef8ff", 1.8); for (const y of [6, 13]) cur(p, [-5, y, 0, y + 3, 5, y], "#7f9ec4", 1.1); }, 1.8); c.restore(); }
	for (const b of L.bars) if (seen(b.x, 120)) { const a = t * b.sp + b.off; c.save(); c.translate(b.x, b.y); part(c, "drehblock", -16, -16, 16, 16, (p) => { box(p, -13, -13, 26, 26, 5, "#6a748a"); line(p, DARK, 2); bolt4(p, -9, -9, 9, 9, "#3a4260"); ball(p, 0, 0, 5.4, 5.4, "#ff8a2a", DARK, 1.6); oval(p, -1.4, -1.6, 1.8, 1.4, "#ffe9a0"); }, 2.2); c.restore(); for (let i = 1; i <= b.n; i++) fireOrb(c, b.x + Math.cos(a) * i * 19, b.y + Math.sin(a) * i * 19, 9, t + i); }
	for (const d of L.darts) if (seen(d.x)) { c.save(); c.translate(d.x, d.y); part(c, "pfeilwand", -21, -17, 17, 21, (p) => { box(p, -18, -14, 32, 32, 4, "#6a748a"); line(p, DARK, 2); bolt4(p, -14, -10, 10, 14, "#3a4260"); ball(p, -8, 1, 8, 8, "#1a1030", "#3a4260", 2.4); fangs(p, [-12, -4, -8, -5, -4, -4], 1, null); }, 2.2); glow(c, 3, -6, 2.4, "#ff5a3a"); c.restore(); }
	for (const h of L.chests) if (seen(h.x)) at(c, h.x, h.y, () => drawChest(c, h, t));
	for (const i of L.items) if (seen(i.x)) at(c, i.x, i.y, () => drawBubble(c, giftOf(i.type), t + i.x));
}
function drawShot2(c, s, t) {
	const dir = Math.sign(s.vx) || 1;
	switch (s.kind) {
		case "arrow": at(c, s.x, s.y, () => part(c, "pfeil", -20, -8, 20, 8, (p) => { box(p, -13, -1.4, 23, 2.8, 1, "#d98a3a"); line(p, DARK, 1.1); shape(p, [8, -5, 18, 0, 8, 5, 10, 0], "#e6f0ff", DARK, 1.3); path(p, [11, -1, 15, 0], false); line(p, "#fff", 1); for (const k of [-1, 1]) form(p, [-8, 0, -11, k * 3, -17, k * 6, -16, k * 3, -14, 0], "#ff5a5a", DARK, 1); }, 1), dir); break;
		case "orb": halo(c, "kugel", s.x, s.y, 24, "200,90,255"); c.save(); c.translate(s.x, s.y); c.rotate(t * 5); part(c, "kugel", -11, -11, 11, 11, (p) => { ball(p, 0, 0, 8.6, 8.6, "#8a2ae0", DARK, 1.6); for (let i = 0; i < 3; i++) { p.beginPath(); p.arc(0, 0, 5.6 - i * 1.4, i * 2, i * 2 + 2.6); line(p, i % 2 ? "#ffffff" : "#e0a0ff", 1.5); } oval(p, 0, 0, 1.8, 1.8, "#fff"); }, 0); c.restore(); for (let i = 0; i < 3; i++) star4(c, s.x - dir * (13 + i * 8), s.y + Math.sin(t * 9 + i * 2) * 5, 3.6 - i, "#f0c8ff"); break;
		case "ball": c.save(); c.translate(s.x, s.y - 18); c.rotate(s.x / 20); part(c, "rollstein", -24, -24, 24, 24, (p) => { stone(p, 0, 0, 22, "#8a93a8", 4, DARK, 2.2); ball(p, 0, 0, 19, 19, "#8a93a8"); cracks(p, "#5f687d", 2.2, [-14, -7, -4, -10, 2, -2, 12, -6], [2, -2, -1, 8, 6, 14]); for (const [x, y, r] of [[7, 9, 3.6], [-9, 5, 2.8], [9, -11, 2.4]]) { oval(p, x, y, r, r * 0.8, "#5f687d"); oval(p, x - 0.5, y - 0.6, r * 0.6, r * 0.4, "#747d94"); } leafBlob(p, -8, -14, 4.6, "#5fae6a", 2); }, 0); c.restore(); c.save(); c.translate(s.x, s.y - 18); c.globalAlpha = 0.2; c.beginPath(); c.arc(0, 0, 19, 0.2, 2.6); c.closePath(); c.fillStyle = "#1a1040"; c.fill(); c.restore(); break;
		case "blade": c.save(); c.translate(s.x, s.y); halo(c, "klinge", 0, 0, 26, "255,120,190"); c.rotate(t * 16); part(c, "sichel", -20, -20, 20, 20, (p) => { const o = () => { p.beginPath(); p.arc(0, 0, 16, 0.4, 3.6); p.quadraticCurveTo(0, 2, 14, 6); p.closePath(); }; o(); p.fillStyle = "#ff8ac0"; p.fill(); clipTo(p, o, () => { p.beginPath(); p.arc(0, 0, 14.6, 0.3, 3.7); line(p, "#ffe4f2", 3.4); }); o(); line(p, DARK, 1.8); }, 0); c.restore(); break;
		case "moon": c.save(); c.translate(s.x, s.y); halo(c, "mond", 0, 0, 40, "190,220,255"); c.rotate(t * 18); c.translate(0, 22); drawWeapon(c, 12); c.restore(); break;
		case "bolt": { const q = [s.x - 26, s.y + 3, s.x - 10, s.y - 7, s.x - 6, s.y + 3, s.x + 10, s.y - 7, s.x + 26 * dir, s.y]; halo(c, "blitz", s.x, s.y, 34, "255,228,92"); path(c, q, false); line(c, INK, 7); path(c, q, false); line(c, "#ffe45c", 4); path(c, q, false); line(c, "#fff", 1.6); for (let i = 0; i < 3; i++) star4(c, s.x - dir * (24 + i * 9), s.y + (rnd(i + Math.floor(t * 14)) - 0.5) * 16, 4 - i); break; }
		case "bomb": c.save(); c.translate(s.x, s.y); halo(c, "blase", 0, 0, 24, "159,230,255"); part(c, "blasenbombe", -14, -14, 14, 14, (p) => { ball(p, 0, 0, 11, 11, rad(p, -3, -4, 15, "#f4fdff", "#9fe6ff", "#4fb0ec"), INK, 1.8); oval(p, -4, -4, 4, 3, "#fff"); p.beginPath(); p.arc(0, 0, 8, 0.4, 1.8); line(p, "#e4fbff", 2); star4(p, 3, 2, 3); }, 0); c.restore(); break;
		case "quake": at(c, s.x, s.y + 2, () => { flameBody(c, 26, 32, t * 2, ["#1d6bff", "#6fd0ff", "#f0ffff", INK]); for (let i = 0; i < 3; i++) stone(c, -14 + i * 14, -30 - Math.abs(Math.sin(t * 9 + i * 2)) * 12, 3.4, "#8fb8e8", i, INK, 1); }); break;
		default: return drawShot3(c, s, t);
	}
	return true;
}
