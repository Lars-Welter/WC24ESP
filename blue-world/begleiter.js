"use strict";
// Blue World: companions. Ten eggs lie in ten levels. An egg hatches after three more levels, then
// the little one walks along and can do one small thing. Who has been along for ten levels is a best
// friend: quicker, and with a party hat.

const HATCH = 4, FRIEND = HATCH + 10; // save.pals[i]: 1 to 3 an egg, from 4 on a companion, one more with every level together
const PAL_ART = {
	kueken(c, a, t) {
		const s = a.run ? Math.sin(t * 20) : 0, m = blinks(t) ? "b" : "";
		for (const i of [-1, 1]) { path(c, [i * 3.4, -6, i * 3.4 + s * i * 3, 0, i * 3.4 + s * i * 3 + 3, 0.4], false); line(c, INK, 3.4); path(c, [i * 3.4, -6, i * 3.4 + s * i * 3, 0, i * 3.4 + s * i * 3 + 3, 0.4], false); line(c, "#ff9a2a", 1.7); }
		part(c, "kueken" + m, -16, -36, 20, -2, (p) => { fluff(p, 0, -16, 12.4, 12.6, 20, 0.05, "#ffdf4a", INK, 1.7); oval(p, 1, -10, 7.6, 5.4, "#fff2a8"); cur(p, [0, -28, -3, -33, -6, -33], INK, 3.2); cur(p, [0, -28, -3, -33, -6, -33], "#ffc22a", 1.5); cur(p, [1, -28, 2, -34, 5, -34], INK, 3.2); cur(p, [1, -28, 2, -34, 5, -34], "#ffc22a", 1.5); form(p, [11, -20, 18.6, -17.6, 11, -14.6, 12, -17.4, 11, -20], "#ff9a2a", INK, 1.1); petEye(p, 6.6, -20, 2.5, m); oval(p, 4, -15.4, 2.2, 1.3, "#ffae6a"); });
		c.save(); c.translate(-3, -15); c.rotate(a.go ? Math.sin(t * 30) * 0.9 : -0.1); part(c, "kuekenF", -10, -5, 4, 7, (p) => form(p, [2, -2, -4, -5, -8, 0, -4, 5, 2, 3], "#ffc933", INK, 1.2), 1.4); c.restore();
	},
	drache(c, a, t) {
		const s = a.run ? Math.sin(t * 18) : 0, m = blinks(t) ? "b" : "", f = Math.sin(t * 9) * 0.5;
		for (const k of [0, 1]) { c.save(); c.translate(-5 + k * 4, -21); c.rotate(-0.5 - k * 0.25 + f); part(c, "babyfl" + k, -18, -16, 4, 5, (p) => { form(p, [1, 2, -5, -14, -16, -13, -12, -8, -14, -4, -9, -4, -8, 1, -4, -1, 1, 2], k ? "#ffb04a" : "#d97a2a", INK, 1.3); cur(p, [0, 1, -6, -8, -14, -12], "#8a3a10", 0.8); }, 1.4); c.restore(); }
		for (const i of [-1, 1]) { const x = i * 4.6 + s * i * 2.6; form(c, [x - 3.4, -6, x - 4, 0.8, x, 0.8, x + 5, 0.8, x + 3.4, -6], "#3fa04f", INK, 1.5); }
		part(c, "babydrache" + m, -27, -40, 21, -1, (p) => {
			form(p, [-8, -9, -18, -5, -24, -13, -20, -11, -17, -13, -12, -15, -7, -16], "#54c267", INK, 1.6); form(p, [-22, -11, -27, -15, -24, -18, -20, -16, -21, -11], "#ffb04a", INK, 1.1);
			ball(p, -1, -12, 10.6, 10, "#54c267", INK, 1.7); oval(p, 2.4, -9.6, 6.4, 6.8, "#f6eeb0"); for (const y of [-12, -9, -6]) cur(p, [-2, y, 2.6, y + 1.4, 7, y], "#d8c878", 0.8);
			for (const [x, y] of [[-8, -33], [-10.4, -27], [-10, -20]]) form(p, [x - 2, y + 4, x - 4.6, y - 2, x + 3, y, x + 2, y + 4], "#ffb04a", INK, 1);
			ball(p, 2, -27, 11.4, 10, "#54c267", INK, 1.7); ball(p, 11.4, -23.4, 6.8, 5.6, "#7ad98a", INK, 1.4); oval(p, 8, -23, 4.4, 4.6, "#7ad98a"); for (const x of [11.4, 15]) oval(p, x, -25.4, 0.9, 1.1, INK);
			cur(p, [7, -20.4, 11, -18.6, 15.4, -21], INK, 1.2); for (const x of [-3, 4]) form(p, [x - 1.8, -35, x - 1.6, -41, x + 1, -39.4, x + 2, -35.6], "#fff3c8", INK, 1);
			petEye(p, 4.6, -29, 2.8, m, "#a04a10"); oval(p, 1, -23.6, 2.2, 1.3, "#ff9a9a");
		});
	},
};
// An egg with the colours of whoever is inside; k: how far it is cracked, 0 to 3.
function drawEgg(c, i, t, k = 0) {
	const [a, b] = PALS[i].egg, w = calm.matches ? 0 : Math.sin(t * 2.3) > 0.55 ? Math.sin(t * 22) * 0.09 : 0;
	c.save(); c.rotate(w);
	part(c, "begei" + i + "/" + k, -16, -36, 16, 3, (p) => {
		const o = () => { p.beginPath(); p.moveTo(0, -33); p.bezierCurveTo(12, -32, 17, 0, 0, 0.6); p.bezierCurveTo(-17, 0, -12, -32, 0, -33); p.closePath(); };
		o(); p.fillStyle = a; p.fill(); clipTo(p, o, () => { for (const [x, y, r] of [[-7, -23, 3.4], [5, -27, 2.6], [7, -13, 4], [-5, -8, 4.2], [0, -17, 2.4], [-12, -14, 2.6]]) oval(p, x, y, r, r, b); });
		if (k) path(p, [-12, -17, -7, -21, -3, -16, 1, -21].concat(k > 1 ? [5, -16, 9, -21, 12, -17] : []), false), line(p, INK, 1.5); if (k > 2) { path(p, [-3, -16, -1, -10, -4, -7], false); line(p, INK, 1.3); }
		o(); line(p, INK, 1.9);
	});
	c.restore();
}
function nest(c) { part(c, "nest", -26, -12, 26, 6, (p) => { form(p, [-22, -7, 0, 2, 22, -7, 20, 4, 0, 4.4, -20, 4, -22, -7], "#c9964a", INK, 1.6); for (let i = 0; i < 11; i++) { const x = -19 + i * 3.8; cur(p, [x - 4, -3 + rnd(i) * 3, x, -1 + rnd(i + 4) * 4, x + 5, -4 + rnd(i + 9) * 3], i % 2 ? "#f0c878" : "#8f6428", 1.2); } }); }

// w: in which world the egg lies. fly: how high it hovers. hat: where the party hat of a best friend sits.
const PALS = [
	null,
	{ kind: "kueken", name: "Knöpfchen", w: 0, egg: ["#fff3b0", "#ffc933"], hat: [1, -28], cd: 1.1, text: "Küken. Holt Münzen, die du liegen lässt. Es denkt, es sind Körner." },
	{ kind: "hedgehog", name: "Pieksi", w: 2, egg: ["#e8c9a0", "#8a5a34"], hat: [4, -20], cd: 4.5, text: "Igel. Rollt los und piekst das nächste Monster. Entschuldigt sich danach." },
	{ kind: "penguin", name: "Frostine", w: 4, egg: ["#dff3ff", "#5aa8f0"], hat: [0, -33], cd: 8, text: "Pinguin. Friert ab und zu ein Monster ein. Ihr ist sonst einfach zu warm." },
	{ kind: "cat", name: "Mizzi", w: 7, egg: ["#ffd9a8", "#f08a2a"], hat: [14, -30], cd: 0, text: "Katze. Hilft unterwegs kein bisschen, bringt dir aber nach jedem Level ein Geschenk." },
	{ kind: "duck", name: "Kapitän Quak", w: 10, egg: ["#c8f0e0", "#2f9a7a"], hat: [8, -30], cd: 50, text: "Ente. Zieht dich aus dem Abgrund. Danach muss sie sich eine Weile ausruhen." },
	{ kind: "owl", name: "Doktor Uhu", w: 13, egg: ["#e6d8f5", "#8a62c8"], hat: [0, -36], fly: 26, cd: 0, text: "Eule. Hört Geheimgänge und Falltüren und zeigt dir, wo sie sind." },
	{ kind: "drache", name: "Funki", w: 18, egg: ["#bff0c0", "#ff8a3a"], hat: [1, -36], fly: 18, cd: 3.2, text: "Babydrache. Hustet kleine blaue Flammen auf Monster. Hält es für Schluckauf." },
	{ kind: "kluki", name: "Plong", w: 21, egg: ["#d8ffb0", "#a04ad8"], hat: [0, -24], fly: 20, cd: 30, text: "Kluki vom Mond. Pustet eine Blase um dich, die einen Treffer abhält." },
	{ kind: "dackel", name: "Rostbert", w: 25, egg: ["#dfe6f5", "#8a94b0"], hat: [16, -32], cd: 20, text: "Blechdackel. Gräbt ein Herz aus, wenn es dir schlecht geht. Woher, sagt er nicht." },
	{ kind: "gold", name: "Vergissmich", w: 31, egg: ["#bfe8ff", "#ff9a3a"], hat: [4, -20], fly: 24, cd: 16, text: "Goldfisch. Mit ihm ist jede Münze etwas mehr wert, und die Luft reicht im Meer viel länger." },
];
const PAL_TALK = ["Hallo! Wer bist du?", "Oh, ein Schloss! ... Oh, ein Schloss!", "Kennen wir uns?", "Was wollte ich gerade ...", "Du hast aber schöne Schuhe! Sind die neu?", "Ich merke mir alles. Was war die Frage?"];
const PAL_SAY = { hedgehog: ["Pieks!", "Tschuldigung!", "Aua? Gut!", "Hoppla!"], penguin: ["Brrr!", "Eiszeit!", "Schön kühl!"], drache: ["Hicks!", "Huch!", "Ups!"], dackel: ["Wuff! Ein Herz!", "Klonk! Gefunden!"], kluki: ["Plong!", "Blase dran!"] };
const PAL_GIFT = ["eine halbe Maus. Sie ist aus Stoff. Hoffst du.", "eine einzelne Socke. Du kennst sie. Sie fehlte seit Dienstag.", "einen sehr schönen Stein. Er ist ab jetzt deiner.", "ein Haarknäuel. Selbst gemacht.", "den Hausschuh von Opa Hase. Den linken."];

const eggLevel = (i) => { const w = PALS[i].w; return w ? PATH[w * PER_WORLD] : PATH.find((n) => n > 2 && !planOf(n) && n !== cardLevel(0)) || 3; };
const palSum = () => Object.values(save.pals).filter((v) => v >= HATCH).length;
const palNow = () => (G && G.job && !G.job.calm && !G.job.pal ? 0 : save.pals[save.pal] >= HATCH ? save.pal : 0);
const palIs = (kind) => { const i = palNow(); return i > 0 && PALS[i].kind === kind; };
const palWait = (i) => PALS[i].cd * (save.pals[i] >= FRIEND ? 0.7 : 1) * (mode().dmg > 1 ? 1.5 : 1);

// Called once for every level that has been finished. Returns what there is to tell.
function palsHome(w) {
	const news = [];
	for (const i in save.pals) if (save.pals[i] < HATCH) {
		const v = ++save.pals[i], q = PALS[i];
		if (v === HATCH) { news.push(`Knack! Aus dem Ei schlüpft ${q.name}. ${save.pal ? "Unter Mehr, Begleiter kannst du wechseln." : "Ab jetzt habt ihr denselben Weg."}`); if (!save.pal) { save.pal = +i; return news; } }
		else news.push(v === HATCH - 1 ? "Das Ei wackelt schon. Noch ein Level, dann schlüpft da etwas." : "Das Ei ist warm. Noch zwei Level, dann schlüpft da etwas.");
	}
	const i = save.pals[save.pal] >= HATCH ? save.pal : 0; if (!i) return news;
	if (save.pals[i] < 99 && ++save.pals[i] === FRIEND) news.push(`Ihr seid jetzt beste Freunde: ${PALS[i].name} ist schneller und trägt einen Partyhut.`);
	if (PALS[i].kind === "cat") {
		const r = Math.random(), v = Math.round(coinValue(w)) * (save.pals[i] >= FRIEND ? 8 : 5);
		if (r < 0.2 && save.pot < maxPot(save)) { save.pot++; news.push("Mizzi bringt dir einen Blautrank. Er ist nur ein bisschen angeleckt."); }
		else if (r < 0.75) { save.coins += v; news.push(`Mizzi bringt dir ${de(v)} Münzen. Frag nicht, woher.`); }
		else news.push("Mizzi bringt dir " + vary("palgift", PAL_GIFT));
	}
	return news;
}

// On the way ------------------------------------------------------------------------------------------------------

function stepEgg() {
	const q = G.L.life && G.L.life.egg, p = G.p; if (!q || q.got || G.room || G.job) return;
	if (Math.abs(p.x - q.x) < 24 && Math.abs(p.y - q.y) < 44) { q.got = true; save.pals[q.i] = 1; sfx.fairy(); puff(q.x, q.y - 18, PALS[q.i].egg[1], 20, 170); banner("Ein Ei! Und es ist noch warm"); store(); }
}
function stepPal(dt) {
	stepEgg();
	const i = palNow(), p = G.p; if (!i) { G.pal = null; return; }
	let a = G.pal; const k = PALS[i], s0 = G.trail && G.trail[Math.min(G.trail.length - 1, 12)], s = s0 || [p.x, p.y];
	if (!a || a.i !== i || a.room !== G.room || Math.hypot(a.x - p.x, a.y - p.y) > 620) a = G.pal = { i, x: p.x - p.dir * 26, y: p.y, dir: p.dir, kind: k.kind, run: false, cd: a && a.i === i ? a.cd : Math.min(3, k.cd), room: G.room, go: null };
	const g = a.go; let tx = s[0], ty = s[1], v = 330;
	if (g) { if ((g.t -= dt) <= 0 || g.e && g.e.hp <= 0) a.go = null; else { tx = g.e ? g.e.x : g.x; ty = g.e ? g.e.y : g.y; v = 520; } }
	else if (Math.abs(p.x - a.x) < 52 && Math.abs(p.y - a.y) < 70 && Math.abs(p.vx) < 40) { const pit = groundRow(a.x) === PIT && !G.L.sea; tx = pit ? p.x : a.x; ty = p.ground ? p.y : Math.max(a.y, Math.min(p.y, softY(a.x, a.y))); }
	const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), far = Math.min(d, (v + (g ? 0 : d * 2.4)) * dt); if (d > 0.5) { a.x += (dx / d) * far; a.y += (dy / d) * far; }
	a.run = d > 3; if (Math.abs(dx) > 3) a.dir = Math.sign(dx); else if (!g && d < 3) a.dir = Math.sign(p.x - a.x) || a.dir;
	if (g && a.go && d < 16) { a.go = null; palDoes(a, k, g); }
	if (G.job && G.job.calm || !k.cd || k.kind === "duck" || (a.cd -= dt) > 0 || a.go) return;
	a.cd = 0.3; if (palStarts(a, k)) a.cd = palWait(i);
}
const palNear = (x, d) => { let best = null; for (const e of G.L.enemies) { if (!(e.hp > 0) || harmless(e) || e.iced > G.t) continue; const q = Math.hypot(e.x - G.p.x, e.y - G.p.y); if (q < d && Math.abs(e.y - G.p.y) < 130) { d = q; best = e; } } return best; };
// What the little one sets out to do. True if there was something to do.
function palStarts(a, k) {
	const p = G.p, L = G.L, R = G.room;
	if (k.kind === "kueken") { let b = null, d = 230; for (const c of L.coins) { const q = Math.hypot(c.x - p.x, c.y - p.y); if (q < d && q > 50 && (!R || c.x > R.x0 && c.x < R.x1)) { d = q; b = c; } } if (!b) return false; a.go = { x: b.x, y: b.y + 12, t: 1.2, c: b }; return true; }
	if (k.kind === "hedgehog" || k.kind === "penguin") { const e = palNear(p.x, 230); if (!e) return false; a.go = { e, t: 1.1 }; return true; }
	if (k.kind === "drache") { const b = G.boss, e = palNear(p.x, 300) || (b.hp > 0 && b.awake && !b.fade && Math.abs(b.x - p.x) < 320 ? b : null); if (!e) return false; const x = a.x, y = a.y - 30, q = Math.hypot(e.x - x, e.y - e.h / 2 - y) || 1; a.dir = Math.sign(e.x - x) || 1; G.shots.push({ mine: true, x, y, w: 14, h: 16, vx: ((e.x - x) / q) * 430, vy: ((e.y - e.h / 2 - y) / q) * 430, dmg: power(save.eq) * 1.8, kind: "drop", t: 0.9, hits: new Set() }); palSays(a, k); sfx.orb(); return true; }
	if (k.kind === "kluki") { if (G.pow.shield > 0) return false; G.pow.shield = 1; palSays(a, k); sfx.blub(); puff(p.x, p.y - 24, "#c8ffb0", 12); return true; }
	if (k.kind === "dackel") { if (p.hp > maxHp() / 2) return false; G.loose.push({ x: a.x, y: a.y - 14, vx: 0, vy: -300, t: 0, heart: true }); palSays(a, k); sfx.chest(); return true; }
	if (k.kind === "gold") { if (G.turn && G.t - G.turn.t < 1 || G.room) return false; say(a.x, a.y - 58, vary("paltalk", PAL_TALK), "#cfeaff"); G.texts[G.texts.length - 1].t = 2; return true; }
	return false;
}
function palSays(a, k) { say(a.x, a.y - 44 - (k.fly || 0), vary("pal" + k.kind, PAL_SAY[k.kind]), "#fff3a0"); }
function palDoes(a, k, g) {
	if (g.c) { const l = G.L.coins, i = l.indexOf(g.c); if (i >= 0) { l.splice(i, 1); gain(g.c.x, g.c.y); G.picked++; } return; }
	const e = g.e; palSays(a, k);
	if (k.kind === "hedgehog") { G.by = a; strike(e, power(save.eq) * 3, a.x); G.by = null; } else { e.iced = G.t + 3.2; e.stun = 3.2; sfx.hit(); puff(e.x, e.y - e.h / 2, "#dff6ff", 14); }
}
// The duck pulls Lars out of a pit, if it has had its rest.
function duckHelps() {
	const a = G.pal; if (!a || G.p === G.q || !palIs("duck") || G.duckT > G.t) return false;
	G.duckT = G.t + palWait(a.i); a.x = G.safe.x; a.y = G.safe.y; sfx.quack(); return true;
}

// Pictures ------------------------------------------------------------------------------------------------------------

function palPic(c, i, a, t) {
	const k = PALS[i]; if (PAL_ART[k.kind]) PAL_ART[k.kind](c, a, t); else drawPet(c, a, t);
	if (save.pals[i] >= FRIEND) { c.save(); c.translate(k.hat[0], k.hat[1]); c.rotate(0.12); c.scale(0.5, 0.5); c.translate(0, 9); hutOn(c, 7, t); c.restore(); }
}
function drawPal(c, t, seen) {
	const F = G.L.life, q = F && F.egg, a = G.pal;
	for (const e of G.L.enemies) if (e.iced > G.t && seen(e.x)) drawFrozen(c, e, t);
	if (q && !q.got && !G.room && seen(q.x)) { at(c, q.x, q.y + 1, () => { nest(c); c.translate(0, -3); drawEgg(c, q.i, t); }); star4(c, q.x + 17, q.y - 34 + Math.sin(t * 3) * 3, 3 + Math.sin(t * 4) * 2, "#fff6c0"); }
	if (!a || G.dead) return;
	const k = PALS[a.i], up = (k.fly || 0) + (k.fly ? Math.sin(t * 2.6) * 4 : 0), hop = !k.fly && a.run ? Math.abs(Math.sin(t * 13)) * 4 : 0;
	c.save(); c.globalAlpha = 0.18; if (!k.fly) oval(c, a.x, a.y + 1, 9, 2.2, "#00104a"); c.restore();
	at(c, a.x, a.y + 1 - up - hop, () => palPic(c, a.i, a, t), a.dir, 0.62);
	if (k.kind === "gold") { c.save(); c.globalAlpha = 0.5; oval(c, a.x, a.y - up - 9, 15, 15, "rgba(190,232,255,.35)"); line(c, "#fff", 1.6); c.restore(); }
	if (k.kind !== "owl" || G.room || !F) return;
	// what the owl hears
	for (const d of F.doors) if (d.st === 0 && Math.abs(d.x - G.p.x) < 420) hears(c, a, d, t); for (const d of F.lids) if (!d.st && Math.abs(d.x - G.p.x) < 420) hears(c, a, d, t);
}
function hears(c, a, d, t) {
	if (!d.heard) { d.heard = true; say(a.x, a.y - 74, "Uhu! Da klingt es hohl!", "#e6d8ff"); G.texts[G.texts.length - 1].t = 1.6; }
	c.save(); for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; c.globalAlpha = (1 - u) * 0.8; c.beginPath(); c.ellipse(d.x, d.y - 16, 8 + u * 22, 6 + u * 16, 0, 0, TAU); line(c, "#d8b8ff", 2.4); } c.restore();
}

function buildPals() {
	const n = palSum(), now = save.pals[save.pal] >= HATCH ? save.pal : 0;
	$("palText").textContent = n || Object.keys(save.pals).length ? `Immer einer darf mit. Nach zehn gemeinsamen Leveln seid ihr beste Freunde. Geschlüpft: ${n} von ${PALS.length - 1}.` : "In zehn Leveln liegt ein Ei im Nest. Nimm es mit, und nach drei Leveln schlüpft jemand, der dich begleitet und dir ein bisschen hilft.";
	$("palList").innerHTML = PALS.map((k, i) => {
		if (!k) return ""; const v = save.pals[i] || 0, out = v >= HATCH, lv = eggLevel(i);
		const text = out ? k.text : v ? (v === HATCH - 1 ? "Es knackt schon. Nach dem nächsten Level ist es so weit." : `Liegt warm in deinem Rucksack. Noch ${HATCH - v} Level.`) : save.stars[lv] || save.top > lv ? `Liegt noch im Nest in Level ${levelNo(lv)}.` : save.top === lv ? "Ganz in der Nähe! Halte die Augen offen." : "Noch nicht entdeckt.";
		return `<li class="${now === i ? "eq" : ""}"><canvas width="150" height="170" data-pal="${i}" aria-hidden="true"></canvas><h3>${out ? k.name : v ? "Ein Ei" : "???"}</h3><p>${text}</p>` + (out ? (v >= FRIEND ? "<small>Beste Freunde</small>" : `<small>Zusammen geschafft: ${v - HATCH} von 10 Leveln</small>`) + `<button data-palgo="${now === i ? 0 : i}" class="alt">${now === i ? "Zu Hause lassen" : "Mitnehmen"}</button>` : "") + "</li>";
	}).join("");
	for (const e of document.querySelectorAll("[data-pal]")) {
		const c = e.getContext("2d"), i = +e.dataset.pal, v = save.pals[i] || 0;
		if (v >= HATCH) { c.translate(72, 154); c.scale(2.6, 2.6); palPic(c, i, { kind: PALS[i].kind, run: false }, 1); } else { c.translate(75, 150); c.scale(2.6, 2.6); if (!v) c.globalAlpha = 0.28; nest(c); c.translate(0, -3); drawEgg(c, i, 0, v); }
	}
}
