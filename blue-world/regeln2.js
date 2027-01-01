"use strict";
// Blue World, part 2: rules for ceilings, traps, power-ups, mounts, clothes, the new
// monsters and the new attacks of the bosses. spiel.js calls these functions.

// hit points (times the normal ones), width, height, coins
const KIND2 = {
	imp: [0.7, 22, 26, 2], shield: [1.6, 30, 40, 4], lancer: [1.5, 28, 40, 4], archer: [1.1, 26, 38, 3], bat: [0.6, 28, 20, 2], spider: [1, 28, 24, 3], mage: [1.2, 28, 42, 4],
	beetle: [0.9, 28, 22, 3], worm: [1.4, 26, 44, 3], golem: [3.6, 48, 54, 8], wisp: [0.7, 24, 24, 2], mimic: [1.8, 32, 28, 8], gargoyle: [1.3, 30, 36, 4],
};
const GUARDS2 = [["charge", "quake"], ["blades", "leap"], ["orbs", "charge"], ["laser", "leap"], ["volley", "blades"], ["dive", "charge"], ["pillars", "orbs"], ["blink", "volley"]];
const EXTRAS = ["items", "chests", "axes", "stamps", "drips", "bars", "darts", "rolls", "halls", "doors", "fences", "belts", "beams", "ports"];

const wears = (i) => save.wear === i;
const runSpeed = () => RUN * (wears(1) ? 1.12 : 1) * (G.ride === 3 ? 1.3 : G.ride === 6 ? 1.18 : 1);
const jumpSpeed = () => JUMP * (wears(3) || G.bunny > 0 ? 1.07 : 1) * (G.ride === 1 ? 1.14 : G.ride === 5 ? 1.18 : 1);
const strength = () => (G.pow.fury > 0 ? 2 : 1) * (G.pow.giant > 0 ? 1.5 : 1);
const roofY = (x) => { if (G.room) return G.room.top; const r = G.L.roof, v = r && r[Math.floor(x / T)]; return v > 0 ? v * T : -1e9; };
const freshPower = () => ({ star: 0, fury: 0, wings: 0, giant: 0, shield: 0, freeze: 0 });

// Mounts from weak to strong, as in the shop. The seahorse is the best one under water and of little use on land.
const mountRank = (r) => (r === 7 ? (G.L.sea ? 9 : 0.5) : r || 0);
// A bubble with a mount that is no better than the one Lars rides turns into a shield, or into gold if he has a full shield.
const giftOf = (type) => { const r = RIDES.indexOf(type); return r > 0 && G.ride && mountRank(r) <= mountRank(G.ride) ? (G.pow.shield > 1 ? "gold" : "shield") : type; };
function takePower(type) {
	type = giftOf(type);
	const [name, sec] = POWERS[type], p = G.p, ride = RIDES.indexOf(type);
	if (ride > 0) { G.ride = ride; if (mountRank(ride) >= mountRank(save.mount)) G.rideWait = 0; } // his own better one is still on its way
	else if (type === "gold") spill(p.x, p.y - 30, 14);
	else if (type === "shield") G.pow.shield = 2;
	else G.pow[type] = sec * (wears(5) ? 2 : 1);
	say(p.x, p.y - 62, name, "#fff3a0"); sfx.power(); puff(p.x, p.y - 24, "#fff3a0", 16, 170);
}
// What stands between Lars and a hit. Returns null if the hit goes through.
function guarded(from) {
	const p = G.p, w = G.pow;
	if (w.star > 0 || w.giant > 0) return false;
	const save1 = () => { p.inv = 1.3; G.shake = 0.15; p.vx = (p.x < from ? -1 : 1) * 160; p.vy = -180; p.ground = false; p.on = null; sfx.hit(); return true; };
	if (w.shield > 0) { w.shield--; say(p.x, p.y - 56, w.shield ? "Schild hält" : "Schild zerbrochen", "#8ff0ff"); puff(p.x, p.y - 24, "#8ff0ff", 14); return save1(); }
	if (G.ride) { G.flee = { kind: G.ride, x: p.x, y: p.y, dir: p.dir, vy: -260, t: 2 }; G.ride = 0; G.rideWait = save.mount ? (G.rideWait > 0 ? G.rideWait : 20) : 0; say(p.x, p.y - 56, "Reittier weg!", "#ffb3d1"); return save1(); }
	return null;
}
// Jumps in the air: wings as often as you like, a ninja once.
function airJump() {
	const p = G.p;
	if (inp.jumpBuf <= 0 || p.ground || p.coyote > 0) return;
	if (G.pow.wings > 0) p.vy = p.y > -4 * T ? -430 : 60;
	else if (wears(6) && p.air > 0) { p.air--; p.vy = -JUMP * 0.92; }
	else return;
	p.cut = false; inp.jumpBuf = 0; sfx.jump(); puff(p.x, p.y, "#e8f8ff", 6, 80);
}
// Gates and ceilings for a step to nx.
function blocked(nx, half) {
	const p = G.p;
	for (const h of G.L.halls) if (h.up < 0.7 && p.x < h.x1 && nx > h.x1 - 22 - half) { nx = h.x1 - 22 - half; if (p.vx > 0) p.vx = 0; }
	for (const s of [-1, 1]) {
		const y = roofY(nx + s * half), d = y - (p.y - p.h);
		if (d <= 1) continue;
		if (d < 22) { p.y = y + p.h + 0.5; p.vy = Math.max(0, p.vy); continue; }
		const c = Math.floor((nx + s * half) / T);
		nx = s > 0 ? c * T - half - 0.01 : (c + 1) * T + half + 0.01;
		if (p.vx * s > 0) p.vx = 0;
	}
	return nx;
}
function headroom(half) {
	const p = G.p, y = Math.max(roofY(p.x - half + 1), roofY(p.x + half - 1));
	if (p.y - p.h < y) { p.y = y + p.h; if (p.vy < 0) { p.vy = 0; p.cut = false; } }
}

function boom(x, y, r, dmg, mine) {
	sfx.boom(); G.shake = Math.max(G.shake, 0.2); puff(x, y, mine ? "#bff0ff" : "#ffb02e", 26, 260); puff(x, y, "#fff", 10, 160);
	if (mine) for (const e of targets()) { if (e.hp > 0 && Math.hypot(e.x - x, e.y - e.h / 2 - y) < r + e.w / 2) strike(e, dmg, e.x); }
	else if (Math.hypot(G.p.x - x, G.p.y - 20 - y) < r) hurt(x);
}

// Everything that is not a monster.
function stepExtras(dt) {
	const { L, p, pow } = G, t = G.t, slim = { x: p.x, y: p.y - 3, w: 14, h: 32 };
	for (const k of ["star", "fury", "wings", "giant", "freeze"]) if (pow[k] > 0 && (pow[k] -= dt) <= 0) pow[k] = 0;
	if (G.flee) { const f = G.flee; f.t -= dt; f.vy += 700 * dt; f.y = Math.min(f.y + f.vy * dt, groundY(f.x)); f.x += f.dir * 300 * dt; if (f.t <= 0) G.flee = null; }
	if (G.rideWait > 0 && (G.rideWait -= dt) <= 0 && mountRank(save.mount) > mountRank(G.ride)) { G.ride = save.mount; puff(p.x, p.y - 10, "#fff", 12); sfx.power(); }
	L.items = L.items.filter((i) => { if (Math.abs(i.x - p.x) > 30 || Math.abs(i.y - p.y + 20) > 38) return true; takePower(i.type); return false; });
	for (const h of L.chests) if (!h.open && Math.abs(h.x - p.x) < 24 && Math.abs(h.y - p.y) < 30) openChest(h);
	for (const a of L.axes) { const k = axeAngle(a, t), x = a.x + Math.sin(k) * a.len, y = a.y + Math.cos(k) * a.len; if (Math.abs(x - p.x) < 26 && Math.abs(y - 4 - (p.y - 18)) < 26) hurt(x); }
	for (const s of L.stamps) { const [st, u] = stampAt(s, t), y = s.top + 40 + (s.y - s.top - 40) * u; if (st === 2 && Math.abs(s.x - p.x) < 28 && p.y - 34 < y && p.y > y - 44) hurt(p.x + p.dir); if (st === 2 && !s.hit && Math.abs(s.x - p.x) < 420) { s.hit = true; sfx.stomp(); } if (st === 0) s.hit = false; }
	for (const d of L.drips) {
		if (d.gone) continue;
		if (d.t < 0) { if (Math.abs(d.x - p.x) < 58 && p.y > d.y) d.t = 0.38; continue; }
		if (!d.v) { if ((d.t -= dt) <= 0) { d.t = 0; d.v = 60; } continue; }
		d.v += 1300 * dt; d.y += d.v * dt;
		if (Math.abs(d.x - p.x) < 15 && d.y + 38 > p.y - 36 && d.y < p.y) hurt(d.x);
		if (d.y + 36 > groundY(d.x)) { d.gone = true; puff(d.x, groundY(d.x) - 6, "#c9dcf0", 10); }
	}
	for (const b of L.bars) if (Math.abs(b.x - p.x) < 130) for (let i = 1; i <= b.n; i++) { const a = t * b.sp + b.off; if (Math.hypot(b.x + Math.cos(a) * i * 19 - p.x, b.y + Math.sin(a) * i * 19 - (p.y - 19)) < 19) hurt(b.x); }
	for (const d of L.darts) if (p.x < d.x && d.x - p.x < 520 && (d.off -= dt) <= 0) { d.off = d.per; G.shots.push({ x: d.x - 20, y: d.y, w: 24, h: 10, vx: -290, vy: 0, kind: "arrow", t: 2.4 }); sfx.swing(); }
	for (const r of L.rolls) if (p.x > r.x0 - 120 && p.x < r.x1 && (r.t -= dt) <= 0) { r.t = r.per; G.shots.push({ x: r.x1, y: r.y, w: 34, h: 34, vx: -170 - G.n * 0.2, vy: 0, kind: "ball", floor: r.y, x0: r.x0, t: 6 }); }
	stepSpace(dt, slim);
	for (const h of L.halls) {
		if (h.st === 2) { h.up = Math.min(1, h.up + dt * 1.6); continue; }
		if (h.st === 0 && p.x > h.x0 + 40 && p.x < h.x1) { h.st = 1; banner("Die Wache greift an"); sfx.boom(); }
		if (h.st === 1 && h.list.every((e) => e.hp <= 0)) { h.st = 2; banner("Das Tor ist offen"); sfx.flag(); G.shake = 0.3; spill(h.x1 - 50, h.y - 20, 8); }
	}
	// at home in the dark: the light shrinks when you walk into a dark building
	const night = !G.room && (L.nightfall || (L.dark && L.wall[Math.floor(p.x / T)])) && !(G.boss.awake && G.boss.hp > 0) ? 1 : 0;
	G.night = (G.night || 0) + (night - (G.night || 0)) * Math.min(1, dt * 3);
}
function openChest(h) {
	h.open = true; sfx.chest(); puff(h.x, h.y - 20, "#ffe45c", 14);
	if (h.type === "gold") { spill(h.x, h.y - 10, 10 + Math.floor(G.L.w / 3)); say(h.x, h.y - 44, "Schatz!", "#ffe45c"); } else takePower(h.type);
}

// Monsters ------------------------------------------------------------------------------

function placeFoe(e) {
	const k = KIND2[e.type];
	if (!k) return;
	if (e.captain) { e.hp *= 2.4; e.max = e.hp; e.w *= 1.25; e.h *= 1.25; e.drop += 6; }
	const roof = Math.max(roofY(e.x), e.y - 190);
	if (e.type === "bat") { e.y0 = roof + e.h; e.st = e.minion ? "swoop" : "hang"; e.t = e.minion ? 0 : e.t; }
	if (e.type === "spider") { e.top = roofY(e.x) > 0 ? roofY(e.x) : roof; e.y0 = (e.top + 40 + e.y - 4) / 2; e.amp = Math.max(10, (e.y - 4 - e.top - 40) / 2); }
	if (e.type === "wisp") e.y0 = e.y - 50;
	e.y = e.y0;
}
// Damage after armour and hiding places; 0 means that nothing happens.
function resist(e, dmg, x) {
	if (e === G.boss) return dmg;
	if (e.type === "worm" && !(e.out > 0.4)) return 0;
	if (e.type === "mimic" || e.type === "gargoyle") e.woke = true;
	dmg = shellHit(e, dmg, x);
	if (e.type === "shield" && !(G.pow.freeze > 0) && Math.sign((G.by || G.p).x - e.x) === e.dir && G.p.y > e.y - e.h) { puff(x, e.y - 22, "#dfe6f5", 4, 90); return dmg * 0.45; }
	return dmg;
}
const harmless = (e) => G.pow.freeze > 0 || e.iced > G.t || e.nap || (e.type === "worm" && !(e.out > 0.4)) || ((e.type === "mimic" || e.type === "gargoyle") && !e.woke);

const FOE_STEP = {
	imp(e, dt, m) { if (m.dist < 300 && Math.abs(m.dx) > 24 && m.level) e.dir = Math.sign(m.dx); m.walk(m.dist < 300 ? 118 : 52); },
	shield(e, dt, m) { if (m.dist < 340 && e.t > 0.7) { e.t = 0; e.dir = Math.sign(m.dx) || 1; } m.walk(36); },
	lancer(e, dt, m) {
		if (e.st === "tele") { if (e.t > 0.55) { e.st = "dash"; e.t = 0; sfx.swing(); } return; }
		if (e.st === "dash") { if (!m.walk(300) || e.t > 0.6) { e.st = "rest"; e.t = 0; } return; }
		if (e.st === "rest" && e.t < 0.9) return;
		e.st = ""; m.walk(40);
		if (Math.abs(m.dx) < 230 && m.level && e.t > 0.8) { e.dir = Math.sign(m.dx) || 1; e.st = "tele"; e.t = 0; }
	},
	archer(e, dt, m) {
		e.dir = Math.sign(m.dx) || 1; const wait = 2.3 - (G.n - 100) / 250; e.warn = e.t > wait - 0.6;
		if (e.t > wait) { e.t = 0; if (Math.abs(m.dx) < 460) { const down = e.perch && G.p.y > e.y + 30; G.shots.push({ x: e.x + e.dir * 18, y: e.y - 20, w: 24, h: 10, vx: down ? clamp(m.dx * 1.4, -290, 290) : e.dir * 290, vy: down ? 130 : 0, kind: "arrow", t: 2.4 }); sfx.swing(); } }
	},
	bat(e, dt, m) {
		if (e.st === "hang") { if (Math.abs(m.dx) < 190 && G.p.y > e.y && e.t > 0.8) { e.st = "swoop"; e.t = 0; e.dir = Math.sign(m.dx) || 1; } return; }
		const u = e.t / 1.7, low = Math.min(groundY(e.x) - 14, G.p.y - 6);
		e.x += e.dir * 165 * dt; e.y = e.y0 + Math.sin(Math.min(1, u) * Math.PI) * Math.max(30, low - e.y0);
		if (e.lim) { if (e.x < e.lim[0] + 20) e.dir = 1; if (e.x > e.lim[1] - 20) e.dir = -1; }
		if (u >= 1) { e.t = 0; if (e.minion) { e.dir = Math.sign(m.dx) || 1; e.x = clamp(e.x, G.L.arena.x0 + 20, G.L.arena.x1 - 20); } else { const r = roofY(e.x); e.y0 = r > 0 ? r + e.h : e.y0; e.y = e.y0; e.st = "hang"; } }
	},
	spider(e) { e.y = e.y0 + Math.sin(e.t * 1.35) * e.amp; },
	mage(e, dt, m) {
		e.dir = Math.sign(m.dx) || 1; const wait = 2.7 - (G.n - 100) / 250; e.warn = e.t > wait - 0.7;
		if (e.t > wait && Math.abs(m.dx) < 440) {
			e.t = 0; G.shots.push({ x: e.x + e.dir * 17, y: e.y - 46, w: 16, h: 16, vx: e.dir * 90, vy: -20, kind: "orb", t: 3.4 }); sfx.orb();
			puff(e.x, e.y - 22, "#b45aff", 12);
			for (const d of [120, -120, 80, -80]) { const x = e.x + d * (Math.random() < 0.5 ? 1 : -1); if (m.stands(x)) { e.x = x; break; } }
			puff(e.x, e.y - 22, "#b45aff", 12);
		}
	},
	beetle(e, dt, m) {
		if (e.fuse > 0) { if ((e.fuse -= dt) <= 0) { e.hp = 0; boom(e.x, e.y - 12, 66); if (!e.minion) spill(e.x, e.y, 2); } return; }
		if (m.dist < 280 && m.level) e.dir = Math.sign(m.dx) || 1;
		m.walk(56); if (m.dist < 62) { e.fuse = 0.85; say(e.x, e.y - 34, "!", "#ff5a3a"); }
	},
	worm(e) { const k = (e.t % 3.4); e.warn = k > 1.2 && k < 1.7; e.out = k < 1.7 ? 0 : k < 1.9 ? (k - 1.7) / 0.2 : k < 3.1 ? 1 : Math.max(0, 1 - (k - 3.1) / 0.3); },
	golem(e, dt, m) {
		e.warn = e.st === "slam";
		if (e.st === "slam") { if (e.t > 0.65) { e.st = ""; e.t = 0; G.shake = Math.max(G.shake, 0.2); sfx.stomp(); puff(e.x, e.y, "#c9d0e0", 10, 160); for (const s of [-1, 1]) G.shots.push({ x: e.x + s * 28, y: e.y, w: 20, h: 24, vx: s * 190, vy: 0, kind: "ground", floor: e.y, t: 1 }); } return; }
		if (m.dist < 260 && e.t > 2.2) { e.st = "slam"; e.t = 0; e.dir = Math.sign(m.dx) || 1; return; }
		m.walk(22);
	},
	wisp(e) { const a = e.t * 1.7 + e.id; e.x = e.x0 + Math.cos(a) * 58; e.y = e.y0 + Math.sin(a) * 38; },
	mimic(e, dt, m) {
		if (!e.woke) { if (Math.abs(m.dx) < 52 && Math.abs(m.dy) < 40) { e.woke = true; e.t = 0; say(e.x, e.y - 40, "Falle!", "#ff5a5a"); sfx.hurt(); } return; }
		if (e.ground) { if (e.t > 0.6) { e.t = 0; e.dir = Math.sign(m.dx) || 1; e.vy = -330; e.ground = false; e.base = e.y; } }
		else { e.vy += 1200 * dt; e.y += e.vy * dt; if (m.stands(e.x + e.dir * 150 * dt)) e.x += e.dir * 150 * dt; if (e.y >= e.base) { e.y = e.base; e.ground = true; e.t = 0; } }
	},
	gargoyle(e, dt, m) {
		if (!e.woke) { if (Math.abs(m.dx) < 150) { e.woke = true; e.t = 0; puff(e.x, e.y - 20, "#a9b3cc", 12); } return; }
		e.dir = Math.sign(m.dx) || 1; const rest = e.t % 4 > 2.8, v = rest ? 0 : 88;
		e.x += e.dir * v * dt; const goal = rest ? G.p.y - 90 : G.p.y + 2; e.y += clamp(goal - e.y, -80 * dt, 80 * dt); e.y = Math.min(e.y, groundY(e.x)); e.y = Math.max(e.y, roofY(e.x) + e.h);
		if (e.lim) e.x = clamp(e.x, e.lim[0] + 16, e.lim[1] - 16);
	},
};
function stepFoe2(e, dt, fast) {
	const p = G.p, dx = p.x - e.x, dy = p.y - e.y;
	const stands = (x) => e.perch ? x > e.perch[0] + 12 && x < e.perch[1] - 12 : groundRow(x - 12) === groundRow(e.x) && groundRow(x + 12) === groundRow(e.x) && (!e.lim || (x > e.lim[0] + 14 && x < e.lim[1] - 14)) && (!e.minion || (x > G.L.arena.x0 + 10 && x < G.L.arena.x1 - 10)) && !G.L.spikes.some((s) => x > s.x - 14 && x < s.x + s.w + 14);
	const walk = (v) => { const x = e.x + e.dir * v * fast * dt; if (stands(x + e.dir * 6)) { e.x = x; e.walks = true; return true; } e.dir *= -1; return false; };
	e.walks = false;
	FOE_STEP[e.type](e, dt, { dx, dy, dist: Math.hypot(dx, dy), level: Math.abs(dy) < 60, stands, walk });
}

// Shots with a will of their own. Returns true if the shot is used up.
function stepShot2(s, dt) {
	const p = G.p;
	s.age = (s.age || 0) + dt;
	if (G.L.sea) stepShot4(s, dt);
	if (s.kind === "orb") { const d = Math.max(1, Math.hypot(p.x - s.x, p.y - 20 - s.y)), v = 125 + (G.n - 100) * 0.3; s.vx += (((p.x - s.x) / d) * v - s.vx) * dt * 2.2; s.vy += (((p.y - 20 - s.y) / d) * v - s.vy) * dt * 2.2; return false; }
	if (s.kind === "moon") {
		if (s.age > 0.42 && !s.back) { s.back = true; s.hits.clear(); }
		if (s.back) { const d = Math.max(1, Math.hypot(p.x - s.x, p.y - 20 - s.y)); s.vx = ((p.x - s.x) / d) * 620; s.vy = ((p.y - 20 - s.y) / d) * 620; if (d < 22) s.t = 0; }
		return false;
	}
	if (s.kind === "rocket") { const d = Math.max(1, Math.hypot(p.x - s.x, p.y - 20 - s.y)); s.vx += (((p.x - s.x) / d) * 172 - s.vx) * dt * 1.9; s.vy += (((p.y - 20 - s.y) / d) * 172 - s.vy) * dt * 1.9; if (s.t < 0.1) { puff(s.x, s.y, "#ffb02e", 14, 160); s.t = 0; } }
	if (s.y - s.h / 2 < roofY(s.x) && !s.gy) { if (s.kind === "bomb") boom(s.x, s.y, 84, s.dmg, true); s.t = 0; return true; }
	return false;
}

// Attacks of the new bosses -----------------------------------------------------------------

function startAttack2(b, rage, rest) {
	if (startAttack4(b, rage, rest)) return true;
	const A = G.L.arena, p = G.p, more = b.big ? 1 : 0;
	switch (b.act) {
		case "rockets": case "zaps": b.st = b.act; b.n = 2 + more + rage; b.t = 0.1; return true;
		case "suck": b.st = "suck"; b.t = 1.7 + rage * 0.3; sfx.orb(); return true;
		case "quake": case "orbs": case "blades": b.st = b.act; b.n = (b.act === "orbs" ? 2 : 1) + more + rage; b.t = 0; return true;
		case "laser":
			for (let i = 0; i < 1 + (rage > 0 ? 1 : 0) + (rage > 1 ? 1 : 0); i++) G.haz.push({ beam: true, x: b.x, y: A.y - 8, dir: b.dir, t: -0.8 - i * 1.15 });
			b.st = "beam"; b.t = 1.2 + Math.min(2, rage) * 1.15; return true;
		case "dive": b.st = "dive"; b.leg = 0; b.t = 9; sfx.jump(); return true;
		case "blink": b.st = "blink"; b.leg = 0; b.t = 0.45; puff(b.x, b.y - b.h / 2, "#b45aff", 24, 220); sfx.orb(); return true;
	}
	return false;
}
function stepBoss2(b, dt, rage, face, rest) {
	const p = G.p, A = G.L.arena, wave = () => { for (const s of [-1, 1]) G.shots.push({ x: b.x + s * b.w * 0.45, y: b.y, w: 20, h: 24, vx: s * (215 + rage * 25), vy: 0, kind: "ground", t: 1.9 }); };
	b.fade = b.st === "blink" ? 1 : 0;
	if (G.L.sea) stepBoss4(b, dt, rage, face, rest);
	switch (b.st) {
		case "rockets": face(); if (b.t <= 0) { G.shots.push({ x: b.x, y: b.y - b.h * 0.95, w: 18, h: 14, vx: b.dir * 40, vy: -190, kind: "rocket", t: 3.2 }); sfx.swing(); b.t = 0.5; if (--b.n <= 0) rest(2); } break;
		case "zaps": face(); if (b.t <= 0) { const low = b.n % 2; G.shots.push({ x: b.x + b.dir * b.w * 0.5, y: b.y - (low ? 15 : 62), w: 30, h: 12, vx: b.dir * (300 + rage * 20), vy: 0, kind: "zap", t: 3 }); sfx.swing(); b.t = 0.56; if (--b.n <= 0) rest(1.5); } break;
		case "suck": face(); if (Math.abs(p.x - b.x) > b.w * 0.4) p.x = clamp(p.x + Math.sign(b.x - p.x) * 112 * dt, A.x0 + 12, A.x1 - 12); if (Math.random() < dt * 40) { const s = Math.random() < 0.5 ? 1 : -1; G.parts.push({ x: b.x + s * 260, y: b.y - Math.random() * 130, vx: -s * 520, vy: 0, t: 0.45, r: 3, col: "#c9a0ff" }); } if (b.t <= 0) { G.shake = 0.3; sfx.boom(); wave(); rest(1.7); } break;
		case "quake": if (b.t <= 0) { G.shake = 0.25; sfx.stomp(); puff(b.x, b.y, "#ffb53a", 12, 200); wave(); b.t = 0.72; if (--b.n <= 0) rest(1.6); } break;
		case "orbs": face(); if (b.t <= 0) { G.shots.push({ x: b.x + b.dir * b.w * 0.4, y: b.y - b.h * 0.8, w: 16, h: 16, vx: b.dir * 120, vy: -90, kind: "orb", t: 3.4 }); sfx.orb(); b.t = 0.45; if (--b.n <= 0) rest(1.9); } break;
		case "blades": if (b.t <= 0) { const high = b.n % 2 === 0; G.shots.push({ x: b.x + b.dir * b.w * 0.5, y: b.y - (high ? 74 : 17), w: 24, h: 24, vx: b.dir * (285 + rage * 20), vy: 0, kind: "blade", t: 3 }); sfx.swing(); b.t = 0.62; if (--b.n <= 0) rest(1.5); } break;
		case "beam": if (b.t <= 0) rest(1.2); break;
		case "dive":
			if (b.leg === 0) { b.y -= 950 * dt; if (b.y < A.y - 470) { b.leg = 1; b.t = 0.95 - rage * 0.1; } }
			else if (b.leg === 1) { b.x += clamp(p.x - b.x, -330 * dt, 330 * dt); if (b.t <= 0) b.leg = 2; }
			else { b.y += 1050 * dt; if (b.y >= A.y) { b.y = A.y; G.shake = 0.4; sfx.boom(); puff(b.x, b.y, "#ffb53a", 24, 260); wave(); rest(1.5); } }
			break;
		case "blink":
			if (b.t > 0) break;
			if (b.leg === 0) { b.leg = 1; const s = p.x - A.x0 > A.x1 - p.x ? -1 : 1; b.x = clamp(p.x + s * (b.w / 2 + 120), A.x0 + b.w / 2, A.x1 - b.w / 2); puff(b.x, b.y - b.h / 2, "#b45aff", 24, 220); b.t = 0.4; face(); }
			else { for (const vy of [-120, 40]) G.shots.push({ x: b.x + b.dir * b.w * 0.4, y: b.y - b.h * 0.6, w: 16, h: 16, vx: b.dir * 130, vy, kind: "orb", t: 2.6 }); sfx.orb(); rest(1.4); }
	}
}
// The beam runs along the ground: jump over it.
const BEAM = 0.42;
function stepBeam(h, slim) { if (h.t > 0 && h.t < BEAM && slim.y > h.y - 16 && (slim.x - h.x) * h.dir > -10) hurt(h.x); }
function drawBeam(c, h, t) {
	const end = h.dir > 0 ? G.L.arena.x1 : G.L.arena.x0, y = h.y - 6;
	if (h.t > 0) {
		if (h.t > BEAM) return; const w = 30 + Math.sin(t * 50) * 3; for (const [col, q] of [["rgba(255,90,60,.5)", w], ["#ff8a3a", 21], ["#ffd84a", 15], ["#fff", 7]]) { path(c, [h.x, y, end, y], false); line(c, col, q); }
		if (FINE) for (const k of [0, 2]) { c.beginPath(); for (let x = Math.min(h.x, end); x <= Math.max(h.x, end); x += 12) c.lineTo(x, y + Math.sin(x / 26 + t * 26 + k) * 11); line(c, "rgba(255,240,170,.8)", 2.2); }
		halo(c, "strahl", h.x, y, 44, "255,220,120");
	} else if (h.t > -0.8) { path(c, [h.x, y, end, y], false); line(c, Math.floor(t * 12) % 2 ? "#ff5a3a" : "#ffd84a", 2.5); const k = 1 + h.t / 0.8; halo(c, "ladung", h.x, y, 14 + Math.round(k * 4) * 4, "255,160,60"); }
}

// Pictures that belong to the running game ------------------------------------------------------

function drawHero(c, t) {
	if (G.job && G.job.heroArt) { G.job.heroArt(c, t); return; }
	const { p, pow } = G, big = pow.giant > 0 ? 1.55 : 1, seat = G.ride ? SEAT[G.ride] : 0;
	const o = { run: G.ride ? 0 : p.run, air: !p.ground && !G.ride, vy: p.vy, t, swing: p.atk, weapon: G.fish && G.fish.st ? -1 : save.eq, armor: save.armor, fit: G.bunny > 0 ? 3 : save.wear, hat: G.bunny > 0 ? 0 : save.hat, ride: !!G.ride, face: G.won > 0 ? "joy" : p.inv > 0 || p.vy > 640 ? "fear" : pow.star > 0 || pow.fury > 0 ? "joy" : "", sea: wet(), swim: wet() && !p.ground && !G.ride ? 0.25 + Math.min(1, Math.abs(p.vx) / 200) * 0.75 : 0 };
	const hop = (G.ride === 1 || G.ride === 5) && p.run && p.ground ? -Math.abs(Math.sin(p.run * 0.8)) * 9 : 0;
	if (pow.wings > 0) at(c, p.x - p.dir * 4, p.y - 26 - seat, () => { const f = Math.sin(t * (p.ground ? 5 : 20)) * 0.5 - 0.3; for (const s of [-1, 1]) { c.save(); c.rotate(s * f); c.scale(s, 1); c.beginPath(); c.moveTo(2, 6); c.quadraticCurveTo(8, -24, 34, -22); c.quadraticCurveTo(32, -12, 27, -9); c.quadraticCurveTo(29, -2, 20, 0); c.quadraticCurveTo(18, 8, 2, 6); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.7); for (const [a, b, d, e] of [[8, 2, 18, -14], [13, 3, 24, -8], [16, 2, 22, -3]]) cur(c, [a, b, d - 4, b - 4, d, e], "#a9c4ee", 1.6); c.restore(); } });
	if (pow.star > 0) for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.257, x = p.x + Math.cos(a) * 30, y = p.y - 24 - seat / 2 + Math.sin(a) * 30; halo(c, "stern", x, y, 16, "255,240,150"); star(c, x, y, 5.6, i % 2 ? "#ffe45c" : "#8ff0ff"); line(c, INK, 1); }
	if (pow.fury > 0) at(c, p.x, p.y + 2, () => { c.globalAlpha = 0.45; flameBody(c, 46, 58, t * 1.6, FIRE); });
	const dance = danceMove(p); if (dance) { at(c, p.x + dance.x, p.y + 1 + dance.y, () => { c.translate(0, -24); c.rotate(dance.turn); c.translate(0, 24); drawLars(c, { ...o, weapon: -1, swing: -1 }); }, dance.dir); return; }
	at(c, p.x, p.y + 1, () => { if (G.ride) { drawMount(c, G.ride, t, p.run, !p.ground); if (save.mhat) at(c, 0, hop, () => mountHat(c, G.ride, save.mhat, t)); c.translate(-1, -seat + hop + 8); } drawLars(c, o); }, p.dir, big);
	if (pow.shield > 0) { c.save(); c.globalAlpha = 0.28; oval(c, p.x, p.y - 22 - seat / 2, 32 + seat / 3, 34 + seat / 2, "#8ff0ff"); c.globalAlpha = 0.9; oval(c, p.x, p.y - 22 - seat / 2, 32 + seat / 3, 34 + seat / 2); line(c, "#d8f8ff", pow.shield > 1 ? 3.5 : 1.6); c.beginPath(); c.ellipse(p.x, p.y - 22 - seat / 2, 26 + seat / 3, 28 + seat / 2, 0, 3.5, 4.6); line(c, "#fff", 3); for (let i = 0; i < 3; i++) { const a = t * 1.4 + i * 2.1; star4(c, p.x + Math.cos(a) * (32 + seat / 3), p.y - 22 - seat / 2 + Math.sin(a) * (34 + seat / 2), 4.5); } c.restore(); }
	// what is active and how long it lasts
	const on = ["star", "fury", "wings", "giant", "freeze"].filter((k) => pow[k] > 0);
	on.forEach((k, i) => { const x = p.x + (i - (on.length - 1) / 2) * 30, y = p.y - (62 + seat) * big - 12; oval(c, x, y, 12, 12, "rgba(11,27,82,.75)"); c.save(); c.translate(x, y); c.scale(0.55, 0.55); drawPower(c, k, t); c.restore(); c.beginPath(); c.arc(x, y, 12, -1.57, -1.57 + 6.28 * Math.min(1, pow[k] / (POWERS[k][1] * (wears(5) ? 2 : 1)))); line(c, "#8ff0ff", 3); });
}
function drawNight(c, X, Y) {
	if (!(G.night > 0.02)) return;
	const p = G.p, x = p.x - X, y = p.y - 26 - Y, r = (perk("sternwarte") ? 70 : 0) + (wears(2) ? 330 : G.L.nightfall ? 235 : 190), g = c.createRadialGradient(x, y, r * 0.35, x, y, r), a = G.night * 0.9;
	g.addColorStop(0, "rgba(4,6,26,0)"); g.addColorStop(1, `rgba(4,6,26,${a})`);
	c.fillStyle = g; c.fillRect(-20, -20, VW + 40, VH + 40);
	if (G.L.nightfall) drawNightSky(c, X, Y);
}
