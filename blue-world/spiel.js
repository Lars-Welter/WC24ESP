"use strict";
// Blue World: rules of play (step*), painting of the scene (draw*) and the menus.

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LH = ROWS * T;
const LAVA = LH - 38;
const GRAV = 1500, JUMP = 565, RUN = 200;
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Saved game ----------------------------------------------------------------

const KEY = "blue-world-save", OLD_KEY = "blue-world-previous";
const FRESH = { v: 1, ts: 0, era: 0, top: 1, won: false, stars: {}, coins: 0, own: [0], eq: 0, hearts: 0, armor: 0, magnet: false, pot: 0, sound: true };

function cleanSave(o) {
	const s = JSON.parse(JSON.stringify(FRESH)), num = (v, a, b) => clamp(Math.floor(Number(v) || 0), a, b);
	if (!o || typeof o !== "object") return s;
	s.ts = num(o.ts, 0, 9e15);
	s.era = num(o.era, 0, 9e15);
	s.top = num(o.top, 1, 100);
	s.won = o.won === true;
	for (let n = 1; n <= 100; n++) if (o.stars && o.stars[n]) s.stars[n] = num(o.stars[n], 1, 3);
	s.coins = num(o.coins, 0, 9999999);
	s.own = [0];
	if (Array.isArray(o.own)) for (let i = 1; i < WEAPONS.length; i++) if (o.own.includes(i)) s.own.push(i);
	s.eq = s.own.includes(o.eq) ? o.eq : 0;
	s.hearts = num(o.hearts, 0, HEART_PRICE.length);
	s.armor = num(o.armor, 0, ARMOR_PRICE.length);
	s.magnet = o.magnet === true;
	s.pot = num(o.pot, 0, MAX_POTIONS);
	s.sound = o.sound !== false;
	return s;
}
const starSum = (s = save) => Object.values(s.stars).reduce((a, b) => a + b, 0);
// Which of two saves is kept: a later deliberate choice (era: code loaded, old save fetched
// back, save deleted) wins, then the one that got further, and only then the newer one.
function better(a, b) {
	for (const d of [a.era - b.era, a.won - b.won, a.top - b.top, starSum(a) - starSum(b)]) if (d) return d > 0;
	return a.ts > b.ts;
}
const readLocal = (key) => { try { const t = localStorage.getItem(key); return t ? cleanSave(JSON.parse(t)) : null; } catch { return null; } };
const writeLocal = (key, s) => { try { localStorage.setItem(key, JSON.stringify(s)); return true; } catch { return false; } };
let save = readLocal(KEY) || cleanSave(null), localOk = true;
let cloudDoc = null, cloudBusy = false, cloudAgain = false, cloudOk = false;

function store() {
	save.ts = Date.now();
	const other = readLocal(KEY); // a second tab may have got further meanwhile
	if (other && better(other, save)) save = other;
	localOk = writeLocal(KEY, save);
	pushCloud();
}
// Replaces the save on purpose and keeps the one before, so that this can be undone.
function replaceSave(s) {
	if (save.ts) writeLocal(OLD_KEY, save);
	s.sound = save.sound; s.era = Math.max(Date.now(), save.era + 1);
	save = s; store();
}
async function pushCloud() {
	if (!cloudDoc) return;
	if (cloudBusy) { cloudAgain = true; return; }
	cloudBusy = true;
	try { await cloudDoc.set({ json: JSON.stringify(save) }); cloudOk = true; } catch { cloudOk = false; /* the copy in this browser stays */ }
	cloudBusy = false;
	if (screen === "saves") savePlace();
	if (cloudAgain) { cloudAgain = false; pushCloud(); }
}
// On claude.ai the progress also follows the player to other devices, if they may save there.
async function joinCloud(bootTs) {
	try {
		if (!window.claude || !claude.use) return;
		const [user, db] = await Promise.all([claude.use("user"), claude.use("db")]);
		const id = user && db && (await user.id());
		if (!id) return;
		const doc = db.doc("data/users/" + id + "/save"), snap = await doc.get();
		if (snap.metadata && snap.metadata.fromCache) return;
		cloudDoc = doc;
		if (snap.exists) {
			const other = cleanSave(JSON.parse(snap.data().json));
			if (better(other, { ...save, ts: bootTs })) {
				if (save.ts && better(save, { ...other, era: save.era })) writeLocal(OLD_KEY, save);
				save = other; cloudOk = true;
				localOk = writeLocal(KEY, save);
				if (screen !== "play") show(screen);
				return;
			}
		}
		if (save.ts) pushCloud();
	} catch { /* offline or signed out */ }
}

// The progress as a code of 16 letters and digits, short enough to write down. It holds
// how many stars there are, not in which level. Letters that look like digits are left out.
const SIGNS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const FIELDS = [7, 1, 24, 9, 4, 3, 2, 1, 2, 9]; // bits, 62 in all; 18 more bits check for typos
const codeCheck = (v) => ((v * 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn) >> 46n;
const codeMask = (c) => ((c + 1n) * 0x2545f4914f6cdd1dn) & 0x3fffffffffffffffn;
function toCode(s = save) {
	const own = s.own.reduce((a, i) => a | (1 << i), 0) >> 1, all = [s.top, s.won ? 1 : 0, s.coins, own, s.eq, s.hearts, s.armor, s.magnet ? 1 : 0, s.pot, starSum(s)];
	let v = 0n;
	all.forEach((x, i) => { v = (v << BigInt(FIELDS[i])) | BigInt(x); });
	const c = codeCheck(v);
	let k = ((v ^ codeMask(c)) << 18n) | c, t = "";
	for (let i = 0; i < 16; i++) { t = SIGNS[Number(k & 31n)] + t; k >>= 5n; }
	return t.match(/.{4}/g).join("-");
}
const ownList = (bits) => WEAPONS.map((_, i) => i).filter((i) => (bits >> i) & 1);
function fromCode(text) {
	const long = text.replace(/\s/g, "").match(/bw1(-[0-9a-z]{1,40}){11}/i);
	if (long) return fromLongCode(long[0].toLowerCase());
	const t = text.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
	if (!/^[0-9A-HJKMNP-TV-Z]{16}$/.test(t)) return null;
	let k = 0n;
	for (const c of t) k = (k << 5n) | BigInt(SIGNS.indexOf(c));
	const c = k & 0x3ffffn;
	let v = (k >> 18n) ^ codeMask(c);
	if (codeCheck(v) !== c) return null;
	const f = [];
	for (let i = FIELDS.length - 1; i >= 0; i--) { const b = BigInt(FIELDS[i]); f[i] = Number(v & ((1n << b) - 1n)); v >>= b; }
	const [top, won, coins, own, eq, hearts, armor, magnet, pot, sum] = f, done = won ? 100 : top - 1, stars = {};
	for (let n = 1; n <= done; n++) stars[n] = clamp(Math.floor(sum / done) + (n <= sum % done ? 1 : 0), 1, 3);
	return cleanSave({ top, won: won === 1, coins, own: ownList(own << 1), eq, hearts, armor, magnet: magnet === 1, pot, stars });
}
// Codes from the first version of the game: base 36 fields and a check digit pair.
function fromLongCode(s) {
	const cut = s.lastIndexOf("-"), sum = [...s.slice(0, cut)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1296, 7);
	if (parseInt(s.slice(cut + 1), 36) !== sum) return null;
	const f = s.split("-"), [top, won, coins, own, eq, hearts, armor, magnet, pot] = f.slice(1, 10).map((v) => parseInt(v, 36));
	let k = 0n;
	for (const c of f[10]) k = k * 36n + BigInt(parseInt(c, 36));
	const stars = {};
	for (let n = 1; n <= 100; n++) { stars[n] = Number(k % 4n); k /= 4n; }
	return cleanSave({ top, won: won === 1, coins, own: ownList(own), eq, hearts, armor, magnet: magnet === 1, pot, stars });
}

// Rules of play -------------------------------------------------------------

let G = null; // the running level
let paused = false, screen = "title";
const inp = { l: false, r: false, down: false, jump: false, atk: false, jumpBuf: 0 };
const maxHp = () => (5 + save.hearts) * 2; // counted in half hearts

function newGame(n) {
	const L = makeLevel(n);
	G = {
		L, n, t: 0, coins: 0, picked: 0, total: L.coins.length, deaths: 0, kills: 0,
		p: { x: 3 * T, y: L.g[3] * T, vx: 0, vy: 0, dir: 1, w: 20, h: 40, hp: maxHp(), inv: 0, ground: true, coyote: 0, atk: -1, cd: 0, run: 0, drop: 0, hits: null, on: null },
		safe: { x: 3 * T, y: L.g[3] * T }, spawn: { x: 3 * T, y: L.g[3] * T },
		shots: [], haz: [], loose: [], parts: [], texts: [], boss: null, open: false, won: 0, shake: 0, cam: 0, dead: 0, stop: 0,
	};
	L.enemies.forEach((e, i) => initEnemy(e, i));
	makeBoss();
	Object.assign(inp, { jumpBuf: 0 });
}
function initEnemy(e, i) {
	const k = { glut: [1, 28, 28, 2], frog: [1.1, 28, 26, 2], fly: [0.8, 26, 24, 2], spit: [1.3, 28, 34, 3], rock: [2.6, 38, 38, 5], ghost: [1.1, 26, 32, 3] }[e.type];
	Object.assign(e, { id: i, hp: enemyHp(G.n) * k[0], w: k[1], h: k[2], drop: k[3], dir: -1, vx: 0, vy: 0, t: i * 0.7, stun: 0, flash: 0, ground: true, x0: e.x, y0: e.type === "fly" ? e.y - 50 : e.type === "ghost" ? e.y - 30 : e.y });
	e.max = e.hp;
	e.y = e.y0;
}
const GUARDS = [["charge"], ["volley", "charge"], ["leap", "charge"], ["volley", "leap"], ["charge", "pillars"], ["leap", "rain", "charge"], ["pillars", "volley"]];
function makeBoss() {
	const { L, n } = G, big = L.boss, end = n === 100;
	const size = end ? 2.15 : big ? 1.7 : 1.05;
	const pool = Math.min(GUARDS.length, 1 + Math.floor((n + 4) / 7));
	const hp = enemyHp(n) * (end ? 54 : big ? 26 : 6.2) * (n < 4 ? 0.75 : 1);
	G.boss = {
		x: L.guard.x, y: L.guard.y, dir: -1, vx: 0, vy: 0, size, w: 56 * size, h: 66 * size, hp, max: hp, st: "sleep", t: 0, atks: big ? WORLDS[L.w].atk : GUARDS[(n * 5) % pool],
		i: 0, flash: 0, awake: false, big, name: big ? WORLDS[L.w].boss : "Käfigwächter", look: L.w, open: 0, arm: 0, n: 0, id: -1,
	};
}

const groundRow = (x) => { const g = G.L.g, c = Math.floor(x / T); return c < 0 || c >= g.length ? 0 : g[c]; };
const groundY = (x) => groundRow(x) * T;
const foeDmg = () => Math.max(1, 1 + Math.floor((G.L.w + 1) / 2.5) - save.armor);
const hitBox = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h && a.y - a.h < b.y;
const body = (e, k = 0.8) => ({ x: e.x, y: e.y, w: e.w * k, h: e.h * k });

function puff(x, y, col, n = 8, v = 130) {
	if (calm.matches) n = Math.ceil(n / 3);
	for (let i = 0; i < n && G.parts.length < 220; i++) {
		const a = Math.random() * 6.28, s = v * (0.3 + Math.random());
		G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, t: 0.35 + Math.random() * 0.4, r: 2 + Math.random() * 4, col });
	}
}
const say = (x, y, s, col = "#fff") => G.texts.push({ x, y, s, col, t: 0.8 });
function spill(x, y, n) {
	for (let i = 0; i < n; i++) G.loose.push({ x, y: y - 16, vx: (Math.random() - 0.5) * 220, vy: -220 - Math.random() * 200, t: 0 });
}
function gain(x, y) {
	const v = G.L.w + 1;
	G.coins += v; save.coins += v;
	sfx.coin(); say(x, y - 8, "+" + v, "#ffe45c");
}

function hurt(from, amount = foeDmg()) {
	const p = G.p;
	if (p.inv > 0 || G.won || G.dead) return false;
	p.hp -= amount; p.inv = 1.3; G.shake = 0.25; sfx.hurt();
	p.vx = (p.x < from ? -1 : 1) * 210; p.vy = -230; p.ground = false; p.on = null;
	puff(p.x, p.y - 24, "#fff", 8);
	if (p.hp <= 0) { p.hp = 0; G.dead = 1.1; G.deaths++; sfx.boom(); puff(p.x, p.y - 20, "#7fd0ff", 24, 200); }
	return true;
}
function respawn() {
	const p = G.p;
	Object.assign(p, { x: G.spawn.x, y: G.spawn.y, vx: 0, vy: 0, hp: maxHp(), inv: 1.6, ground: true, atk: -1, cd: 0, on: null });
	G.safe = { ...G.spawn };
	G.shots = []; G.haz = []; G.dead = 0;
	G.L.enemies = G.L.enemies.filter((e) => !e.minion);
	// The guardian recovers only a little, so every attempt brings you closer.
	if (G.boss && G.boss.hp > 0) { const hp = G.boss.hp; makeBoss(); G.boss.hp = Math.min(G.boss.max, hp + G.boss.max * 0.33); }
}

function strike(e, dmg, x) {
	e.hp -= dmg; e.flash = 0.12;
	if (e !== G.boss) e.stun = 0.2;
	say(e.x, e.y - e.h - 6, String(Math.round(dmg)));
	puff(x, e.y - e.h * 0.5, "#c8f4ff", 5, 110);
	sfx.hit();
	if (e.hp > 0) return;
	puff(e.x, e.y - e.h / 2, "#ff8a1f", e === G.boss ? 50 : 14, e === G.boss ? 300 : 160);
	if (e === G.boss) {
		G.open = true; G.shots = []; G.haz = []; G.shake = 0.6; G.stop = 0.12; sfx.boom();
		G.L.enemies.forEach((q) => { if (q.minion) { q.hp = 0; puff(q.x, q.y - 14, "#ff8a1f"); } });
		spill(e.x, e.y, e.big ? 20 : 8);
	} else {
		sfx.kill(); G.kills++;
		if (!e.minion) spill(e.x, e.y, e.drop);
		if (Math.random() < 0.14) G.loose.push({ x: e.x, y: e.y - 20, vx: 0, vy: -260, t: 0, heart: true });
	}
}
const targets = () => { const b = G.boss; return b && b.hp > 0 && b.awake ? [b, ...G.L.enemies] : G.L.enemies; };

function attack() {
	const p = G.p, k = WEAPONS[save.eq];
	p.atk = 0; p.cd = k.cd; p.hits = new Set(); sfx.swing();
	if (!k.shot) return;
	for (let i = 0; i < k.shot.n; i++) {
		const a = (i - (k.shot.n - 1) / 2) * 0.17;
		G.shots.push({ mine: true, x: p.x + p.dir * 16, y: p.y - 14, w: k.shot.kind === "wave" ? 18 : 14, h: k.shot.kind === "wave" ? 34 : 16, vx: Math.cos(a) * k.shot.v * p.dir, vy: Math.sin(a) * k.shot.v, dmg: k.shot.dmg || k.dmg, pierce: k.shot.pierce, kind: k.shot.kind, t: 0.95, hits: new Set() });
	}
}

function movePlayer(dt) {
	const p = G.p, L = G.L;
	const want = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), acc = p.ground ? 2000 : 1350;
	if (want) p.dir = want;
	const goal = want * RUN;
	p.vx += clamp(goal - p.vx, -acc * dt, acc * dt);
	if (p.on && p.on.vx) p.x += p.on.vx * dt;
	inp.jumpBuf -= dt; p.coyote -= dt; p.drop -= dt;
	if (p.ground) p.coyote = 0.09;
	if (inp.jumpBuf > 0 && p.coyote > 0) {
		p.vy = -JUMP; p.ground = false; p.coyote = 0; inp.jumpBuf = 0; p.on = null; p.cut = true; sfx.jump();
		puff(p.x, p.y, "#e8f8ff", 4, 60);
	}
	if (p.cut && !inp.jump && p.vy < -220) { p.vy = -220; p.cut = false; }

	// sideways, against the ground columns
	let nx = p.x + p.vx * dt;
	const half = p.w / 2;
	nx = clamp(nx, half, L.width - half);
	if (G.boss.awake && G.boss.hp > 0) nx = clamp(nx, L.arena.x0 + half, L.arena.x1 - half);
	else if (!G.open) nx = Math.min(nx, L.arena.x1 - half);
	for (const s of [-1, 1]) if (groundY(nx + s * half) < p.y - 3) {
		const c = Math.floor((nx + s * half) / T);
		nx = s > 0 ? c * T - half - 0.01 : (c + 1) * T + half + 0.01;
		if (p.vx * s > 0) p.vx = 0;
	}
	p.x = nx;

	// up and down, ground columns and one-way platforms
	const old = p.y;
	p.vy = Math.min(760, p.vy + GRAV * dt);
	p.y += p.vy * dt;
	const wasOn = p.on;
	p.ground = false; p.on = null;
	if (p.vy >= 0) {
		const top = Math.min(groundY(p.x - half + 1), groundY(p.x + half - 1));
		if (p.y >= top) { p.y = top; p.vy = 0; p.ground = true; }
		else if (!(p.drop > 0)) for (const q of L.plats) {
			if (q.gone > 0 || p.x + half - 2 < q.x || p.x - half + 2 > q.x + q.w) continue;
			if (old <= q.y + 3 && p.y >= q.y) {
				p.y = q.y; p.vy = 0; p.ground = true; p.on = q;
				if (q.kind === "crumble" && !q.fall) q.fall = 0.6;
				break;
			}
		}
	}
	if (inp.down && wasOn && p.on === wasOn && wasOn.y < groundY(p.x)) { p.drop = 0.2; p.y += 5; p.on = null; p.ground = false; }
	if (p.ground && Math.abs(p.vx) > 15) p.run += dt * 13; else p.run = 0;
	const plain = p.ground && !p.on && groundRow(p.x - 26) === groundRow(p.x + 26);
	if (plain && !L.spikes.some((s) => p.x > s.x - 40 && p.x < s.x + s.w + 40)) G.safe = { x: p.x, y: p.y };

	if (p.y > LAVA + 22) {
		puff(p.x, LAVA, "#ff8a1f", 18, 220);
		p.inv = 0; hurt(p.x + 1, Math.max(1, foeDmg()));
		if (!G.dead) { Object.assign(p, { x: G.safe.x, y: G.safe.y, vx: 0, vy: 0, inv: 1.6 }); }
	}
}

function stepPlats(dt) {
	for (const q of G.L.plats) {
		if (q.kind === "move") {
			const a = G.t * q.sp, nx = q.x0 + ((1 - Math.cos(a)) / 2) * q.dx;
			q.vx = (nx - q.x) / dt; q.x = nx;
		} else if (q.kind === "crumble") {
			if (q.fall > 0 && (q.fall -= dt) <= 0) { q.gone = 2.2; q.fall = 0; puff(q.x + q.w / 2, q.y + 6, "#c9d8f0", 10); }
			else if (q.gone > 0) q.gone -= dt;
		}
	}
}

function stepEnemy(e, dt) {
	const p = G.p, dx = p.x - e.x;
	e.flash -= dt;
	if (Math.abs(dx) > 760) return;
	e.t += dt;
	if ((e.stun -= dt) > 0) return;
	const fast = 1 + G.n / 120;
	const walk = (v) => {
		const ax = e.x + e.dir * (e.w / 2 + 4), row = groundRow(e.x);
		if (groundRow(ax) !== row || (e.minion && (ax < G.L.arena.x0 || ax > G.L.arena.x1))) e.dir *= -1;
		else e.x += e.dir * v * fast * dt;
	};
	switch (e.type) {
		case "glut": walk(46); break;
		case "rock": walk(26); break;
		case "frog":
			if (e.ground) {
				if (e.t > 1.3) {
					e.t = 0;
					if (Math.abs(dx) < 260) e.dir = Math.sign(dx) || 1;
					const row = groundRow(e.x), ok = (d) => [30, 60, 90, 112].every((k) => groundRow(e.x + d * k) === row);
					if (!ok(e.dir)) e.dir *= -1;
					e.vx = ok(e.dir) ? e.dir * 125 : 0; e.vy = -430; e.ground = false;
				}
			} else {
				e.vy += 1200 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
				if (e.y >= groundY(e.x)) { e.y = groundY(e.x); e.ground = true; e.t = Math.random() * 0.4; }
			}
			break;
		case "fly": e.dir = Math.sign(dx) || 1; e.x = e.x0 + Math.sin(e.t * 0.9 * fast) * 74; e.y = e.y0 + Math.cos(e.t * 2.1) * 26; break;
		case "spit":
			e.dir = Math.sign(dx) || 1; { const wait = 2.4 - G.n / 130; e.warn = e.t > wait - 0.5;
			if (e.t > wait) {
				e.t = 0;
				if (Math.abs(dx) < 420) { fireball(e.x, e.y - 34, clamp(dx * 0.95, -260, 260), -330, 620); sfx.swing(); }
			} }
			break;
		default:
			e.dir = Math.sign(dx) || 1;
			if (Math.hypot(dx, p.y - e.y) < 270) { e.x += e.dir * 52 * fast * dt; e.y = clamp(e.y + Math.sign(p.y - 4 - e.y) * 36 * dt, 60, LAVA - 10); }
	}
}
function fireball(x, y, vx, vy, grav = 0, more) { G.shots.push({ x, y, w: 14, h: 14, vx, vy, grav, kind: "fire", t: 4, ...more }); }

function stepBoss(b, dt) {
	const p = G.p, A = G.L.arena;
	b.flash -= dt;
	if (b.hp <= 0) return;
	if (!b.awake) {
		if (p.x > A.x0 + 46 && !G.dead) { b.awake = true; b.st = "rest"; b.t = b.big ? 1.5 : 0.8; if (b.big) banner(b.name); }
		return;
	}
	const rage = b.hp / b.max < 0.33 ? 2 : b.hp / b.max < 0.66 ? 1 : 0, lo = A.x0 + b.w / 2, hi = A.x1 - b.w / 2;
	const face = () => { b.dir = Math.sign(p.x - b.x) || b.dir; };
	const rest = (s) => { b.st = "rest"; b.t = Math.max(0.45, s * (G.n < 4 ? 1 : 0.88) - rage * 0.18 - G.n / 400); };
	b.t -= dt;
	b.arm += ((b.st === "tele" || b.st === "leap" ? 1 : 0) - b.arm) * Math.min(1, dt * 10);
	b.open += ((b.st === "volley" || b.st === "breath" || b.st === "tele" ? 1 : 0.1) - b.open) * Math.min(1, dt * 10);
	switch (b.st) {
		case "rest":
			face();
			if (Math.abs(p.x - b.x) > b.w * 0.5) b.x += b.dir * 38 * dt;
			if (b.t <= 0) { b.act = b.atks[b.i++ % b.atks.length]; b.st = "tele"; b.t = (G.n < 10 ? 0.8 : 0.54) - rage * 0.07; }
			break;
		case "tele":
			if (b.t <= 0) startAttack(b, rage, face, rest);
			break;
		case "charge":
			b.x += b.dir * (230 + G.n * 1.1 + rage * 45) * dt;
			if (b.x <= lo || b.x >= hi || b.t <= 0) rest(1.3);
			break;
		case "leap":
			b.vy += 1300 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
			if (b.y >= A.y) {
				b.y = A.y; G.shake = 0.3; sfx.boom(); puff(b.x, b.y, "#ffb53a", 14, 200);
				for (const s of [-1, 1]) G.shots.push({ x: b.x + s * b.w * 0.45, y: b.y, w: 20, h: 24, vx: s * (190 + G.n * 0.6), vy: 0, kind: "ground", t: 1.5 });
				rest(1.4);
			}
			break;
		case "volley":
			face();
			if (b.t <= 0) {
				const dx = p.x - b.x;
				fireball(b.x + b.dir * b.w * 0.3, b.y - b.h * 0.6, clamp(dx * 1.05 + (Math.random() - 0.5) * 90, -400, 400), -300, 640); sfx.swing();
				b.t = 0.34;
				if (--b.n <= 0) rest(1.4);
			}
			break;
		case "breath":
			if (b.t <= 0) { fireball(b.x + b.dir * b.w * 0.5, b.y - 8, b.dir * 330, 0, 0, { w: 18, h: 18, t: 3 }); b.t = 0.09; if (--b.n <= 0) rest(1.5); }
	}
	b.x = clamp(b.x, lo, hi);
}
function startAttack(b, rage, face, rest) {
	const p = G.p, A = G.L.arena;
	face();
	switch (b.act) {
		case "charge": b.st = "charge"; b.t = b.big ? 1.6 : 1; break;
		case "leap": { b.st = "leap"; b.vy = -640; b.vx = clamp((p.x - b.x) / 0.98, -330, 330); break; }
		case "volley": b.st = "volley"; b.n = (b.big ? 3 : 2) + rage; b.t = 0; break;
		case "breath": b.st = "breath"; b.n = 7 + rage; b.t = 0; break;
		case "rain":
			for (let i = 0, n = (b.big ? 6 : 4) + rage; i < n; i++) meteor(i ? A.x0 + 30 + Math.random() * (A.x1 - A.x0 - 60) : p.x, A.y, i * 0.16);
			rest(2); break;
		case "pillars":
			for (let i = 0; i < 2 + rage + (b.big ? 1 : 0); i++) G.haz.push({ x: clamp(p.x + [0, -86, 86, -172, 172][i], A.x0 + 20, A.x1 - 20), y: A.y, t: -0.85 - i * 0.06 });
			rest(1.9); break;
		default:
			if (G.L.enemies.filter((e) => e.minion && e.hp > 0).length < 3) for (const s of [-1, 1]) {
				const e = { type: "glut", x: clamp(b.x + s * (b.w * 0.5 + 30), A.x0 + 24, A.x1 - 24), y: A.y, minion: true };
				initEnemy(e, Math.floor(Math.random() * 99)); e.dir = s; e.hp *= 0.6;
				G.L.enemies.push(e); puff(e.x, e.y - 12, "#ff8a1f");
			}
			rest(1.7);
	}
}
const meteor = (x, gy, wait = 0) => G.shots.push({ x, y: gy - 430 - wait * 330, w: 18, h: 18, vx: 0, vy: 330, kind: "meteor", gy, t: 5 });
const geyserOn = (g) => { const k = (G.t + g.off) % 3.3; return k > 2.2 ? 2 : k > 1.55 ? 1 : 0; };

function step(dt) {
	if (G.stop > 0) { G.stop -= dt; return; }
	const L = G.L, p = G.p;
	G.t += dt; G.shake -= dt;
	stepPlats(dt);
	for (const a of G.parts) { a.t -= dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 420 * dt; }
	for (const a of G.texts) { a.t -= dt; a.y -= 38 * dt; }
	G.parts = G.parts.filter((a) => a.t > 0); G.texts = G.texts.filter((a) => a.t > 0);
	if (G.dead) { if ((G.dead -= dt) <= 0) respawn(); return; }
	if (G.won) {
		G.won += dt; p.vx = 0; p.vy = Math.min(700, p.vy + GRAV * dt);
		const top = groundY(p.x);
		p.y += p.vy * dt;
		if (p.y >= top) { p.y = top; p.vy = -260; }
		if (G.won > 1.6) finish();
		return;
	}
	p.inv -= dt; p.cd -= dt;
	movePlayer(dt);
	if (G.dead) return;

	// weapon
	const k = WEAPONS[save.eq];
	if (inp.atk && p.cd <= 0) attack();
	if (p.atk >= 0) {
		p.atk += dt / Math.min(0.24, k.cd);
		if (k.reach && p.atk < 0.8) {
			const r = { x: p.x + p.dir * (k.reach / 2 + 2), y: p.y + 6, w: k.reach + 8, h: 58 };
			for (const e of targets()) if (e.hp > 0 && !p.hits.has(e) && hitBox(r, e)) { p.hits.add(e); strike(e, k.dmg, p.x + p.dir * k.reach * 0.7); }
			for (const c of L.crates) if (!c.open && !p.hits.has(c) && hitBox(r, { x: c.x, y: c.y, w: 30, h: 28 })) smash(c);
			for (const s of G.shots) if (!s.mine && s.kind === "fire" && hitBox(r, s)) { s.t = 0; puff(s.x, s.y, "#ffd84a", 5); }
		}
		if (p.atk >= 1) p.atk = -1;
	}

	// things to pick up and to touch
	const me = { x: p.x, y: p.y, w: p.w, h: p.h }, slim = { x: p.x, y: p.y - 3, w: 14, h: 32 };
	const pull = save.magnet ? 96 : 0;
	L.coins = L.coins.filter((c) => {
		const d = Math.hypot(c.x - p.x, c.y - (p.y - 20));
		if (d < 28) { gain(c.x, c.y); G.picked++; return false; }
		if (d < pull) { c.x += ((p.x - c.x) / d) * 330 * dt; c.y += ((p.y - 20 - c.y) / d) * 330 * dt; }
		return true;
	});
	G.loose = G.loose.filter((c) => {
		c.t += dt; c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
		const gy = groundY(c.x) - 9;
		if (c.y > gy && c.y - gy < 40) { c.y = gy; c.vy *= -0.45; c.vx *= 0.7; } else if (c.y > gy) c.vx *= -1;
		if (c.y > LAVA) return false;
		const d = Math.hypot(c.x - p.x, c.y - (p.y - 20));
		if (c.t > 0.35 && d < 130 && d > 1) { c.x += ((p.x - c.x) / d) * 260 * dt; }
		if (c.t > 0.3 && d < 32) {
			if (c.heart) { p.hp = Math.min(maxHp(), p.hp + 2); say(p.x, p.y - 50, "+1 Herz", "#ff9ec2"); sfx.flag(); } else gain(c.x, c.y);
			return false;
		}
		return true;
	});
	for (const s of L.springs) { s.t -= dt; if (p.vy >= 0 && Math.abs(p.x - s.x) < 24 && Math.abs(p.y - s.y) < 14 && s.t <= 0) { p.vy = -810; p.ground = false; p.cut = false; p.on = null; s.t = 0.35; sfx.spring(); } }
	for (const s of L.spikes) if (p.x + 7 > s.x && p.x - 7 < s.x + s.w && p.y > s.y - 11 && p.y < s.y + 4) hurt(p.x + p.dir);
	for (const g of L.geysers) if (geyserOn(g) === 2 && hitBox(slim, { x: g.x, y: g.y, w: 22, h: 118 })) hurt(g.x);
	for (const r of L.rain) if (p.x > r.x0 - 60 && p.x < r.x1) { if ((r.t -= dt) <= 0) { r.t = 0.8; meteor(clamp(p.x + (Math.random() - 0.35) * 260, r.x0, r.x1), groundY(r.x0)); } }
	for (const f of L.flags) if (!f.on && Math.abs(p.x - f.x) < 26 && p.y > f.y - 90) { f.on = true; G.spawn = { x: f.x, y: f.y }; p.hp = Math.min(maxHp(), p.hp + 2); sfx.flag(); say(f.x, f.y - 70, "Rettungspunkt"); }

	// monsters
	for (const e of L.enemies) {
		stepEnemy(e, dt);
		if (e.hp <= 0 || !hitBox(slim, body(e))) continue;
		if (p.vy > 60 && p.y < e.y - e.h * 0.4 && e.type !== "rock") { p.vy = inp.jump ? -JUMP : -360; p.cut = false; strike(e, k.dmg * 0.8, p.x); p.inv = Math.max(p.inv, 0.15); } else hurt(e.x);
	}
	L.enemies = L.enemies.filter((e) => e.hp > 0);
	const b = G.boss;
	stepBoss(b, dt);
	if (b.hp > 0 && b.awake && hitBox(slim, { x: b.x, y: b.y, w: b.w * 0.7, h: Math.min(90, b.h * 0.8) })) hurt(b.x);

	// shots of both sides
	for (const s of G.shots) {
		s.t -= dt; s.vy += (s.grav || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
		if (s.kind === "ground") { if (groundY(s.x) !== L.arena.y || s.x < L.arena.x0 || s.x > L.arena.x1) s.t = 0; } else if (s.y - s.h / 2 > groundY(s.x)) { if (s.t > 0) puff(s.x, s.y - 6, s.mine ? "#bff0ff" : "#ff8a1f", 5); s.t = 0; }
		if (s.t <= 0) continue;
		if (s.mine) {
			for (const e of targets()) if (e.hp > 0 && s.t > 0 && !s.hits.has(e) && hitBox({ ...s, y: s.y + s.h / 2 }, e)) { s.hits.add(e); strike(e, s.dmg, s.x); if (!s.pierce) s.t = 0; }
			for (const c of L.crates) if (!c.open && hitBox({ ...s, y: s.y + s.h / 2 }, { x: c.x, y: c.y, w: 30, h: 28 })) { smash(c); if (!s.pierce) s.t = 0; }
		} else if (hitBox(slim, s.kind === "ground" ? { ...s, w: 14, h: 18 } : { x: s.x, y: s.y + s.h * 0.4, w: s.w * 0.8, h: s.h * 0.8 })) { if (hurt(s.x) && s.kind !== "ground") s.t = 0; }
	}
	G.shots = G.shots.filter((s) => s.t > 0);
	for (const h of G.haz) { h.t += dt; if (h.t > 0 && h.t < 0.65 && hitBox(slim, { x: h.x, y: h.y, w: 26, h: 130 })) hurt(h.x); }
	G.haz = G.haz.filter((h) => h.t < 0.75);

	if (G.open && hitBox(me, { x: L.cage.x, y: L.cage.y, w: 40, h: 60 })) { G.won = 0.01; sfx.win(); puff(L.cage.x, L.cage.y - 30, "#8ff0ff", 26, 220); }
}
function smash(c) { c.open = true; sfx.hit(); puff(c.x, c.y - 12, "#d59a5b", 10); spill(c.x, c.y, 3); }
function drink() {
	const p = G && G.p;
	if (!p || G.dead || G.won || save.pot < 1 || p.hp >= maxHp()) return;
	save.pot--; p.hp = Math.min(maxHp(), p.hp + 6); say(p.x, p.y - 50, "+3 Herzen", "#8ff0ff"); sfx.flag(); puff(p.x, p.y - 24, "#8ff0ff", 12); store();
}
function nextWeapon() { save.eq = save.own[(save.own.indexOf(save.eq) + 1) % save.own.length]; if (G) { G.p.cd = 0.15; G.p.atk = -1; } sfx.swing(); }

function finish() {
	const { n, L } = G, first = !save.stars[n];
	const bonus = (L.boss ? 60 : 10) * (L.w + 1);
	const many = G.picked >= G.total * 0.8, stars = 1 + (many ? 1 : 0) + (G.deaths ? 0 : 1);
	save.coins += bonus;
	save.stars[n] = Math.max(save.stars[n] || 0, stars);
	if (n === save.top && n < 100) save.top++;
	if (n === 100) save.won = true;
	store();
	G.result = { n, first, bonus, many, stars, coins: G.coins, clean: !G.deaths };
	show(n === 100 ? "end" : "result");
}

// Painting --------------------------------------------------------------------

const cv = $("scene"), cx = cv.getContext("2d");
let VW = 700, VH = 416, scale = 1;
function resize() {
	const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
	if (!r.width || !r.height) return;
	cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
	VW = clamp(416 * (r.width / r.height), 400, 860); VH = VW * (r.height / r.width);
	scale = cv.width / VW;
}
new ResizeObserver(() => { resize(); if (screen !== "play" || paused) paint(); }).observe(cv);

const at = (c, x, y, fn, flip = 1, s = 1) => { c.save(); c.translate(x, y); c.scale(flip * s, s); fn(c); c.restore(); };

function drawGround(c, L, x0, x1, bottom, t) {
	const th = WORLDS[L.w], g = L.g;
	const wave = (x) => LAVA + Math.sin(x / 26 + t * 2.2) * 3;
	c.beginPath(); c.moveTo(x0, bottom);
	for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, wave(x));
	c.lineTo(x1 + 12, bottom); c.closePath();
	const lg = c.createLinearGradient(0, LAVA, 0, LAVA + 70);
	lg.addColorStop(0, "#ffb02e"); lg.addColorStop(0.35, "#ff5a1f"); lg.addColorStop(1, "#b3122a");
	c.fillStyle = lg; c.fill();
	c.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, wave(x)); line(c, "#fff0a0", 3);

	const bg = c.createLinearGradient(0, 200, 0, bottom);
	bg.addColorStop(0, th.body); bg.addColorStop(1, th.dark);
	const c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(g.length - 1, Math.ceil(x1 / T));
	for (let a = c0; a <= c1;) {
		if (g[a] === PIT) { a++; continue; }
		let b = a;
		while (b < c1 && g[b + 1] === g[a]) b++;
		const X = a * T, W = (b - a + 1) * T, Y = g[a] * T;
		c.fillStyle = bg; c.fillRect(X, Y + 4, W + 0.6, bottom - Y);
		c.fillStyle = "rgba(255,255,255,.09)";
		for (let k = a; k <= b; k++) { const v = (k * 7919) % 13; if (v < 7) { c.beginPath(); c.ellipse(k * T + 8 + v * 2, Y + 42 + ((k * 31) % 60), 6 + v, 4 + v * 0.4, 0.3, 0, 7); c.fill(); } }
		if (a > 0 && a > c0 && (g[a - 1] === PIT || g[a - 1] > g[a])) { c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(X, Y + 6, 4, bottom); }
		if (b < g.length - 1 && (g[b + 1] === PIT || g[b + 1] > g[a])) { c.fillStyle = "rgba(0,0,30,.22)"; c.fillRect(X + W - 7, Y + 6, 7, bottom); }
		cap(c, X, Y, W, th);
		a = b + 1;
	}
}
function cap(c, X, Y, W, th) {
	c.beginPath(); c.moveTo(X - 2, Y + 8);
	c.quadraticCurveTo(X - 3, Y, X + 5, Y); c.lineTo(X + W - 5, Y); c.quadraticCurveTo(X + W + 3, Y, X + W + 2, Y + 8);
	const n = Math.max(1, Math.round(W / 16)), s = (W + 4) / n;
	for (let i = 0; i < n; i++) { const r = X + W + 2 - i * s; c.quadraticCurveTo(r - s / 2, Y + 21 - (i % 2) * 4, r - s, Y + 8); }
	c.closePath(); c.fillStyle = th.top; c.fill();
	c.fillStyle = "rgba(255,255,255,.4)"; box(c, X + 3, Y + 1.5, W - 6, 3, 1.5, c.fillStyle);
}
function drawPlat(c, q, th, t) {
	if (q.gone > 0.25) return;
	const shake = q.fall > 0 ? Math.sin(t * 60) * 1.6 : 0;
	c.save(); c.translate(q.x + shake, q.y);
	if (q.gone > 0) c.globalAlpha = 1 - q.gone * 4;
	c.beginPath(); c.moveTo(2, 6); c.lineTo(q.w - 2, 6); c.quadraticCurveTo(q.w - 4, 22, q.w * 0.68, 24); c.quadraticCurveTo(q.w / 2, 33, q.w * 0.3, 24); c.quadraticCurveTo(4, 22, 2, 6); c.closePath();
	c.fillStyle = q.kind === "crumble" ? "#9a86a8" : th.body; c.fill();
	cap(c, 0, 0, q.w, q.kind === "crumble" ? { top: "#d9cfe4" } : th);
	if (q.kind === "crumble") { path(c, [q.w * 0.3, 8, q.w * 0.42, 15, q.w * 0.34, 22], false); line(c, "#5c4a6c", 1.6); path(c, [q.w * 0.7, 8, q.w * 0.6, 17], false); line(c, "#5c4a6c", 1.6); }
	if (q.kind === "move") { oval(c, q.w / 2, 17, 5, 5, "#ffd84a"); line(c, INK, 1.4); }
	c.restore();
}
function drawCoin(c, x, y, t) {
	const k = Math.abs(Math.cos(t * 3 + x * 0.02));
	oval(c, x, y, 2 + 7 * k, 9, "#ffc933"); line(c, "#9a5a08", 1.6);
	if (k > 0.35) oval(c, x, y, 4 * k, 5.5, "#ffe88a");
}
function pillar(c, x, y, h, t, col = FIRE) {
	c.save(); c.translate(x, y); c.scale(0.42, 1); flameBody(c, 64, h * 0.92, t * 2, col); c.restore();
}
function heart(c, x, y, s) {
	c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.9, y - s * 1.2, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.9, y - s * 1.2, x + s * 1.6, y - s * 0.1, x, y + s); c.closePath();
	c.fillStyle = "#ff3f6c"; c.fill(); line(c, "#6a0f2c", 1.6);
}

// The picture keeps its height during a plain jump. It moves when Lars stands
// higher or lower than before, when he falls, or when a spring lifts him far up.
function cameraHeight() {
	if (VH >= LH) return LH - VH + Math.min(130, (VH - LH) * 0.6);
	const p = G.p;
	if (G.level === undefined || p.ground || p.y > G.level) G.level = p.y;
	else if (p.y < G.level - 118) G.level = p.y + 118;
	const want = clamp(G.level - VH * 0.66, 0, LH - VH + (document.body.classList.contains("touch") ? 70 : 0));
	G.camY = G.fresh === undefined ? want : G.camY + (want - G.camY) * 0.1;
	return G.camY;
}
function drawGame() {
	const { L, p, t } = G, c = cx, th = WORLDS[L.w], b = G.boss;
	let want = clamp(p.x + p.dir * 40 - VW * 0.45, 0, L.width - VW);
	if (b.awake && b.hp > 0) want = VW >= L.arena.x1 - L.arena.x0 ? (L.arena.x0 + L.arena.x1 - VW) / 2 : clamp(want, L.arena.x0 - 12, L.arena.x1 + 12 - VW);
	G.cam = G.fresh === undefined ? want : G.cam + (want - G.cam) * 0.12;
	const camY = cameraHeight();
	G.fresh = 0;
	const sh = G.shake > 0 && !calm.matches ? G.shake * 14 : 0;
	const X = G.cam + (Math.random() - 0.5) * sh, Y = camY + (Math.random() - 0.5) * sh;
	c.setTransform(scale, 0, 0, scale, 0, 0);
	drawBackdrop(c, L.w, X, VW, VH, t, L.boss && b.awake && b.hp > 0 ? 0.12 : 0);
	c.translate(-X, -Y);
	const x0 = X - 40, x1 = X + VW + 40, seen = (x, m = 60) => x > x0 - m && x < x1 + m;
	drawGround(c, L, X - 10, X + VW + 10, Y + VH + 10, t);
	for (const d of L.decor) if (seen(d.x)) at(c, d.x, d.y + 1, () => drawDecor(c, th.decor, d.v, t), 1, d.s);
	for (const q of L.plats) if (seen(q.x, 200)) drawPlat(c, q, th, t);
	for (const f of L.flags) if (seen(f.x)) {
		box(c, f.x - 2, f.y - 62, 4, 62, 2, "#fff"); line(c, INK, 1.4);
		const w = Math.sin(t * 5) * 3;
		c.beginPath(); c.moveTo(f.x + 2, f.y - 60); c.quadraticCurveTo(f.x + 16, f.y - 64 + w, f.x + 32, f.y - 56); c.lineTo(f.x + 30, f.y - 38); c.quadraticCurveTo(f.x + 15, f.y - 45 + w, f.x + 2, f.y - 40); c.closePath();
		c.fillStyle = f.on ? "#1d7bff" : "#c3cbe0"; c.fill(); line(c, INK, 1.6);
	}
	for (const s of L.springs) if (seen(s.x)) at(c, s.x, s.y, () => {
		const k = s.t > 0 ? 1.4 : 1;
		box(c, -6, -11 * k, 12, 11 * k, 3, "#e8f6ff"); line(c, INK, 1.4);
		c.beginPath(); c.ellipse(0, -10 * k, 21, 11, 0, Math.PI, 0); c.closePath(); c.fillStyle = "#7a5cff"; c.fill(); line(c, INK, 1.8);
		oval(c, -8, -15 * k, 3, 2.2, "#fff"); oval(c, 6, -16 * k, 3.4, 2.4, "#fff");
	});
	for (const s of L.spikes) if (seen(s.x)) for (let x = s.x; x < s.x + s.w - 4; x += 16) { path(c, [x, s.y + 3, x + 8, s.y - 17, x + 16, s.y + 3]); c.fillStyle = "#ff7a2a"; c.fill(); line(c, "#5a0f12", 1.6); path(c, [x + 8, s.y - 17, x + 16, s.y + 3, x + 9, s.y + 3]); c.fillStyle = "#c8321a"; c.fill(); }
	for (const g of L.geysers) if (seen(g.x)) {
		const on = geyserOn(g);
		if (on === 2) pillar(c, g.x, g.y, 112, t);
		else if (on === 1) for (let i = 0; i < 3; i++) oval(c, g.x + Math.sin(t * 20 + i * 2) * 6, g.y - 6 - ((t * 50 + i * 12) % 34), 3, 3, "#ffb02e");
		path(c, [g.x - 17, g.y + 2, g.x - 10, g.y - 9, g.x + 10, g.y - 9, g.x + 17, g.y + 2]); c.fillStyle = "#4a2a44"; c.fill(); line(c, "#22101f", 1.6); oval(c, g.x, g.y - 9, 9, 2.6, on ? "#ffd84a" : "#a03030");
	}
	for (const s of L.crates) if (!s.open && seen(s.x)) { box(c, s.x - 15, s.y - 28, 30, 28, 4, "#c98a4b"); line(c, INK, 1.8); c.fillStyle = "#8f5a2a"; c.fillRect(s.x - 14, s.y - 20, 28, 4); c.fillRect(s.x - 14, s.y - 9, 28, 4); star(c, s.x, s.y - 14, 7, "#ffe45c"); }
	if (seen(L.cage.x, 100)) at(c, L.cage.x, L.cage.y, () => drawCage(c, G.won > 0, t));
	for (const s of L.coins) if (seen(s.x)) drawCoin(c, s.x, s.y + Math.sin(t * 3 + s.x) * 2, t);
	for (const s of G.loose) if (s.heart) heart(c, s.x, s.y, 9); else drawCoin(c, s.x, s.y, t);

	// fire walls around the arena
	if (!G.open && seen(L.arena.x1, 100)) for (let i = 0; i < 3; i++) pillar(c, L.arena.x1 + 14 + i * 12, L.arena.y + 3, 150 - i * 14, t + i);
	if (b.awake && b.hp > 0 && seen(L.arena.x0, 100)) for (let i = 0; i < 2; i++) pillar(c, L.arena.x0 - 12 - i * 12, L.arena.y + 3, 140, t + i);

	for (const e of L.enemies) if (seen(e.x)) {
		at(c, e.x + (e.stun > 0 ? Math.sin(t * 70) * 2 : 0), e.y, () => { if (e.flash > 0) c.globalAlpha = 0.45; drawEnemy(c, e, t); });
		if (e.hp < e.max) { box(c, e.x - 16, e.y - e.h - 14, 32, 5, 2.5, INK); box(c, e.x - 15, e.y - e.h - 13, (30 * Math.max(0, e.hp)) / e.max, 3, 1.5, "#7ff0ff"); }
	}
	if (b.hp > 0) at(c, b.x + (b.st === "tele" ? Math.sin(t * 50) * 2 : 0), b.y, () => { if (b.flash > 0) c.globalAlpha = 0.8; drawMonster(c, b.look, t, b); }, 1, b.size);

	for (const h of G.haz) if (h.t > 0) pillar(c, h.x, h.y + 3, 135 * Math.min(1, h.t * 8), t); else { oval(c, h.x, h.y, 22, 5, "rgba(255,216,74,.85)"); oval(c, h.x, h.y, 12, 3, "#ff5a1f"); }

	if (!G.dead && !(p.inv > 0 && Math.floor(t * 14) % 2)) {
		c.save(); c.globalAlpha = 0.22; if (p.ground) oval(c, p.x, p.y + 1, 14, 3, "#00104a"); c.restore();
		at(c, p.x, p.y + 1, () => drawLars(c, { run: p.run, air: !p.ground, vy: p.vy, t, swing: p.atk, weapon: save.eq, armor: save.armor }), p.dir);
		const k = WEAPONS[save.eq];
		if (p.atk >= 0 && k.reach && save.eq !== 4) at(c, p.x, p.y - 22, () => { c.globalAlpha = 0.75 * (1 - p.atk); c.beginPath(); c.arc(4, 0, k.reach * 0.86, -1.5 + p.atk, -0.6 + p.atk * 1.7); line(c, save.eq > 2 ? "#c8f6ff" : "#fff", 9 * (1 - p.atk) + 1); }, p.dir);
	}
	for (const s of G.shots) {
		if (s.kind === "meteor") { oval(c, s.x, s.gy, 16, 4, "rgba(255,216,74,.8)"); at(c, s.x, s.y + 12, () => flameBody(c, 22, 34, t * 2, FIRE)); }
		else if (s.kind === "fire") { oval(c, s.x, s.y, 9, 9, "#f0431a"); line(c, "#5a0f12", 1.4); oval(c, s.x, s.y, 5, 5, "#ffd84a"); }
		else if (s.kind === "ground") at(c, s.x, s.y + 2, () => flameBody(c, 24, 28, t * 2, HOT));
		else if (s.kind === "drop") { oval(c, s.x, s.y, 9, 7, "#45c4ff"); line(c, INK, 1.4); oval(c, s.x - 2, s.y - 2, 2.4, 1.8, "#fff"); }
		else if (s.kind === "star") { c.save(); c.translate(s.x, s.y); c.rotate(t * 12); star(c, 0, 0, 10, "#fff"); line(c, "#3b7bff", 1.8); c.restore(); }
		else at(c, s.x, s.y, () => { c.beginPath(); c.arc(-14, 0, 22, -0.95, 0.95); c.quadraticCurveTo(10, 0, -1, -18); c.closePath(); c.fillStyle = "#a6ecff"; c.fill(); line(c, "#1d6bff", 2); }, Math.sign(s.vx));
	}
	for (const a of G.parts) { c.globalAlpha = Math.min(1, a.t * 3); oval(c, a.x, a.y, a.r, a.r, a.col); }
	c.globalAlpha = 1;
	c.textAlign = "center"; c.font = "16px 'Titan One', 'Arial Black', sans-serif"; c.lineJoin = "round";
	for (const a of G.texts) { c.globalAlpha = Math.min(1, a.t * 3); c.strokeStyle = INK; c.lineWidth = 4; c.strokeText(a.s, a.x, a.y); c.fillStyle = a.col; c.fillText(a.s, a.x, a.y); }
	c.globalAlpha = 1;
}

// Title and final picture: Lars and the Blue Blys on the left, Flamm Grudo on the right.
function drawPoster(t, happy) {
	const c = cx, gy = VH * (VH > VW ? 0.7 : 0.8), tall = VH > VW, k = VW < 560 ? 0.8 : clamp(VW / 700, 0.62, 1.15) * Math.min(1, VH / 380);
	c.setTransform(scale, 0, 0, scale, 0, 0);
	drawBackdrop(c, 0, 300 + (calm.matches ? 0 : t * 6), VW, VH, t);
	if (!happy) {
		const g = c.createRadialGradient(VW * 0.88, gy - 60, 30, VW * 0.88, gy - 60, tall ? VW * 0.85 : VW * 0.48);
		g.addColorStop(0, "rgba(214,40,20,.9)"); g.addColorStop(1, "rgba(255,90,20,0)");
		c.fillStyle = g; c.fillRect(0, 0, VW, VH);
	}
	const th = WORLDS[0], hill = (x) => gy + Math.sin(x / 95) * 7;
	if (!happy) {
		for (let i = 0; i < 6; i++) pillar(c, VW * (0.6 + i * 0.085), gy + 16, (110 + (i % 3) * 50) * k, t + i, HOT);
		at(c, VW * 0.77, gy + 8, () => drawMonster(c, 9, t, { dir: -1, open: 0.5 + Math.sin(t * 2) * 0.4, arm: 0.35 + Math.sin(t * 1.5) * 0.25 }), 1, 3 * k);
	}
	c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= VW + 10; x += 10) c.lineTo(x, hill(x)); c.lineTo(VW, VH); c.closePath();
	const g = c.createLinearGradient(0, gy, 0, VH); g.addColorStop(0, th.body); g.addColorStop(1, th.dark); c.fillStyle = g; c.fill();
	c.beginPath(); for (let x = -10; x <= VW + 10; x += 10) c.lineTo(x, hill(x) + 3); line(c, th.top, 13);
	if (!happy) { const f = c.createLinearGradient(VW * 0.5, 0, VW, 0); f.addColorStop(0, "rgba(90,20,40,0)"); f.addColorStop(1, "rgba(90,20,40,.85)"); c.fillStyle = f; c.fillRect(VW * 0.5, gy - 8, VW * 0.5, VH); }
	for (let i = 0; i < 9; i++) { const x = VW * (happy ? 0.05 + i * 0.115 : 0.02 + i * 0.052); at(c, x, hill(x), () => drawDecor(c, "flower", ((i * 37) % 10) / 10, t), 1, 1.2 * k); }
	const hop = (i) => (happy && !calm.matches ? Math.abs(Math.sin(t * 5 + i * 1.3)) * 26 * k : 0);
	const cols = ["#2d9bff", "#4a7dff", "#28c3f0", "#6f8bff", "#2d9bff", "#28c3f0", "#4a7dff", "#6f8bff"];
	const spots = happy ? [0.08, 0.2, 0.31, 0.42, 0.62, 0.72, 0.83, 0.94] : tall ? [0.06, 0.17] : [0.05, 0.13, 0.205];
	spots.forEach((x, i) => at(c, VW * x, hill(VW * x) + 2 - hop(i), () => drawBly(c, t + i, cols[i], happy ? 1 : -1), 1, (1.25 - (i % 3) * 0.16) * k));
	const lx = VW * (happy ? 0.52 : tall ? 0.33 : 0.425);
	at(c, lx, hill(lx) + 3, () => drawLars(c, { t, run: 0, weapon: happy ? 9 : save.own[save.own.length - 1], armor: save.armor, swing: -1 }), 1, 2.35 * k);
}

function paint() {
	if (screen === "play" && G) drawGame();
	else if (screen === "title" || screen === "help") drawPoster(clock, false);
	else if (screen === "end") drawPoster(clock, true);
	else if (G && (screen === "result" || screen === "world")) drawGame();
}

// Menus -------------------------------------------------------------------------

const de = (v) => v.toLocaleString("de-DE");
const starRow = (n) => `<span class="stars" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
const levelText = (n) => (n % 10 ? "Level " + n : "Level " + n + ": " + WORLDS[worldOf(n)].boss);
let picked = 1;

function show(name) {
	screen = name;
	if (name !== "play") { paused = false; Object.assign(inp, { l: false, r: false, jump: false, atk: false, down: false }); }
	document.body.dataset.screen = name;
	for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== name;
	$("hud").hidden = name !== "play";
	document.querySelectorAll(".purse b").forEach((e) => (e.textContent = de(save.coins)));
	soundLabel();
	if (name === "title") {
		const w = worldOf(save.top);
		$("go").textContent = save.ts ? `Level ${save.top} spielen` : "Spiel starten";
		$("story").hidden = !!save.ts; $("progress").hidden = !save.ts;
		$("progress").innerHTML = `<b>Welt ${w + 1}: ${WORLDS[w].name}</b><span>${de(starSum())} von 300 Sternen</span><span><span class="coin"></span>${de(save.coins)} Münzen</span>`;
	} else if (name === "saves") buildSaves();
	else if (name === "map") buildMap();
	else if (name === "shop") buildShop();
	else if (name === "result") buildResult();
	else if (name === "end") $("endText").textContent = `Lars hat alle 100 Level bestanden. Flamm Grudo ist gelöscht, und die Blue Blys feiern in ihrer blauen Welt. Du hast ${de(starSum())} von 300 Sternen.`;
	resize(); paint();
	const f = document.querySelector(`#${name} [data-first]`);
	if (f) f.focus({ preventScroll: true });
	if (name === "play") cv.focus({ preventScroll: true });
}

function enter(n) {
	picked = n; wake();
	if (n % 10 === 1 && !save.stars[n]) {
		const w = worldOf(n);
		newGame(n);
		$("worldName").textContent = `Welt ${w + 1}: ${WORLDS[w].name}`;
		$("worldText").textContent = WORLDS[w].story;
		show("world");
	} else play(n);
}
function play(n) {
	newGame(n); paused = false; hudKey = ""; document.body.classList.remove("paused");
	$("pause").hidden = true;
	show("play");
	banner(levelText(n));
}
let bannerT = 0;
function banner(s) { $("banner").textContent = s; $("banner").classList.add("on"); clearTimeout(bannerT); bannerT = setTimeout(() => $("banner").classList.remove("on"), 1700); }

function setPause(on) {
	if (screen !== "play" || paused === on || (on && G.won)) return;
	paused = on; $("pause").hidden = !on; document.body.classList.toggle("paused", on);
	Object.assign(inp, { l: false, r: false, jump: false, atk: false, down: false });
	if (on) { store(); $("resume").focus(); } else cv.focus({ preventScroll: true });
}

function buildMap() {
	$("starSum").textContent = `${starSum()} von 300 Sternen`;
	$("worlds").innerHTML = WORLDS.map((w, i) => {
		const lock = i * 10 + 1 > save.top;
		return `<article style="--a:${w.sky[0]};--b:${w.hills[2]};--on:${i >= 7 ? "#fff" : "#0b1b52"}" class="${lock ? "lock" : ""}"><header><h3>Welt ${i + 1}: ${w.name}</h3><p>Boss: ${w.boss}</p></header><canvas width="180" height="180" data-boss="${i}" aria-hidden="true"></canvas><ol>${Array.from({ length: 10 }, (_, k) => {
			const n = i * 10 + k + 1, open = n <= save.top;
			return `<li><button id="level-${n}" data-n="${n}" ${open ? "" : "disabled"} class="${n === save.top && !save.won ? "now" : ""} ${k === 9 ? "boss" : ""}" aria-label="${levelText(n)}${open ? "" : ", noch gesperrt"}">${n}</button>${save.stars[n] ? starRow(save.stars[n]) : ""}</li>`;
		}).join("")}</ol></article>`;
	}).join("");
	for (const c of document.querySelectorAll("[data-boss]")) { const x = c.getContext("2d"), i = +c.dataset.boss; x.translate(90, 168); x.scale(1.62, 1.62); drawMonster(x, i, i * 1.7, { dir: 1, open: 0.6, arm: 0.2 }); }
	const now = $("level-" + save.top);
	if (now) { now.scrollIntoView({ block: "center" }); now.focus({ preventScroll: true }); }
}

function buildShop() {
	const buy = (id, price, more = "") => `<button data-buy="${id}" ${save.coins < price ? "disabled" : ""}>${more || "Kaufen"} <span class="coin"></span>${de(price)}</button>`;
	const next = WEAPONS.findIndex((_, i) => !save.own.includes(i));
	$("weapons").innerHTML = WEAPONS.map((k, i) => {
		const own = save.own.includes(i), eq = save.eq === i;
		const power = k.dmg * (k.shot ? k.shot.n : 1) + (k.reach && k.shot ? k.shot.dmg : 0);
		return `<li class="${eq ? "eq" : ""}${i === next ? " next" : ""}"><canvas width="150" height="170" data-w="${i}" aria-hidden="true"></canvas><h3>${k.name}</h3><p>${k.text}</p><p class="pow">Stärke ${power}<span><i style="width:${(100 * Math.log(power / 6)) / Math.log(375 / 6)}%"></i></span></p>${eq ? '<button disabled class="worn">In der Hand</button>' : own ? `<button data-eq="${i}" class="alt">Nehmen</button>` : buy("w" + i, k.price)}</li>`;
	}).join("");
	for (const c of document.querySelectorAll("[data-w]")) { const x = c.getContext("2d"); const bow = c.dataset.w === "7"; x.translate(bow ? 88 : 62, bow ? 88 : 138); x.rotate(0.32); x.scale(1.95, 1.95); drawWeapon(x, +c.dataset.w); }
	const pp = potionPrice(save.top), done = '<button disabled class="worn">Gekauft</button>';
	$("extras").innerHTML = [
		["Blautrank", `Heilt drei Herzen im Kampf. Du hast ${save.pot} von ${MAX_POTIONS}.`, save.pot < MAX_POTIONS ? buy("pot", pp) : '<button disabled class="worn">Tasche voll</button>'],
		["Extra Herz", `Lars hat ${5 + save.hearts} Herzen, höchstens 10.`, save.hearts < HEART_PRICE.length ? buy("heart", HEART_PRICE[save.hearts]) : done],
		[ARMOR_NAME[Math.min(save.armor, 2)], save.armor < 3 ? "Jeder Treffer tut ein halbes Herz weniger weh, mindestens aber ein halbes Herz." : "Beste Rüstung angelegt.", save.armor < 3 ? buy("armor", ARMOR_PRICE[save.armor]) : done],
		["Münzmagnet", "Zieht Münzen in der Nähe an.", save.magnet ? done : buy("magnet", MAGNET_PRICE)],
	].map(([a, b, c]) => `<li><h3>${a}</h3><p>${b}</p>${c}</li>`).join("");
}
function purchase(id) {
	const pay = (p) => { if (save.coins < p) return false; save.coins -= p; return true; };
	if (id[0] === "w") { const i = +id.slice(1); if (!save.own.includes(i) && pay(WEAPONS[i].price)) { save.own.push(i); save.own.sort((a, b) => a - b); save.eq = i; } }
	else if (id === "pot") { if (save.pot < MAX_POTIONS && pay(potionPrice(save.top))) save.pot++; }
	else if (id === "heart") { if (save.hearts < HEART_PRICE.length && pay(HEART_PRICE[save.hearts])) save.hearts++; }
	else if (id === "armor") { if (save.armor < 3 && pay(ARMOR_PRICE[save.armor])) save.armor++; }
	else if (!save.magnet && pay(MAGNET_PRICE)) save.magnet = true;
	wake(); sfx.flag(); store(); show("shop");
}

function buildResult() {
	const r = G.result, w = worldOf(r.n);
	$("resTitle").textContent = r.n % 10 ? `Level ${r.n} geschafft` : `${WORLDS[w].boss} ist besiegt`;
	$("resStars").innerHTML = starRow(r.stars);
	$("resText").textContent = r.n % 10 ? "Ein Blue Bly ist wieder frei." : `Die Welt ${WORLDS[w].name} gehört wieder den Blue Blys.`;
	$("resList").innerHTML = [["Bis zum Käfig gekommen", true], ["80 % der Münzen gesammelt", r.many], ["Ohne Niederlage", r.clean]].map(([a, b]) => `<li class="${b ? "on" : ""}">${a}</li>`).join("");
	$("resCoins").textContent = `${de(r.coins)} Münzen gesammelt, ${de(r.bonus)} als Belohnung`;
	const k = WEAPONS.findIndex((_, i) => !save.own.includes(i));
	const can = k > 0 && save.coins >= WEAPONS[k].price;
	$("resShop").textContent = can ? `${WEAPONS[k].name} kaufen` : "Zum Laden";
	$("next").textContent = `Weiter zu Level ${r.n + 1}`;
	$("resSave").hidden = r.n % 10 > 0 || cloudOk; // once a world, if the save is on this device only
}

// The save: where it is kept, the code, loading a code and undoing that.
const facts = (s) => `Level ${s.top}, ${de(starSum(s))} Sterne, ${de(s.coins)} Münzen`;
function savePlace() {
	$("savePlace").textContent = cloudOk ? "Gesichert auf diesem Gerät und in deinem Claude-Konto." : localOk ? "Gesichert nur auf diesem Gerät. Safari und das Symbol auf dem Home-Bildschirm haben getrennte Spielstände. Mit dem Code nimmst du deinen Stand mit." : "Dieser Browser speichert nichts. Schreib dir den Code auf, bevor du das Spiel schließt.";
}
function buildSaves() {
	$("saveNow").textContent = facts(save); savePlace();
	$("codeOut").innerHTML = toCode().split("-").map((t) => `<span>${t}</span>`).join("");
	$("codeOut").setAttribute("aria-label", toCode());
	$("codeMsg").textContent = $("loadMsg").textContent = "";
	$("loadAsk").hidden = $("wipeAsk").hidden = true;
	const old = readLocal(OLD_KEY);
	$("oldBox").hidden = !old;
	if (old) $("oldText").textContent = facts(old);
}
// Two ways to copy, both started inside the tap: older iPhones only know the second one.
async function copyCode() {
	const text = toCode(), box = document.createElement("textarea");
	let modern = null, ok = false;
	try { modern = navigator.clipboard.writeText(text); modern.catch(() => {}); } catch { /* not there */ }
	box.value = text; box.readOnly = true; box.className = "copy"; document.body.append(box);
	try { box.focus({ preventScroll: true }); box.select(); box.setSelectionRange(0, text.length); ok = document.execCommand("copy"); } catch { /* not allowed */ }
	box.remove(); $("codeCopy").focus({ preventScroll: true });
	if (!ok && modern) try { await modern; ok = true; } catch { /* not allowed */ }
	$("codeMsg").textContent = ok ? "Kopiert. Mach zur Sicherheit auch ein Bildschirmfoto." : "Kopieren klappt hier nicht. Mach ein Bildschirmfoto oder schreib den Code ab.";
}
let loaded = null;
function askLoad() {
	loaded = fromCode($("codeIn").value);
	$("loadAsk").hidden = !loaded;
	$("loadMsg").textContent = loaded ? "" : "Dieser Code stimmt nicht. Er hat 16 Zeichen. Vergleiche ihn bitte noch einmal.";
	if (!loaded) return;
	const back = save.ts && loaded.top < save.top;
	$("loadText").textContent = `Im Code: ${facts(loaded)}.` + (save.ts ? ` Jetzt: ${facts(save)}.` : "") + (back ? " Achtung, der Code ist weiter zurück als dein jetziger Stand." : "");
	$("loadYes").textContent = `Level ${loaded.top} laden`;
	$("loadAsk").scrollIntoView({ block: "nearest" }); $("loadYes").focus({ preventScroll: true });
}

// HUD: only touched when something in it changed.
let hudKey = "";
function hud() {
	const p = G.p, b = G.boss, key = [p.hp, maxHp(), save.coins, save.pot, save.eq, b.awake && b.hp > 0, Math.ceil((b.hp / b.max) * 100), G.n].join();
	if (key === hudKey) return;
	const old = hudKey; hudKey = key;
	let h = "";
	for (let i = 0; i < maxHp() / 2; i++) h += `<i class="${p.hp >= i * 2 + 2 ? "full" : p.hp === i * 2 + 1 ? "half" : ""}"></i>`;
	$("hearts").innerHTML = h;
	$("hearts").setAttribute("aria-label", `${p.hp / 2} von ${maxHp() / 2} Herzen`);
	$("hudCoins").textContent = de(save.coins);
	$("hudLevel").textContent = "Level " + G.n;
	$("potN").textContent = save.pot;
	if (!old || +$("swap").dataset.k !== save.eq) {
		$("swap").dataset.k = save.eq; $("swap").setAttribute("aria-label", "Waffe wechseln, jetzt " + WEAPONS[save.eq].name);
		const x = $("swapPic").getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 88, 88); x.translate(save.eq === 7 ? 50 : 30, save.eq === 7 ? 46 : 70); x.rotate(0.6); x.scale(1.05, 1.05); drawWeapon(x, save.eq);
	}
	$("bossbar").hidden = !(b.awake && b.hp > 0);
	$("bossName").textContent = b.name;
	$("bossHp").style.width = Math.max(0, (100 * b.hp) / b.max) + "%";
}
// The first level explains the controls while you walk.
function hints() {
	const touch = document.body.classList.contains("touch"), x = G.p.x / T, L = G.L;
	let s = "";
	if (G.n === 1 && !G.won) {
		const pit = L.g.indexOf(PIT);
		if (x < 8) s = touch ? "Laufe mit den Pfeilen links unten" : "Laufe mit den Pfeiltasten oder A und D";
		else if (pit > 0 && x > pit - 9 && x < pit + 1) s = touch ? "Drücke Sprung, um über die Lava zu kommen" : "Springe mit der Leertaste über die Lava";
		else if (L.enemies.some((e) => e.x / T - x < 9 && e.x / T - x > -3)) s = touch ? "Drücke Schlag, um das Monster zu treffen" : "Schlage mit der Taste X oder J zu";
		else if (G.open) s = "Der Käfig ist offen, befreie den Blue Bly";
		else if (G.boss.awake) s = "Besiege den Wächter, dann öffnet sich der Käfig";
	}
	if ($("hint").textContent !== s) { $("hint").textContent = s; $("hint").hidden = !s; }
}

// Input ----------------------------------------------------------------------------

const KEYS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowDown: "down", KeyS: "down", ArrowUp: "jump", KeyW: "jump", Space: "jump", KeyX: "atk", KeyJ: "atk", KeyK: "atk" };
function press(k, on) {
	if (k === "jump" && on && !inp.jump) inp.jumpBuf = 0.13;
	inp[k] = on;
}
addEventListener("keydown", (e) => {
	if (e.ctrlKey || e.metaKey || e.altKey) return;
	if (screen !== "play") { if (e.key === "Escape" && ["map", "shop", "help", "saves"].includes(screen)) show("title"); return; }
	if (e.code === "Escape" || e.code === "KeyP") { e.preventDefault(); if (!e.repeat) setPause(!paused); return; }
	if (paused) return;
	if (KEYS[e.code]) { e.preventDefault(); if (!e.repeat) press(KEYS[e.code], true); }
	else if (!e.repeat && (e.code === "KeyE" || e.code === "KeyC")) drink();
	else if (!e.repeat && e.code === "KeyQ") nextWeapon();
});
addEventListener("keyup", (e) => { if (KEYS[e.code]) press(KEYS[e.code], false); });
addEventListener("blur", () => setPause(true));
const touchOn = () => document.body.classList.add("touch");
if (matchMedia("(pointer: coarse)").matches) touchOn();
addEventListener("touchstart", touchOn, { once: true, passive: true });

// Left and right are one pad, so a thumb can slide between them.
const fingers = new Map(), pad = $("pad");
function padMove(e) {
	const r = pad.getBoundingClientRect();
	fingers.set(e.pointerId, e.clientX < r.left + r.width / 2 ? "l" : "r");
	const v = [...fingers.values()];
	inp.l = v.includes("l"); inp.r = v.includes("r");
	pad.dataset.on = inp.l ? "l" : inp.r ? "r" : "";
}
const padEnd = (e) => { fingers.delete(e.pointerId); const v = [...fingers.values()]; inp.l = v.includes("l"); inp.r = v.includes("r"); pad.dataset.on = v[0] || ""; };
pad.addEventListener("pointerdown", (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); padMove(e); });
pad.addEventListener("pointermove", (e) => { if (fingers.has(e.pointerId)) padMove(e); });
pad.addEventListener("pointerup", padEnd); pad.addEventListener("pointercancel", padEnd);
for (const [id, k] of [["btnJump", "jump"], ["btnAtk", "atk"]]) {
	const b = $(id), off = () => { press(k, false); b.classList.remove("on"); };
	b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(k, true); b.classList.add("on"); });
	b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off);
}
document.addEventListener("contextmenu", (e) => { if (screen === "play") e.preventDefault(); });

document.addEventListener("click", (e) => {
	const b = e.target.closest("button");
	if (!b) return;
	wake();
	if (b.dataset.go) show(b.dataset.go);
	else if (b.dataset.n) enter(+b.dataset.n);
	else if (b.dataset.buy) purchase(b.dataset.buy);
	else if (b.dataset.eq) { save.eq = +b.dataset.eq; store(); show("shop"); }
	else if (b.classList.contains("mute")) setSound(!save.sound);
});
$("go").onclick = () => enter(save.top);
$("start").onclick = () => play(picked);
$("next").onclick = () => enter(G.n + 1);
$("again").onclick = () => play(G.n);
$("resume").onclick = () => setPause(false);
$("restart").onclick = () => play(G.n);
$("btnPause").onclick = () => setPause(true);
$("btnPot").onclick = () => { drink(); cv.focus({ preventScroll: true }); };
$("swap").onclick = () => { nextWeapon(); cv.focus({ preventScroll: true }); };
$("wipe").onclick = () => { $("wipeAsk").hidden = false; $("wipeNo").focus(); };
$("wipeNo").onclick = () => { $("wipeAsk").hidden = true; $("wipe").focus(); };
$("wipeYes").onclick = () => { replaceSave(cleanSave(null)); show("title"); };
$("codeCopy").onclick = copyCode;
$("codeIn").oninput = () => { $("loadAsk").hidden = true; $("loadMsg").textContent = ""; };
$("loadForm").onsubmit = (e) => { e.preventDefault(); askLoad(); };
$("loadNo").onclick = () => { $("loadAsk").hidden = true; $("codeIn").focus(); };
$("loadYes").onclick = () => { if (!loaded) return; replaceSave(loaded); loaded = null; $("codeIn").value = ""; show("title"); };
$("oldLoad").onclick = () => { const s = readLocal(OLD_KEY); if (s) { replaceSave(s); show("title"); } };
// The phone may close the game at any time once it is in the background.
const keep = () => { if (save.ts || screen === "play") store(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) { setPause(true); keep(); } });
addEventListener("pagehide", keep);

// Clockwork ---------------------------------------------------------------------------

const DT = 1 / 120;
let clock = 0, lastT = 0, acc = 0;
function frame(now) {
	requestAnimationFrame(frame);
	const dt = Math.min(0.05, (now - lastT) / 1000 || 0);
	lastT = now; clock += dt;
	music();
	if (screen === "play" && !paused) {
		acc += dt;
		while (acc >= DT && screen === "play") { step(DT); acc -= DT; }
		if (screen === "play") { hud(); hints(); }
		paint();
	} else if ((screen === "title" || screen === "help" || screen === "end") && !calm.matches) paint();
}

function start(data) {
	if (data && data.save) { const s = cleanSave(data.save); if (better(s, save)) save = s; }
	if (data && typeof data.code === "string") $("codeIn").value = data.code;
	const at0 = save.ts;
	show("title");
	requestAnimationFrame(frame);
	document.fonts?.ready.then(() => paint());
	joinCloud(at0);
}
window.claude?.hot?.snapshot(() => ({ save, code: $("codeIn").value }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
