"use strict";
// Blue World, part 3: rules in space. Beams, lasers, belts, teleporters and new monsters.

Object.assign(KIND2, { robo: [1.5, 28, 38, 4], ufo: [1, 36, 22, 3], blob: [1.3, 30, 24, 3], turret: [1.6, 30, 34, 5], wheel: [1.4, 32, 32, 4], stern: [0.9, 26, 26, 3], bandit: [1.1, 24, 36, 5] });
// Shots that Lars can hit out of the air.
const BATTED = ["fire", "orb", "arrow", "blade", "zap", "rocket"];

// A beam lifts whoever is in it. Called while Lars (or Lotte) moves.
function ride(p, dt) {
	for (const b of G.L.beams) if (p.x > b.x0 && p.x < b.x1 && p.y > b.top && p.y < b.y + 8) {
		p.vy = Math.max(-250, Math.min(p.vy, 330) - (GRAV * gravity() + 2600) * dt); p.ground = false; p.on = null; p.cut = false;
	}
}
// Laser fences: 0 off, 1 about to start, 2 on.
const fenceOn = (f, t) => { const k = (t + f.off) % 2.7; return k < 1.3 ? 0 : k < 1.75 ? 1 : 2; };
const fenceTop = (f) => Math.max(f.y - 5.4 * T, roofY(f.x));
function stepSpace(dt, slim) {
	if (G.L.sea) { stepSea(dt, slim); if (G.dead) return; }
	const { L, p } = G, q = G.q;
	for (const f of L.fences) if (fenceOn(f, G.t) === 2 && Math.abs(f.x - p.x) < 13 && p.y > fenceTop(f) && p.y - 34 < f.y) hurt(f.x);
	for (const b of L.belts) for (const o of [p, q]) if (o && o.ground && !o.on && o.x > b.x0 && o.x < b.x1 && Math.abs(o.y - b.y) < 4) o.x += b.dir * 76 * dt;
	for (const d of L.ports) for (const o of [p, q]) if (o && !(G.room) && Math.abs(o.x - d.x) < 15 && Math.abs(o.y - d.y) < 26) {
		puff(o.x, o.y - 24, "#8ff0ff", 20, 220); Object.assign(o, { x: d.tx, y: d.ty, vy: 0, inv: Math.max(o.inv, 0.6), ground: true, on: null }); puff(o.x, o.y - 24, "#c9a0ff", 20, 220); sfx.orb(); if (o === p) { G.safe = { x: d.tx, y: d.ty }; G.trail = []; }
	}
	// clothes of part 3
	if (wears(10) && p.hp > 0 && p.hp < maxHp() && (G.warm = (G.warm || 0) + dt) > 10) { G.warm = 0; p.hp++; puff(p.x, p.y - 24, "#ffe45c", 10); }
}
// A disco star hits three times as hard with every fifth blow.
const luckyHit = () => (wears(9) && (G.beat5 = (G.beat5 || 0) + 1) % 5 === 0 ? 3 : 1);
// A blob falls into two small ones.
function foeGone(e) {
	if (e.type !== "blob" || e.small) return;
	for (const s of [-1, 1]) {
		const k = { type: "blob", x: e.x + s * 12, y: e.base || e.y, small: true, minion: e.minion, lim: e.lim }; initEnemy(k, G.L.enemies.length);
		Object.assign(k, { hp: k.hp * 0.35, max: k.max * 0.35, w: 20, h: 16, dir: s, drop: 1, x0: e.x, t: 0 }); G.L.enemies.push(k);
		for (const h of G.L.halls) if (h.list.includes(e)) h.list.push(k);
	}
}

const hopper = (vy, vx, wait) => (e, dt, m) => {
	if (e.ground) { if (e.t > wait) { e.t = 0; if (m.dist < 320) e.dir = Math.sign(m.dx) || 1; e.vy = vy; e.ground = false; e.base = e.y; } return; }
	e.vy += 1100 * gravity() * dt; e.y += e.vy * dt;
	if (m.stands(e.x + e.dir * (vx * dt + 6))) e.x += e.dir * vx * dt; else e.dir *= -1;
	if (e.y >= e.base) { e.y = e.base; e.ground = true; e.t = 0; }
};
Object.assign(FOE_STEP, {
	blob: hopper(-300, 92, 0.5),
	robo(e, dt, m) {
		const wait = 2.3; e.warn = e.t > wait - 0.5;
		if (e.t > wait) { e.t = 0; if (Math.abs(m.dx) < 430) { G.shots.push({ x: e.x + e.dir * 18, y: e.y - 21, w: 28, h: 10, vx: e.dir * 270, vy: 0, kind: "zap", t: 2.2 }); sfx.orb(); } }
		if (e.warn) { e.dir = Math.sign(m.dx) || 1; return; }
		m.walk(40);
	},
	ufo(e, dt, m) {
		const near = Math.abs(m.dx) < 330; e.warn = e.t > 1.5;
		let x = e.x + (near ? clamp(m.dx, -1, 1) * 62 : Math.cos(e.t * 1.1 + e.id) * 34) * dt; if (e.lim) x = clamp(x, e.lim[0] + 20, e.lim[1] - 20); if (e.minion) x = clamp(x, G.L.arena.x0 + 20, G.L.arena.x1 - 20);
		if (Math.abs(x - e.x0) < 260) e.x = x;
		e.y = e.y0 + Math.sin(e.t * 2.4 + e.id) * 7;
		if (e.t > 2 && Math.abs(m.dx) < 46) { e.t = 0; G.shots.push({ x: e.x, y: e.y + 6, w: 16, h: 16, vx: 0, vy: 60, grav: 420, kind: "orb2", t: 2 }); sfx.swing(); } else if (e.t > 2) e.t = 2;
	},
	turret(e, dt, m) {
		e.dir = Math.sign(m.dx) || 1; e.warn = e.t > 2.6;
		if (e.t > 3.2 && Math.abs(m.dx) < 420) { e.t = 0; G.shots.push({ x: e.x, y: e.y - 40, w: 18, h: 14, vx: e.dir * 50, vy: -170, kind: "rocket", t: 2.9 }); sfx.swing(); }
	},
	wheel(e, dt, m) { if (e.st === "spin") { e.warn = true; if (e.t > 0.5) { e.st = "roll"; e.t = 0; } return; } e.warn = false; if (e.st === "roll") { m.walk(185); if (e.t > 1.5) { e.st = ""; e.t = 0; } return; } m.walk(44); if (e.t > 1 && m.dist < 330) { e.dir = Math.sign(m.dx) || 1; e.st = "spin"; e.t = 0; } },
	stern(e) { const a = e.t * 1.25 + e.id; let x = e.x0 + Math.sin(a) * 84; if (e.lim) x = clamp(x, e.lim[0] + 16, e.lim[1] - 16); e.x = x; e.y = e.y0 - 6 + Math.sin(a * 2) * 34; },
	bandit(e, dt, m) {
		if (e.ground) { if (m.dist < 330 && Math.abs(m.dx) > 20 && m.level) e.dir = Math.sign(m.dx); m.walk(m.dist < 330 ? 102 : 46); if (e.t > 1.5 && Math.abs(m.dx) < 170 && m.level) { e.t = 0; e.vy = -390; e.ground = false; e.base = e.y; } return; }
		e.vy += 1200 * gravity() * dt; e.y += e.vy * dt; if (m.stands(e.x + e.dir * 8)) e.x += e.dir * 150 * dt; if (e.y >= e.base) { e.y = e.base; e.ground = true; e.t = 0; }
	},
});
const GUARDS3 = [["charge", "quake"], ["zaps", "leap"], ["rockets", "charge"], ["laser", "leap"], ["suck", "blades"], ["dive", "zaps"], ["pillars", "rockets"], ["blink", "volley"], ["quake", "zaps"]];
