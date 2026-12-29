"use strict";
// Blue World, part 3: pictures from space. Monsters, bosses, landscapes, clothes, weapons.

// Clothes and mounts ------------------------------------------------------------------------
FITS.push(
	{ shirt: "#f4f7ff", shade: "#b9c5de", cape: "#ff8a2a", capeIn: "#c9601a", band: "#8b98b8", scarf: "#ff8a2a", legs: ["#b9c5de", "#dfe6f5"], hat(c) {
		oval(c, 1, -6, 21, 21, "rgba(190,235,255,.34)"); line(c, INK, 2.6); oval(c, 1, -6, 19.4, 19.4); line(c, "#fff", 1.6); c.beginPath(); c.arc(1, -6, 15, 3.7, 4.5); line(c, "#fff", 3); path(c, [-12, -22, -16, -31], false); line(c, INK, 2.4); oval(c, -16, -32, 3, 3, "#ff4a4a"); line(c, INK, 1.3); } },
	{ shirt: "#ff5ad8", shade: "#c02aa0", cape: "#7a3af0", capeIn: "#5420b8", band: "#8ff0ff", scarf: "#ffe45c", legs: ["#5a2ab8", "#7a4ae0"], hat(c) {
		for (const [x, y, r] of [[-11, -8, 8], [-8, -18, 9], [1, -23, 9.5], [10, -17, 8]]) { oval(c, x, y, r + 1.4, r + 1.4, INK); } for (const [x, y, r] of [[-11, -8, 8], [-8, -18, 9], [1, -23, 9.5], [10, -17, 8]]) oval(c, x, y, r, r, "#4a2a18");
		path(c, [-1, 1.5, 12.5, 0], false); line(c, INK, 7); path(c, [0, 1.5, 5, 1], false); line(c, "#ffe45c", 3.4); path(c, [8, 0.8, 12, 0.4], false); line(c, "#ffe45c", 3.4); } },
	{ shirt: "#ffe27a", shade: "#e0a02a", cape: "#ff7a2a", capeIn: "#d9501a", band: "#ffd84a", scarf: "#ff5a3a", legs: ["#b8742a", "#e0a03a"], hat(c) {
		for (let i = 0; i < 7; i++) { c.save(); c.translate(0, -8); c.rotate(-1.35 + i * 0.45); path(c, [-5, -14, 0, -28, 5, -14]); c.fillStyle = i % 2 ? "#ff9a2a" : "#ffd84a"; c.fill(); line(c, INK, 1.5); c.restore(); } dome(c, "#ffc933"); oval(c, 6, -15, 4, 4, "#fff"); line(c, INK, 1.4); } },
);
SEAT.push(28, 20);
const drawMount2 = drawMount;
drawMount = function (c, k, t, step, air) {
	if (k < 5) { drawMount2(c, k, t, step, air); return; }
	const s = step ? Math.sin(step) : 0, hop = k === 5 && step && !air ? -Math.abs(Math.sin(step * 0.8)) * 9 : 0; c.save(); c.translate(0, hop);
	if (k === 5) {
		for (const [x, q] of [[-15, -s], [14, s], [-9, s], [9, -s]]) { box(c, x - 4 + q * 5, -13, 8, 14, 3, x % 2 ? "#dfe6ff" : "#f6f8ff"); line(c, INK, 1.7); box(c, x - 4 + q * 5, -3, 8, 4, 1.5, "#4a3a5a"); }
		path(c, [-22, -24, -32, -14 + s * 3], false); line(c, INK, 4.4); path(c, [-22, -24, -32, -14 + s * 3], false); line(c, "#f6f8ff", 2); oval(c, -32, -12 + s * 3, 3.4, 4, "#8a7ad8"); line(c, INK, 1.3);
		c.beginPath(); c.ellipse(-2, -21, 24, 13, 0, 0, 7); c.fillStyle = "#f6f8ff"; c.fill(); line(c, INK, 1.9); for (const [x, y, a, b] of [[-14, -22, 6, 5], [2, -14, 5, 4], [10, -26, 5, 4]]) oval(c, x, y, a, b, "#a9a0e8"); oval(c, -8, -9, 6, 4, "#ff9ec2"); line(c, INK, 1.4);
		for (const x of [17, 29]) { path(c, [x, -42, x + (x < 20 ? -4 : 4), -51], false); line(c, INK, 5); path(c, [x, -42, x + (x < 20 ? -4 : 4), -51], false); line(c, "#ffe45c", 2.4); } oval(c, 11, -36, 6, 3.6, "#a9a0e8"); line(c, INK, 1.5);
		oval(c, 23, -33, 11, 11, "#f6f8ff"); line(c, INK, 1.9); oval(c, 28, -27, 8, 6, "#ff9ec2"); line(c, INK, 1.5); oval(c, 26, -27, 1.3, 1.6, INK); oval(c, 31, -27, 1.3, 1.6, INK); oval(c, 24, -36, 2.8, 3.4, "#fff"); line(c, INK, 1.1); oval(c, 25, -35.6, 1.5, 2, INK);
		oval(c, 14, -20, 4, 4.6, "#ffc933"); line(c, INK, 1.4);
	} else {
		c.translate(0, -5 + Math.sin(t * 4) * 1.5); if (air || step) { c.globalAlpha *= 0.4; path(c, [-14, 0, 14, 0, 22, 22, -22, 22]); c.fillStyle = "#8ff0ff"; c.fill(); c.globalAlpha /= 0.4; }
		c.beginPath(); c.ellipse(0, -8, 33, 10, 0, 0, 7); c.fillStyle = "#8d7af0"; c.fill(); line(c, INK, 2); c.beginPath(); c.ellipse(0, -12, 22, 7, 0, 0, 7); c.fillStyle = "#c9c0ff"; c.fill(); line(c, INK, 1.7);
		for (let i = 0; i < 5; i++) oval(c, -24 + i * 12, -5 + Math.abs(i - 2) * -1.6, 3, 3, Math.floor(t * 5 + i) % 3 ? "#ffe45c" : "#ff5a8a"); path(c, [24, -14, 31, -25], false); line(c, INK, 2.2); oval(c, 31, -26, 3, 3, "#5fd36a"); line(c, INK, 1.2);
	}
	c.restore();
};

// Weapons, pointing up ------------------------------------------------------------------------
Object.assign(ARMS, {
	19(c) { box(c, -3, -8, 6, 20, 3, "#7a3af0"); line(c, INK, 1.4); const tail = () => { c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(-14, -26, 2, -40); c.quadraticCurveTo(16, -54, 2, -72); }; tail(); line(c, INK, 8); tail(); line(c, "#5fd0ff", 5); tail(); line(c, "#e6fbff", 2); star(c, 2, -75, 9, "#ffe45c"); line(c, INK, 1.5); },
	20(c) { box(c, -3, -8, 6, 20, 2, "#8b98b8"); line(c, INK, 1.4); box(c, -5, -10, 10, 5, 2, "#dfe6f5"); line(c, INK, 1.3); c.globalAlpha *= 0.4; box(c, -8, -70, 16, 62, 8, "#5affc0"); c.globalAlpha /= 0.4; box(c, -4.4, -67, 8.8, 57, 4.4, "#2ae0a0"); box(c, -2, -65, 4, 54, 2, "#f0fff8"); },
	21(c) { box(c, -2.6, -40, 5.2, 54, 2, "#6b4a9a"); line(c, INK, 1.3); oval(c, 0, -52, 18, 18, "#ff9a5a"); line(c, INK, 2); c.save(); c.beginPath(); c.arc(0, -52, 17, 0, 7); c.clip(); for (const [y, col] of [[-60, "#ffc98a"], [-50, "#e0703a"], [-41, "#ffc98a"]]) { c.fillStyle = col; c.fillRect(-20, y, 40, 4.5); } oval(c, 7, -54, 4, 3, "#c9501a"); c.restore(); c.save(); c.translate(0, -52); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, 27, 6.5, 0, 0.3, 2.84); line(c, INK, 6); c.beginPath(); c.ellipse(0, 0, 27, 6.5, 0, 0.3, 2.84); line(c, "#ffe9a8", 3); c.restore(); },
	22(c) { for (let i = -3; i < 4; i++) { path(c, [0, -8, i * 7 - 3, -10 - (3 - Math.abs(i)) * 2, i * 7 + 1, -4], true); } path(c, [-8, -6, -7, -48, 0, -78, 7, -48, 8, -6]); c.fillStyle = "#ffd84a"; c.fill(); line(c, INK, 2); path(c, [-3, -8, -2.6, -48, 0, -66, 2.6, -48, 3, -8]); c.fillStyle = "#fffbe0"; c.fill(); for (let i = 0; i < 8; i++) { c.save(); c.translate(0, -5); c.rotate((i * Math.PI) / 4); path(c, [-2.6, -9, 0, -16, 2.6, -9]); c.fillStyle = "#ff9a2a"; c.fill(); line(c, INK, 1.1); c.restore(); } oval(c, 0, -5, 9, 9, "#ffc933"); line(c, INK, 1.7); oval(c, -2.8, -6, 1.2, 1.6, INK); oval(c, 2.8, -6, 1.2, 1.6, INK); c.beginPath(); c.arc(0, -4, 3.6, 0.4, 2.7); line(c, INK, 1.3); box(c, -2.6, 4, 5.2, 11, 2, "#a5652f"); line(c, INK, 1.3); },
});
Object.assign(HOLD, { 21: "hammer" });

// Monsters ------------------------------------------------------------------------------------
const eyeOf = (c, x, y, r, d = 1) => { oval(c, x, y, r, r * 1.1, "#fff"); line(c, DARK, 1.4); oval(c, x + r * 0.35 * d, y + r * 0.1, r * 0.45, r * 0.55, INK); };
Object.assign(FOES2, {
	robo(c, e, t) {
		const q = e.walks ? Math.sin(t * 10 + e.id) * 3 : 0; for (const k of [-1, 1]) { box(c, k * 7 - 5 + k * q, -8, 10, 8, 2, "#4a5478"); line(c, DARK, 1.6); }
		box(c, -12, -26, 24, 19, 4, e.captain ? "#ffc933" : "#9aa8d0"); line(c, DARK, 2); box(c, -6, -21, 9, 8, 2, "#2a3358"); for (let i = 0; i < 3; i++) oval(c, -4 + i * 2.6, -17, 1, 1, i === Math.floor(t * 4) % 3 ? "#5affc0" : "#5d6ea8");
		box(c, -11, -41, 22, 14, 5, "#c3cdec"); line(c, DARK, 2); box(c, -5, -38, 15, 7, 3, "#1a1f3c"); oval(c, 4 + Math.sin(t * 3 + e.id) * 3, -34.5, 2.6, 2.6, e.warn ? "#ff4a4a" : "#ffe45c"); path(c, [0, -41, 0, -48], false); line(c, DARK, 2.2); oval(c, 0, -49, 2.8, 2.8, e.warn && Math.floor(t * 14) % 2 ? "#ff4a4a" : "#8ff0ff"); line(c, DARK, 1.2);
		box(c, 8, -24, 17, 8, 3, "#6a78a8"); line(c, DARK, 1.7); oval(c, 25, -20, e.warn ? 5 : 3, e.warn ? 5 : 3, e.warn ? "#fff3a0" : "#2a3358");
	},
	ufo(c, e, t) {
		c.save(); c.translate(0, -8); c.rotate(Math.sin(t * 2.4 + e.id) * 0.1); if (e.warn) { c.globalAlpha *= 0.32; path(c, [-9, 6, 9, 6, 20, 84, -20, 84]); c.fillStyle = "#d8ff6a"; c.fill(); c.globalAlpha /= 0.32; }
		c.beginPath(); c.arc(0, -4, 13, Math.PI, 0); c.closePath(); c.fillStyle = "#bff0ff"; c.fill(); line(c, DARK, 1.8); oval(c, 0, -8, 6, 6, "#7fe06a"); eyeOf(c, 1.4, -9, 3.4); c.beginPath(); c.ellipse(0, 0, 22, 8, 0, 0, 7); c.fillStyle = "#e85a9a"; c.fill(); line(c, DARK, 2); for (let i = 0; i < 4; i++) oval(c, -13.5 + i * 9, 1 + (i % 3 ? 2 : 0), 2.4, 2.4, Math.floor(t * 6 + i) % 2 ? "#ffe45c" : "#fff"); c.restore();
	},
	blob(c, e, t) {
		const s = e.small ? 0.66 : 1, u = e.ground ? 1 + Math.sin(t * 6 + e.id) * 0.06 : 1.16; c.save(); c.scale(s / Math.sqrt(u), s * u);
		c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(-19, -24, 0, -26); c.quadraticCurveTo(19, -24, 16, 0); c.quadraticCurveTo(8, 3, 4, 0); c.quadraticCurveTo(-2, 4, -8, 0); c.quadraticCurveTo(-12, 3, -16, 0); c.closePath(); c.fillStyle = "#7fe06a"; c.fill(); line(c, DARK, 2); oval(c, -7, -18, 4, 3, "rgba(255,255,255,.75)"); for (const [x, y, r] of [[9, -7, 2], [-9, -6, 1.6], [2, -4, 1.3]]) oval(c, x, y, r, r, "rgba(20,110,60,.4)");
		eyeOf(c, 3, -15, 6); c.beginPath(); c.arc(4, -5.6, 4, 0.2, 2.9); c.closePath(); c.fillStyle = "#1c4a30"; c.fill(); c.restore();
	},
	turret(c, e, t) {
		box(c, -16, -11, 32, 11, 4, "#4a5478"); line(c, DARK, 2); c.beginPath(); c.arc(0, -10, 14, Math.PI, 0); c.closePath(); c.fillStyle = "#ff8a3a"; c.fill(); line(c, DARK, 2); eyeOf(c, 6, -15, 4.4); c.save(); c.translate(-2, -20); c.rotate(0.35); box(c, -7, -20, 14, 20, 3, "#8d9cc4"); line(c, DARK, 2); if (e.warn) { path(c, [-5, -18, 0, -29, 5, -18]); c.fillStyle = Math.floor(t * 12) % 2 ? "#ff4a4a" : "#fff"; c.fill(); line(c, DARK, 1.5); } c.restore();
	},
	wheel(c, e, t) {
		const fast = e.st === "roll" ? 20 : e.st === "spin" ? 32 : 4; c.save(); c.translate(0, -16); if (fast > 4) { c.globalAlpha *= 0.3; oval(c, -8, 0, 16, 15, "#ffb02e"); c.globalAlpha /= 0.3; } c.save(); c.rotate(t * fast * (fast > 4 ? 1 : 1)); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * 0.785); path(c, [-4, -13, 0, -20, 4, -13]); c.fillStyle = "#dfe6f5"; c.fill(); line(c, DARK, 1.4); c.restore(); } c.restore(); oval(c, 0, 0, 14.5, 14.5, "#6a78a8"); line(c, DARK, 2); oval(c, 0, 0, 9.5, 9.5, "#ffc933"); line(c, DARK, 1.6); glow(c, 1, -1, 2.8, e.warn ? "#ff3a3a" : "#3a1030"); path(c, [-3, 5, 5, 5], false); line(c, DARK, 1.8); c.restore();
	},
	stern(c, e, t) {
		c.save(); c.translate(0, -12); c.globalAlpha *= 0.3; oval(c, 0, 0, 21, 21, "#ffb0f0"); c.globalAlpha /= 0.3; c.rotate(Math.sin(t * 2 + e.id) * 0.4); c.beginPath(); for (let i = 0; i < 14; i++) { const r = i % 2 ? 9.5 : 18, a = (i * Math.PI) / 7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = "#ff5ad8"; c.fill(); line(c, DARK, 1.9); oval(c, 0, 0, 8.5, 8.5, "#ffd0f6"); c.restore(); c.save(); c.translate(0, -12); glow(c, 1, -1, 3, "#5a0f4a"); path(c, [-3, 4.6, 0, 3.4, 4, 4.8], false); line(c, DARK, 1.7); c.restore();
	},
	bandit(c, e, t) {
		const s = e.ground === false ? 1 : e.walks ? Math.sin(t * 16 + e.id) : 0;
		c.save(); c.translate(-9, -9); c.rotate(-0.6 + s * 0.2); for (let i = 0; i < 4; i++) { oval(c, -i * 6, 0, 5.4, 5 - i * 0.3, i % 2 ? "#3a3f55" : "#c98a5a"); line(c, DARK, 1.2); } c.restore();
		for (const k of [-1, 1]) { path(c, [k * 4, -8, k * 5 + k * s * 5, 0], false); line(c, DARK, 5.5); } oval(c, 0, -15, 10, 10.5, "#c98a5a"); line(c, DARK, 1.8); box(c, -9, -20, 18, 5, 2, "#ff3a4a"); line(c, DARK, 1.3);
		for (const k of [-1, 1]) { oval(c, k * 7.4, -37, 3.8, 4.2, "#c98a5a"); line(c, DARK, 1.4); } oval(c, 1, -29, 11.5, 9.4, "#d9a070"); line(c, DARK, 1.8); box(c, -9, -33, 20, 7, 3, "#2a2f45"); glow(c, 2, -30, 2.6); oval(c, 9, -25, 2.2, 1.8, INK); path(c, [2, -22, 8, -22], false); line(c, DARK, 1.6);
		c.save(); c.translate(11, -17); c.rotate(e.ground === false ? -0.9 : 0.3 + s * 0.2); box(c, -2, -3, 14, 4, 2, "#6b3f1f"); line(c, DARK, 1.3); oval(c, 18, -1, 8, 8, "#5f687d"); line(c, DARK, 1.8); oval(c, 17, -2, 4.6, 4.6, "#8d98b4"); c.restore(); if (e.captain) star(c, 0, -14, 5, "#ffc933");
	},
});

// Bosses. All stand about 80 high and 74 wide at size 1. ------------------------------------------
const ALIENS = [
	{ skin: "#9aa8dc", dark: "#5f6da8", belly: "#dfe6ff", eyes: 1, holes: "#7482bc", crown: "#ffc933" }, { skin: "#ffd23a", dark: "#d99a1a", belly: "#fff3b0", eyes: 2, holes: "#d99a1a", hat: "top", mono: 1 },
	{ metal: "#b0653a", dark: "#6b3a28", belly: "#e0a05a", eye: "#8ff06a", wheels: 1, claw: 1, hat: "cap" }, { metal: "#5f7fe0", dark: "#34489c", belly: "#dfe8ff", eye: "#ff4a5a", hat: "light" },
	{ skin: "#a8e8ff", dark: "#5ab0dc", belly: "#ffffff", eyes: 2, spikes: "#eaffff", teeth: 1, scarf: "#ff6a94" }, { metal: "#7a2ad0", dark: "#40127c", belly: "#ff5ad8", eye: "#b8ff5a", hat: "phones", speaker: 1 },
	{ skin: "#8f8ae0", dark: "#5752a8", belly: "#e8e4ff", eyes: 2, cloud: 1, bolt: "#ffe45c", crown: "#ffe45c" }, { skin: "#f0a8e4", dark: "#b070c4", belly: "#fff0fb", eyes: 3, sleepy: 1, hat: "night" },
	{ skin: "#2a1450", dark: "#120726", belly: "#ff7a3a", eyes: 1, hole: 1, spikes: "#8a5aff", teeth: 1 }, { rudi: 1, metal: "#ffc933", dark: "#a8641a", belly: "#fff0b0", eye: "#ff5a3a" },
];
function alienArm(c, x, up, col, dark, claw, d) { const hx = x + d * 14, hy = -26 - up * 44; path(c, [x, -46, x + d * 13, -40 - up * 12, hx, hy], false); line(c, DARK, 15); path(c, [x, -46, x + d * 13, -40 - up * 12, hx, hy], false); line(c, col, 10.5); oval(c, hx, hy, 9, 9, dark); line(c, DARK, 2); if (claw) for (const k of [-1, 1]) { c.save(); c.translate(hx + d * 4, hy + 4); c.rotate(k * 0.5); path(c, [-3, 3, 0, 17, 4, 3]); c.fillStyle = "#dfe6f5"; c.fill(); line(c, DARK, 1.6); c.restore(); } }
function drawAlien(c, look, t, o) {
	const k = ALIENS[look], d = o.dir || 1, open = o.open || 0, arm = o.arm || 0, br = Math.sin(t * 2.4), rage = o.rage || 0;
	c.save(); c.scale(d, 1);
	const jaw = (x, y, w) => { const m = 3 + open * 9; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 4, x + w, y); c.quadraticCurveTo(x + w * 0.8, y + m + 3, x, y + m + 4); c.quadraticCurveTo(x - w * 0.8, y + m + 3, x - w, y); c.closePath(); c.fillStyle = "#3a0620"; c.fill(); line(c, DARK, 2); if (k.teeth || open > 0.3) for (const q of [-0.6, 0, 0.6]) { path(c, [x + q * w - 3, y + 1.4, x + q * w, y + 7, x + q * w + 3, y + 1.4]); c.fillStyle = "#fff"; c.fill(); line(c, DARK, 1); } };
	if (k.metal) {
		alienArm(c, 22, arm * 0.8, k.dark, k.dark, k.claw, 1);
		if (k.wheels) for (const x of [-18, 0, 18]) { oval(c, x, -8, 10, 9, "#3a3f55"); line(c, DARK, 2); oval(c, x, -8, 4, 4, "#b9c5de"); } else for (const s of [-1, 1]) { box(c, s * 14 - 10, -14, 21, 14, 4, k.dark); line(c, DARK, 2.2); }
		c.beginPath(); c.moveTo(-26, -14); c.lineTo(-29, -50); c.quadraticCurveTo(-26, -62, 0, -62); c.quadraticCurveTo(26, -62, 29, -50); c.lineTo(26, -14); c.closePath(); c.fillStyle = k.metal; c.fill(); line(c, DARK, 2.6); for (const s of [-1, 1]) for (const y of [-20, -50]) oval(c, s * 22, y, 2, 2, k.dark);
		if (k.speaker) for (const [x, y, r] of [[2, -38, 13], [2, -19, 6]]) { const q = r + Math.abs(Math.sin(t * 7)) * 2; oval(c, x, y, q, q, "#1a0a30"); line(c, DARK, 2); oval(c, x, y, q * 0.62, q * 0.62, k.belly); oval(c, x, y, q * 0.26, q * 0.26, "#fff"); }
		else if (k.rudi) { c.beginPath(); c.arc(2, -38, 17, 0, 7); c.fillStyle = "#bff0ff"; c.fill(); line(c, DARK, 2.6); c.save(); c.beginPath(); c.arc(2, -38, 16, 0, 7); c.clip(); c.translate(-1, -18); c.scale(0.92, 0.92); drawRunner(c, { kind: "thief", run: 0, st: 0 }, t); c.restore(); c.beginPath(); c.arc(2, -38, 12.5, 3.6, 4.5); line(c, "#fff", 3); }
		else { box(c, -12, -46, 28, 22, 4, k.belly); line(c, DARK, 2); for (let i = 0; i < 6; i++) oval(c, -5 + (i % 3) * 7, -40 + (i > 2 ? 9 : 0), 2.4, 2.4, Math.floor(t * 5 + i * 1.7) % 3 ? k.dark : "#ff5a5a"); }
		c.save(); c.translate(3, -62 + br * 0.8);
		if (k.rudi) { for (const s of [-1, 1]) { path(c, [s * 9, -20, s * 21, -38, s * 24, -14]); c.fillStyle = k.metal; c.fill(); line(c, DARK, 2.2); path(c, [s * 13, -20, s * 20, -31, s * 21, -17]); c.fillStyle = "#ff9ec2"; c.fill(); } }
		box(c, -21, -25, 43, 27, 9, k.metal); line(c, DARK, 2.6);
		if (k.rudi) { box(c, -21, -20, 43, 11, 5, "#2a2f45"); oval(c, 20, -5, 4, 3.4, "#2a2f45"); for (let i = 0; i < 3; i++) { path(c, [14, -3 + i, 30, -8 + i * 5], false); line(c, DARK, 1.4); } }
		for (const x of [-7, 10]) { oval(c, x, -14.5, 6, 4.6, "#1a1030"); oval(c, x + 1, -14.5, 3.6, 3.2, rage > 1 ? "#ff3a3a" : k.eye); } path(c, [-14, -22, -1, -18], false); line(c, DARK, 3.6); path(c, [18, -22, 5, -18], false); line(c, DARK, 3.6); jaw(2, -6, 11);
		if (k.hat === "light") { box(c, -8, -35, 19, 10, 4, Math.floor(t * 5) % 2 ? "#ff4a5a" : "#4a9bff"); line(c, DARK, 2); } if (k.hat === "cap") { c.beginPath(); c.moveTo(-23, -23); c.quadraticCurveTo(-18, -42, 2, -40); c.quadraticCurveTo(22, -42, 26, -23); c.closePath(); c.fillStyle = "#2a3358"; c.fill(); line(c, DARK, 2); path(c, [-10, -22, 30, -22], false); line(c, DARK, 6); star(c, 3, -31, 6, "#ffc933"); }
		if (k.hat === "phones") { c.beginPath(); c.arc(1, -16, 25, Math.PI * 1.06, Math.PI * 1.94); line(c, DARK, 8); c.beginPath(); c.arc(1, -16, 25, Math.PI * 1.06, Math.PI * 1.94); line(c, "#8ff0ff", 4); for (const s of [-1, 1]) { box(c, 1 + s * 24 - 6, -21, 12, 18, 5, "#ff5ad8"); line(c, DARK, 2); } }
		if (k.rudi) { path(c, [-13, -25, -16, -41, -6, -33, 2, -46, 10, -33, 20, -41, 17, -25]); c.fillStyle = "#ff8a2a"; c.fill(); line(c, DARK, 2.2); oval(c, 2, -30, 3, 3, "#fff"); }
		c.restore(); alienArm(c, -24, arm, k.metal, k.dark, k.claw, -1);
	} else {
		if (k.cloud) for (const [x, y, r] of [[-28, -14, 15], [-8, -9, 17], [14, -10, 17], [30, -16, 13]]) { oval(c, x, y + br, r + 1.6, r * 0.8 + 1.6, DARK); } else for (const s of [-1, 1]) { oval(c, s * 14, -5, 13, 7, k.dark); line(c, DARK, 2.2); }
		alienArm(c, 20, arm * 0.8, k.dark, k.dark, 0, 1);
		if (k.spikes) for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.44; path(c, [Math.cos(a - 0.14) * 30, -38 + Math.sin(a - 0.14) * 34, Math.cos(a) * 47, -38 + Math.sin(a) * 50, Math.cos(a + 0.14) * 30, -38 + Math.sin(a + 0.14) * 34]); c.fillStyle = k.spikes; c.fill(); line(c, DARK, 1.8); }
		c.beginPath(); c.moveTo(-26, -7); c.quadraticCurveTo(-39, -40, -24, -62 + br); c.quadraticCurveTo(0, -80 + br, 25, -62 + br); c.quadraticCurveTo(39, -40, 26, -7); c.quadraticCurveTo(0, 2, -26, -7); c.closePath(); c.fillStyle = k.skin; c.fill(); line(c, DARK, 2.6);
		if (k.cloud) for (const [x, y, r] of [[-28, -14, 15], [-8, -9, 17], [14, -10, 17], [30, -16, 13]]) oval(c, x, y + br, r, r * 0.8, "#f0eeff");
		if (k.holes) for (const [x, y, r] of [[-22, -28, 5], [-15, -58, 4], [25, -38, 4], [-24, -44, 3]]) { oval(c, x, y, r, r * 0.8, k.holes); } if (k.bolt) { path(c, [-24, -48, -30, -34, -24, -34, -30, -20, -16, -38, -22, -38, -18, -48]); c.fillStyle = k.bolt; c.fill(); line(c, DARK, 1.5); }
		if (k.hole) { for (let i = 0; i < 3; i++) { c.save(); c.translate(3, -26); c.rotate(-0.25); c.beginPath(); c.ellipse(0, 0, 40 + i * 6, 9 + i * 2, 0, t * 2 + i, t * 2 + i + 4.4); line(c, ["#ff7a3a", "#ffd84a", "#c98aff"][i], 3); c.restore(); } } else { oval(c, 5, -20, 18, 12, k.belly); }
		const n = k.eyes, y = -50 + br; for (let i = 0; i < n; i++) { const x = 5 + (i - (n - 1) / 2) * (n > 2 ? 15 : 18), r = n === 1 ? 13 : n > 2 ? 7 : 8.5; eyeOf(c, x, y - (n === 3 && i === 1 ? 7 : 0), r); if (k.sleepy) { c.save(); c.beginPath(); c.rect(x - r - 2, y - r * 1.4 - 8, r * 2 + 4, r * 1.3 + 8 - open * 5); c.clip(); oval(c, x, y - (i === 1 ? 7 : 0), r + 0.6, r * 1.1 + 0.6, k.dark); c.restore(); } else { path(c, [x - r, y - r * (i === n - 1 && n > 1 ? 0.6 : 1.1), x + r, y - r * (i === n - 1 && n > 1 ? 1.1 : 0.6)], false); line(c, DARK, 4); } if (rage > 1) { c.globalAlpha *= 0.3; oval(c, x, y, r, r, "#ff3a3a"); c.globalAlpha /= 0.3; } }
		if (k.mono) { oval(c, 14, y, 11, 11.5); line(c, "#fff", 2.6); path(c, [22, y + 8, 26, y + 26], false); line(c, "#fff", 1.5); } jaw(5, k.hole ? -30 : -31 + br, 14);
		if (k.scarf) { path(c, [-28, -18, 0, -11, 30, -19], false); line(c, DARK, 12); path(c, [-28, -18, 0, -11, 30, -19], false); line(c, k.scarf, 8); }
		c.save(); c.translate(2, -68 + br);
		if (k.crown) { path(c, [-15, 2, -19, -16, -8, -7, 0, -22, 9, -7, 20, -16, 16, 2]); c.fillStyle = k.crown; c.fill(); line(c, DARK, 2.2); } if (k.hat === "top") { box(c, -12, -27, 25, 27, 3, "#2a2340"); line(c, DARK, 2); c.fillStyle = "#e8323c"; c.fillRect(-11, -9, 23, 5); box(c, -21, -4, 43, 6, 3, "#2a2340"); line(c, DARK, 2); }
		if (k.hat === "night") { c.beginPath(); c.moveTo(-23, 5); c.quadraticCurveTo(-14, -26, 8, -26); c.quadraticCurveTo(32, -22, 36, 6 + br); c.quadraticCurveTo(26, -8, 22, 4); c.quadraticCurveTo(0, -4, -23, 5); c.closePath(); c.fillStyle = "#6f8bff"; c.fill(); line(c, DARK, 2.2); oval(c, 36, 9 + br, 6, 6, "#fff"); line(c, DARK, 1.7); star(c, 0, -13, 5, "#ffe45c"); star(c, 17, -14, 4, "#ffe45c"); } c.restore();
		alienArm(c, -25, arm, k.skin, k.dark, 0, -1);
	}
	c.restore();
}

// Landscapes ------------------------------------------------------------------------------------
const FAR3 = {
	crater(c, col, v, shade) { c.beginPath(); c.moveTo(-60, 4); c.quadraticCurveTo(-44, -34, -30, -38); c.lineTo(28, -38); c.quadraticCurveTo(44, -32, 60, 4); c.fill(); c.beginPath(); c.ellipse(-1, -38, 29, 7, 0, 0, 7); c.fillStyle = shade; c.fill(); if (v > 0.6) { path(c, [24, -36, 24, -84], false); line(c, "#cfd6ff", 3); path(c, [24, -84, 52, -78, 24, -66]); c.fillStyle = "#7fa0ff"; c.fill(); } },
	cheese(c, col, v, shade) { path(c, [-64, 4, -58, -40, 40, -96, 62, -62, 60, 4]); c.fill(); for (const [x, y, r] of [[-30, -22, 9], [2, -46, 12], [34, -30, 9], [30, -68, 8], [-4, -12, 6]]) oval(c, x, y, r, r * 0.9, shade); },
	scrap(c, col, v, shade) { path(c, [-66, 4, -40, -30, -20, -26, 0, -52, 26, -34, 44, -38, 66, 4]); c.fill(); oval(c, -14, -34, 14, 14, col); oval(c, -14, -34, 6, 6, shade); c.fillStyle = col; c.save(); c.translate(26, -30); c.rotate(v - 0.5); c.fillRect(-5, -76, 10, 76); c.fillRect(-5, -78, 54, 9); c.fillRect(42, -72, 3, 28 + v * 20); c.restore(); },
	city(c, col, v, shade) { for (const [x, w, h] of [[-44, 26, 80 + v * 50], [-8, 34, 130 + v * 60], [32, 28, 66 + v * 90]]) { box(c, x - w / 2, -h, w, h + 6, w / 2.4, col); for (let y = -h + 20; y < -8; y += 15) for (const k of [-0.22, 0.12]) if ((Math.floor(y * 7 + x + v * 50) & 3) > 1) { c.fillStyle = "rgba(255,236,150,.75)"; c.fillRect(x + w * k, y, 5, 7); } c.fillStyle = col; } c.fillRect(-10, -150 - v * 60, 3, 30); c.beginPath(); c.ellipse(-8, -84, 38, 6, 0, 0, 7); c.fillStyle = shade; c.fill(); },
	comet(c, col, v, shade) { for (const [x, w, h, a] of [[-26, 18, 74, -0.3], [2, 22, 118 + v * 20, 0], [28, 16, 82, 0.32]]) { c.save(); c.translate(x, 4); c.rotate(a); path(c, [-w / 2, 0, -w / 2, -h * 0.8, 0, -h, w / 2, -h * 0.8, w / 2, 0]); c.fillStyle = col; c.fill(); path(c, [0, 0, 0, -h, w / 2, -h * 0.8, w / 2, 0]); c.fillStyle = "rgba(255,255,255,.22)"; c.fill(); c.restore(); } },
	neon(c, col, v, shade) { const h = 80 + v * 80, n = ["#ff5ad8", "#5affe0", "#ffe45c"][Math.floor(v * 3)]; box(c, -32, -h, 38, h + 6, 3, col); box(c, 4, -h * 0.62, 34, h * 0.62 + 6, 3, col); path(c, [-32, -h, 6, -h], false); line(c, n, 3); path(c, [4, -h * 0.62, 38, -h * 0.62], false); line(c, n, 3); for (let y = -h + 14; y < -10; y += 16) { path(c, [-25, y, -1, y], false); line(c, "rgba(255,255,255,.2)", 2.4); } if (v > 0.45) { c.beginPath(); c.arc(-13, -h - 20, 14, 0, 7); line(c, n, 3.4); path(c, [-18, -h - 26, -5, -h - 20, -18, -h - 13], true); line(c, n, 2.6); } },
	storm(c, col, v) { for (const [x, y, r] of [[-44, -16, 32], [-14, -44, 38], [24, -34, 36], [50, -10, 28], [0, -8, 40]]) oval(c, x, y, r, r * 0.8, col); if (v > 0.5) { path(c, [2, -36, -12, -4, 0, -6, -10, 24, 18, -14, 5, -12, 16, -36]); c.fillStyle = "rgba(255,236,120,.85)"; c.fill(); } },
	dream(c, col, v, shade) { if (v < 0.5) { c.fillRect(-4, -78, 8, 84); const g = ["#ff9ed8", "#fff"]; for (let i = 0; i < 4; i++) oval(c, 0, -92, 30 - i * 8, 30 - i * 8, i % 2 ? "rgba(255,255,255,.5)" : "rgba(255,140,210,.5)"); } else { for (const x of [-24, 24]) c.fillRect(x - 9, -70, 18, 76); c.beginPath(); c.arc(0, -70, 33, Math.PI, 0); c.lineTo(15, -70); c.arc(0, -70, 15, 0, Math.PI, true); c.closePath(); c.fill(); star(c, 0, -70, 11, "rgba(255,255,255,.6)"); } },
	void(c, col, v, shade) { c.save(); c.translate(0, -70 - v * 40); c.rotate(v * 2 - 1); path(c, [-34, 0, -20, -26, 14, -30, 36, -6, 22, 24, -16, 22]); c.fill(); path(c, [14, -30, 36, -6, 22, 24, 6, -4]); c.fillStyle = shade; c.fill(); c.restore(); path(c, [-30, 4, -10, -30, 6, -20, 20, -44, 34, 4]); c.fillStyle = col; c.fill(); },
	sunny(c, col, v, shade) { const h = 84 + v * 50; c.fillRect(-18, -h, 36, h + 6); c.beginPath(); c.moveTo(-24, -h); c.quadraticCurveTo(-30, -h - 34, 0, -h - 52); c.quadraticCurveTo(30, -h - 34, 24, -h); c.closePath(); c.fillStyle = "#ffc94a"; c.fill(); path(c, [0, -h - 52, 0, -h - 68], false); line(c, "#ffe9a8", 3); oval(c, 0, -h - 70, 5, 5, "#fff3b0"); c.fillStyle = col; c.fillRect(20, -h * 0.55, 26, h * 0.55 + 6); path(c, [16, -h * 0.55, 33, -h * 0.55 - 24, 50, -h * 0.55]); c.fillStyle = "#ffc94a"; c.fill(); box(c, -6, -h + 18, 12, 22, 6, shade); },
};
const DECOR3 = {
	crater(c, v, s) { if (v < 0.5) { c.beginPath(); c.ellipse(0, 0, 15, 4, 0, 0, 7); c.fillStyle = "#8a93bd"; c.fill(); line(c, "#fff", 2); } else { path(c, [-8, 1, -6, -9, 1, -14, 8, -7, 9, 1]); c.fillStyle = "#b9c2e4"; c.fill(); if (v > 0.85) { path(c, [0, 0, 0, -30], false); line(c, "#fff", 2.4); path(c, [0, -30, 18 + s, -25, 0, -18]); c.fillStyle = "#2d9bff"; c.fill(); } } },
	cheese(c, v) { if (v < 0.6) { path(c, [-13, 1, -11, -8, 10, -18, 13, 1]); c.fillStyle = "#ffd23a"; c.fill(); line(c, "#b87820", 1.6); oval(c, 4, -8, 2.6, 2.6, "#e0a020"); oval(c, -4, -4, 2, 2, "#e0a020"); } else { oval(c, 0, -5, 6, 5, "#c9d0e0"); for (const k of [-1, 1]) oval(c, 3 + k * 3, -10, 2.6, 2.6, "#c9d0e0"); path(c, [-6, -4, -14, -7], false); line(c, "#ff9ec2", 2); oval(c, 5, -6, 1, 1, INK); } },
	scrap(c, v, s, t) { if (v < 0.4) { c.save(); c.translate(0, -8); c.rotate(t * 0.6 + v); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); c.fillStyle = "#b9c5de"; c.fillRect(-2.6, -12, 5.2, 6); c.restore(); } oval(c, 0, 0, 8, 8, "#b9c5de"); oval(c, 0, 0, 3, 3, "#5a3a34"); c.restore(); } else if (v < 0.75) { box(c, -9, -14, 18, 15, 3, "#8ab0c8"); line(c, DARK, 1.6); path(c, [-5, -14, -5, -18, 1, -18], false); line(c, DARK, 2); box(c, 4, -10, 3, 6, 1, "#2a3358"); } else { path(c, [0, 1, 2, -18, 8, -21], false); line(c, "#8a93a8", 3.4); } },
	city(c, v, s, t) { path(c, [0, 1, 0, -30], false); line(c, "#c9d6ff", 2.6); if (v < 0.5) { oval(c, 0, -32, 9, 9, "rgba(255,240,160,.35)"); oval(c, 0, -32, 4.4, 4.4, "#fff3a0"); } else { box(c, -11, -37, 22, 12, 3, v < 0.75 ? "#ff5a8a" : "#3fae6e"); line(c, DARK, 1.5); path(c, [-6, -31, 6, -31], false); line(c, "#fff", 2.6); } },
	comet(c, v) { path(c, [-9, 1, -5, -15, -2, -6, 2, -26, 6, -9, 10, 1]); c.fillStyle = v < 0.5 ? "#eaffff" : "#a8e4ff"; c.fill(); path(c, [2, -26, 6, -9, 10, 1, 4, 1]); c.fillStyle = "rgba(30,90,170,.25)"; c.fill(); },
	neon(c, v, s, t) { const col = ["#ff5ad8", "#5affe0", "#ffe45c"][Math.floor(v * 3)], b = Math.abs(Math.sin(t * 4 + v * 9)); for (let i = 0; i < 3; i++) { const h = 8 + Math.abs(Math.sin(t * 5 + v * 9 + i * 1.3)) * 16; box(c, -9 + i * 7, -h, 5, h + 1, 1.5, col); } c.globalAlpha *= 0.25 * b; oval(c, 0, -10, 20, 16, col); c.globalAlpha = 1; },
	storm(c, v, s) { oval(c, 0, -3, 13, 6, "#dcd6ff"); oval(c, 6, -7, 7, 6, "#dcd6ff"); if (v > 0.6) { path(c, [-3, -24, -9, -12, -3, -13, -7, -1, 5, -16, -1, -15, 3, -24]); c.fillStyle = "#ffe45c"; c.fill(); line(c, DARK, 1.3); } },
	dream(c, v, s) { if (v < 0.35) { path(c, [0, 1, 0, -20], false); line(c, "#fff", 3); for (let i = 0; i < 3; i++) oval(c, 0, -26, 10 - i * 3, 10 - i * 3, i % 2 ? "#fff" : "#ff7ac8"); } else if (v < 0.7) { oval(c, 0, -5, 12, 6, "#fff"); line(c, "#c894e4", 1.6); } else { path(c, [0, 1, s, -16], false); line(c, "#7ac8a8", 2.4); star(c, s, -20, 7, "#ffe45c"); } },
	void(c, v, s, t) { const y = -14 + Math.sin(t * 1.5 + v * 9) * 4; c.save(); c.translate(0, y); c.rotate(v * 6 + t * 0.2); path(c, [-7, 0, -3, -7, 5, -6, 8, 1, 2, 7, -5, 5]); c.fillStyle = "#5a3a94"; c.fill(); line(c, "#8a5aff", 1.5); c.restore(); },
	sunny(c, v, s, t) { if (v < 0.5) { path(c, [0, 1, s * 0.5, -22], false); line(c, "#3fae6e", 3); for (let i = 0; i < 9; i++) oval(c, s * 0.5 + Math.cos(i * 0.7) * 8, -27 + Math.sin(i * 0.7) * 8, 3.6, 3.6, "#ffd84a"); oval(c, s * 0.5, -27, 5.4, 5.4, "#8f5a2a"); } else { box(c, -8, -9, 16, 10, 2, "#ffc933"); line(c, "#a8641a", 1.5); if (v > 0.75) { box(c, -4, -17, 14, 9, 2, "#ffe27a"); line(c, "#a8641a", 1.5); } } },
};
const spaceSky = {};
// Stars, a planet and now and then a shooting star, in place of the clouds.
function drawSpace(c, w, camX, vw, vh, t) {
	const l = spaceSky[w] || (spaceSky[w] = (() => { const r = rng(w * 71); return Array.from({ length: 70 }, () => [r(), r() * 0.7, 0.6 + r() * 1.5, r() * 6]); })());
	for (const [x, y, s, a] of l) { c.globalAlpha = 0.45 + 0.45 * Math.sin(t * 1.5 + a * 3); oval(c, ((x * vw * 1.2 - camX * 0.015 * s) % (vw + 10) + vw + 10) % (vw + 10), y * vh, s, s, "#fff"); } c.globalAlpha = 1;
	const px = vw * (0.2 + (w % 4) * 0.09) - camX * 0.025, py = vh * (0.17 + (w % 3) * 0.05), r = Math.min(34, vh * 0.075) * (w === 20 ? 1.35 : 1);
	const [a, b] = [["#3f9bff", "#5fd36a"], ["#e8ecff", "#b9c2e4"], 0, ["#ffb35a", "#e08030"], ["#ff8a6a", "#d95a4a"], ["#5affe0", "#2ab0b0"], 0, ["#ffe45c", "#ffb0d8"], ["#6a3ab0", "#ff7a3a"], ["#8fd2ff", "#4a9be0"]][w - 20] || ["#fff", "#ccc"];
	c.save(); c.beginPath(); c.arc(px, py, r, 0, 7); c.fillStyle = a; c.fill(); c.clip(); for (let i = 0; i < 4; i++) oval(c, px - r + i * r * 0.7, py - r * 0.5 + ((i * 7) % 5) * r * 0.25, r * 0.42, r * 0.22, b); oval(c, px + r * 0.5, py + r * 0.4, r * 1.25, r * 1.2, "rgba(10,10,50,.0)"); c.restore();
	if (w === 23 || w === 25) { c.save(); c.translate(px, py); c.rotate(-0.3); c.beginPath(); c.ellipse(0, 0, r * 1.75, r * 0.4, 0, 0.35, 2.8); line(c, "#ffe9c0", 4); c.restore(); }
	const k = (t * 0.11 + w * 0.3) % 1; if (k < 0.09) { const u = k / 0.09, x = vw * (0.9 - u * 0.5), y = vh * (0.05 + u * 0.22); path(c, [x, y, x + 34, y - 15], false); line(c, `rgba(255,255,255,${1 - u})`, 2.4); }
	if (w === 28) { c.save(); c.translate(vw * 0.72 - camX * 0.02, vh * 0.24); c.rotate(-0.3); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, 0, 92 - i * 14, 25 - i * 4, 0, 0, 7); line(c, ["#5a2a8a", "#c04a7a", "#ff8a4a", "#ffe0a0"][i], 7); } oval(c, 0, 0, 32, 32, "#02020a"); c.beginPath(); c.arc(0, 0, 32, 3.3, 6.1); line(c, "#ffe0a0", 3); c.restore(); }
}
// Things that belong to the ground of part 3.
function drawGadgets(c, L, t, seen) {
	for (const b of L.beams) if (seen((b.x0 + b.x1) / 2, 200)) { const w = b.x1 - b.x0, y1 = Math.min(b.y, LAVA + 6); const g = c.createLinearGradient(0, b.top - 30, 0, y1); g.addColorStop(0, "rgba(140,255,230,0)"); g.addColorStop(0.35, "rgba(140,255,230,.32)"); g.addColorStop(1, "rgba(140,255,230,.55)"); c.fillStyle = g; c.fillRect(b.x0, b.top - 30, w, y1 - b.top + 30); for (let i = 0; i < Math.round(w / 16); i++) { const k = (t * 0.8 + i * 0.37) % 1, x = b.x0 + 8 + i * 16, y = y1 - k * (y1 - b.top + 20); path(c, [x - 6, y + 5, x, y, x + 6, y + 5], false); line(c, `rgba(255,255,255,${0.85 * (1 - k)})`, 2.6); } }
	for (const b of L.belts) if (seen((b.x0 + b.x1) / 2, 420)) { box(c, b.x0, b.y - 2, b.x1 - b.x0, 11, 5, "#3a3f55"); line(c, DARK, 1.8); c.save(); c.beginPath(); c.rect(b.x0 + 3, b.y - 2, b.x1 - b.x0 - 6, 11); c.clip(); for (let x = b.x0 - 30 + ((t * 76 * b.dir) % 30 + 30) % 30; x < b.x1; x += 30) { path(c, [x - 5 * b.dir, b.y, x + 4 * b.dir, b.y + 3.5, x - 5 * b.dir, b.y + 7], false); line(c, "#ffc933", 3); } c.restore(); }
	for (const f of L.fences) if (seen(f.x)) { const st = fenceOn(f, t), top = fenceTop(f); for (const [y, k] of [[f.y, -1], [top, 1]]) { box(c, f.x - 11, y + (k < 0 ? -10 : -2), 22, 11, 3, "#6a78a8"); line(c, DARK, 1.8); oval(c, f.x, y + (k < 0 ? -9 : 8), 4, 4, st === 2 ? "#ff3a5a" : st ? "#ffe45c" : "#2a3358"); } if (st) { path(c, [f.x, f.y - 9, f.x, top + 8], false); line(c, st === 2 ? "rgba(255,60,90,.4)" : "rgba(255,228,92,.45)", st === 2 ? 15 : 2); if (st === 2) { path(c, [f.x, f.y - 9, f.x, top + 8], false); line(c, "#ff5a7a", 7); path(c, [f.x, f.y - 9, f.x, top + 8], false); line(c, "#fff", 2.6); } } }
	for (const d of L.ports) for (const [x, y, a, b] of [[d.x, d.y, "#5affe0", "#1d8fd8"], [d.tx, d.ty, "#e0a0ff", "#8a3ad0"]]) if (seen(x)) { box(c, x - 21, y - 5, 42, 6, 3, "#4a5478"); line(c, DARK, 1.8); c.save(); c.translate(x, y - 32); c.globalAlpha = 0.55; c.beginPath(); c.ellipse(0, 0, 15, 27, 0, 0, 7); c.fillStyle = b; c.fill(); c.globalAlpha = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, 15 - i * 4.4, 27 - i * 8, 0, t * 4 + i * 2, t * 4 + i * 2 + 4); line(c, i % 2 ? "#fff" : a, 3); } c.restore(); }
}
function drawShot3(c, s, t) {
	if (s.kind === "zap") { path(c, [s.x - 15, s.y, s.x + 15, s.y], false); line(c, "rgba(255,70,110,.4)", 13); path(c, [s.x - 13, s.y, s.x + 13, s.y], false); line(c, "#ff4a7a", 7); path(c, [s.x - 11, s.y, s.x + 11, s.y], false); line(c, "#fff", 2.6); return true; }
	if (s.kind === "orb2") { oval(c, s.x, s.y, 11, 11, "rgba(216,255,106,.4)"); oval(c, s.x, s.y, 7.5, 7.5, "#a0e03a"); line(c, DARK, 1.6); oval(c, s.x - 2, s.y - 2, 2.6, 2.6, "#fff"); return true; }
	if (s.kind === "rocket") { c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx)); c.save(); c.translate(-9, 0); c.rotate(-1.5708); flameBody(c, 9, 12 + Math.sin(t * 30) * 4, t * 3, FIRE); c.restore(); box(c, -9, -5, 15, 10, 3, "#f4f7ff"); line(c, DARK, 1.6); path(c, [5, -5, 13, 0, 5, 5]); c.fillStyle = "#ff4a4a"; c.fill(); line(c, DARK, 1.5); for (const k of [-1, 1]) { path(c, [-9, k * 4, -13, k * 9, -4, k * 5]); c.fillStyle = "#ff4a4a"; c.fill(); line(c, DARK, 1.2); } oval(c, 0, -0.6, 2.2, 2.2, "#3f9bff"); c.restore(); return true; }
	return false;
}

// Animals and people --------------------------------------------------------------------------------
Object.assign(PET_ART, {
	kluki(c, a, t, s) { feet(c, [-4, 4], -7, "#3fae6e", s); oval(c, 0, -14, 9, 9.5, "#7fe06a"); line(c, INK, 1.6); for (const k of [-1, 0, 1]) { path(c, [k * 4, -21, k * 9, -30 + Math.abs(k) * 2], false); line(c, INK, 2.4); oval(c, k * 9, -32 + Math.abs(k) * 2, 4, 4.2, "#fff"); line(c, INK, 1.3); dot(c, k * 9 + 1, -32 + Math.abs(k) * 2, 1.7); } c.beginPath(); c.arc(2, -13, 4, 0.2, 2.8); line(c, INK, 1.6); oval(c, -3, -9, 3.6, 2.6, "#d8ffc0"); },
	kalb(c, a, t, s) { c.save(); c.scale(0.72, 0.72); drawMount(c, 5, t, a.run ? t * 14 : 0, false); c.restore(); },
	dackel(c, a, t, s) { feet(c, [-12, -7, 8, 13], -7, "#4a5478", s); box(c, -17, -17, 34, 11, 5, "#b9c5de"); line(c, INK, 1.7); for (const x of [-9, 0, 9]) oval(c, x, -11.5, 1.2, 1.2, INK); path(c, [-17, -14, -24, -22 + Math.sin(t * 14) * 5], false); line(c, INK, 2.6); box(c, 12, -30, 15, 13, 4, "#dfe6f5"); line(c, INK, 1.7); box(c, 24, -24, 9, 7, 2.6, "#dfe6f5"); line(c, INK, 1.5); oval(c, 32, -22, 1.8, 1.8, INK); oval(c, 20, -25, 2.6, 2.6, "#5affc0"); line(c, INK, 1.2); box(c, 10, -29, 5, 11, 2.4, "#8a96b8"); line(c, INK, 1.4); },
});
Object.assign(FOLK_ART, {
	ada(c, t) { for (const k of [-1, 1]) { box(c, k * 6 - 5, -9, 10, 10, 3, "#b9c5de"); line(c, INK, 1.7); } box(c, -12, -30, 24, 23, 7, "#f4f7ff"); line(c, INK, 1.9); box(c, -5, -24, 11, 8, 2, "#ff8a2a"); line(c, INK, 1.3); path(c, [-11, -25, -19, -17 + Math.sin(t * 3) * 3], false); line(c, INK, 7); path(c, [-11, -25, -19, -17 + Math.sin(t * 3) * 3], false); line(c, "#f4f7ff", 4); path(c, [11, -25, 19, -34 + Math.sin(t * 4) * 4], false); line(c, INK, 7); path(c, [11, -25, 19, -34 + Math.sin(t * 4) * 4], false); line(c, "#f4f7ff", 4); oval(c, 0, -40, 9, 9.5, "#c98a5a"); line(c, INK, 1.4); c.beginPath(); c.arc(0, -43, 9.4, 3.1, 6.3); c.closePath(); c.fillStyle = "#3a2018"; c.fill(); oval(c, -3, -39, 1.4, 1.8, INK); oval(c, 4, -39, 1.4, 1.8, INK); c.beginPath(); c.arc(0.6, -37, 3.4, 0.3, 2.8); line(c, INK, 1.4); oval(c, 0, -40, 14.5, 14.5, "rgba(190,235,255,.28)"); line(c, INK, 2); const a = t * 1.4; c.save(); c.translate(Math.cos(a) * 27, -30 + Math.sin(a) * 9); c.rotate(a * 2); box(c, -8, -1.6, 8, 3.2, 1, "#dfe6f5"); line(c, INK, 1); box(c, 0, -3, 7, 6, 2, "#e8323c"); line(c, INK, 1.2); c.restore(); },
	piep(c, t) { oval(c, 0, -6, 13, 6.5, "#3a3f55"); line(c, INK, 1.8); box(c, -11, -31, 22, 23, 6, "#ffc933"); line(c, INK, 1.9); box(c, -5, -24, 10, 8, 2, "#2a3358"); path(c, [-4, -20, -1, -20, 0, -23, 1.4, -17, 2.4, -20, 4, -20], false); line(c, "#5affc0", 1.2); for (const k of [-1, 1]) { path(c, [k * 11, -25, k * 19, -21 + Math.sin(t * 3 + k) * 5], false); line(c, INK, 3); oval(c, k * 20, -20 + Math.sin(t * 3 + k) * 5, 3.6, 3.6, "#dfe6f5"); line(c, INK, 1.3); } c.save(); c.translate(0, -31); c.rotate(Math.sin(t * 1.7) * 0.16); box(c, -13, -19, 26, 18, 5, "#ffe27a"); line(c, INK, 1.9); for (const k of [-1, 1]) { oval(c, k * 5.4, -11, 4.6, Math.sin(t * 2.1) > 0.96 ? 0.8 : 4.8, "#fff"); line(c, INK, 1.4); dot(c, k * 5.4 + 1, -11, 1.8); } path(c, [-4, -4, 4, -4], false); line(c, INK, 1.7); path(c, [0, -19, 0, -26], false); line(c, INK, 2); oval(c, 0, -27, 2.8, 2.8, Math.floor(t * 2) % 2 ? "#ff5a5a" : "#5affc0"); line(c, INK, 1.2); c.restore(); },
	zorni(c, t) { c.save(); c.translate(-4, 0); c.scale(0.62, 0.62); drawDemon(c, 9, t, { dir: 1, open: 0.15, arm: 0.35 }); c.restore(); path(c, [-19, -10, 11, -10, 8, -30, -15, -30]); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.6); c.save(); c.translate(17, -36 + Math.sin(t * 2) * 2); path(c, [-5, 0, 5, 0, 0, 15]); c.fillStyle = "#e0a05a"; c.fill(); line(c, INK, 1.5); for (const [x, y, col] of [[-4, -3, "#ff9ec2"], [4, -3, "#8a5a3a"], [0, -10, "#fff3c0"]]) { oval(c, x, y, 5.6, 5.6, col); line(c, INK, 1.3); } c.restore(); },
});
