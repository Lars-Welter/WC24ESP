"use strict";
// Blue World: Lotte Langohr joins in. She either follows Lars and helps a little, or a
// second player steers her with the arrow keys or a gamepad. Gamepads work for Lars too.

const DUO = [["Lars allein", "So wie immer."], ["Lotte läuft mit", "Sie bleibt in deiner Nähe und haut kräftig mit ihrer Möhre. Ihr kann nichts passieren."], ["Zwei Spieler", "Lars und Lotte an einer Tastatur oder mit Gamepads."]];
const inp2 = { l: false, r: false, down: false, jump: false, atk: false, jumpBuf: 0 };
const KEYS_LARS = { KeyA: "l", KeyD: "r", KeyS: "down", KeyW: "jump", Space: "jump", KeyF: "atk", KeyX: "atk", KeyG: "atk" };
const KEYS_LOTTE = { ArrowLeft: "l", ArrowRight: "r", ArrowDown: "down", ArrowUp: "jump", Enter: "atk", NumpadEnter: "atk", Numpad0: "atk", ShiftRight: "atk", Minus: "atk", Period: "atk", Comma: "atk" };
const NO_POW = { star: 0, fury: 0, wings: 0, giant: 0, shield: 0, freeze: 0 };
const LOTTE_HP = 5, BUBBLE = 3.2;

function newLotte() {
	const p = G.p;
	return { x: p.x - 34, y: p.y, vx: 0, vy: 0, dir: 1, w: 18, h: 32, hp: LOTTE_HP, inv: 1, ground: true, coyote: 0, atk: -1, cd: 0, run: 0, drop: 0, hits: null, on: null, air: 1, bubble: 0, safe: { x: p.x, y: p.y } };
}
// The rules for walking and jumping know only G.p, so Lotte takes that place for a moment.
function asLotte(fn) {
	const q = G.q, old = { p: G.p, safe: G.safe, ride: G.ride, pow: G.pow, angel: G.angel }, keys = { ...inp };
	Object.assign(G, { p: q, safe: q.safe, ride: 0, pow: NO_POW, angel: false }); Object.assign(inp, inp2);
	fn();
	q.safe = G.safe; Object.assign(inp2, inp); Object.assign(inp, keys); Object.assign(G, old);
}
function toBubble(q) { if (q.bubble > 0) return; q.bubble = BUBBLE; q.hp = LOTTE_HP; q.atk = -1; sfx.boing(); puff(q.x, Math.min(q.y, LAVA) - 14, "#ff9ec2", 14); }
function hurtLotte(q, from) {
	if (q.inv > 0 || q.bubble > 0 || G.won || save.duo === 1) return true;
	q.hp--; q.inv = 1.4; q.vx = (q.x < from ? -1 : 1) * 200; q.vy = -230; q.ground = false; q.on = null; sfx.hurt(); puff(q.x, q.y - 16, "#ffb3d1", 8);
	if (q.hp <= 0) toBubble(q);
	return true;
}
// In the lever room Lotte is part of the riddle, so the one who tags along steps aside.
const atLevers = () => save.duo === 1 && !!(G.room && G.room.gears);
function stepLotte(dt) {
	const q = G.q, p = G.p, L = G.L, human = save.duo === 2;
	if (!q) return;
	if (atLevers()) { Object.assign(q, { x: p.x, y: p.y, vx: 0, vy: 0, on: null }); return; }
	q.inv -= dt; q.cd -= dt;
	if (q.bubble > 0) {
		// she floats back to Lars in a bubble
		q.bubble -= dt; q.x += (p.x - p.dir * 34 - q.x) * Math.min(1, dt * 3.4); q.y += (p.y - 52 - q.y) * Math.min(1, dt * 3.4);
		if ((q.bubble <= 0 || (human && q.bubble < BUBBLE - 1 && inp2.jump)) && p.y < LAVA) { q.bubble = 0; Object.assign(q, { x: p.x, y: p.y - 4, vx: 0, vy: 0, inv: 1.4, on: null, safe: { ...G.safe } }); puff(q.x, q.y - 16, "#ffd3e6", 10); }
		else q.bubble = Math.max(q.bubble, 0.01);
		return;
	}
	let hit = human && inp2.atk;
	if (human) { asLotte(() => movePlayer(dt)); if (Math.abs(q.x - p.x) > VW * 0.72 || (G.room && (q.x < G.room.x0 || q.x > G.room.x1))) toBubble(q); }
	else {
		const s = G.trail && G.trail[Math.min(G.trail.length - 1, 8)];
		if (s) { const dx = s[0] - q.x, far = Math.hypot(dx, s[1] - q.y) > 420; if (far) { toBubble(q); return; } q.ground = Math.abs(s[1] - q.y) < 2; q.vy = s[1] - q.y; if (Math.abs(dx) > 1) q.dir = Math.sign(dx); q.run = Math.abs(dx) > 1 ? q.run + dt * 13 : 0; q.x += clamp(dx, -460 * dt, 460 * dt); q.y += clamp(s[1] - q.y, -640 * dt, 640 * dt); }
		const e = targets().find((o) => o.hp > 0 && !harmless(o) && Math.abs(o.x - q.x) < 44 + o.w / 2 && Math.abs(o.y - q.y) < 60);
		if (e) { hit = true; q.dir = Math.sign(e.x - q.x) || 1; }
	}
	if (q.bubble > 0) return;
	// her carrot
	if (hit && q.cd <= 0 && !(G.room && G.room.hold)) { q.atk = 0; q.cd = human ? 0.36 : 0.9; q.hits = new Set(); sfx.swing(); }
	if (q.atk >= 0) {
		q.atk += dt / 0.24;
		if (q.atk < 0.8) {
			const r = { x: q.x + q.dir * 24, y: q.y + 6, w: 52, h: 52 }, dmg = power(save.eq) * 10 * 0.36 * (human ? 0.7 : 0.8);
			G.by = q;
			for (const e of targets()) if (e.hp > 0 && !q.hits.has(e) && hitBox(r, e)) { q.hits.add(e); strike(e, dmg, q.x + q.dir * 34); }
			G.by = null;
			for (const c of L.crates) if (!c.open && !q.hits.has(c) && hitBox(r, { x: c.x, y: c.y, w: 30, h: 28 })) smash(c);
			for (const h of L.chests) if (!h.open && hitBox(r, { x: h.x, y: h.y, w: 30, h: 28 })) openChest(h);
			if (human) hitLife(r, q.hits);
			for (const s of G.shots) if (!s.mine && BATTED.includes(s.kind) && hitBox(r, s)) { s.t = 0; puff(s.x, s.y, "#ffd84a", 5); }
		}
		if (q.atk >= 1) q.atk = -1;
	}
	L.coins = L.coins.filter((c) => { if (Math.hypot(c.x - q.x, c.y - (q.y - 16)) > 26) return true; gain(c.x, c.y); G.picked++; return false; });
	if (!human) return;
	G.loose = G.loose.filter((c) => { if (c.heart || c.t < 0.3 || Math.hypot(c.x - q.x, c.y - (q.y - 16)) > 28) return true; gain(c.x, c.y); return false; });
	for (const s of L.springs) if (q.vy >= 0 && Math.abs(q.x - s.x) < 24 && Math.abs(q.y - s.y) < 14) { q.vy = -810; q.ground = false; q.cut = false; q.on = null; s.t = 0.35; sfx.spring(); }
	const slim = { x: q.x, y: q.y - 2, w: 12, h: 26 };
	for (const s of L.spikes) if (q.x + 7 > s.x && q.x - 7 < s.x + s.w && q.y > s.y - 11 && q.y < s.y + 4) hurtLotte(q, q.x + q.dir);
	for (const g of L.geysers) if (geyserOn(g) === 2 && hitBox(slim, { x: g.x, y: g.y, w: 22, h: 118 })) hurtLotte(q, g.x);
	for (const e of L.enemies) if (e.hp > 0 && hitBox(slim, body(e)) && !harmless(e)) {
		if (q.vy > 60 && q.y < e.y - e.h * 0.4 && !spiky(e)) { q.vy = bounceUp(inp2.jump); q.cut = false; G.by = q; strike(e, power(save.eq) * 2, q.x); G.by = null; q.inv = Math.max(q.inv, 0.15); } else hurtLotte(q, e.x);
	}
	const b = G.boss;
	if (b.hp > 0 && b.awake && !b.fade && hitBox(slim, { x: b.x, y: b.y, w: b.w * 0.7, h: Math.min(90, b.h * 0.8) })) hurtLotte(q, b.x);
	for (const s of G.shots) if (!s.mine && s.t > 0 && hitBox(slim, { x: s.x, y: s.y + (s.kind === "ground" ? 0 : s.h * 0.4), w: s.w * 0.7, h: s.h * 0.8 })) hurtLotte(q, s.x);
	for (const h of G.haz) if (!h.beam && h.t > 0 && h.t < 0.65 && hitBox(slim, { x: h.x, y: h.y, w: 26, h: h.arm ? armUp(h) : 130 })) hurtLotte(q, h.x);
	if (G.open && !G.won && hitBox(slim, { x: L.cage.x, y: L.cage.y, w: 40, h: 60 })) { G.won = 0.01; sfx.win(); puff(L.cage.x, L.cage.y - 30, "#8ff0ff", 26, 220); }
}

// Pictures ---------------------------------------------------------------------------------

function drawLotte(c, o) {
	const run = o.run || 0, t = o.t || 0, q = o.swing >= 0 ? o.swing : -1, hop = o.air ? 0 : run ? -Math.abs(Math.sin(run * 0.9)) * 5 : 0;
	c.save(); c.translate(0, hop); if (run || o.air) c.rotate(o.air ? 0.02 : 0.09);
	// the carrot behind or in front
	const carrot = () => { c.save(); c.translate(11, -13); c.rotate(q >= 0 ? -1.1 + q * 2.6 : 0.35 + Math.sin(t * 2.6) * 0.04); part(c, "keule", -10, -42, 10, 8, (p) => { for (const k of [-1, 0, 1]) form(p, [0, -9, k * 4 - 2, -2, k * 6, 5 - Math.abs(k), k * 5 + 3, -2, 0, -9], k ? "#3fae6e" : "#6fd08a", INK, 1.2); form(p, [-6, -9, 0, -12, 6, -9, 6.6, -20, 0, -40, -6.6, -20, -6, -9], "#ff9a3a", INK, 1.7); for (const [y, a, b] of [[-14, -4, 1], [-20, -1, 4.6], [-26, -3.4, 1], [-32, -0.6, 2]]) cur(p, [a, y, (a + b) / 2, y + 1.4, b, y], "#d9701a", 1.3); path(p, [-3.4, -14, -1.6, -29], false); line(p, "#ffd09a", 1.5); }, 1.8); ball(c, 0, -8, 4.4, 4, "#ff9ec2", INK, 1.4); oval(c, -1.2, -9.2, 1.4, 1, "#ffd8e8"); c.restore(); };
	c.save(); c.scale(0.92, 0.92); drawBly(c, t * 1.3 + run * 0.2, "#ff9ec2", 1); lotteBow(c); if (o.sea) helm4(c, 0, -18, 23); c.restore();
	carrot();
	if (q >= 0) { c.globalAlpha *= 0.7 * (1 - q); c.beginPath(); c.arc(8, -14, 36, -1.5 + q, -0.6 + q * 1.7); line(c, "#ffe0b8", 8 * (1 - q) + 1); }
	c.restore();
}
function drawPartner(c, t) {
	const q = G.q; if (!q || G.dead || atLevers()) return;
	if (q.bubble > 0) { at(c, q.x, q.y + 8 + Math.sin(t * 3) * 4, () => drawLotte(c, { t }), q.dir, 0.8); oval(c, q.x, q.y - 8 + Math.sin(t * 3) * 4, 25, 25, "rgba(220,245,255,.32)"); line(c, "#fff", 2.4); c.beginPath(); c.arc(q.x, q.y - 8 + Math.sin(t * 3) * 4, 19, 3.6, 4.5); line(c, "#fff", 3.4); return; }
	if (q.inv > 0 && save.duo === 2 && Math.floor(t * 14) % 2) return;
	c.save(); c.globalAlpha = 0.2; if (q.ground) oval(c, q.x, q.y + 1, 13, 3, "#00104a"); c.restore();
	at(c, q.x, q.y + 1, () => drawLotte(c, { t, run: q.run, air: !q.ground, swing: q.atk, sea: wet() }), q.dir);
	if (save.duo === 2 && q.hp < LOTTE_HP) for (let i = 0; i < LOTTE_HP; i++) { oval(c, q.x - 16 + i * 8, q.y - 48, 3.2, 3.2, i < q.hp ? "#ff5a8a" : "#5d6ea8"); line(c, INK, 1.2); }
	if (G.t < 3 && save.duo === 2 && !G.job) big(c, q.x, q.y - 54, "Lotte", 13, "#ffc9de");
}

function buildDuo() {
	$("duos").innerHTML = DUO.map(([a, b], i) => `<button data-duo="${i}" class="${i === save.duo ? "main" : ""}" aria-pressed="${i === save.duo}"><b>${a}</b><span>${b}</span></button>`).join("");
	$("duoKeys").hidden = save.duo !== 2;
}

// Gamepads. One pad steers Lars, or Lotte if two are playing. With two pads the first is Lars.
const padWas = {};
function pads() {
	if (!navigator.getGamepads) return;
	let list; try { list = [...navigator.getGamepads()].filter((g) => g && g.connected); } catch { return; }
	list.slice(0, 2).forEach((g, i) => {
		const b = (k) => !!(g.buttons[k] && g.buttons[k].pressed), a = g.axes, old = padWas[g.index] || {};
		const now = { l: b(14) || a[0] < -0.4, r: b(15) || a[0] > 0.4, down: b(13) || a[1] > 0.6, up: b(12) || a[1] < -0.6, jump: b(0), atk: b(2) || b(1) || b(7), swap: b(3) || b(5), pot: b(4), start: b(9) };
		padWas[g.index] = now;
		const fresh = (k) => now[k] && !old[k];
		if (screen === "play" && !paused) {
			const lotte = save.duo === 2 && G.q && (i === 1 || list.length === 1);
			for (const k of ["l", "r", "down", "jump", "atk"]) if (!!now[k] !== !!old[k]) press(k, now[k], lotte ? inp2 : inp);
			if (fresh("swap")) nextWeapon(); if (fresh("pot")) { if (G.job && G.job.calm) deal(); else drink(); } if (fresh("start")) setPause(true);
			if (G.job && G.job.calm && fresh("atk")) deal();
			return;
		}
		// menus: walk through the buttons
		if (fresh("start") && paused) { setPause(false); return; }
		const all = [...document.querySelectorAll(paused ? "#pause button" : "main > section:not([hidden]) button, main > section:not([hidden]) input")].filter((e) => !e.disabled && e.offsetParent), at0 = all.indexOf(document.activeElement);
		const go = fresh("r") || fresh("down") ? 1 : fresh("l") || fresh("up") ? -1 : 0;
		if (go && all.length) { const e = all[(at0 + go + all.length) % all.length]; e.focus(); e.scrollIntoView({ block: "nearest" }); }
		if (fresh("jump") && at0 >= 0) { wake(); all[at0].click(); }
	});
}
