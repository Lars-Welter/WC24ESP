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
const FRESH = { v: 1, ts: 0, era: 0, top: 1, won: false, stars: {}, coins: 0, own: [0], eq: 0, hearts: 0, armor: 0, magnet: false, pot: 0, sound: true, won2: false, clothes: [0], wear: 0, mounts: [], mount: 0, found: {},
	won3: false, won4: false, mode: 1, hero: {}, met: {}, built: [], task: { k: 0, n: 0 }, crop: 0, well: 0, mini: { catch: 0, dance: 0, race: 0, quiz: 0 }, day: { d: 0, t: 0, k: 0 }, duo: 0, dare: {},
	cards: {}, gears: {}, kids: {}, hats: [], hat: 0, mhat: 0, parade: {}, flip: {}, fish: {}, raid: {}, cut: 1, was: 0, lift: {}, pals: {}, pal: 0, cellar: {} };

const maxPot = (s) => MAX_POTIONS + (s.won ? 2 : 0);
function cleanSave(o) {
	const s = JSON.parse(JSON.stringify(FRESH)), num = (v, a, b) => clamp(Math.floor(Number(v) || 0), a, b);
	if (!o || typeof o !== "object") return s;
	s.ts = num(o.ts, 0, 9e15);
	s.era = num(o.era, 0, 9e15);
	s.won = o.won === true;
	s.won2 = s.won && o.won2 === true;
	s.won3 = s.won2 && o.won3 === true;
	s.won4 = s.won3 && o.won4 === true;
	s.top = s.won3 ? num(o.top, 301, LEVELS) : s.won2 ? num(o.top, 201, 300) : s.won ? num(o.top, 101, 200) : num(o.top, 1, 100); // a part opens when the one before is won
	// A save from the time with ten levels in a world: was remembers the old number until the player has read the news.
	s.cut = 1; s.was = o.cut ? num(o.was, 0, LEVELS) : (o.ts || o.code) && s.top > 1 ? s.top : 0; s.top = stepOn(s.top);
	for (const n of PATH) if (o.stars && o.stars[n]) s.stars[n] = num(o.stars[n], 1, 3);
	s.coins = num(o.coins, 0, 9999999);
	s.own = [0];
	if (Array.isArray(o.own)) for (let i = 1; i < WEAPONS.length; i++) if (o.own.includes(i)) s.own.push(i);
	s.eq = s.own.includes(o.eq) ? o.eq : 0;
	if (o.lift && typeof o.lift === "object") for (const i of s.own) { const v = num(o.lift[i], 0, WEAPONS.length - 1); if (v > i) s.lift[i] = v; } // improved weapons
	s.hearts = num(o.hearts, 0, HEART_PRICE.length);
	s.armor = num(o.armor, 0, ARMOR_PRICE.length);
	s.magnet = o.magnet === true;
	s.pot = num(o.pot, 0, maxPot(s));
	if (Array.isArray(o.clothes)) for (let i = 1; i < CLOTHES.length; i++) if (o.clothes.includes(i)) s.clothes.push(i);
	s.wear = s.clothes.includes(o.wear) ? o.wear : 0;
	if (Array.isArray(o.mounts)) for (let i = 1; i < MOUNTS.length; i++) if (o.mounts.includes(i)) s.mounts.push(i);
	s.mount = s.mounts.includes(o.mount) ? o.mount : 0;
	s.sound = o.sound !== false;
	for (const n of PATH) if (o.found && o.found[n]) s.found[n] = 1; // secret passages
	s.mode = o.mode === undefined ? 1 : num(o.mode, 0, 2);
	for (const n of PATH) if (o.hero && o.hero[n]) s.hero[n] = 1; // won the heroic way
	for (const n of PATH) if (o.dare && o.dare[n]) s.dare[n] = 1; // the extra goal
	if (o.met && typeof o.met === "object") for (const k in o.met) if (/^([a-z]:[a-z0-9]{1,12}|set\d)$/.test(k)) s.met[k] = 1;
	oldBosses(s);
	const marks = (k, to, max, key = /^\d+$/) => { if (o[k] && typeof o[k] === "object") for (const i in o[k]) if (key.test(i) && !(i > to)) { const v = num(o[k][i], 0, max); if (v) s[k][i] = v; } };
	marks("cards", 30, 1); marks("gears", LEVELS, 1); marks("kids", LEVELS, 1); marks("flip", LEVELS, 3); for (const k of ["gears", "kids", "flip"]) for (const n in s[k]) if (!ON_PATH.has(+n)) delete s[k][n]; marks("fish", FISH.length, 999); marks("raid", RAIDS.length, 3); marks("pals", PALS.length - 1, 99); s.pal = s.pals[o.pal] >= HATCH ? num(o.pal, 0, 99) : 0; marks("cellar", 0, 99999, /^(best|runs|jam|sum)$/); marks("parade", 0, 99999999, /^(all|[a-d])\d{0,2}$/);
	if (Array.isArray(o.hats)) for (let i = 1; i < HUTS.length; i++) if (o.hats.includes(i)) s.hats.push(i);
	s.hat = s.hats.includes(o.hat) ? o.hat : 0; s.mhat = s.hats.includes(o.mhat) ? o.mhat : 0;
	if (Array.isArray(o.built)) s.built = HOUSES.map((h) => h.id).filter((k) => o.built.includes(k));
	for (const k of ["task", "mini", "day"]) if (o[k] && typeof o[k] === "object") for (const i in s[k]) s[k][i] = num(o[k][i], 0, 99999999);
	s.crop = num(o.crop, 0, 99999); s.well = num(o.well, 0, 99999999); s.duo = num(o.duo, 0, 2);
	return s;
}
const starSum = (s = save) => Object.values(s.stars).reduce((a, b) => a + b, 0);
// Which of two saves is kept: a later deliberate choice (era: code loaded, old save fetched
// back, save deleted) wins, then the one that got further, and only then the newer one.
function better(a, b) {
	for (const d of [a.era - b.era, a.won4 - b.won4, a.won3 - b.won3, a.won2 - b.won2, a.won - b.won, a.top - b.top, starSum(a) - starSum(b)]) if (d) return d > 0;
	return a.ts > b.ts;
}
const readLocal = (key) => { try { const t = localStorage.getItem(key); return t ? cleanSave(JSON.parse(t)) : null; } catch { return null; } };
const writeLocal = (key, s) => { try { localStorage.setItem(key, JSON.stringify(s)); return true; } catch { return false; } };
try { const t = localStorage.getItem(KEY), o = t && JSON.parse(t); if (o && o.ts && !o.cut) localStorage.setItem("blue-world-400", t); } catch { /* no copy of the long way then */ }
let save = readLocal(KEY) || cleanSave(null), localOk = true;
let cloudDoc = null, cloudBusy = false, cloudAgain = false, cloudOk = false;

// In levels that people compare Lars gets the same things as everybody else. His own
// ones wait here meanwhile, and only they are saved.
let loan = null;
function lend(kit) { giveBack(); loan = {}; for (const k in kit) loan[k] = save[k]; Object.assign(save, kit); }
function giveBack() { if (loan) Object.assign(save, loan); loan = null; }
const kept = () => (loan ? { ...save, ...loan } : save);

function store() {
	save.ts = Date.now();
	const other = readLocal(KEY); // a second tab may have got further meanwhile
	if (!loan && other && better(other, save)) save = other;
	localOk = writeLocal(KEY, kept());
	if (IN_HUB) writeLocal("lerex:blue-world", `Level ${levelNo(kept().top)}`);
	pushCloud();
}
// Replaces the save on purpose and keeps the one before, so that this can be undone.
function replaceSave(s) {
	giveBack();
	if (save.ts) writeLocal(OLD_KEY, save);
	s.sound = save.sound; s.era = Math.max(Date.now(), save.era + 1);
	save = s; store();
}
async function pushCloud() {
	if (!cloudDoc) return;
	if (cloudBusy) { cloudAgain = true; return; }
	cloudBusy = true;
	try { await cloudDoc.set({ json: JSON.stringify(kept()) }); cloudOk = true; } catch { cloudOk = false; /* the copy in this browser stays */ }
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
				if (save.ts && better(save, { ...other, era: save.era })) writeLocal(OLD_KEY, kept());
				loan = null; save = other; cloudOk = true;
				localOk = writeLocal(KEY, save);
				if (screen !== "play") show(screen);
				return;
			}
		}
		if (save.ts) pushCloud();
	} catch { /* offline or signed out */ }
}

// The progress as a code of 16 letters and digits, short enough to write down, or of 24, 28
// or 36 in the later parts, because there is more to remember then. It holds
// how many stars there are, not in which level. Letters that look like digits are left out.
const SIGNS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const FIELDS = [7, 1, 24, 9, 4, 3, 2, 1, 2, 9]; // bits, 62 in all; 18 more bits check for typos
const FIELDS3 = [9, 2, 24, 22, 5, 4, 3, 1, 3, 10, 10, 6, 4, 3, 12, 2]; // 120 bits and 20 for typos
const FIELDS4 = [9, 3, 24, 28, 5, 4, 3, 1, 3, 11, 14, 10, 4, 4, 12, 2, 16, 5, 2]; // 160 bits and 20 for typos
const FIELDS2 = [8, 1, 24, 18, 5, 4, 3, 1, 3, 10, 8, 4, 8, 3]; // 100 bits and 20 for typos
// A code since the way got shorter has another check number, so that both kinds can be told apart.
const SHORT = 0x155n;
const codeCheck = (v) => ((v * 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn) >> 46n;
const codeMask = (c) => ((c + 1n) * 0x2545f4914f6cdd1dn) & 0x3fffffffffffffffn;
const packBits = (all, fields) => all.reduce((v, x, i) => (v << BigInt(fields[i])) | BigInt(x), 0n);
function unpackBits(v, fields) { const f = []; for (let i = fields.length - 1; i >= 0; i--) { const b = BigInt(fields[i]); f[i] = Number(v & ((1n << b) - 1n)); v >>= b; } return f; }
const check2 = (v) => (((v ^ (v >> 53n)) * 0x9e3779b97f4a7c15f39cc0605cedc835n) & ((1n << 128n) - 1n)) >> 108n;
const mask3 = (c) => ((c + 1n) * 0x2545f4914f6cdd1d5851f42d4c957f2dn) & ((1n << 120n) - 1n);
const mask4 = (c) => ((c + 1n) * 0x2545f4914f6cdd1d5851f42d4c957f2d14057b7ef767814fn) & ((1n << 160n) - 1n);
const mask2 = (c) => ((c + 1n) * 0x2545f4914f6cdd1d5851f42d4c957f2dn) & ((1n << 100n) - 1n);
// Improved weapons hang behind a code of 36: two of them in every four signs. The check number covers them too.
const tailSum = (list) => list.reduce((h, b, i) => check2(((h << 20n) | b) + BigInt(i)), 1n);
const tailMask = (c, i) => check2(c * 77n + BigInt(i) + 5n);
const bitsOf = (list) => list.reduce((a, i) => a | (1 << i), 0) >> 1;
const houseBits = (s) => HOUSES.reduce((a, h, i) => a | (s.built.includes(h.id) ? 1 << i : 0), 0);
function toCode(s = save) {
	const far = s.won2 || s.built.length || s.mode !== 1;
	const lifts = Object.keys(s.lift).map((i) => (BigInt(i) << 5n) | BigInt(s.lift[i])), tail = [];
	for (let i = 0; i < lifts.length; i += 2) tail.push((lifts[i] << 10n) | (lifts[i + 1] || 0n));
	if (lifts.length || s.won3 || s.hats.length || s.clothes.some((i) => i > 10)) {
		const v = packBits([s.top, s.won4 ? 4 : s.won3 ? 3 : s.won2 ? 2 : s.won ? 1 : 0, s.coins, bitsOf(s.own), s.eq, s.hearts, s.armor, s.magnet ? 1 : 0, s.pot, starSum(s), bitsOf(s.clothes), bitsOf(s.mounts), s.wear, s.mount, houseBits(s), s.mode, bitsOf(s.hats.filter((i) => i < 17)), s.hat, 0], FIELDS4), c = check2(v) ^ SHORT ^ (tail.length ? tailSum(tail) : 0n);
		return [spell(((v ^ mask4(c)) << 20n) | c, 36), ...tail.map((b, i) => spell(b ^ tailMask(c, i), 4))].join("-");
	}
	if (far) {
		const v = packBits([s.top, s.won3 ? 3 : s.won2 ? 2 : s.won ? 1 : 0, s.coins, bitsOf(s.own), s.eq, s.hearts, s.armor, s.magnet ? 1 : 0, s.pot, starSum(s), bitsOf(s.clothes), bitsOf(s.mounts), s.wear, s.mount, houseBits(s), s.mode], FIELDS3), c = check2(v) ^ SHORT;
		return spell(((v ^ mask3(c)) << 20n) | c, 28);
	}
	const two = s.won, own = bitsOf(s.own), base = [s.top, two ? (s.won2 ? 1 : 0) : 0, s.coins, own, s.eq, s.hearts, s.armor, s.magnet ? 1 : 0, s.pot, starSum(s)];
	const v = two ? packBits([...base, bitsOf(s.clothes), bitsOf(s.mounts), s.wear, s.mount], FIELDS2) : packBits(base, FIELDS), c = (two ? check2(v) : codeCheck(v)) ^ SHORT;
	return two ? spell(((v ^ mask2(c)) << 20n) | c, 24) : spell(((v ^ codeMask(c)) << 18n) | c, 16);
}
function spell(k, n) { let t = ""; for (let i = 0; i < n; i++) { t = SIGNS[Number(k & 31n)] + t; k >>= 5n; } return t.match(/.{4}/g).join("-"); }
// A code knows only the sum of the stars; they are spread over the finished levels.
// done: the last finished level. An old code has counted the stars of all ten levels of a world.
function spread(sum, done, long) {
	const stars = {}, way = PATH.filter((n) => n <= done), m = way.length, all = long && done ? Math.round((sum * m) / done) : sum;
	way.forEach((n, i) => { stars[n] = clamp(Math.floor(all / m) + (i < all % m ? 1 : 0), 1, 3); }); return stars;
}
const ownList = (bits) => WEAPONS.map((_, i) => i).filter((i) => (bits >> i) & 1);
const listOf = (bits) => Array.from({ length: 30 }, (_, i) => i).filter((i) => (bits >> i) & 1);
function fromCode(text) {
	const long = text.replace(/\s/g, "").match(/bw1(-[0-9a-z]{1,40}){11}/i);
	if (long) return fromLongCode(long[0].toLowerCase());
	const all = text.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"), more = all.length > 36 && all.length < 92 && all.length % 4 === 0, t = more ? all.slice(0, 36) : all;
	if (more && !/^[0-9A-HJKMNP-TV-Z]+$/.test(all)) return null;
	if (!/^([0-9A-HJKMNP-TV-Z]{16}|[0-9A-HJKMNP-TV-Z]{24}|[0-9A-HJKMNP-TV-Z]{28}|[0-9A-HJKMNP-TV-Z]{36})$/.test(t)) return null;
	let k = 0n;
	for (const c of t) k = (k << 5n) | BigInt(SIGNS.indexOf(c));
	if (t.length === 28) {
		const c = k & 0xfffffn, v = (k >> 20n) ^ mask3(c), long = check2(v) === c;
		if (!long && (check2(v) ^ SHORT) !== c) return null;
		const [top, end, coins, own, eq, hearts, armor, magnet, pot, sum, clothes, mounts, wear, mount, built, mode] = unpackBits(v, FIELDS3);
		return cleanSave({ top, won: end > 0, won2: end > 1, won3: end > 2, coins, own: ownList(own << 1), eq, hearts, armor, magnet: magnet === 1, pot, stars: spread(sum, end > 2 ? 300 : top - 1, long), code: 1, cut: long ? 0 : 1, clothes: ownList(clothes << 1), mounts: ownList(mounts << 1), wear, mount, built: HOUSES.filter((h, i) => (built >> i) & 1).map((h) => h.id), mode });
	}
	if (t.length === 36) {
		const c = k & 0xfffffn, v = (k >> 20n) ^ mask4(c), long = !more && check2(v) === c, lift = {};
		const tail = more ? all.slice(36).match(/.{4}/g).map((q, i) => [...q].reduce((a, z) => (a << 5n) | BigInt(SIGNS.indexOf(z)), 0n) ^ tailMask(c, i)) : [];
		if (!long && (check2(v) ^ SHORT ^ (more ? tailSum(tail) : 0n)) !== c) return null;
		for (const b of tail) for (const q of [Number(b >> 10n), Number(b & 1023n)]) if (q & 31) lift[q >> 5] = q & 31;
		const [top, end, coins, own, eq, hearts, armor, magnet, pot, sum, clothes, mounts, wear, mount, built, mode, hats, hat] = unpackBits(v, FIELDS4);
		return cleanSave({ top, won: end > 0, won2: end > 1, won3: end > 2, won4: end > 3, coins, own: ownList(own << 1), eq, hearts, armor, magnet: magnet === 1, pot, stars: spread(sum, end > 3 ? LEVELS : top - 1, long), code: 1, cut: long ? 0 : 1, clothes: listOf(clothes << 1), mounts: listOf(mounts << 1), wear, mount, built: HOUSES.map((h) => h.id).filter((_, i) => (built >> i) & 1), mode, hats: listOf(hats << 1), hat, lift });
	}
	const two = t.length === 24, c = two ? k & 0xfffffn : k & 0x3ffffn, v = two ? (k >> 20n) ^ mask2(c) : (k >> 18n) ^ codeMask(c);
	const sure = two ? check2(v) : codeCheck(v), before = sure === c;
	if (!before && (sure ^ SHORT) !== c) return null;
	const [top, end, coins, own, eq, hearts, armor, magnet, pot, sum, clothes, mounts, wear, mount] = unpackBits(v, two ? FIELDS2 : FIELDS);
	const won = two || end === 1, won2 = two && end === 1, done = won2 ? 200 : won && !two ? 100 : top - 1, stars = spread(sum, done, before);
	return cleanSave({ code: 1, cut: before ? 0 : 1, top, won, won2, coins, own: ownList(own << 1), eq, hearts, armor, magnet: magnet === 1, pot, stars, clothes: ownList(clothes << 1), mounts: ownList(mounts << 1), wear, mount });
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
	return cleanSave({ code: 1, top, won: won === 1, coins, own: ownList(own), eq, hearts, armor, magnet: magnet === 1, pot, stars });
}

// Rules of play -------------------------------------------------------------

let G = null; // the running level
let paused = false, screen = "title";
const inp = { l: false, r: false, down: false, jump: false, atk: false, jumpBuf: 0 };
const maxHp = () => (5 + save.hearts + (perk("baeckerei") ? 1 : 0)) * 2; // counted in half hearts

// job: everything that is not the next level of the story, for example the level of the day.
// It builds its own level; fair means that everybody has the same things.
function newGame(n, job = null, mirror = false) {
	const L = job && job.make ? job.make() : makeLevel(n), total = L.coins.length; // coins in cellars come on top
	for (const k of EXTRAS) if (!L[k]) L[k] = [];
	if (!L.life) addLife(L, n, job && job.seed);
	if (!job) addMore(L, n);
	G = {
		ride: save.mount, rideWait: 0, pow: freshPower(),
		job, mirror, low: save.mode, L, n, t: 0, coins: 0, picked: 0, total, deaths: 0, kills: 0,
		p: { x: 3 * T, y: L.g[3] * T, vx: 0, vy: 0, dir: 1, w: 20, h: 40, hp: maxHp(), inv: 0, ground: true, coyote: 0, atk: -1, cd: 0, run: 0, drop: 0, hits: null, on: null, air: 1 },
		safe: { x: 3 * T, y: L.g[3] * T }, spawn: { x: 3 * T, y: L.g[3] * T },
		shots: [], haz: [], loose: [], parts: [], texts: [], boss: null, open: false, won: 0, shake: 0, cam: 0, dead: 0, stop: 0,
	};
	const pals = !job && n > 3 ? friends(L, mode().more && (n < 60 ? 2 : mode().more)) : [];
	L.enemies.forEach((e, i) => initEnemy(e, i));
	for (const e of pals) e.dir = 1;
	addQuirk();
	if (!job && n > 2) G.dare = dareOf(L, n);
	makeBoss();
	if (save.duo && !(job && job.fair)) G.q = newLotte();
	if (L.boss && perk("garten")) G.pow.shield = 1;
	Object.assign(inp, { jumpBuf: 0 });
}
// Heroic: some monsters bring a friend, who sets out the other way. Halls and the start keep their number.
const STILL = ["turret", "spit", "worm", "mimic", "gargoyle", "rock", "golem", "kugel"];
function friends(L, each) {
	if (!each) return [];
	const own = L.halls.flatMap((h) => h.list || []), list = L.enemies.filter((e) => !e.captain && e.x > 24 * T && !STILL.includes(e.type) && !own.includes(e)).filter((e, i) => i % each === 1).map((e) => ({ ...e }));
	L.enemies.push(...list); return list;
}
function initEnemy(e, i) {
	const k = { glut: [1, 28, 28, 2], frog: [1.1, 28, 26, 2], fly: [0.8, 26, 24, 2], spit: [1.3, 28, 34, 3], rock: [2.6, 38, 38, 5], ghost: [1.1, 26, 32, 3] }[e.type] || KIND2[e.type];
	Object.assign(e, { id: i, hp: enemyHp(G.n) * k[0], w: k[1], h: k[2], drop: k[3], dir: -1, vx: 0, vy: 0, t: i * 0.7, stun: 0, flash: 0, ground: true, x0: e.x, y0: e.type === "fly" ? e.y - 50 : e.type === "ghost" ? e.y - 30 : e.y });
	e.max = e.hp;
	e.y = e.y0;
	placeFoe(e);
	placeSwimmer(e, i);
}
const GUARDS = [["charge"], ["volley", "charge"], ["leap", "charge"], ["volley", "leap"], ["charge", "pillars"], ["leap", "rain", "charge"], ["pillars", "volley"]];
function makeBoss() {
	const { L, n } = G, big = L.boss, end = n % 100 === 0, two = n > 100;
	const size = n >= 200 && end ? 2.3 : end ? 2.15 : two ? (big ? 1.5 : 1) : big ? 1.7 : 1.05;
	const pool = Math.min(GUARDS.length, 1 + Math.floor((n + 4) / 7));
	const hp = enemyHp(n) * (n >= 300 && end ? 40 : end ? 54 : big ? 26 : 6.2) * (two ? 1.25 : 1 + Math.max(0, n - 45) / 170) * (n < 4 ? 0.75 : 1);
	G.boss = {
		x: L.guard.x, y: L.guard.y, dir: -1, vx: 0, vy: 0, size, w: 56 * size, h: 66 * size, hp, max: hp, st: "sleep", t: 0, atks: big ? WORLDS[L.w].atk : n > 300 ? GUARDS4[(n * 5) % GUARDS4.length] : n > 200 ? GUARDS3[(n * 5) % GUARDS3.length] : two ? GUARDS2[(n * 5) % GUARDS2.length] : GUARDS[(n * 5) % pool],
		i: 0, flash: 0, awake: false, big, name: big ? WORLDS[L.w].boss : "Käfigwächter", look: L.w, open: 0, arm: 0, n: 0, id: -1,
	};
	newGuard(G.boss);
}

const groundRow = (x) => { const g = G.L.g, c = Math.floor(x / T); return c < 0 || c >= g.length ? 0 : g[c]; };
const groundY = (x) => groundRow(x) * T;
const foeDmg = () => {
	const w = G.L.w, m = mode(), raw = Math.max(1, (w > 19 ? (w > 34 ? 13 : w > 26 ? 12 : 11) : w > 15 ? 5 + Math.floor((w - 9) / 2) : w > 9 ? 5 + Math.ceil((w - 9) / 2) : 1 + Math.floor((w + 1) / 2.2) + (w > 3 ? 1 : 0)) - save.armor - (wears(7) ? 1 : 0));
	return m.dmg > 1 ? Math.max(Math.ceil(maxHp() / m.bite), Math.ceil(raw * m.dmg)) : Math.max(1, Math.floor(raw * m.dmg));
};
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
	const v = Math.ceil(coinValue(G.L.w) * (wears(4) ? 1.5 : 1) * (G.room ? 0.5 : 1) * (goldNow() ? 2 : 1) * (palIs("gold") ? 1.15 : 1) * mode().coins); // small change in the cellars
	G.coins += v; if (!G.job) { save.coins += v; tally("coins", v); }
	sfx.coin(); say(x, y - 8, "+" + v, "#ffe45c");
}

function hurt(from, amount = foeDmg()) {
	const p = G.p;
	if (p === G.q) return hurtLotte(p, from);
	if (p.inv > 0 || G.won || G.dead) return false;
	if (G.job && G.job.hurt) return G.job.hurt(from);
	const held = guarded(from);
	if (held !== null) return held;
	G.hurts = (G.hurts || 0) + 1; if (G.boss && G.boss.awake && G.boss.hp > 0) G.hurtBoss = true;
	p.hp -= amount; p.inv = mode().dmg < 1 ? 1.9 : mode().dmg > 1 ? 1 : 1.3; G.shake = 0.25; sfx.hurt();
	p.vx = (p.x < from ? -1 : 1) * 210; p.vy = -230; p.ground = false; p.on = null;
	puff(p.x, p.y - 24, "#fff", 8);
	if (p.hp <= 0) { p.hp = 0; G.dead = 1.1; G.deaths++; sfx.boom(); puff(p.x, p.y - 20, "#7fd0ff", 24, 200); }
	return true;
}
function respawn() {
	const p = G.p;
	Object.assign(p, { x: G.spawn.x, y: G.spawn.y, vx: 0, vy: 0, hp: maxHp(), inv: 1.6, ground: true, atk: -1, cd: 0, on: null });
	G.ride = save.mount; G.rideWait = 0; G.pow = freshPower();
	G.safe = { ...G.spawn }; G.air = 1; G.choke = 1.2; G.inked = 0; if (G.q) G.q = newLotte();
	G.shots = []; G.haz = []; G.dead = 0; G.room = G.warp = null; G.angel = false; G.trail = [];
	G.texts.push({ x: G.spawn.x, y: G.spawn.y - 62, s: call("again"), col: "#fff", t: 1.5 });
	G.L.enemies = G.L.enemies.filter((e) => !e.minion);
	// The guardian recovers only a little, so every attempt brings you closer. After three defeats not at all.
	if (G.boss && G.boss.hp > 0) { const hp = G.boss.hp; makeBoss(); G.boss.hp = Math.min(G.boss.max, hp + G.boss.max * (G.deaths > 7 ? 0 : G.deaths > 2 ? mode().late || 0 : mode().back)); if (G.boss.hp < G.boss.max / 2) G.boss.said = G.boss.bare = true; }
}

function strike(e, dmg, x) {
	const hitX = e.x; if (e === G.twin) { e.flash = 0.12; e = G.boss; } // two bodies, one life
	if (G.twin && e === G.boss && G.row.t > 0) dmg *= 2;
	dmg = resist(e, dmg * strength() * (e === G.boss && mode().big || mode().hit) * luckyHit(), x);
	if (dmg <= 0) return;
	noise(e.x);
	if (e === G.boss && e.st === "nap") dmg *= 3;
	e.hp -= dmg; if (hitX === e.x) e.flash = 0.12;
	if (e === G.boss && e.hp > 0 && givesUp(e)) e.hp = 0;
	if (e !== G.boss) e.stun = 0.2;
	say(hitX, e.y - e.h - 6, String(Math.round(dmg)));
	puff(x, e.y - e.h * 0.5, "#c8f4ff", 5, 110);
	sfx.hit();
	if (e.hp > 0) return;
	puff(e.x, e.y - e.h / 2, "#ff8a1f", e === G.boss ? 50 : 14, e === G.boss ? 300 : 160);
	if (e === G.boss) {
		G.open = true; G.shots = []; G.haz = []; G.shake = 0.6; G.stop = 0.12; sfx.boom();
		G.L.enemies.forEach((q) => { if (q.minion) { q.hp = 0; puff(q.x, q.y - 14, "#ff8a1f"); } });
		spill(e.x, e.y, e.big ? 20 : 8); guardFalls(e); if (G.twin) { puff(G.twin.x, G.twin.y - 30, "#ff8a1f", 30, 260); G.shots = []; }
		if (e.big) meet("b:" + e.look);
	} else {
		sfx.kill(); G.kills++; if (!G.by) G.mine = (G.mine || 0) + 1; tally("foe"); meet("e:" + e.type); foeGone(e); henOut(e);
		if (!e.minion) spill(e.x, e.y, e.drop);
		if (Math.random() < 0.14) G.loose.push({ x: e.x, y: e.y - 20, vx: 0, vy: -260, t: 0, heart: true });
	}
}
const targets = () => { const b = G.boss; return b && b.hp > 0 && b.awake ? [b, ...(G.twin ? [G.twin] : []), ...G.L.enemies] : G.L.enemies; };

function attack() {
	const p = G.p, k = arm();
	p.atk = 0; p.cd = k.cd; p.hits = new Set(); sfx.swing();
	if (!k.shot) return;
	for (let i = 0; i < k.shot.n; i++) {
		const a = (i - (k.shot.n - 1) / 2) * 0.17;
		G.shots.push({ mine: true, x: p.x + p.dir * 16, y: p.y - 14, w: k.shot.kind === "wave" ? 18 : 14, h: k.shot.kind === "wave" ? 34 : 16, vx: Math.cos(a) * k.shot.v * p.dir, vy: Math.sin(a) * k.shot.v, dmg: k.shot.dmg || k.dmg, pierce: k.shot.pierce, kind: k.shot.kind, gold: !!save.lift[save.eq], t: 0.95, hits: new Set() });
		const s = G.shots[G.shots.length - 1], kind = k.shot.kind;
		if (kind === "quake") Object.assign(s, { y: groundY(p.x), floor: groundY(p.x), w: 24, h: 34, t: 1.2 });
		else if (kind === "moon") Object.assign(s, { w: 34, h: 34, t: 2.4 });
		else if (kind === "bolt") Object.assign(s, { w: 44, h: 16, t: 0.6 });
		else if (kind === "bomb") Object.assign(s, { y: p.y - 26, vy: -170, grav: 620, t: 2 });
	}
}

function movePlayer(dt) {
	const p = G.p, L = G.L;
	const want = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), acc = p.ground ? (!dayIs("ice") ? 2000 : want ? 900 : 420) : 1350;
	const sea = wet();
	if (want) p.dir = want;
	if (!sea) { const goal = want * runSpeed() + (want || !p.ground ? windNow() : 0); p.vx += clamp(goal - p.vx, -acc * dt, acc * dt); }
	if (p.on && p.on.vx) p.x += p.on.vx * dt;
	inp.jumpBuf -= dt; p.coyote -= dt; p.drop -= dt;
	if (p.ground) { p.coyote = 0.09; p.air = 1; }
	if (p.on && p.on.vy) p.y = p.on.y;
	if (sea) swim(p, dt, want);
	if (inp.jumpBuf > 0 && p.coyote > 0) {
		p.vy = -jumpSpeed(); p.ground = false; p.coyote = 0; inp.jumpBuf = 0; p.on = null; p.cut = true; sfx.jump();
		puff(p.x, p.y, "#e8f8ff", 4, 60);
	}
	if (!sea) airJump();
	if (p.cut && !inp.jump && p.vy < -220) { p.vy = -220; p.cut = false; }

	// sideways, against the ground columns
	let nx = p.x + p.vx * dt;
	const half = p.w / 2;
	nx = G.room ? clamp(nx, G.room.x0 + half, G.room.x1 - half) : clamp(nx, half, L.width - half);
	if (G.room) { if (G.room.gears && p !== G.q) nx = gearStop(nx, half); }
	else if (G.boss.awake && G.boss.hp > 0) nx = clamp(nx, L.arena.x0 + half, L.arena.x1 - half);
	else if (!G.open) nx = Math.min(nx, L.arena.x1 - half);
	for (const s of [-1, 1]) if (groundY(nx + s * half) < p.y - 3) {
		const c = Math.floor((nx + s * half) / T);
		nx = s > 0 ? c * T - half - 0.01 : (c + 1) * T + half + 0.01;
		if (p.vx * s > 0) p.vx = 0;
	}
	p.x = blocked(nx, half);

	// up and down, ground columns and one-way platforms
	const old = p.y;
	if (!sea) p.vy = Math.min(inp.jump && (G.ride === 4 || G.ride === 6 || wears(8)) ? 75 : 760, p.vy + GRAV * gravity() * dt);
	ride(p, dt);
	p.y += p.vy * dt;
	if (sea && p.y < SWIM.top) { p.y = SWIM.top; p.vy = Math.max(0, p.vy); }
	headroom(half);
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
	else if (sea && p !== G.q && groundRow(p.x) !== PIT && groundRow(p.x - 26) === groundRow(p.x + 26) && !L.spikes.some((s) => p.x > s.x - 40 && p.x < s.x + s.w + 40)) G.safe = { x: p.x, y: groundY(p.x) };

	if (p.y > LAVA + 22 && (G.angel || duckHelps())) { G.angel = false; Object.assign(p, { x: G.safe.x, y: G.safe.y, vx: 0, vy: 0, inv: 1.6 }); say(p.x, p.y - 60, "Hab dich!", "#fff"); sfx.fairy(); puff(p.x, p.y - 30, "#fff", 20); }
	if (p.y > LAVA + 22) {
		puff(p.x, LAVA, (WORLDS[L.w].pool || ["", "#ff8a1f"])[1], 18, 220);
		if (p === G.q) { toBubble(p); return; }
		p.inv = 0; hurt(p.x + 1, Math.max(1, foeDmg()));
		if (!G.dead) { Object.assign(p, { x: G.safe.x, y: G.safe.y, vx: 0, vy: 0, inv: 2.2 }); for (const e of L.enemies) if (Math.abs(e.x - p.x) < 130) e.stun = Math.max(e.stun, 2); } // nobody waits at the edge to push him in again
	}
}

function stepPlats(dt) {
	for (const q of G.L.plats) {
		if (q.kind === "move") {
			const a = G.t * q.sp, nx = q.x0 + ((1 - Math.cos(a)) / 2) * q.dx;
			q.vx = (nx - q.x) / dt; q.x = nx;
		} else if (q.kind === "lift") {
			const ny = q.y0 + ((1 - Math.cos(G.t * q.sp + q.off)) / 2) * q.dy;
			q.vy = (ny - q.y) / dt; q.y = ny;
		} else if (q.kind === "crumble") {
			if (q.fall > 0 && (q.fall -= dt) <= 0) { q.gone = 2.2; q.fall = 0; puff(q.x + q.w / 2, q.y + 6, "#c9d8f0", 10); }
			else if (q.gone > 0) q.gone -= dt;
		}
	}
}

function stepEnemy(e, dt) {
	const p = G.p, dx = p.x - e.x;
	e.flash -= dt;
	if (Math.abs(dx) > 760 || G.pow.freeze > 0 || e.nap) return;
	e.t += dt;
	if ((e.stun -= dt) > 0) return;
	const fast = 1 + Math.min(G.n, 100) / 120;
	const walk = (v) => {
		const ax = e.x + e.dir * (e.w / 2 + 4), row = groundRow(e.x);
		if (groundRow(ax) !== row || (e.lim && (ax < e.lim[0] || ax > e.lim[1])) || (e.minion && (ax < G.L.arena.x0 || ax > G.L.arena.x1))) e.dir *= -1;
		else e.x += e.dir * v * fast * dt;
	};
	if (FOE_STEP[e.type]) { stepFoe2(e, dt, G.n > 200 ? 1.38 + (G.n - 200) / 700 : G.n > 100 ? 1 + (G.n - 100) / 260 : 1); return; }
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
			e.dir = Math.sign(dx) || 1; { const wait = 2.4 - Math.min(G.n, 120) / 130; e.warn = e.t > wait - 0.5;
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
	if (G.pow.freeze > 0) dt *= 0.4;
	if (!b.awake) {
		if (p.x > A.x0 + 46 && !G.dead && !G.room) { b.awake = true; b.st = "rest"; b.t = b.big ? 1.5 : 0.8; if (b.big) banner(b.name); guardWakes(b); }
		return;
	}
	if (stepGuard(b, dt)) return;
	const rage = b.hp / b.max < 0.33 ? 2 : b.hp / b.max < 0.66 ? 1 : 0, lo = A.x0 + b.w / 2, hi = A.x1 - b.w / 2;
	const face = () => { b.dir = Math.sign(p.x - b.x) || b.dir; };
	const rest = (s) => { b.st = "rest"; b.t = Math.max(0.45, s * mode().rest * (G.n < 4 ? 1 : 0.88) * (b.kind === "twins" ? 1.45 : 1) - rage * 0.18 - Math.min(G.n, 110) / 400); };
	b.t -= dt; b.rage = rage;
	b.arm += ((b.st === "tele" || b.st === "leap" || b.st === "quake" || b.st === "blades" ? 1 : 0) - b.arm) * Math.min(1, dt * 10);
	b.open += ((b.st === "volley" || b.st === "breath" || b.st === "tele" || b.st === "beam" || b.st === "orbs" ? 1 : 0.1) - b.open) * Math.min(1, dt * 10);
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
			b.x += b.dir * (230 + Math.min(G.n, 110) * 1.1 + rage * 45) * dt;
			if (b.x <= lo || b.x >= hi || b.t <= 0) rest(1.3);
			break;
		case "leap":
			b.vy += 1300 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
			if (b.y >= A.y) {
				b.y = A.y; G.shake = 0.3; sfx.boom(); puff(b.x, b.y, "#ffb53a", 14, 200);
				for (const s of [-1, 1]) G.shots.push({ x: b.x + s * b.w * 0.45, y: b.y, w: 20, h: 24, vx: s * (190 + Math.min(G.n, 110) * 0.6), vy: 0, kind: "ground", t: 1.5 });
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
	if (b.st !== "row") stepBoss2(b, dt, rage, face, rest);
	b.x = clamp(b.x, lo, hi);
}
function startAttack(b, rage, face, rest) {
	const p = G.p, A = G.L.arena;
	face();
	if (startAttack2(b, rage, rest)) return;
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
				const e = { type: WORLDS[G.L.w].minion || "glut", x: clamp(b.x + s * (b.w * 0.5 + 30), A.x0 + 24, A.x1 - 24), y: A.y, minion: true };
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
	G.t += dt; G.shake -= dt; stepBye(dt); stepDare();
	stepPlats(dt);
	for (const a of G.parts) { a.t -= dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += (a.bub ? -60 : 420) * dt; }
	for (const a of G.texts) { a.t -= dt; a.y -= 38 * dt; }
	G.parts = G.parts.filter((a) => a.t > 0); G.texts = G.texts.filter((a) => a.t > 0);
	if (G.dead) { if ((G.dead -= dt) <= 0) (G.job && G.job.dead || respawn)(); return; }
	if (G.won) {
		G.won += dt; p.vx = 0; p.vy = Math.min(700, p.vy + GRAV * gravity() * dt);
		const top = groundY(p.x);
		p.y += p.vy * dt;
		if (p.y >= top) { p.y = top; p.vy = -260; }
		if (G.won > 1.6) finish();
		return;
	}
	if (G.warp) { stepWarp(dt); return; }
	p.inv -= dt; p.cd -= dt;
	if (G.room && G.room.hold) { p.vx = p.vy = 0; } else movePlayer(dt);
	if (G.dead) return;
	if (G.job && G.job.step) G.job.step(dt);
	stepExtras(dt);
	stepLife(dt);
	if (screen !== "play") return;
	stepMore(dt);
	if (G.dead || G.warp || screen !== "play") return;
	stepLotte(dt); stepPal(dt);

	// weapon
	const k = arm();
	if (inp.atk && p.cd <= 0 && !(G.room && G.room.hold)) attack();
	if (p.atk >= 0) {
		p.atk += dt / Math.min(0.24, k.cd);
		if (k.reach && p.atk < 0.8) {
			const r = { x: p.x + p.dir * (k.reach / 2 + 2), y: p.y + 6, w: k.reach + 8, h: 58 };
			for (const e of targets()) if (e.hp > 0 && !p.hits.has(e) && hitBox(r, e)) { p.hits.add(e); strike(e, k.dmg, p.x + p.dir * k.reach * 0.7); }
			for (const c of L.crates) if (!c.open && !p.hits.has(c) && hitBox(r, { x: c.x, y: c.y, w: 30, h: 28 })) smash(c);
			hitLife(r, p.hits);
			for (const h of L.chests) if (!h.open && hitBox(r, { x: h.x, y: h.y, w: 30, h: 28 })) openChest(h);
			for (const s of G.shots) if (!s.mine && BATTED.includes(s.kind) && hitBox(r, s)) { s.t = 0; puff(s.x, s.y, "#ffd84a", 5); }
		}
		if (p.atk >= 1) p.atk = -1;
	}

	// things to pick up and to touch
	const me = { x: p.x, y: p.y, w: p.w, h: p.h }, slim = { x: p.x, y: p.y - 3, w: 14, h: 32 };
	const pull = wears(2) ? 200 : save.magnet ? 96 : 0;
	L.coins = L.coins.filter((c) => {
		const d = Math.hypot(c.x - p.x, c.y - (p.y - 20));
		if (d < 28) { gain(c.x, c.y); G.picked++; return false; }
		if (d < pull) { c.x += ((p.x - c.x) / d) * 330 * dt; c.y += ((p.y - 20 - c.y) / d) * 330 * dt; }
		return true;
	});
	G.loose = G.loose.filter((c) => {
		c.t += dt; c.vy += (G.L.sea && !G.room ? 330 : 900) * dt; c.x += c.vx * dt; c.y += c.vy * dt;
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
	for (const f of L.flags) if (!f.on && Math.abs(p.x - f.x) < 26 && p.y > f.y - 90) { f.on = true; G.spawn = { x: f.x, y: f.y }; p.hp = Math.min(maxHp(), p.hp + 2); if (mountRank(save.mount) > mountRank(G.ride)) { G.ride = save.mount; G.rideWait = 0; } if (L.sea) G.air = 1; sfx.flag(); say(f.x, f.y - 70, "Rettungspunkt"); }

	// monsters
	for (const e of L.enemies) {
		stepEnemy(e, dt * (mode().pace || 1));
		if (e.hp <= 0 || !hitBox(slim, body(e)) || harmless(e)) continue;
		if (G.pow.giant > 0 || G.pow.star > 0 || ((G.ride === 2 || G.ride === 5) && e.type !== "golem" && e.type !== "rock" && !e.captain)) { if (!(e.ram > G.t)) { e.ram = G.t + 0.3; strike(e, k.dmg * 1.5, e.x); } continue; }
		if (p.vy > 60 && p.y < e.y - e.h * 0.4 && !spiky(e)) { p.vy = bounceUp(inp.jump); p.cut = false; strike(e, k.dmg * 0.8, p.x); p.inv = Math.max(p.inv, 0.15); } else hurt(e.x);
	}
	L.enemies = L.enemies.filter((e) => e.hp > 0);
	const b = G.boss;
	stepBoss(b, dt); if (G.twin && b.hp > 0) stepBoss(G.twin, dt);
	if (b.hp > 0 && b.awake && !b.fade && hitBox(slim, { x: b.x, y: b.y, w: b.w * 0.7, h: Math.min(90, b.h * 0.8) })) hurt(b.x);
	const d2 = G.twin; if (d2 && b.hp > 0 && b.awake && !d2.fade && hitBox(slim, { x: d2.x, y: d2.y, w: d2.w * 0.7, h: d2.h * 0.8 })) hurt(d2.x);

	// shots of both sides
	for (const s of G.shots) {
		const ds = s.mine ? dt : dt * (mode().pace || 1); s.t -= ds; s.vy += (s.grav || 0) * ds; s.x += s.vx * ds; s.y += s.vy * ds;
		if (stepShot2(s, dt)) continue;
		if (s.floor !== undefined) { if (groundY(s.x) !== s.floor || s.x < (s.x0 || 0)) s.t = 0; } else if (s.kind === "ground") { if (groundY(s.x) !== L.arena.y || s.x < L.arena.x0 || s.x > L.arena.x1) s.t = 0; } else if (s.kind !== "moon" && s.y - s.h / 2 > groundY(s.x)) {
			if (s.kind === "bomb" && s.t > 0) boom(s.x, s.y - 10, 84, s.dmg, true); if (s.t > 0) puff(s.x, s.y - 6, s.mine ? "#bff0ff" : "#ff8a1f", 5); s.t = 0; }
		if (s.t <= 0) continue;
		if (s.mine) {
			const sy = s.floor === undefined ? s.y + s.h / 2 : s.y;
			for (const e of targets()) if (e.hp > 0 && s.t > 0 && !s.hits.has(e) && hitBox({ ...s, y: sy }, e)) { s.hits.add(e); if (s.kind === "bomb") boom(s.x, s.y, 84, s.dmg, true); else strike(e, s.dmg, s.x); if (!s.pierce) s.t = 0; }
			hitLife({ ...s, y: sy }, s.hits);
			for (const c of L.crates) if (!c.open && hitBox({ ...s, y: s.y + s.h / 2 }, { x: c.x, y: c.y, w: 30, h: 28 })) { smash(c); if (!s.pierce) s.t = 0; }
		} else if (hitBox(slim, s.kind === "ball" ? { ...s, w: 24, h: 30 } : s.kind === "ground" ? { ...s, w: 14, h: 18 } : { x: s.x, y: s.y + s.h * 0.4, w: s.w * 0.8, h: s.h * 0.8 })) { if (hurt(s.x) && s.kind !== "ground" && s.kind !== "ball") s.t = 0; }
	}
	G.shots = G.shots.filter((s) => s.t > 0);
	for (const h of G.haz) { h.t += dt; if (h.beam) stepBeam(h, slim); else if (h.t > 0 && h.t < 0.65 && hitBox(slim, { x: h.x, y: h.y, w: 26, h: h.arm ? armUp(h) : 130 })) hurt(h.x); }
	G.haz = G.haz.filter((h) => h.t < 0.75);

	if (G.open && hitBox(me, { x: L.cage.x, y: L.cage.y, w: 40, h: 60 })) { G.won = 0.01; G.kid = kidHome(); sfx.win(); puff(L.cage.x, L.cage.y - 30, "#8ff0ff", 26, 220); }
}
function smash(c) { c.open = true; tally("crate"); sfx.hit(); puff(c.x, c.y - 12, "#d59a5b", 10); spill(c.x, c.y, 3); popCrate(c); }
function drink() {
	const p = G && G.p;
	if (!p || G.dead || G.won) return;
	if (save.pot < 1 || p.hp >= maxHp()) { say(p.x, p.y - 50, save.pot < 1 ? "Kein Trank mehr" : "Herzen sind voll", "#fff"); return; }
	G.drunk = true; save.pot--; p.hp = Math.min(maxHp(), p.hp + 6); say(p.x, p.y - 50, "+3 Herzen", "#8ff0ff"); sfx.flag(); puff(p.x, p.y - 24, "#8ff0ff", 12); store();
}
function nextWeapon() {
	const best = strongest().slice(0, 5); // the five strongest, strongest first
	save.eq = best[(best.indexOf(save.eq) + 1) % best.length]; if (G) say(G.p.x, G.p.y - 62, WEAPONS[save.eq].name, "#fff"); if (G) { G.p.cd = 0.15; G.p.atk = -1; } sfx.swing();
}

function finish() {
	if (G.job) { G.job.end(); return; }
	const { n, L } = G, first = !save.stars[n], shelf = cupsWon();
	const bonus = (L.boss ? 60 : 10) * coinValue(L.w);
	const many = G.picked >= G.total * 0.8, stars = 1 + (many ? 1 : 0) + (G.deaths ? 0 : 1);
	const daring = !!G.dare && !G.dare.lost && dareOk(G.dare, true), prize = daring && !save.dare[n] ? dareGift(n) : 0;
	if (daring) save.dare[n] = 1;
	const kid = L.life.kid ? !!(G.kid || kidHome()) : null, sweets = kid && !save.kids[n] ? 25 * Math.round(coinValue(L.w)) : 0; if (kid) save.kids[n] = 1;
	save.coins += bonus + prize + sweets;
	if (G.mirror) save.flip[n] = Math.max(save.flip[n] || 0, stars); else save.stars[n] = Math.max(save.stars[n] || 0, stars);
	if (G.low === 2) save.hero[n] = 1;
	if (!G.deaths) tally("clean");
	harvest(n, first);
	if (n === 100 && !save.won) { save.won = true; save.top = 101; }
	else if (n === 200 && !save.won2) { save.won2 = true; save.top = 201; }
	else if (n === 300 && !save.won3) { save.won3 = true; save.top = 301; }
	else if (n === save.top && n < LEVELS) save.top = nextLevel(n);
	if (n === LEVELS) save.won4 = true;
	const news = palsHome(L.w); for (const s of cupsWon()) if (!shelf.includes(s)) news.push(`Neuer Pokal im Regal: ${s}.`);
	store();
	G.result = { n, news, first, bonus, many, stars, coins: G.coins, clean: !G.deaths, secret: L.life.doors.length > 0, found: !!save.found[n], kid, sweets, gears: L.life.gate ? !!save.gears[n] : null, card: G.found, gift: G.gift, mirror: G.mirror, dare: G.dare ? dareText(G.dare) : "", daring, prize };
	if (first && n % 100 === 0) playFilm(FILMS[n === 400 ? 5 : n / 100], () => show("end")); else show(n % 100 ? "result" : "end");
}

// Painting --------------------------------------------------------------------

const cv = $("scene");
let cx = cv.getContext("2d");
let VW = 700, VH = 416, scale = 1;
function resize() {
	// a very low window shows more of the level
	const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
	if (!r.width || !r.height) return;
	cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
	VW = clamp(416 * (r.width / r.height), 400, r.height < 300 ? 1040 : 860); VH = VW * (r.height / r.width);
	scale = cv.width / VW;
	if (G) G.fresh = undefined; // another shape of picture: the camera jumps to its place
}
new ResizeObserver(() => { resize(); paint(); }).observe(cv);

const at = (c, x, y, fn, flip = 1, s = 1) => { c.save(); c.translate(x, y); c.scale(flip * s, s); fn(c); c.restore(); };

function drawGround(c, L, x0, x1, bottom, t) {
	const th = WORLDS[L.w], g = L.g;
	const wave = (x) => LAVA + Math.sin(x / 26 + t * 2.2) * 3;
	c.beginPath(); c.moveTo(x0, bottom);
	for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, wave(x));
	c.lineTo(x1 + 12, bottom); c.closePath();
	const pool = th.pool || ["#ffb02e", "#ff5a1f", "#b3122a"];
	const lg = c.createLinearGradient(0, LAVA, 0, LAVA + 70);
	lg.addColorStop(0, pool[0]); lg.addColorStop(0.35, pool[1]); lg.addColorStop(1, pool[2]);
	c.fillStyle = lg; c.fill();
	if (FINE) { c.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, wave(x + 40) + 9); c.globalAlpha = 0.45; line(c, pool[0], 3); c.globalAlpha = 1; for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) { const k = (t * 0.6 + rnd(x)) % 1, r = 1.5 + rnd(x + 1) * 3; if (k < 0.8) { c.globalAlpha = 0.8 - k; ball(c, x + rnd(x + 2) * 40, LAVA + 26 - k * 32, r, r, pool[0], "rgba(255,255,255,.7)", 0.9); } } c.globalAlpha = 1; }
	c.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, wave(x)); line(c, th.pool ? "rgba(255,255,255,.75)" : "#fff0a0", 3);

	const bg = c.createLinearGradient(0, 200, 0, bottom);
	bg.addColorStop(0, th.body); bg.addColorStop(1, th.dark);
	const c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(g.length - 1, Math.ceil(x1 / T)), side = dk(th.dark, 0.45);
	const lower = (i, y) => i >= 0 && i < g.length && (g[i] === PIT || g[i] > y);
	for (let a = c0; a <= c1;) {
		if (g[a] === PIT) { a++; continue; }
		let b = a;
		while (b < c1 && g[b + 1] === g[a]) b++;
		const X = a * T, W = (b - a + 1) * T, Y = g[a] * T, openL = lower(a - 1, g[a]), openR = lower(b + 1, g[a]);
		c.fillStyle = bg; c.fillRect(X, Y + 4, W + 0.6, bottom - Y);
		c.save(); c.translate(0, Y);
		for (let k = Math.floor(a / 8); k <= Math.floor(b / 8); k++) {
			const p = Math.max(a, k * 8), q = Math.min(b, k * 8 + 7); if (!FINE && p === k * 8 && q === p + 7) { strip(c, L.w, k * 256, 0, 256); continue; }
			if (FINE) strip(c, L.w, p * T, (p % 8) * T, (q - p + 1) * T, 1, bottom - Y); strip(c, L.w, p * T, (p % 8) * T, (q - p + 1) * T);
		}
		if (openL) { c.fillStyle = side; c.fillRect(X - 0.4, 9, 1.8, bottom); c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(X + 1.4, 9, 3.6, bottom); }
		if (openR) { c.fillStyle = side; c.fillRect(X + W - 1.4, 9, 1.8, bottom); c.fillStyle = "rgba(0,0,30,.2)"; c.fillRect(X + W - 9, 9, 7.6, bottom); }
		if (openL) { c.save(); c.translate(X, 0); part(c, "kanteL" + L.w, -7, -10, 16, 26, (p) => crust(p, 0, 16, th, 1, 0, 3), 0); c.restore(); }
		if (openR) { c.save(); c.translate(X + W, 0); part(c, "kanteR" + L.w, -16, -10, 7, 26, (p) => crust(p, -16, 0, th, 0, 1, 5), 0); c.restore(); }
		c.restore();
		a = b + 1;
	}
}
function cap(c, X, Y, W, th) { c.save(); c.translate(X, Y); part(c, "krone" + th.top + Math.round(W), -8, -10, W + 8, 26, (p) => crust(p, 0, W, { body: "#5a6a9a", ...th }, 1, 1, 2), 0); c.restore(); }
function drawPlat(c, q, th, t) {
	if (q.gone > 0.25) return;
	const shake = q.fall > 0 ? Math.sin(t * 60) * 1.6 : 0, w = Math.round(q.w), old = q.kind === "crumble", lift = q.kind === "lift", moves = lift || q.kind === "move";
	c.save(); c.translate(q.x + shake, q.y);
	if (q.gone > 0) c.globalAlpha = 1 - q.gone * 4;
	if (lift) { c.globalAlpha *= 0.5; path(c, [q.w / 2, 26, q.w / 2, 200], false); line(c, INK, 4); path(c, [q.w / 2, 26, q.w / 2, 200], false); line(c, "#c9d3f0", 1.6); c.globalAlpha /= 0.5; }
	part(c, "scholle" + th.top + w + q.kind, -8, -10, w + 8, 40, (p) => {
		const col = old ? "#a894b4" : th.body, look = old ? { top: "#e2d8ec", body: col, decor: "palm" } : th;
		const o = () => { p.beginPath(); p.moveTo(2, 6); p.lineTo(w - 2, 6); p.quadraticCurveTo(w - 4, 22, w * 0.68, 24); p.quadraticCurveTo(w / 2, 34, w * 0.3, 24); p.quadraticCurveTo(4, 22, 2, 6); p.closePath(); };
		o(); p.fillStyle = lin(p, 0, 6, 0, 32, col, old ? dk(col, 0.25) : th.dark); p.fill(); clipTo(p, o, () => { for (let i = 0; i < w / 15; i++) stone(p, 9 + i * 15 + rnd(i + w) * 5, 21 + rnd(i) * 5 - Math.abs(i * 15 + 9 - w / 2) * 0.06, 3 + rnd(i + 2) * 2.4, i % 2 ? lt(col, 0.18) : dk(col, 0.14), i, dk(col, 0.34), 1); }); o(); line(p, dk(col, 0.5), 1.8);
		if (!old && !(KRUME[th.decor] > 0)) for (const x of [w * 0.32, w * 0.56, w * 0.7]) cur(p, [x, 24, x + 3, 29, x - 1, 34], lt(col, 0.2), 1.6);
		crust(p, 0, w, look, 1, 1, w);
		if (old) for (const pp of [[w * 0.3, 4, w * 0.42, 13, w * 0.34, 21], [w * 0.7, 4, w * 0.6, 15, w * 0.66, 20], [w * 0.48, 2, w * 0.53, 8]]) { path(p, pp, false); line(p, "#5c4a6c", 1.8); }
		if (moves) { ball(p, w / 2, 17, 6, 6, "#ffd84a", INK, 1.5); for (const k of [-1, 1]) { const u = lift ? [w / 2 - 2.4, 17 + k * 0.8, w / 2, 17 + k * 3.8, w / 2 + 2.4, 17 + k * 0.8] : [w / 2 + k * 0.8, 14.6, w / 2 + k * 3.8, 17, w / 2 + k * 0.8, 19.4]; path(p, u, false); line(p, INK, 1.2); } }
	}, 0);
	c.restore();
}
function drawCoin(c, x, y, t) {
	const a = t * 3 + x * 0.02, n = Math.floor((((a % Math.PI) + Math.PI) % Math.PI) / Math.PI * 12), k = Math.abs(Math.cos(((n + 0.5) / 12) * Math.PI));
	c.save(); c.translate(x, y); part(c, "taler" + n, -12, -12, 12, 12, (p) => {
		const w = 2.4 + 7 * k; ball(p, 0.9, 0, w, 9.4, "#c9820f", "#7a4405", 1.6); ball(p, -0.3, 0, w, 9.4, "#ffcf3a", "#7a4405", 1.4); if (k < 0.3) return;
		p.save(); p.scale(w / 9.4, 1); p.beginPath(); p.arc(0, 0, 6.8, 0, TAU); line(p, "#d9951a", 1.2); star(p, 0, 0, 5, "#fff3b0"); line(p, "#d9951a", 0.9); p.restore(); cur(p, [-w * 0.72, -2, -w * 0.6, -5.6, -w * 0.1, -7.8], "#fff", 1.2);
	}, 0); c.restore(); if (FINE && Math.sin(t * 2.2 + x * 0.05) > 0.96) star4(c, x + 4, y - 6, 4, "#fff");
}
function pillar(c, x, y, h, t, col = FIRE) {
	c.save(); c.translate(x, y); c.scale(0.42, 1); flameBody(c, 64, h * 0.92, t * 2, col); c.restore();
}
function heart(c, x, y, s) {
	c.save(); c.translate(x, y); c.scale(s / 10, s / 10); part(c, "herz", -16, -13, 16, 13, (p) => { p.beginPath(); p.moveTo(0, 10); p.bezierCurveTo(-16, -1, -9, -12, 0, -3.5); p.bezierCurveTo(9, -12, 16, -1, 0, 10); p.closePath(); p.fillStyle = "#ff3f6c"; p.fill(); line(p, "#6a0f2c", 1.9); cur(p, [-8.4, -1, -8.4, -5.4, -4.6, -5.8], "#ffd0dc", 1.8); oval(p, -7, 1.6, 0.9, 0.9, "#ffd0dc"); }, 1.6); c.restore();
}

// The picture keeps its height during a plain jump. It moves when Lars stands
// higher or lower than before, when he falls, or when a spring lifts him far up.
function cameraHeight() {
	if (VH >= LH) return (G.camY = LH - VH + Math.min(130, (VH - LH) * 0.6)); // kept, for a phone that is turned later
	const p = G.p;
	if (wet()) G.level = Math.max(p.y + 30, G.boss.awake && G.boss.hp > 0 ? G.L.arena.y - 90 : 0); else if (G.level === undefined || p.ground || p.y > G.level) G.level = p.y;
	else if (p.y < G.level - 118) G.level = p.y + 118;
	const want = clamp(G.level - VH * 0.66, wet() ? -44 : 0, LH - VH + (document.body.classList.contains("touch") ? (VH < 370 ? 40 : 70) : 0));
	G.camY = G.fresh === undefined ? want : G.camY + (want - G.camY) * 0.1;
	return G.camY;
}
function drawGame() {
	const { L, p, t } = G, c = cx, th = WORLDS[L.w], b = G.boss;
	// two players: the picture stays between them
	const mid = save.duo === 2 && G.q && !(G.q.bubble > 0) ? clamp((G.q.x - p.x) / 2, -VW * 0.26, VW * 0.26) : 0;
	let want = clamp(p.x + mid + p.dir * (mid ? 0 : 40) - VW * (mid ? 0.5 : 0.45), 0, L.width - VW);
	if (b.awake && b.hp > 0) want = VW >= L.arena.x1 - L.arena.x0 ? (L.arena.x0 + L.arena.x1 - VW) / 2 : clamp(want, L.arena.x0 - 12, L.arena.x1 + 12 - VW);
	if (G.room) { const R = G.room, w = R.x1 - R.x0; want = w < VW ? R.x0 - (VW - w) / 2 : clamp(p.x + p.dir * 40 - VW * 0.45, R.x0 - 14, R.x1 + 14 - VW); }
	G.cam = G.fresh === undefined ? want : G.cam + (want - G.cam) * 0.12;
	const camY = cameraHeight();
	G.fresh = 0;
	const sh = G.shake > 0 && !calm.matches ? G.shake * 14 : 0;
	const X = G.cam + (Math.random() - 0.5) * sh, Y = camY + (Math.random() - 0.5) * sh;
	view(c);
	drawBackdrop(c, L.w, X, VW, VH, t, L.boss && b.awake && b.hp > 0 ? 0.12 : 0);
	drawSeasonAir(c, L.w, X, VW, VH, t);
	drawPig(c, t);
	c.translate(-X, -Y);
	const x0 = X - 40, x1 = X + VW + 40, seen = (x, m = 60) => x > x0 - m && x < x1 + m;
	if (L.wall) drawInside(c, L, X - 10, X + VW + 10, t);
	if (G.room) drawRoomBack(c, t);
	drawGround(c, L, X - 10, X + VW + 10, Y + VH + 10, t);
	if (season === "snow" && outdoors(L.w) && !G.room) drawSnowOn(c, L, X - 10, X + VW + 10);
	if (G.room) drawRoomFront(c, t, X, Y);
	if (L.wall) { drawRoof(c, L, X - 10, X + VW + 10); for (const d of L.doors) if (seen(d.x)) drawDoor(c, d, L, t); }
	drawTraps(c, L, t, seen);
	for (const h of L.halls) if (seen(h.x1)) drawGate(c, h, L, t);
	for (const d of L.decor) if (seen(d.x)) at(c, d.x, d.y + 1, () => drawDecor(c, th.decor, d.v, t), 1, d.s);
	if (G.job && G.job.draw) G.job.draw(c, t, seen);
	for (const q of L.plats) if (seen(q.x, 200)) drawPlat(c, q, th, t);
	for (const f of L.flags) if (seen(f.x)) drawFlag(c, f, t);
	for (const s of L.springs) if (seen(s.x)) at(c, s.x, s.y, () => drawSpring(c, s, t));
	for (const s of L.spikes) if (seen(s.x)) drawSpikes(c, s, t);
	for (const g of L.geysers) if (seen(g.x)) drawGeyser(c, g, t);
	for (const s of L.crates) if (!s.open && seen(s.x)) drawCrate(c, s);
	if (seen(L.cage.x, 100)) at(c, L.cage.x, L.cage.y, () => (G.job && G.job.hero ? rocket(c, t, 0, "rudi", "#ffc933") : drawCage(c, G.won > 0, t)));
	drawLife(c, t, seen);
	drawMore(c, t, seen);
	for (const s of L.coins) if (seen(s.x)) drawCoin(c, s.x, s.y + Math.sin(t * 3 + s.x) * 2, t);
	for (const s of G.loose) if (s.heart) heart(c, s.x, s.y, 9); else drawCoin(c, s.x, s.y, t);

	// fire walls around the arena
	if (!G.open && seen(L.arena.x1, 100)) for (let i = 0; i < 3; i++) pillar(c, L.arena.x1 + 14 + i * 12, L.arena.y + 3, L.sea ? 420 : 150 - i * 14, t + i, L.sea ? SEA_JET : FIRE);
	if (b.awake && b.hp > 0 && seen(L.arena.x0, 100)) for (let i = 0; i < 2; i++) pillar(c, L.arena.x0 - 12 - i * 12, L.arena.y + 3, L.sea ? 420 : 140, t + i, L.sea ? SEA_JET : FIRE);

	for (const e of L.enemies) if (seen(e.x)) {
		at(c, e.x + (e.stun > 0 ? Math.sin(t * 70) * 2 : 0), e.y, () => { if (e.flash > 0) c.globalAlpha = 0.45; drawEnemy(c, e, G.pow.freeze > 0 || e.nap ? 1 : t); }, 1, e.size || 1); if (e.nap) drawNap(c, e, t);
		if (G.pow.freeze > 0) drawFrozen(c, e, t);
		if (e.hp < e.max || e.captain) { box(c, e.x - 16, e.y - e.h - 14, 32, 5, 2.5, INK); box(c, e.x - 15, e.y - e.h - 13, (30 * Math.max(0, e.hp)) / e.max, 3, 1.5, "#7ff0ff"); }
	}
	if (b.st === "dive" && b.leg) oval(c, b.x, L.arena.y, b.w * 0.6, 8, "rgba(20,5,40,.5)");
	if (b.hp > 0 && !(b.fade && b.leg === 0) && seen(b.x, 190)) drawBoss(c, b, t);
	if (G.twin && b.hp > 0 && !(G.twin.fade && G.twin.leg === 0) && seen(G.twin.x, 190)) drawBoss(c, G.twin, t);
	drawBye(c, t);

	for (const h of G.haz) if (h.beam) drawBeam(c, h, t); else if (h.arm) drawArm(c, h, t); else if (h.t > 0) pillar(c, h.x, h.y + 3, 135 * Math.min(1, h.t * 8), t, L.sea && !G.room ? SEA_JET : FIRE); else { oval(c, h.x, h.y, 22, 5, "rgba(255,216,74,.85)"); oval(c, h.x, h.y, 12, 3, "#ff5a1f"); }

	if (G.flee) at(c, G.flee.x, G.flee.y, () => drawMount(c, G.flee.kind, t, t * 14, false), G.flee.dir);
	drawPal(c, t, seen);
	if (!G.dead && !(p.inv > 0 && Math.floor(t * 14) % 2)) {
		c.save(); c.globalAlpha = 0.22; if (p.ground) oval(c, p.x, p.y + 1, 14, 3, "#00104a"); c.restore();
		drawPartner(c, t);
		drawHero(c, t);
		const k = WEAPONS[save.eq];
		if (p.atk >= 0 && k.reach && HOLD[save.eq] !== "spear" && !(G.job && G.job.hero)) at(c, p.x, p.y - 22 - (G.ride ? SEAT[G.ride] - 8 : 0), () => { c.globalAlpha = 0.75 * (1 - p.atk); c.beginPath(); c.arc(4, 0, k.reach * 0.86, -1.5 + p.atk, -0.6 + p.atk * 1.7); line(c, save.lift[save.eq] ? "#ffe07a" : save.eq > 2 ? "#c8f6ff" : "#fff", 9 * (1 - p.atk) + 1); }, p.dir);
	}
	for (const s of G.shots) { if (s.gold) halo(c, "gold", s.x, s.y - 4, 26, "255,214,100"); drawShot(c, s, t); }
	drawBreath(c, t);
	landing(p, th);
	for (const a of G.parts) drawSpark(c, a);
	c.globalAlpha = 1;
	c.textAlign = "center"; c.font = "16px 'Titan One', 'Arial Black', sans-serif"; c.lineJoin = "round";
	for (const a of G.texts) { c.globalAlpha = Math.min(1, a.t * 3); c.strokeStyle = INK; c.lineWidth = 4; c.strokeText(a.s, a.x, a.y); c.fillStyle = a.col; c.fillText(a.s, a.x, a.y); }
	c.globalAlpha = 1;
	view(c);
	drawNight(c, X, Y);
	drawQuirk(c, X, Y);
	drawInk(c, t);
	c.save(); c.translate(-X, -Y); drawTalk(c, t, X, seen); drawMoreTalk(c, X); if (G.job && G.job.talk) G.job.talk(c, X); if (!G.room) drawGuardTalk(c, X, Y); c.restore();
	if (G.job && G.job.over && !G.room) G.job.over(c, t);
	drawWarp(c, X, Y);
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
		at(c, VW * 0.77, gy + 8, () => drawMonster(c, opened() - 1, t, { dir: -1, open: 0.5 + Math.sin(t * 2) * 0.4, arm: 0.35 + Math.sin(t * 1.5) * 0.25 }), 1, (save.won ? 2.5 : 3) * k);
	}
	meadow(c, 0, 0, VW, hill, VH, 0);
	if (!happy) { const f = c.createLinearGradient(VW * 0.5, 0, VW, 0); f.addColorStop(0, "rgba(90,20,40,0)"); f.addColorStop(1, "rgba(90,20,40,.85)"); c.fillStyle = f; c.fillRect(VW * 0.5, gy - 8, VW * 0.5, VH); }
	for (let i = 0; i < 9; i++) { const x = VW * (happy ? 0.05 + i * 0.115 : 0.02 + i * 0.052); at(c, x, hill(x), () => drawDecor(c, "flower", ((i * 37) % 10) / 10, t), 1, 1.2 * k); }
	const hop = (i) => (happy && !calm.matches ? Math.abs(Math.sin(t * 5 + i * 1.3)) * 26 * k : 0);
	const cols = ["#2d9bff", "#4a7dff", "#28c3f0", "#6f8bff", "#2d9bff", "#28c3f0", "#4a7dff", "#6f8bff"];
	const spots = happy ? [0.08, 0.2, 0.31, 0.42, 0.62, 0.72, 0.83, 0.94] : tall ? [0.06, 0.17] : [0.05, 0.13, 0.205];
	spots.forEach((x, i) => at(c, VW * x, hill(VW * x) + 2 - hop(i), () => drawBly(c, t + i, cols[i], happy ? 1 : -1), 1, (1.25 - (i % 3) * 0.16) * k));
	const lx = VW * (happy ? 0.52 : tall ? 0.33 : 0.425);
	if (happy && save.won4) { const rx = VW * 0.85; at(c, rx, hill(rx) - 4, () => drawMonster(c, 39, t, { dir: -1, open: 0.5, mood: "joy", arm: 0.5 + Math.sin(t * 4) * 0.4 }), 1, 1.25 * k); }
	if (happy && save.won3) { const rx = VW * 0.72, ry = hill(rx) + 2; at(c, rx + 34 * k, ry - 30 * k, () => { oval(c, 0, 0, 26 + Math.sin(t * 2) * 2, 26 + Math.sin(t * 2) * 2, "rgba(255,240,150,.4)"); star(c, 0, 0, 11, "#ffe45c"); line(c, INK, 1.6); }, 1, k); at(c, rx, ry, () => drawRunner(c, { kind: "thief", run: 0, st: 0 }, t), 1, 1.5 * k); } // Rudi and his night light
	at(c, lx, hill(lx) + 3, () => drawLars(c, { t, run: 0, face: happy ? "joy" : "", weapon: happy ? Math.max(9, save.eq) : save.own[save.own.length - 1], armor: save.armor, fit: save.wear, swing: -1 }), 1, 2.35 * k);
}

function paint() {
	if (screen === "play" && G) drawGame();
	else if (screen === "title" || screen === "help") drawPoster(clock, false);
	else if (screen === "end") drawPoster(clock, true);
	else if (screen === "film") drawFilm();
	else if (G && (screen === "result" || screen === "world")) drawGame();
}

// Menus -------------------------------------------------------------------------

const de = (v) => v.toLocaleString(LANG === "en" ? "en-GB" : "de-DE");
const starRow = (n) => `<span class="stars" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
const opened = () => (save.won3 ? 40 : save.won2 ? 30 : save.won ? 20 : 10); // how many worlds are on the map
const starMax = () => opened() * PER_WORLD * 3;
const levelText = (n) => "Level " + levelNo(n) + (n % 10 ? "" : ": " + WORLDS[worldOf(n)].boss);
let picked = 1;

function show(name) {
	if (name === "village") { toVillage(); return; }
	if (name === "hub") { location.href = "../../"; return; }
	screen = name;
	if (name !== "play") { paused = false; release(); giveBack(); }
	document.body.dataset.screen = name;
	for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== name;
	$("hud").hidden = name !== "play";
	document.querySelectorAll(".purse b").forEach((e) => (e.textContent = de(save.coins)));
	soundLabel(); lookLabel();
	if (name === "title") {
		const w = worldOf(save.top);
		$("go").textContent = !isNew() ? `Level ${levelNo(save.top)} spielen` : "Spiel starten";
		const news = save.was ? `Neu: 5 statt 10 Level pro Welt! Aus Level ${save.was} wird Level ${levelNo(save.top)}, und Münzen zählen doppelt.` : save.top === 101 ? "Flamm Grudo ist besiegt, aber ein noch größerer Dämonenkönig ist da. Das Land der Blue Blys ist in Gefahr. Lars, du musst es schaffen!" : save.top === 201 ? "Zornak ist besiegt, aber jetzt ist es stockdunkel: Rudi Raffzahn hat die Sonne geklaut und ist damit ins All geflogen. Lars, hol sie zurück!" : save.top === 301 ? "Die Sonne scheint wieder, aber jetzt steigt das Meer. Da unten ist jemand furchtbar beleidigt. Lars, hol tief Luft!" : "";
		if (news) $("story").textContent = news;
		$("story").hidden = !isNew() && !news; $("progress").hidden = !$("story").hidden;
		$("progress").innerHTML = `<b>Welt ${w + 1}: ${WORLDS[w].name}</b><span>${de(starSum())} von ${starMax()} Sternen</span><span><span class="coin"></span>${de(save.coins)} Münzen</span>`;
	} else if (name === "saves") buildSaves();
	else if (name === "more") buildMore();
	else if (name === "album") buildAlbum();
	else if (name === "mode") buildMode();
	else if (name === "fair") buildFair();
	else if (name === "films") buildFilms();
	else if (name === "duo") buildDuo();
	else if (name === "day") buildDay();
	else if (name === "build") buildBench();
	else if (name === "finds") buildFinds();
	else if (name === "hats") buildHats();
	else if (name === "parade") buildParade();
	else if (name === "raids") buildRaids();
	else if (name === "pals") buildPals();
	else if (name === "cellar") buildCellar();
	else if (name === "cups") buildCups();
	else if (name === "race") buildRace();
	else if (name === "map") buildMap();
	else if (name === "shop") buildShop();
	else if (name === "result") buildResult();
	else if (name === "end") {
		const all = !!G && G.n === LEVELS, sun = !!G && G.n === 300, mid = !!G && G.n === 200;
		$("endTitle").textContent = all ? "Ein Platz am Tisch" : sun ? "Guten Morgen, Welt!" : mid ? "Lars der Retter" : "Die Welt ist wieder blau";
		$("endText").textContent = all ? `Der Krake war die ganze Zeit eingeladen, das Meer ist wieder da, wo es hingehört, und der Abwasch ist fertig. Du hast alle ${PATH.length} Level bestanden und ${de(starSum())} von ${starMax()} Sternen.`
			: sun ? "Rudi hatte nur Angst im Dunkeln. Jetzt schenkt Lars ihm ein Nachtlicht, und die Sonne darf nach Hause. Alles ist gut. Nur die Socken sind plötzlich nass. Warum steigt denn da das Meer?"
			: mid ? "Er hat es geschafft! Zornak ist besiegt, und seine Burgen stehen leer. Doch mitten in der Feier geht das Licht aus. Rudi Raffzahn hat die Sonne geklaut und ist damit ins All geflogen. Lars, hol sie zurück!"
			: "Lars hat 50 Level bestanden, Flamm Grudo ist gelöscht. Doch während die Blue Blys feiern, zieht ein noch größerer Dämonenkönig ins Land. Lars der Retter ist bereit zu kämpfen. Schafft er es?";
		$("endGo").textContent = all ? "Weltkarte" : `Weiter zu Level ${levelNo(G ? nextLevel(G.n) : save.top)}`;
	}
	resize(); paint();
	const f = document.querySelector(`#${name} [data-first]`);
	if (f) f.focus({ preventScroll: true });
	if (name === "play") cv.focus({ preventScroll: true });
}

// Whoever has not finished the first level yet is new here, even if the village or the language button came first.
const isNew = () => save.top === 1 && !save.stars[1];
function enter(n, mirror = false) {
	picked = n; wake();
	if (mirror) { play(n, null, true); return; }
	if (n === 1 && isNew() && !gone.has(0)) { show("mode"); return; } // the choice leads on to the first film
	if (n % 10 === 1 && !save.stars[n]) {
		const w = worldOf(n);
		if (n === 301 && !gone.has(w)) { gone.add(w); playFilm(FILMS[4], () => enter(n)); return; }
		if (w % 10 && !gone.has(w)) { gone.add(w); playFilm(trip(w), () => enter(n)); return; }
		newGame(n);
		$("worldName").textContent = `Welt ${w + 1}: ${WORLDS[w].name}`;
		$("worldText").textContent = WORLDS[w].story;
		$("worldPic").hidden = w < 10;
		if (w > 9) { const x = $("worldPic").getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 440, 300); x.translate(215, 284); x.scale(2.15, 2.15); drawMonster(x, w, 1.7, { dir: 1, open: 0.6, arm: 0.2 }); }
		show("world");
	} else play(n);
}
function play(n, job = null, mirror = false) {
	if (job && job.n) n = job.n;
	giveBack(); save.was = 0; if (job && job.kit) lend(job.kit);
	newGame(n, job, mirror); paused = false; hudKey = ""; document.body.classList.remove("paused");
	$("pause").hidden = true;
	show("play");
	$("restart").hidden = !!(job && (job.calm || job.noAgain)); document.body.classList.toggle("rudi", !!(job && job.hero)); $("modeBtn").hidden = !!(job && (job.calm || job.fair));
	document.body.classList.toggle("calm", !!(job && job.calm));
	banner(job ? job.title : mirror ? `Spiegelwelt, Level ${levelNo(n)}` : G.L.motto ? `Level ${levelNo(n)}: ${G.L.motto}` : levelText(n));
}
let bannerT = 0;
function banner(s) { $("banner").textContent = s; $("banner").classList.add("on"); clearTimeout(bannerT); bannerT = setTimeout(() => $("banner").classList.remove("on"), 1700); }

function setPause(on) {
	if (screen !== "play" || paused === on || (on && G.won)) return;
	paused = on; $("pause").hidden = !on; document.body.classList.toggle("paused", on);
	release();
	$("modeBtn").textContent = `Schwierigkeit: ${MODES[save.mode].name}`;
	$("pauseDare").hidden = !G.dare; if (G.dare) $("pauseDare").textContent = "Mutprobe: " + dareText(G.dare) + (G.dare.lost ? " (verpasst)" : "");
	if (on) { store(); $("resume").focus(); } else cv.focus({ preventScroll: true });
}

function buildMap() {
	const flip = flipMap && Object.keys(save.stars).length > 0; $("flipBtn").hidden = !Object.keys(save.stars).length; $("flipBtn").textContent = flip ? "Zurück aus dem Spiegel" : "Spiegelwelt"; $("worlds").classList.toggle("flip", flip);
	const known = Object.keys(save.found).length;
	$("starSum").textContent = flip ? `Spiegelwelt: Alle geschafften Level von rechts nach links. ${de(flipSum())} von ${starMax()} Spiegelsternen` : `${de(starSum())} von ${starMax()} Sternen` + (known ? `, ${known} ${known > 1 ? "Geheimgänge" : "Geheimgang"}` : "") + (dareSum() ? `. Mutproben: ${dareSum()}, du bist: ${rank()}` : "");
	$("worlds").innerHTML = WORLDS.slice(0, opened()).map((w, i) => {
		const white = [7, 8, 9, 11, 12, 13, 14, 15, 18, 19, 20, 22, 23, 25, 26, 27, 28, 29, 32, 33, 35, 37, 38, 39].includes(i), two = i > 9 && white, pale = [1, 6, 21, 24].includes(i);
		const lock = i * 10 + 1 > save.top;
		return `<article style="--a:${i === 27 ? w.dark : two ? w.hills[2] : pale ? w.hills[0] : w.sky[0]};--b:${two ? w.dark : pale ? w.hills[1] : w.hills[2]};--on:${white ? "#fff" : "#0b1b52"}" class="${lock ? "lock" : ""}"><header><h3>Welt ${i + 1}: ${w.name}</h3><p>Boss: ${w.boss}</p></header><canvas width="180" height="180" data-boss="${i}" aria-hidden="true"></canvas><ol>${PATH.slice(i * PER_WORLD, (i + 1) * PER_WORLD).map((n, k) => {
			const open = flip ? !!save.stars[n] : n <= save.top, got = (flip ? save.flip : save.stars)[n];
			return `<li><button id="level-${n}" data-n="${n}" ${open ? "" : "disabled"} class="${n === save.top && !save.stars[n] && !flip ? "now" : ""} ${k === 4 ? "boss" : ""}${save.found[n] ? " found" : ""}${save.hero[n] ? " hero" : ""}${save.dare[n] ? " dare" : ""}" aria-label="${levelText(n)}${save.found[n] ? ", Geheimgang gefunden" : ""}${save.hero[n] ? ", heldenhaft geschafft" : ""}${save.dare[n] ? ", Mutprobe geschafft" : ""}${open ? "" : ", noch gesperrt"}">${levelNo(n)}</button>${got ? starRow(got) : ""}</li>`;
		}).join("")}</ol></article>`;
	}).join("");
	for (const c of document.querySelectorAll("[data-boss]")) { const x = c.getContext("2d"), i = +c.dataset.boss; const z = i > 9 ? 1.42 : 1.62; x.translate(88, 170); x.scale(z, z); drawMonster(x, i, i * 1.7, { dir: 1, open: 0.6, arm: 0.2 }); }
	const now = $("level-" + save.top);
	if (now && !flip) { now.scrollIntoView({ block: "center" }); now.focus({ preventScroll: true }); }
}

// Damage per second, so that all weapons can be compared. The list in WEAPONS rises with it.
const rawPower = (i) => Math.round(harm(i));
function harm(i) {
	const k = WEAPONS[i], s = k.shot;
	return (s && !k.reach ? k.dmg * s.n * (s.kind === "moon" ? 2 : 1) : k.dmg + (s ? s.dmg : 0)) / k.cd / 10;
}
// An improved weapon is as strong as a later one of the list: save.lift says for each which one that is.
const tier = (i) => Math.max(i, save.lift[i] || 0), power = (i) => rawPower(tier(i));
const topTier = () => Math.max(...save.own.map(tier));
const strongest = () => save.own.slice().sort((a, b) => tier(b) - tier(a) || !!save.lift[b] - !!save.lift[a] || b - a);
const armed = new Map();
function arm(i = save.eq) { // the weapon with all its improvements
	const t = tier(i), k = WEAPONS[i]; if (t === i) return k;
	const id = i * 100 + t; if (!armed.has(id)) { const m = harm(t) / harm(i), up = (o) => (o && o.dmg ? { ...o, dmg: Math.round(o.dmg * m) } : o); armed.set(id, { ...up(k), shot: up(k.shot) }); }
	return armed.get(id);
}
// A step brings a weapon up to the best one, for little money. If it is there already, it goes one further,
// for as much as the new weapon of that strength costs.
const liftTo = (i) => { const t = tier(i), best = topTier(); return t < best ? best : t + 1 < WEAPONS.length && forSale(t + 1, 10, 19, 23) ? t + 1 : 0; };
function liftPrice(i) { const t = tier(i), to = liftTo(i), a = WEAPONS[t].price, b = WEAPONS[to].price; return to > topTier() ? b : Math.ceil(Math.max((b - a) * 0.25, b * 0.08) / 10) * 10; }
const FORGED = ["Kling, klang! {a} glänzt wie neu. Nur der Griff riecht noch nach Möhre.", "{a}: geschärft, poliert und einmal fest gedrückt.", "{a} war im Trainingslager. Die Monster tun uns jetzt schon leid.", "{a} ist jetzt so stark, dass wir zum Einpacken drei Hasen brauchten.", "{a} sagt danke. Waffen können nicht reden? Diese schon, seit eben."];
let forged = "";
// What to buy next: the first weapon that is better than all Lars has.
// Things of part 2 and 3 come to the shop when that part has begun.
const forSale = (i, two, three, four) => i < two || (save.won && i < three) || (save.won2 && i < four) || save.won3;
// Why the strongest weapon has no button: the next step only comes with the next part of the story.
const liftNote = (i) => { const t = tier(i) + 1; return t >= WEAPONS.length ? "Stärker geht es nicht." : `Verbessern geht, sobald ${t < 19 ? "Flamm Grudo" : t < 23 ? "Zornak" : "Rudi 3000"} besiegt ist.`; };
function nextBuy() {
	const best = topTier(), l = WEAPONS.map((_, i) => i).filter((i) => !save.own.includes(i) && forSale(i, 10, 19, 23));
	const up = l.filter((i) => i > best); return up.length ? up[0] : l.length ? l[0] : -1;
}
function buildShop() {
	const buy = (id, price, more = "") => `<button data-buy="${id}" ${save.coins < price ? "disabled" : ""}>${more || "Kaufen"} <span class="fee"><span class="coin"></span>${de(price)}</span></button>`;
	const next = nextBuy(), now = power(save.eq), all = WEAPONS.map((_, i) => i).filter((i) => forSale(i, 10, 19, 23)), top = rawPower(all.length - 1), best = topTier();
	const ware = (i) => {
		const k = WEAPONS[i], own = save.own.includes(i), eq = save.eq === i, much = power(i), more = much - now, to = own ? liftTo(i) : 0;
		return `<li class="${eq ? "eq" : ""}${i === next ? " next" : ""}${save.lift[i] ? " gold" : ""}"><canvas width="150" height="170" data-w="${i}" aria-hidden="true"></canvas><h3>${k.name}</h3><p>${k.text}</p><p class="pow"><em>${!k.shot ? "Nahkampf" : k.reach ? "Nah und fern" : "Fernkampf"}</em>${save.lift[i] ? '<em class="up">Verbessert</em>' : ""}Stärke ${de(much)}${eq || !more ? "" : ` <b class="${more > 0 ? "up" : ""}">${more > 0 ? "+" : "\u2212"}${de(Math.abs(more))}</b>`}<span><i style="width:${Math.max(4, (100 * Math.log(much / 2.4)) / Math.log(top / 2.4))}%"></i></span></p><div class="acts">${eq ? '<button disabled class="worn">In der Hand</button>' : own ? `<button data-eq="${i}" class="alt">Nehmen</button>` : buy("w" + i, cost(k.price))}${to ? buy("u" + i, cost(liftPrice(i)), `Verbessern auf ${de(rawPower(to))}`) : own ? `<p class="later">${liftNote(i)}</p>` : ""}</div></li>`;
	};
	// first what makes Lars stronger, the next step in front, then old pieces one has skipped
	const fresh = all.filter((i) => !save.own.includes(i)).sort((a, b) => (b > best) - (a > best) || a - b);
	$("weapons").innerHTML = fresh.map(ware).join(""); $("weapons").hidden = $("newHead").hidden = !fresh.length;
	$("owned").innerHTML = strongest().map(ware).join("");
	$("forge").textContent = forged || "Du magst eine alte Waffe lieber? Verbessere sie! Dann ist sie so stark wie deine beste, und danach geht es Stufe für Stufe weiter."; forged = "";
	for (const c of document.querySelectorAll("[data-w]")) { const x = c.getContext("2d"), i = +c.dataset.w, bow = i === 7 || i === 15, z = { 17: 1.42, 18: 1.62 }[i] || 1.95; if (save.lift[i]) halo(x, "gold", 76, 84, 70, "255,205,70"); x.translate(bow ? 88 : 62, bow ? 88 : 138); x.rotate(0.32); x.scale(z, z); drawWeapon(x, i); }
	const pp = cost(potionPrice(save.top)), done = '<button disabled class="worn">Gekauft</button>', hearts = save.won ? HEART_PRICE.length : HEARTS_1, armor = save.won ? ARMOR_PRICE.length : ARMOR_1;
	$("extras").innerHTML = [
		["Blautrank", `Heilt drei Herzen im Kampf. Du hast ${save.pot} von ${maxPot(save)}.`, save.pot < maxPot(save) ? buy("pot", pp) : '<button disabled class="worn">Tasche voll</button>'],
		["Extra Herz", `Lars hat ${5 + save.hearts} Herzen, höchstens ${5 + hearts}.`, save.hearts < hearts ? buy("heart", cost(HEART_PRICE[save.hearts])) : done],
		[ARMOR_NAME[Math.min(save.armor, armor - 1)], save.armor < armor ? "Jeder Treffer tut ein halbes Herz weniger weh, mindestens aber ein halbes Herz." : "Beste Rüstung angelegt.", save.armor < armor ? buy("armor", cost(ARMOR_PRICE[save.armor])) : done],
		["Münzmagnet", "Zieht Münzen in der Nähe an.", save.magnet ? done : buy("magnet", cost(MAGNET_PRICE))],
	].map(([a, b, c]) => `<li><h3>${a}</h3><p>${b}</p>${c}</li>`).join("");
	// clothes and mounts, from part 2 on
	document.querySelectorAll(".two").forEach((e) => (e.hidden = !save.won));
	if (!save.won) return;
	const card = (i, on, own, id, k, yes, now) => `<li class="${on ? "eq" : ""}"><canvas width="150" height="170" data-${id}="${i}" aria-hidden="true"></canvas><h3>${k.name}</h3><p>${k.text}</p>${on ? now : own ? `<button data-use="${id + i}" class="alt">${yes}</button>` : buy(id + i, cost(k.price))}</li>`;
	$("clothes").innerHTML = CLOTHES.map((k, i) => card(i, save.wear === i, save.clothes.includes(i), "c", k, "Anziehen", '<button disabled class="worn">Angezogen</button>')).join("");
	$("mounts").innerHTML = MOUNTS.map((k, i) => (k ? card(i, save.mount === i, save.mounts.includes(i), "m", k, "Aufsteigen", '<button data-use="m0" class="alt">Absteigen</button>') : "")).join("");
	for (const c of document.querySelectorAll("[data-c]")) { const x = c.getContext("2d"); x.translate(74, 162); x.scale(1.72, 1.72); drawLars(x, { t: 1, run: 0, weapon: -1, armor: 0, fit: +c.dataset.c, swing: -1 }); }
	for (const c of document.querySelectorAll("[data-m]")) { const x = c.getContext("2d"), i = +c.dataset.m; x.translate(i === 4 ? 82 : 72, 160); x.scale(1.3, 1.3); drawMount(x, i, 1, 0, false); x.translate(-1, 8 - SEAT[i]); drawLars(x, { t: 1, run: 0, weapon: -1, armor: 0, fit: save.wear, ride: true, swing: -1 }); }
}
function use(id) { const i = +id.slice(1); if (id[0] === "c") save.wear = i; else save.mount = i; wake(); sfx.flag(); store(); show("shop"); }
function purchase(id) {
	const pay = (q) => { const p = cost(q); if (save.coins < p) return false; save.coins -= p; return true; };
	if (id[0] === "w") { const i = +id.slice(1); if (!save.own.includes(i) && pay(WEAPONS[i].price)) { save.own.push(i); save.own.sort((a, b) => a - b); save.eq = i; } }
	else if (id[0] === "u") { const i = +id.slice(1), to = save.own.includes(i) ? liftTo(i) : 0; if (to && pay(liftPrice(i))) { save.lift[i] = to; save.eq = i; forged = FORGED[(i + to) % FORGED.length].replace("{a}", WEAPONS[i].name); sfx.hit(); } }
	else if (id[0] === "c") { const i = +id.slice(1); if (!save.clothes.includes(i) && pay(CLOTHES[i].price)) { save.clothes.push(i); save.wear = i; } }
	else if (id !== "magnet" && id[0] === "m") { const i = +id.slice(1); if (!save.mounts.includes(i) && pay(MOUNTS[i].price)) { save.mounts.push(i); save.mount = i; } }
	else if (id === "pot") { if (save.pot < maxPot(save) && pay(potionPrice(save.top))) save.pot++; }
	else if (id === "heart") { if (save.hearts < (save.won ? HEART_PRICE.length : HEARTS_1) && pay(HEART_PRICE[save.hearts])) save.hearts++; }
	else if (id === "armor") { if (save.armor < (save.won ? ARMOR_PRICE.length : ARMOR_1) && pay(ARMOR_PRICE[save.armor])) save.armor++; }
	else if (!save.magnet && pay(MAGNET_PRICE)) save.magnet = true;
	wake(); sfx.flag(); store(); show("shop");
	if (id[0] === "u") $("forge").scrollIntoView({ block: "start" }); // the improved weapon is now the first one below
}

// Every freed Blue Bly has a name and something to say.
const BLYS = ["Flocke", "Hoppel", "Mümmel", "Pünktchen", "Krümel", "Fussel", "Knopf", "Möhrchen", "Wuschel", "Schnuffel", "Tapsi", "Bohne", "Kiesel", "Lümmel", "Pusteblume", "Socke", "Brösel", "Pfiffikus", "Wolke", "Mokka", "Purzel", "Zimt", "Nuckel", "Rübe", "Fips", "Keks", "Muffin"];
const FREED = [
	"{b} ist wieder frei und hüpft davon.",
	"{b} ist frei! „Danke, Lars! Hast du eine Möhre?“",
	"{b} gibt dir einen Nasenstups. Dann ist {b} weg.",
	"{b} ruft: „Endlich! In dem Käfig gab es nicht mal WLAN.“",
	"{b} ist frei und sucht jetzt die anderen.",
	"{b} tanzt vor Freude und tritt dir auf den Fuß.",
	"{b} sagt: „Ich hatte alles im Griff.“ Na klar.",
	"{b} ist gerettet. Der Käfig wird jetzt ein Blumenkübel.",
	"{b} winkt mit beiden Ohren.",
	"{b} fragt: „Bist du der von dem Plakat?“",
	"{b} ist frei und will sofort ein Autogramm.",
	"{b} umarmt dich. Du hast jetzt überall Fell.",
	"{b} sagt: „Der Wächter hat geschnarcht. Furchtbar!“",
	"{b} ist frei. Zu Hause gibt es heute Möhrenkuchen.",
	"{b} macht drei Saltos. Zwei davon gelingen.",
	"{b} flüstert: „Ich habe dem Wächter die Schuhe zusammengebunden.“",
];
function buildResult() {
	const r = G.result, w = worldOf(r.n);
	$("resTitle").textContent = r.n % 10 ? `Level ${levelNo(r.n)} geschafft` : `${WORLDS[w].boss} ist besiegt`;
	if (r.mirror) $("resTitle").textContent = `Spiegelwelt: Level ${levelNo(r.n)} geschafft`;
	$("resStars").innerHTML = starRow(r.stars);
	$("resText").textContent = r.n % 10 ? FREED[(levelNo(r.n) * 5) % FREED.length].replace(/\{b\}/g, BLYS[(levelNo(r.n) * 4 + worldOf(r.n)) % BLYS.length]) : `Die Welt ${WORLDS[w].name} gehört wieder den Blue Blys.`;
	$("resList").innerHTML = [["Bis zum Käfig gekommen", true], ["80 % der Münzen gesammelt", r.many], ["Ohne Niederlage", r.clean], ...(r.secret ? [["Geheimgang gefunden", r.found]] : []), ...(r.kid === null ? [] : [["Hasenkind heil nach Hause gebracht", r.kid]]), ...(r.gears === null ? [] : [["Hebelkammer gelöst", r.gears]]), ...(r.dare ? [["Mutprobe: " + r.dare, r.daring]] : [])].map(([a, b]) => `<li class="${b ? "on" : ""}">${a}</li>`).join("");
	$("resCoins").textContent = `${de(r.coins)} Münzen gesammelt, ${de(r.bonus)} als Belohnung` + (r.prize ? `, ${de(r.prize)} für die Mutprobe` : "") + (r.sweets ? `, ${de(r.sweets)} vom Hasenkind` : "");
	$("resCard").hidden = r.card === undefined; if (r.card !== undefined) $("resCard").innerHTML = `<b>Rudis Postkarte ${r.card + 1} von 30</b><p>${POSTCARDS[r.card]}</p>` + (r.gift ? `<p>${GRANNY}</p><p>Und Rudi schenkt dir seine Ersatzmütze.</p>` : "");
	const news = r.news || []; $("resNews").hidden = !news.length; $("resNews").innerHTML = news.map((s) => `<p>${s}</p>`).join("");
	const k = nextBuy();
	const can = k > 0 && save.coins >= cost(WEAPONS[k].price);
	$("resShop").textContent = can ? `${WEAPONS[k].name} kaufen` : "Zum Laden";
	$("next").textContent = r.mirror && !save.stars[nextLevel(r.n)] ? "Zur Weltkarte" : `Weiter zu Level ${levelNo(nextLevel(r.n))}`;
	$("resSave").hidden = r.n % 10 > 0 || cloudOk; // once a world, if the save is on this device only
}

// The save: where it is kept, the code, loading a code and undoing that.
const facts = (s) => `Level ${levelNo(s.top)}, ${de(starSum(s))} Sterne, ${de(s.coins)} Münzen`;
function savePlace() {
	$("savePlace").textContent = cloudOk ? "Gesichert auf diesem Gerät und in deinem Claude-Konto." : localOk ? "Gesichert nur auf diesem Gerät. Safari und das Symbol auf dem Home-Bildschirm haben getrennte Spielstände. Mit dem Code nimmst du deinen Stand mit." : "Dieser Browser speichert nichts. Schreib dir den Code auf, bevor du das Spiel schließt.";
}
function buildSaves() {
	$("saveNow").textContent = facts(save); savePlace();
	$("codeOut").innerHTML = toCode().split("-").map((t) => `<span>${t}</span>`).join("");
	$("codeOut").setAttribute("aria-label", toCode()); $("codeOut").classList.toggle("much", toCode().length > 50);
	$("codeMsg").textContent = $("loadMsg").textContent = "";
	$("loadAsk").hidden = $("wipeAsk").hidden = true;
	const old = readLocal(OLD_KEY);
	$("oldBox").hidden = !old;
	if (old) $("oldText").textContent = facts(old);
}
// Two ways to copy, both started inside the tap: older iPhones only know the second one.
async function copyText(text) {
	const from = document.activeElement, box = document.createElement("textarea");
	let modern = null, ok = false;
	try { modern = navigator.clipboard.writeText(text); modern.catch(() => {}); } catch { /* not there */ }
	box.value = text; box.readOnly = true; box.className = "copy"; document.body.append(box);
	try { box.focus({ preventScroll: true }); box.select(); box.setSelectionRange(0, text.length); ok = document.execCommand("copy"); } catch { /* not allowed */ }
	box.remove(); if (from && from.focus) from.focus({ preventScroll: true });
	if (!ok && modern) try { await modern; ok = true; } catch { /* not allowed */ }
	return ok;
}
async function copyCode() {
	const ok = await copyText(toCode());
	$("codeMsg").textContent = ok ? "Kopiert. Mach zur Sicherheit auch ein Bildschirmfoto." : "Kopieren klappt hier nicht. Mach ein Bildschirmfoto oder schreib den Code ab.";
}
let loaded = null;
function askLoad() {
	loaded = fromCode($("codeIn").value);
	$("loadAsk").hidden = !loaded;
	$("loadMsg").textContent = loaded ? "" : "Dieser Code stimmt nicht. Er besteht aus mindestens vier Vierergruppen. Vergleiche ihn bitte noch einmal.";
	if (!loaded) return;
	const back = save.ts && loaded.top < save.top;
	$("loadText").textContent = `Im Code: ${facts(loaded)}.` + (save.ts ? ` Jetzt: ${facts(save)}.` : "") + (back ? " Achtung, der Code ist weiter zurück als dein jetziger Stand." : "");
	$("loadYes").textContent = `Level ${levelNo(loaded.top)} laden`;
	$("loadAsk").scrollIntoView({ block: "nearest" }); $("loadYes").focus({ preventScroll: true });
}

// HUD: only touched when something in it changed.
let hudThin = false, hudKey = "";
function hud() {
	const p = G.p, b = G.boss, key = [p.hp, maxHp(), save.coins, save.pot, save.eq, b.awake && b.hp > 0, Math.ceil((b.hp / b.max) * 100), G.n].join();
	const z = innerWidth / VW, behind = wet() && (p.x - G.cam) * z < 270 && (p.y - 46 - G.camY) * z < 118;
	if (behind !== hudThin) $("hud").classList.toggle("thin", (hudThin = behind)); // Lars swims behind the hearts
	if (key === hudKey) return;
	const old = hudKey; hudKey = key;
	let h = "";
	for (let i = 0; i < maxHp() / 2; i++) h += `<i class="${p.hp >= i * 2 + 2 ? "full" : p.hp === i * 2 + 1 ? "half" : ""}"></i>`;
	$("hearts").innerHTML = h;
	$("hearts").setAttribute("aria-label", `${p.hp / 2} von ${maxHp() / 2} Herzen`);
	$("hudCoins").textContent = de(save.coins);
	$("hudLevel").textContent = G.job ? G.job.label : "Level " + levelNo(G.n);
	$("potN").textContent = save.pot;
	if (!old || +$("swap").dataset.k !== save.eq) {
		$("swap").dataset.k = save.eq; $("swap").setAttribute("aria-label", "Waffe wechseln, jetzt " + WEAPONS[save.eq].name);
		const x = $("swapPic").getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 88, 88); const bow = save.eq === 7 || save.eq === 15, z = save.eq > 16 ? 0.82 : 1.05; x.translate(bow ? 50 : 30, bow ? 46 : 70); x.rotate(0.6); x.scale(z, z); drawWeapon(x, save.eq);
	}
	$("bossbar").hidden = !(b.awake && b.hp > 0);
	$("bossName").textContent = b.name;
	$("bossHp").style.width = Math.max(0, (100 * b.hp) / b.max) + "%";
}
// The first level explains the controls while you walk.
function hints() {
	const touch = document.body.classList.contains("touch"), x = G.p.x / T, L = G.L;
	let s = "";
	if (G.n === 1 && !G.won && !G.job) {
		const pit = L.g.indexOf(PIT);
		if (x < 8) s = touch ? "Laufe mit den Pfeilen links unten" : "Laufe mit den Pfeiltasten oder A und D";
		else if (pit > 0 && x > pit - 9 && x < pit + 1) s = touch ? "Drücke Sprung, um über die Lava zu kommen" : "Springe mit der Leertaste über die Lava";
		else if (L.enemies.some((e) => e.x / T - x < 9 && e.x / T - x > -3)) s = touch ? "Drücke Schlag, um das Monster zu treffen" : "Schlage mit der Taste X oder J zu";
		else if (G.open) s = "Der Käfig ist offen, befreie den Blue Bly";
		else if (G.boss.awake) s = "Besiege den Wächter, dann öffnet sich der Käfig";
	}
	if (G.n === 101 && !G.won && !G.job) {
		if (L.items.some((i) => i.x / T - x < 9 && i.x / T - x > -2)) s = "In den Blasen stecken Power-ups";
		else if (L.halls.some((h) => h.st === 1)) s = "Besiege alle, dann öffnet sich das Tor";
	}
	if (G.pow.wings > 0 && !G.p.ground) s = "Drücke Sprung immer wieder, um zu fliegen";
	else if (!s && L.halls.some((h) => h.st === 1 && G.p.x > h.x1 - 120)) s = "Besiege alle Wachen, dann öffnet sich das Tor";
	if (!s && !G.room && !G.won) { // the first secrets need a word, later ones do not
		const near = (o) => Math.abs(o.x - G.p.x) < 150, F = L.life;
		if (F.doors.some((d) => d.st === 1 && near(d))) s = "Stell dich vor den Eingang und bleib kurz stehen";
		else if (G.n < 12 && F.doors.some((d) => d.st === 0 && near(d))) s = "Da wackelt doch was. Schlag mal zu!";
		else if (G.n < 9 && F.runners.some((r) => r.st === 1)) s = "Hinterher! Fang ihn ein!";
	}
	s = moreHint() || s;
	if (!s) s = opening();
	if ($("hint").textContent !== s) { $("hint").textContent = s; $("hint").hidden = !s; }
}

// Input ----------------------------------------------------------------------------

// where Escape leads
const BACK = { finds: "more", pals: "more", cellar: "more", cups: "more", hats: "shop", parade: "more", raids: "more", race: "more", map: "title", shop: "title", more: "title", help: "more", saves: "more", album: "more", fair: "village", films: "more", mode: "more", duo: "more", build: "more" };
const KEYS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowDown: "down", KeyS: "down", ArrowUp: "jump", KeyW: "jump", Space: "jump", KeyX: "atk", KeyJ: "atk", KeyK: "atk" };
function press(k, on, to = inp) {
	k = turned(k);
	if (k === "jump" && on && !to.jump) to.jumpBuf = 0.13;
	to[k] = on;
}
// With two players the arrow keys belong to Lotte.
function typed(code, on) {
	const two = save.duo === 2 && G && G.q, k = (two ? KEYS_LARS : KEYS)[code], q = two && KEYS_LOTTE[code];
	if (k) press(k, on); else if (q) press(q, on, inp2); else return false;
	return true;
}
addEventListener("keydown", (e) => {
	if (e.ctrlKey || e.metaKey || e.altKey) return;
	if (screen === "film" && FILM) { if (e.key === "Escape") endFilm(); else if (e.code === "KeyP" && !e.repeat) holdFilm(); else if (e.target.tagName !== "BUTTON" && !e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (e.key === " ") holdFilm(); else endFilm(); } return; }
	if (screen !== "play") { if (e.key === "Escape" && screen === "build" && work) { work = null; show("build"); } else if (e.key === "Escape" && BACK[screen]) show(BACK[screen]); return; }
	if (e.code === "Escape" || e.code === "KeyP") { e.preventDefault(); if (!e.repeat) setPause(!paused); return; }
	if (paused) return;
	if (!e.repeat && G.job && G.job.calm && (e.code === "KeyE" || e.code === "Enter")) { e.preventDefault(); deal(); }
	else if (e.repeat ? KEYS[e.code] : typed(e.code, true)) e.preventDefault();
	else if (!e.repeat && (e.code === "KeyE" || e.code === "KeyC")) drink();
	else if (!e.repeat && e.code === "KeyQ") nextWeapon();
});
addEventListener("keyup", (e) => typed(e.code, false));
addEventListener("blur", () => setPause(true));
const touchOn = () => document.body.classList.add("touch");
if (matchMedia("(pointer: coarse)").matches) touchOn();
addEventListener("touchstart", touchOn, { once: true, passive: true });

// The keys on the screen. Every touch event lists all fingers that are really down, so the
// keys are worked out anew each time. Nothing can stay pressed when a phone forgets to
// report that a finger was lifted. Left and right are one pad: a thumb can slide between
// them, and the newest finger decides.
const pad = $("pad"), KEYPADS = [["btnJump", "jump"], ["btnAtk", "atk"]];
const side = (x) => { const r = pad.getBoundingClientRect(); return x < r.left + r.width / 2 ? "l" : "r"; };
function steer(way) { pad.dataset.on = way; way = turned(way); inp.l = way === "l"; inp.r = way === "r"; }
function button(id, k, on) { if ($(id).classList.contains("on") === on && inp[k] === on) return; press(k, on); $(id).classList.toggle("on", on); }
let touched = false;
function touches(e) {
	const all = [...e.touches], ours = all.filter((f) => $("touch").contains(f.target));
	if (e.cancelable && $("touch").contains(e.target)) e.preventDefault();
	if (screen !== "play" || paused || (!ours.length && !touched)) return;
	touched = ours.length > 0;
	const way = ours.filter((f) => pad.contains(f.target)).pop();
	steer(way ? side(way.clientX) : "");
	for (const [id, k] of KEYPADS) button(id, k, ours.some((f) => $(id).contains(f.target)));
}
for (const t of ["touchstart", "touchmove", "touchend", "touchcancel"]) document.addEventListener(t, touches, { passive: false });
function release() { touched = false; steer(""); for (const [id] of KEYPADS) $(id).classList.remove("on"); for (const o of [inp, inp2]) Object.assign(o, { l: false, r: false, jump: false, atk: false, down: false }); }
// The same keys with a mouse.
let mouseKey = null;
addEventListener("pointerdown", (e) => {
	if (e.pointerType === "touch" || !$("touch").contains(e.target)) return;
	e.preventDefault();
	const k = KEYPADS.find(([id]) => $(id).contains(e.target));
	if (k) { mouseKey = k; button(...k, true); } else if (pad.contains(e.target)) { mouseKey = ["pad"]; steer(side(e.clientX)); }
});
addEventListener("pointermove", (e) => { if (mouseKey && mouseKey[0] === "pad" && e.pointerType !== "touch") steer(side(e.clientX)); });
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, (e) => { if (!mouseKey || e.pointerType === "touch") return; if (mouseKey[0] === "pad") steer(""); else button(...mouseKey, false); mouseKey = null; });
document.addEventListener("contextmenu", (e) => { if (screen === "play") e.preventDefault(); });

document.addEventListener("click", (e) => {
	const b = e.target.closest("button");
	if (!b) return;
	wake();
	if (screen === "build" && benchClick(b)) return;
	if (b.dataset.duo) { save.duo = +b.dataset.duo; store(); buildDuo(); }
	else if (b.dataset.go) { if (b.dataset.go === "more" && screen === "build" && work) { work = null; show("build"); } else show(b.dataset.go); }
	else if (b.dataset.n) enter(+b.dataset.n, flipMap && screen === "map");
	else if (b.dataset.hat !== undefined || b.dataset.hatfor) hatClick(b);
	else if (b.dataset.parade) paradeStart(b.dataset.parade);
	else if (b.dataset.raid) raidStart(+b.dataset.raid);
	else if (b.dataset.palgo) { const i = +b.dataset.palgo; save.pal = i; store(); sfx.pet(); buildPals(); $("palList").querySelector(`[data-palgo="${i ? 0 : save.pal}"]`)?.focus({ preventScroll: true }); }
	else if (b.dataset.bless) kelTake(b.dataset.bless);
	else if (b.id === "kelGo") KEL ? kelGo() : kelNew();
	else if (b.id === "kelNew") kelNew();
	else if (b.id === "flipBtn") { flipMap = !flipMap; buildMap(); $("flipBtn").focus({ preventScroll: true }); }
	else if (screen === "race" && raceClick(b)) return;
	else if (b.dataset.mode) { const first = isNew() && !gone.has(0); setMode(+b.dataset.mode); gone.add(0); if (first) playFilm(FILMS[0], () => enter(save.top)); else show("more"); }
	else if (b.dataset.film) playFilm(FILMS[+b.dataset.film], () => show("films"));
	else if (b.dataset.mini) playMini(b.dataset.mini);
	else if (b.id === "dealB") { deal(); if (screen === "play") cv.focus({ preventScroll: true }); }
	else if (b.dataset.buy) purchase(b.dataset.buy);
	else if (b.dataset.use) use(b.dataset.use);
	else if (b.dataset.eq) { save.eq = +b.dataset.eq; store(); show("shop"); }
	else if (b.classList.contains("mute")) setSound(!save.sound);
	else if (b.classList.contains("look")) setLook(FINE ? 0 : 1);
});
$("filmSkip").onclick = endFilm;
$("film").onclick = (e) => { if (FILM && !e.target.closest("button")) holdFilm(); };
$("dayGo").onclick = () => { const j = dayJob(); play(j.n, j); };
$("dayShare").onclick = shareDay;
$("bName").oninput = () => { work.name = cleanName($("bName").value); $("bCode").textContent = levelCode(work); const l = myLevels(); l[slot] = levelCode(work); keepLevels(l); };
$("bWorld").onchange = () => { work.w = +$("bWorld").value; buildBench(); };
$("bForm").onsubmit = (e) => { e.preventDefault(); askLevel($("bIn").value); };
addEventListener("hashchange", () => linkLevel() || linkRace());
$("go").onclick = () => enter(save.top);
for (const b of document.querySelectorAll(".lang")) { b.textContent = LANG === "en" ? "DE" : "EN"; b.setAttribute("aria-label", LANG === "en" ? "Deutsch" : "English"); b.onclick = () => { store(); setLang(LANG === "en" ? "de" : "en"); }; }
$("modeBtn").onclick = () => { setMode((save.mode + 1) % MODES.length); $("modeBtn").textContent = `Schwierigkeit: ${MODES[save.mode].name}`; };
$("endGo").onclick = () => (G && G.n < LEVELS ? enter(nextLevel(G.n)) : show("map"));
$("start").onclick = () => play(picked);
$("next").onclick = () => (G.mirror && !save.stars[nextLevel(G.n)] ? show("map") : enter(nextLevel(G.n), G.mirror));
$("again").onclick = () => play(G.n, G.job, G.mirror);
$("raceSel").onchange = () => { raceN = +$("raceSel").value; raceBest(); };
$("resume").onclick = () => setPause(false);
$("restart").onclick = () => play(G.n, G.job, G.mirror);
// A phone sends no click while another finger holds a key, so these listen to the finger
// itself. A click without a finger comes from the keyboard (detail 0).
for (const [id, when, fn] of [["btnPause", "pointerup", () => setPause(true)], ["btnPot", "pointerdown", drink], ["swap", "pointerdown", nextWeapon]]) {
	const b = $(id), go = () => { fn(); if (!paused) cv.focus({ preventScroll: true }); };
	b.addEventListener(when, (e) => { e.preventDefault(); go(); });
	b.addEventListener("click", (e) => { if (e.detail === 0) go(); });
}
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

// Rich or simple pictures. The choice belongs to the device, not to the save.
const lookLabel = () => document.querySelectorAll(".look").forEach((b) => { b.textContent = FINE ? "Feine Grafik" : "Einfache Grafik"; });
function setLook(v) {
	FINE = v; try { localStorage.setItem(LOOK_KEY, String(v)); } catch { /* private window */ }
	dropSprites(); LAYER_KEEP.length = 0; for (const o of [layerCache, walls]) for (const k in o) delete o[k];
	lookLabel(); paint();
}
// If a device cannot keep up for a few seconds, it gets the simple pictures by itself, but only once.
let pace = 16, slowFor = 0;
function watchSpeed(ms) {
	if (!FINE || screen !== "play" || paused || ms > 400 || document.hidden) { slowFor = 0; return; }
	pace += (Math.min(ms, 120) - pace) * 0.05; slowFor = pace > 43 ? slowFor + ms : 0;
	if (slowFor < 4000) return;
	slowFor = 0; pace = 16; let mine = null; try { mine = localStorage.getItem(LOOK_KEY); } catch { /* private window */ }
	if (mine !== null) return;
	setLook(0); G.texts.push({ x: G.p.x, y: G.p.y - 96, s: "Jetzt mit einfacher Grafik", col: "#fff", t: 4 });
}

const DT = 1 / 120;
let clock = 0, lastT = 0, acc = 0;
function frame(now) {
	requestAnimationFrame(frame);
	const dt = Math.min(0.05, (now - lastT) / 1000 || 0);
	watchSpeed(now - lastT || 0);
	lastT = now; clock += dt;
	music(); pads();
	if (screen === "play" && !paused) {
		acc += dt;
		while (acc >= DT && screen === "play") { step(DT); acc -= DT; }
		if (screen === "play") { hud(); hints(); dealSign(); }
		paint();
	} else if (screen === "film") { stepFilm(dt); if (screen === "film") paint(); }
	else if ((screen === "title" || screen === "help" || screen === "end") && !calm.matches) paint();
}

function start(data) {
	if (data && data.save) { const s = cleanSave(data.save); if (better(s, save)) save = s; }
	if (data && typeof data.code === "string") $("codeIn").value = data.code;
	const at0 = save.ts;
	try { $("raceName").value = localStorage.getItem(RACE_KEY + "-name") || ""; } catch { /* no name */ }
	show("title"); linkLevel() || linkRace();
	requestAnimationFrame(frame);
	document.fonts?.ready.then(() => paint());
	joinCloud(at0);
}
window.claude?.hot?.snapshot(() => ({ save, code: $("codeIn").value }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
