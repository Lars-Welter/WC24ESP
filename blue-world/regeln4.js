"use strict";
// Blue World, part 4: rules under water. Swimming, air, currents, mines, clams, whirlpools,
// the animals of the deep and the attacks of their bosses.

Object.assign(KIND2, { qualle: [0.9, 32, 34, 3], beisser: [0.8, 32, 22, 3], krabbe: [1.3, 34, 24, 4], kugel: [1.2, 28, 28, 4], aal: [1.2, 54, 18, 5], saege: [1.4, 46, 24, 5], tinte: [1.1, 30, 40, 5], schild: [1.3, 38, 30, 5] });
EXTRAS.push(...SEA_KEYS);
BATTED.push("bub", "spine", "ink");
const SWIMMERS = ["qualle", "beisser", "kugel", "aal", "saege", "tinte", "ghost"];
const GUARDS4 = [["charge", "bubbles"], ["zaps", "swim"], ["thorns", "charge"], ["bubbles", "leap"], ["suck", "thorns"], ["swim", "zaps"], ["pillars", "bubbles"], ["blink", "thorns"], ["ink", "swim"]];

const wet = () => !!(G.L.sea && !G.room); // cellars and secret rooms are dry
const SWIM = { fall: 118, down: 260, rise: -185, kick: -225, grav: 430, top: 78 };
const swimK = () => (G.ride === 7 ? 1.28 : G.ride ? 1.06 : 1) * (wears(12) ? 1.22 : 1) * (G.pow.wings > 0 ? 1.25 : 1);
const flowAt = (x, y) => { for (const f of G.L.flows) if (x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1) return f; return null; };

// The water is calm right in front of a door, or nobody could ever stand there long enough.
const calmAt = (p) => { const F = G.L.life, by = (d) => d && Math.abs(d.x - p.x) < 44 && p.y > d.y - 40 && p.y < d.y + 8; return !!F && (by(F.gate) || F.doors.some((d) => d.st === 1 && by(d))); };
// Lars pushes himself through the water: hold jump to rise, let go to sink, down to dive.
function swim(p, dt, want) {
	const k = swimK(), calm = calmAt(p), f = p.y > SWIM.top && !calm ? flowAt(p.x, p.y - 18) : null, slow = p.ground ? 1400 : 760;
	const goal = want * RUN * 0.88 * k * (wears(1) ? 1.12 : 1) + (f ? f.fx : 0);
	p.vx += clamp(goal - p.vx, -slow * dt, slow * dt);
	if (inp.jumpBuf > 0) { p.vy = Math.min(p.vy, SWIM.kick * k); inp.jumpBuf = 0; p.ground = false; p.on = null; sfx.swim(); for (let i = 0; i < 3; i++) bubbles(p.x - p.dir * 8, p.y - 6, 1); }
	p.cut = false; p.air = 1;
	const aim = (inp.jump ? SWIM.rise * k : inp.down ? SWIM.down * k : SWIM.fall) + (f ? f.fy : 0), pull = (inp.jump ? 900 : SWIM.grav) * (f && f.fy ? 1.5 : 1);
	p.vy += clamp(aim - p.vy, -pull * dt, pull * dt);
	if (!calm) for (const w of G.L.whirls) { const dx = w.x - p.x, dy = w.y - (p.y - 18), d = Math.hypot(dx, dy); if (d < w.r && d > 4) { const v = (105 + 90 * (1 - d / w.r)) * dt; p.x += (dx / d) * v * 0.9; if (!p.ground || dy < 0) p.y += (dy / d) * v; } }
}
function bubbles(x, y, n = 1) { for (let i = 0; i < n && G.parts.length < 200; i++) G.parts.push({ x: x + (Math.random() - 0.5) * 12, y: y - Math.random() * 8, vx: (Math.random() - 0.5) * 24, vy: -40 - Math.random() * 40, t: 0.7 + Math.random() * 0.7, r: 1.6 + Math.random() * 3, col: "#e4fbff", bub: true }); }

// Air for about half a minute. Vents, flags and dry rooms fill it up again.
const airSec = () => (wears(11) ? 44 : 25) * (save.mode ? 1 : 1.6) * (palIs("gold") ? 1.5 : 1);
function stepAir(dt) {
	const p = G.p, was = G.air === undefined ? 1 : G.air;
	if (!wet()) { G.air = Math.min(1, was + dt * 0.9); return; }
	const v = G.L.vents.find((q) => Math.abs(q.x - p.x) < 38 && p.y > q.y - 190);
	G.air = v ? Math.min(1, was + dt * 0.75) : Math.max(0, was - dt / airSec());
	if (v && was < 0.97 && G.t > (G.airSnd || 0)) { G.airSnd = G.t + 0.28; sfx.blub(); }
	if (v) v.on = G.t + 0.3;
	if (G.air < 0.3 && was >= 0.3) { say(p.x, p.y - 62, call("air"), "#fff"); sfx.hurt(); }
	if (Math.random() < dt * (G.air < 0.3 ? 5 : 1.6)) bubbles(p.x + p.dir * 6, p.y - 38 - (G.ride ? SEAT[G.ride] : 0));
	G.choke = G.air > 0 ? 1.2 : (G.choke === undefined ? 1.2 : G.choke) - dt;
	if (G.choke > 0) return;
	G.choke = 1.9; G.hurts = (G.hurts || 0) + 1; p.hp -= 1; G.shake = 0.12; sfx.hurt(); bubbles(p.x, p.y - 30, 8);
	if (p.hp <= 0) { p.hp = 0; G.dead = 1.1; G.deaths++; sfx.boom(); puff(p.x, p.y - 20, "#7fd0ff", 24, 200); }
}
const mineY = (m, t) => m.y + Math.sin(t * m.sp + m.off) * m.amp;
// Clams: 0 open, 1 trembling, 2 snapping, 3 shut
const clamAt = (c, t) => { const k = (t + c.off) % 3.4; return k < 1.7 ? 0 : k < 2.2 ? 1 : k < 2.45 ? 2 : 3; };
const blast = (m, mine) => { m.gone = true; boom(m.x, mineY(m, G.t), 68, power(save.eq) * 8, mine); };
function stepSea(dt, slim) {
	stepAir(dt);
	if (!wet()) return;
	const { L, p } = G, t = G.t, k = WEAPONS[save.eq];
	for (const m of L.mines) {
		if (m.gone || Math.abs(m.x - p.x) > 460) continue;
		const y = mineY(m, t);
		if (Math.hypot(m.x - p.x, y - (p.y - 20)) < 32) { m.gone = true; boom(m.x, y, 74); continue; }
		if (p.atk >= 0 && k.reach && hitBox({ x: p.x + p.dir * (k.reach / 2 + 2), y: p.y + 6, w: k.reach + 8, h: 58 }, { x: m.x, y: y + 13, w: 26, h: 26 })) { blast(m, true); continue; }
		for (const s of G.shots) if (s.mine && s.t > 0 && Math.hypot(s.x - m.x, s.y - y) < 24) { s.t = 0; blast(m, true); break; }
	}
	for (const c of L.clams) {
		const st = clamAt(c, t), on = Math.abs(c.x - p.x) < 24 && p.y > c.y - 26;
		if (st < 2 && c.full && on) { c.full = false; spill(c.x, c.y - 6, 5 + Math.floor(L.w / 8)); say(c.x, c.y - 44, "Perle!", "#fff"); sfx.chest(); }
		if (st === 2 && on) hurt(c.x);
		if (st === 2 && !c.snap && Math.abs(c.x - p.x) < 380) { c.snap = true; sfx.stomp(); } if (st === 0) c.snap = false;
	}
	for (const w of L.whirls) if (Math.hypot(w.x - p.x, w.y - (p.y - 18)) < 19) { hurt(w.x + p.dir); p.vy = w.y > p.y - 18 ? -330 : 260; p.vx = p.dir * -260; }
	if (G.inked > 0) G.inked -= dt;
}

// Who must not be jumped on: needles, stone and electricity.
const spiky = (e) => e.type === "rock" || e.type === "golem" || e.type === "qualle" || (e.type === "kugel" && e.big > 0) || (e.type === "aal" && e.st === "on");
const bounceUp = (jump) => (wet() ? (jump ? -290 : -215) : jump ? -JUMP : -360);

// Swimmers get their height from their number, so a level looks the same every time.
function placeSwimmer(e, i) {
	if (!SWIMMERS.includes(e.type) || !G.L.sea) return;
	const roof = Math.max(roofY(e.x) + e.h + 14, 70), up = e.minion ? 70 : 34 + ((i * 53) % 118);
	e.y0 = Math.max(roof, e.y0 - up); e.y = e.y0; e.floor = groundY(e.x);
}
function swimTo(e, x, y, v, dt) {
	const dx = x - e.x, dy = y - e.y, d = Math.max(1, Math.hypot(dx, dy));
	return swimBy(e, (dx / d) * Math.min(v, d * 4) * dt, (dy / d) * Math.min(v, d * 4) * dt);
}
// A step through the water. Rock, ceilings and the borders of halls and arenas stop it.
function swimBy(e, dx, dy) {
	const half = e.w * 0.4; let nx = e.x + dx, ok = true;
	if (e.lim) nx = clamp(nx, e.lim[0] + half + 8, e.lim[1] - half - 8); else if (e.minion) nx = clamp(nx, G.L.arena.x0 + half + 8, G.L.arena.x1 - half - 8); else nx = clamp(nx, e.x0 - 250, e.x0 + 250);
	const s = Math.sign(dx) || 1, front = nx + s * half; if (groundY(front) < e.y - 6 || roofY(front) > e.y - e.h || Math.abs(nx - e.x - dx) > 0.01) { nx = e.x; ok = false; }
	e.x = nx; const lo = Math.min(groundY(nx), LAVA) - 8, hi = Math.max(roofY(nx) + e.h + 4, 60); e.y = clamp(e.y + dy, Math.min(hi, lo), lo);
	return ok;
}
const seaShot = (kind, x, y, vx, vy, more) => G.shots.push({ x, y, w: 16, h: 16, vx, vy, kind, t: 3.2, ...more });
Object.assign(FOE_STEP, {
	qualle(e, dt, m) {
		const u = (e.t * 0.8 + e.id) % 1.6; e.squeeze = u < 0.45 ? u / 0.45 : Math.max(0, 1 - (u - 0.45) / 0.8);
		const top = Math.max(roofY(e.x) + e.h + 6, e.y0 - 46), low = Math.min(e.y0 + 40, groundY(e.x) - 10);
		e.y = (top + low) / 2 + Math.sin(e.t * 1.25 + e.id) * Math.max(8, (low - top) / 2);
		if (m.dist < 260) swimBy(e, clamp(m.dx, -1, 1) * 34 * dt, 0);
	},
	beisser(e, dt, m) {
		if (e.st === "tele") { e.warn = true; if (e.t > 0.42) { const d = Math.max(1, Math.hypot(m.dx, m.dy - 10)); e.vx = (m.dx / d) * 345; e.vy = ((m.dy - 10) / d) * 345; e.st = "dash"; e.t = 0; sfx.swing(); } return; }
		e.warn = false;
		if (e.st === "dash") { if (!swimBy(e, e.vx * dt, e.vy * dt) || e.t > 0.62) { e.st = "rest"; e.t = 0; } return; }
		if (e.st === "rest") { if (e.t > 0.85) { e.st = ""; e.t = 0; } return; }
		if (!swimBy(e, e.dir * 58 * dt, Math.sin(e.t * 3 + e.id) * 16 * dt)) e.dir *= -1;
		if (m.dist < 250 && e.t > 0.5 && groundY(G.p.x) > e.y - 40) { e.dir = Math.sign(m.dx) || 1; e.st = "tele"; e.t = 0; }
	},
	kugel(e, dt, m) {
		if (e.big > 0) { e.big -= dt; if (e.big < 1.35 && !e.shot) { e.shot = true; const n = G.L.w > 35 ? 8 : 6; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.3; seaShot("spine", e.x + Math.cos(a) * 14, e.y - e.h / 2 + Math.sin(a) * 14, Math.cos(a) * 190, Math.sin(a) * 190, { w: 12, h: 12, t: 1.4 }); } sfx.swing(); } if (e.big <= 0) { e.t = 0; e.w = 28; e.h = 28; } return; }
		e.warn = m.dist < 160 && e.t > 1; if (e.warn && e.t > 1.45) { e.big = 1.7; e.shot = false; e.w = 44; e.h = 44; sfx.boing(); return; }
		if (!e.warn && e.t > 1.1) e.t = 1.05; e.dir = Math.sign(m.dx) || 1;
		swimBy(e, Math.cos(G.t * 0.7 + e.id) * 26 * dt, Math.sin(G.t * 1.6 + e.id) * 20 * dt);
	},
	aal(e, dt, m) {
		const k = e.t % 3.1; e.st = k > 2.2 ? "on" : ""; e.warn = k > 1.65 && k <= 2.2;
		if (!swimBy(e, e.dir * (e.st ? 30 : 92) * dt, Math.sin(e.t * 2.4) * 34 * dt)) e.dir *= -1;
		if (e.st && Math.hypot(m.dx, m.dy - 12) < 58) hurt(e.x);
		if (e.st && !e.buzz) { e.buzz = true; if (m.dist < 420) sfx.zap(); } if (!e.st) e.buzz = false;
	},
	saege(e, dt, m) {
		if (e.st === "tele") { e.warn = true; if (e.t > 0.55) { e.st = "dash"; e.t = 0; sfx.swing(); } return; }
		e.warn = false;
		if (e.st === "dash") { if (!swimBy(e, e.dir * 440 * dt, 0) || e.t > 0.62) { e.st = "rest"; e.t = 0; } return; }
		if (e.st === "rest") { if (e.t > 1) { e.st = ""; e.t = 0; } return; }
		if (m.dist < 340) { e.dir = Math.sign(m.dx) || 1; swimBy(e, -e.dir * (Math.abs(m.dx) < 120 ? 60 : -30) * dt, clamp(m.dy - 6, -1, 1) * 74 * dt); if (e.t > 0.7 && Math.abs(m.dy - 6) < 22 && Math.abs(m.dx) > 70) { e.st = "tele"; e.t = 0; } } else if (!swimBy(e, e.dir * 60 * dt, 0)) e.dir *= -1;
	},
	tinte(e, dt, m) {
		const wait = 2.6; e.dir = Math.sign(m.dx) || 1; e.warn = e.t > wait - 0.6;
		if (m.dist < 380) swimTo(e, G.p.x - e.dir * 190, G.p.y - 40, 62, dt); else swimBy(e, 0, Math.sin(G.t * 1.5 + e.id) * 20 * dt);
		if (e.t > wait) { e.t = 0; if (m.dist < 430) { seaShot("ink", e.x + e.dir * 12, e.y - 12, e.dir * 110, -30, { t: 3 }); sfx.orb(); } }
	},
	krabbe(e, dt, m) { e.warn = m.dist < 120 && m.level; if (m.dist < 290 && Math.abs(m.dx) > 20 && m.level && e.t > 0.4) { e.t = 0; e.dir = Math.sign(m.dx); } m.walk(m.dist < 290 && m.level ? 108 : 46); },
	schild(e, dt, m) { if (e.shut > 0) { e.shut -= dt; return; } if (m.dist < 300 && e.t > 0.8 && m.level) { e.t = 0; e.dir = Math.sign(m.dx) || 1; } m.walk(46); },
});
// A knock on the shell: it shuts for a moment.
function shellHit(e, dmg, x) {
	if (e.type !== "schild" || G.pow.freeze > 0) return dmg;
	if (e.shut > 0) { puff(x, e.y - 20, "#d8f0ff", 4, 90); return dmg * 0.25; }
	e.shut = 0.75; return dmg;
}

// Shots under water. Returns true if the shot is used up.
function stepShot4(s, dt) {
	const p = G.p, dx = p.x - s.x, dy = p.y - 20 - s.y, d = Math.max(1, Math.hypot(dx, dy));
	if (s.kind === "ink") { s.vx += ((dx / d) * 150 - s.vx) * dt * 1.7; s.vy += ((dy / d) * 150 - s.vy) * dt * 1.7; if (d < 24 && !(p.inv > 0)) G.inked = 2.4; }
	else if (s.kind === "bub") { s.vx += clamp(dx, -40, 40) * dt * 1.5; s.vy += clamp(dy, -40, 40) * dt * 1.5; s.x += Math.sin(s.age * 5 + s.w) * 14 * dt; }
	else if (s.kind === "bubble") { s.vy += Math.sin((s.age || 0) * 14) * 120 * dt; }
}

// Attacks -----------------------------------------------------------------------------------

function startAttack4(b, rage, rest) {
	const A = G.L.arena, p = G.p, more = b.big ? 1 : 0;
	switch (b.act) {
		case "swim": b.st = "swim"; b.leg = 0; b.t = 1.7 + rage * 0.35 + more * 0.3; sfx.orb(); return true;
		case "bubbles": case "ink": b.st = b.act; b.n = (b.act === "ink" ? 2 : 5) + more + rage; b.t = 0; return true;
		case "pinch": b.st = "pinch"; b.n = 2 + rage; b.leg = 0; b.t = 0.1; return true;
		case "thorns": b.st = "thorns"; b.n = 1 + rage + more; b.t = 0.15; return true;
		case "arms": for (let i = 0; i < 3 + rage; i++) G.haz.push({ arm: true, x: clamp(p.x + [0, -96, 96, -190, 190][i], A.x0 + 20, A.x1 - 20), y: A.y, t: -0.95 - i * 0.12 }); rest(2); return true;
	}
	return false;
}
function stepBoss4(b, dt, rage, face, rest) {
	const p = G.p, A = G.L.arena, mid = b.y - b.h * 0.5, lo = A.x0 + b.w / 2, hi = A.x1 - b.w / 2;
	if (b.st !== "swim" && b.st !== "leap" && b.st !== "dive" && b.y < A.y) b.y = Math.min(A.y, b.y + 260 * dt);
	switch (b.st) {
		case "swim": {
			face(); const v = 172 + rage * 30, x = clamp(p.x, lo, hi), y = clamp(p.y + b.h * 0.35, 150 + b.h * 0.4, A.y); b.arm = 0.6;
			b.x += clamp(x - b.x, -v * dt, v * dt); b.y += clamp(y - b.y, -v * 0.8 * dt, v * 0.8 * dt); if (Math.random() < dt * 26) bubbles(b.x, b.y - 10);
			if (b.t <= 0) rest(1.8); break;
		}
		case "bubbles": face(); b.open = 1; if (b.t <= 0) { const a = -1.57 + b.dir * (0.25 + ((b.n * 0.62) % 1.5)), big = b.n % 3 === 0; seaShot("bub", b.x + b.dir * b.w * 0.3, b.y - b.h * 0.75, Math.cos(a) * 165, Math.sin(a) * 120, { w: big ? 30 : 20, h: big ? 30 : 20, t: 4 }); sfx.blub(); b.t = 0.26; if (--b.n <= 0) rest(1.8); } break;
		case "ink": face(); b.open = 1; if (b.t <= 0) { seaShot("ink", b.x + b.dir * b.w * 0.4, mid, b.dir * 190, (b.n % 2 ? -110 : 40), { w: 20, h: 20, t: 3.4 }); sfx.orb(); b.t = 0.5; if (--b.n <= 0) rest(1.9); } break;
		case "pinch":
			if (b.leg === 0) { face(); b.arm = 1; if (b.t <= 0) { b.leg = 1; b.t = 0.32; sfx.swing(); } }
			else { b.x += b.dir * (420 + rage * 40) * dt; if (b.t <= 0 || b.x <= lo || b.x >= hi) { sfx.stomp(); b.leg = 0; b.t = 0.42 - rage * 0.06; if (--b.n <= 0) rest(1.5); } }
			break;
		case "thorns": b.arm = 1; if (b.t <= 0) { const n = 10; for (let i = 0; i < n; i++) { const a = ((i + (b.n % 2) * 0.5) / n) * 6.283; seaShot("spine", b.x + Math.cos(a) * b.w * 0.4, mid + Math.sin(a) * b.h * 0.35, Math.cos(a) * 205, Math.sin(a) * 205, { w: 13, h: 13, t: 2.2 }); } sfx.swing(); G.shake = 0.12; b.t = 0.85; if (--b.n <= 0) rest(1.8); } break;
	}
}
const armUp = (h) => 205 * Math.min(1, Math.max(0, h.t) * 7) * (h.t > 0.6 ? Math.max(0, 1 - (h.t - 0.6) / 0.15) : 1);

// Sounds of the sea, made of the same plain waves as the others.
Object.assign(CALLS, { air: ["Luft!", "Blubb! Luft!", "Mir wird blau", "Wo sind die Blasen?", "Einmal Luft, bitte!", "Ich brauche Luft!"] });
