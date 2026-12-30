"use strict";
// Blue World: what keeps the levels from being alike. Days on which something is different,
// cage guards with a name and a character, a dare in every level and the owl with her riddles.
// All of it is put on top of a finished level: makeLevel stays as it is.

const partOf = (n) => (n > 300 ? 4 : n > 200 ? 3 : n > 100 ? 2 : 1);

// Special days ------------------------------------------------------------------------------

const QUIRKS = {
	ice: ["Rutschtag", "Rutschtag! Alles ist glatt, brems lieber früher."],
	mini: ["Zwergenaufstand", "Zwergenaufstand! Die Monster sind klein, aber es sind viele."],
	rush: ["Goldene Minute", "Goldene Minute! Sechzig Sekunden lang zählt jede Münze doppelt."],
	sleep: ["Schlaftag", "Schlaftag! Alle Monster schlafen. Wer zuschlägt, weckt sie."],
	wind: ["Windtag", "Windtag! Mal schiebt er dich, mal bremst er dich."],
	giant: ["Dicke Dinger", "Dicke Dinger! Es sind nur halb so viele Monster, aber was für welche."],
	hens: ["Hühnertag", "Hühnertag! In jedem Monster steckt heute ein Huhn."],
	moon: ["Hüpftag", "Hüpftag! Die Schwerkraft hat heute frei."],
};
const GOLD_SEC = 60;
// Two days of every world from the second one on, never the ones with a theme of their own.
const quirkOf = (() => {
	const list = {}, keys = Object.keys(QUIRKS);
	for (let w = 1, i = 0; w < 40; w++) {
		const r = rng(w * 331 + 5), days = [1, 2, 4, 5, 7, 8], a = days.splice(Math.floor(r() * 6), 1)[0], b = days.splice(Math.floor(r() * 5), 1)[0];
		for (const d of [Math.min(a, b), Math.max(a, b)]) {
			let k = keys[i++ % 8];
			if ((k === "moon" && w > 19) || (k === "sleep" && w > 9 && (d === 2 || d === 8))) k = keys[i++ % 8]; // light already, or a hall full of guards
			if (w > 29) while (!["mini", "rush", "sleep", "giant", "hens"].includes(k) || (k === "sleep" && (d === 2 || d === 8))) k = keys[i++ % 8]; // the others need dry feet
			list[w * 10 + d + 1] = k;
		}
	}
	return (n) => list[n];
})();
const dayIs = (k) => !!G && G.quirk === k && !G.room;
const WALKERS = ["glut", "frog", "spit", "rock", "imp", "shield", "lancer", "mage", "beetle", "golem", "robo", "wheel", "bandit", "blob", "krabbe", "schild"];

function resizeFoe(e, k, hp) { e.size = k; e.w *= k; e.h *= k; e.hp *= hp; e.max = e.hp; }
function addQuirk() {
	const L = G.L, k = (G.quirk = G.job ? undefined : quirkOf(G.n));
	if (!k) return;
	const guards = new Set(L.halls.flatMap((h) => h.list)), out = (e) => e.x < L.width && !e.perch;
	if (k === "mini") for (const e of L.enemies.slice()) {
		if (!out(e) || e.captain || !WALKERS.includes(e.type)) continue;
		resizeFoe(e, 0.62, 0.5); e.drop = Math.max(1, e.drop - 1);
		const x = e.x + 34; if (guards.has(e) || [0, 1].some((i) => groundRow(x + i * 14) * T !== e.y)) continue;
		const q = { type: e.type, x, y: e.y }; initEnemy(q, L.enemies.length); resizeFoe(q, 0.62, 0.5); q.drop = 1; L.enemies.push(q);
	}
	if (k === "giant") {
		let i = 0; const gone = new Set();
		for (const e of L.enemies) if (out(e) && !guards.has(e) && !e.captain && WALKERS.includes(e.type)) { if (i++ % 2) gone.add(e); else { resizeFoe(e, 1.55, 2.3); e.drop *= 3; } }
		L.enemies = L.enemies.filter((e) => !gone.has(e));
	}
	if (k === "sleep") for (const e of L.enemies) if (out(e) && !guards.has(e) && !["worm", "mimic", "gargoyle", "wisp"].includes(e.type)) e.nap = true;
}
// Noise wakes everyone who lies near.
function noise(x, d = 240) {
	if (G.quirk !== "sleep") return;
	for (const e of G.L.enemies) if (e.nap && Math.abs(e.x - x) < d) { e.nap = false; e.t = 0; e.stun = 0.5; say(e.x, e.y - e.h - 12, "!", "#ff8a8a"); }
}
const windNow = () => (dayIs("wind") ? Math.sin(G.t * 0.7) * 48 : 0);
const goldNow = () => G.quirk === "rush" && G.t < GOLD_SEC;

function drawQuirk(c, X, Y) {
	const t = G.t;
	if (dayIs("wind") && !calm.matches) {
		const v = windNow(); c.save(); c.globalAlpha = Math.abs(v) / 90; G.gust = (G.gust || 0) + v * 0.14;
		for (let i = 0; i < 9; i++) { const x = (((i * 173 + G.gust * (1 + (i % 3) * 0.4) - X * 0.6) % (VW + 90)) + VW + 90) % (VW + 90) - 45, y = 80 + ((i * 97) % Math.max(60, VH - 150)), s = Math.sign(v); cur(c, [x - 24 * s, y + 3, x, y - 3, x + 24 * s, y + 1, x + 34 * s, y + 3, x + 30 * s, y - 6], "#fff", 2.4); }
		c.restore();
	}
	if (goldNow() && !G.won) big(c, VW / 2, Math.min(128, VH * 0.3), `Doppelt! Noch ${Math.ceil(GOLD_SEC - t)} s`, 15, "#ffe45c");
}
function drawNap(c, e, t) {
	for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i / 2 + (e.id % 7) / 7) % 1; c.globalAlpha = 1 - k; big(c, e.x + 8 + k * 14, e.y - e.h - 6 - k * 26, "Z", 9 + k * 8); }
	c.globalAlpha = 1;
}

// Guards at the cage ------------------------------------------------------------------------

const GUARD_NAMES = ["Gitter-Günther", "Schlüssel-Schorsch", "Riegel-Rita", "Ketten-Klaus", "Schloss-Susi", "Türsteher Torben", "Wachtmeisterin Wanda", "Pförtner Poldi", "Aufpasser Alfons", "Nachtwächter Norbert", "Oberwächter Otto", "Unterwächter Udo",
	"Aushilfe Achim", "Praktikant Paul", "Kontrolletti Karl", "Grummel-Gerda", "Muffel-Micha", "Brumm-Bernd", "Trampel-Trude", "Polter-Peter", "Krawall-Kalle", "Tante Tumult", "Onkel Ungemach", "Schnauf-Siggi",
	"Motz-Manfred", "Rempel-Renate", "Zappel-Zora", "Knurr-Kurt", "Frau Dr. Faust", "Herr von und zu", "Der Neue", "Der Andere", "Vertretung Volker", "Hausmeister Horst", "Kassenwart Konrad", "Die Urlaubsvertretung"];
const GUARD_SAY = {
	hi: ["Halt! Der Käfig ist nur für Mitglieder.", "Du kommst hier nicht vorbei. Steht so in meinem Vertrag.", "Moment, ich muss noch böse gucken. So. Fertig.", "Ein Besucher! Endlich! Ich meine: Grrr!", "Keine Autogramme. Nur Haue.", "Der Bly bleibt hier. Er schuldet mir noch ein Puzzle.", "Wer hat dich reingelassen? Ach so. Ich.", "Achtung, ich habe einen Kurs gemacht!", "Einmal Prügel, bitte sehr. Mit Quittung?", "Ich zähle bis drei. Was kommt nach zwei?", "Mein Chef sagt, ich soll gewinnen. Heute mal.", "Du siehst kleiner aus als auf dem Steckbrief.", "Ich habe extra aufgeräumt, und dann kommst du!", "Schlag nicht ins Gesicht. Morgen ist Fototermin.", "Nur noch du, dann habe ich Wochenende.", "Der Schlüssel? Welcher Schlüssel? Oh. Dieser Schlüssel.", "Ich warne dich, ich bin kitzlig!", "Stell dich hinten an. Ach, du bist der Erste.", "Mama hat gesagt, ich soll mich nicht hauen. Mama ist nicht da.", "Sag dem Hasen, er soll aufhören zu singen!", "Endlich passiert hier mal was.", "Hast du einen Termin?", "Ich bin gar nicht so groß. Ich stehe nur nah dran.", "Vorsicht, frisch gestrichen. Ich, nicht der Käfig."],
	low: ["Können wir das ausdiskutieren?", "Das gibt einen Eintrag ins Klassenbuch!", "Aua! Ich brauche eine Pause und ein Pflaster.", "Ich verliere nicht. Ich gewinne nur sehr langsam.", "Das war meine gute Schulter!", "Du haust ja richtig! Gemein.", "Ich glaube, ich habe das Bügeleisen angelassen.", "Kurze Frage: Nimmst du auch Geld?", "Jetzt werde ich aber wirklich sauer. Bald.", "Das steht so nicht im Drehbuch!"],
	bye: ["Na gut. Aber den Schlüssel gebe ich nur geliehen!", "Ich kündige!", "Das erzähle ich meinem großen Bruder.", "Verloren. Aber mit Stil.", "Endlich Feierabend.", "Ich wollte sowieso lieber Bäcker werden.", "Sag dem Chef, es waren zwanzig von deiner Sorte.", "Puff. Weg bin ich.", "Unentschieden, oder?", "Nimm den Hasen mit. Er singt den ganzen Tag.", "Autsch. Fünf Sterne für den Schlag.", "Das war Absicht. Ich bin müde.", "Grüß mir die Hühner.", "Ich gehe jetzt duschen. Ach nein, ich bin ja aus Feuer."],
	nap: ["Chrrr... Halt... wer da... chrrr..."], woken: ["Hä? Wer? Was? Ich habe gar nicht geschlafen!", "Fünf Minuten noch! Na warte!"],
	late: ["Tschuldigung, Stau!", "Bin da! Bin da! Was habe ich verpasst?"], hen: ["Gack. Ich bin ein ganz normales Huhn.", "Bock, bock. Hier gibt es keinen Wächter. Gack."], bare: ["Mist, die Verkleidung! Die war geliehen!", "Na gut. Ich bin kein Huhn. Überraschung!"],
	shrink: ["Ich bin der Größte!", "Schau hoch zu mir, Kleiner!"], small: ["He! Warum wirst du immer größer?", "Oh nein. Ich bin eingelaufen!"], grow: ["Klein, aber oho!", "Lach nicht! Ich wachse noch!"], tall: ["Siehst du? Ich wachse mit meinen Aufgaben!", "Jeder Schlag macht mich dicker. Danke!"],
	coward: ["Ich habe keine Angst! Gar keine! Fast keine!", "Bleib stehen! Bitte! Ganz weit weg!"], quit: ["Ich gebe auf! Hier ist der Schlüssel! Tschüss!", "Hilfe! Mama! Er haut zurück!"],
};
// How often which kind of guard: mostly plain ones, so that the others stay a surprise.
const GUARD_KINDS = ["", "coward", "", "late", "", "shrink", "", "hen", "", "grow", "", "nap", ""];
function guardOf(n) {
	if (n < 4) return { name: "Käfigwächter", kind: "" };
	if (planOf(n) === "twins") return { name: "Käfigwächter", kind: "twins" };
	return { name: GUARD_NAMES[(n * 5 + Math.floor(n / 36)) % GUARD_NAMES.length], kind: n < 8 ? "" : quirkOf(n) === "hens" ? "hen" : GUARD_KINDS[(n * 4 + Math.floor(n / 13)) % GUARD_KINDS.length] };
}
// What the big ones say: when it starts, when it gets serious, when it is over.
const BOSS_SAY = [
	["Aua, mein Zahn! Dafür bist du jetzt dran!", "Nicht auf die Backe! Da ist die Füllung!", "Danke. Der Zahn ist raus."],
	["Huhu! Ich stehe NICHT hinter dem Kristall!", "Woher wusstest du, wo ich bin?", "Beim nächsten Mal nehme ich einen größeren Kristall."],
	["Kommst du baden? Das Wasser kocht gerade.", "Ich koche! Und zwar wirklich!", "Blubb. Jetzt ist mir die Lust am Baden vergangen."],
	["Hust. Komm nur her. Hust, hust.", "Hust! Warte! Hust! Ich habe was im Hals!", "Frische Luft. Eigentlich ganz schön."],
	["Ich taue dir gleich die Stiefel weg!", "Mir wird ganz heiß. Moment, das bin ich!", "Pitsch, patsch. Ich bin eine Pfütze."],
	["Zack! Bumm! Ha, erschrocken?", "Gleich donnert es! Also noch mehr!", "Bumm? Nein. Nur noch ein Funken."],
	["Hatschi! Diese Asche überall.", "Nicht pusten! Ich habe mich gerade erst gestapelt!", "Bitte einmal zusammenkehren. Danke."],
	["Ich bin hart. Frag meinen Friseur.", "Ein Riss? In mir? Hast du Kleber dabei?", "Knacks. Weicher Kern, sagt man doch."],
	["Bitte klopfen. Oder am besten gar nicht kommen.", "Ich halte seit Jahren Wache, und keiner bringt Kuchen!", "Endlich Schichtwechsel. Gibt es jetzt Kuchen?"],
	["Wer hat gesagt, dass du reindarfst?", "Ist das eine Gießkanne? Sag, dass das keine Gießkanne ist!", "Pffft. Wer hat das Fenster aufgemacht?"],
	["Platz da! Ich benutze keine Türen!", "Aua, Wand! Ich meine: Hab ich dich!", "Mir dreht sich alles. Wo war noch mal die Tür?"],
	["Vorsicht, frisch getropft!", "Tropf. Tropf. Das macht mich wahnsinnig!", "Ich ziehe um. Irgendwohin mit Dach."],
	["Eintritt nur mit Dschungelpass!", "Tausend Jahre Dienst, und dann kommt so einer!", "Urlaub! Der erste seit tausend Jahren!"],
	["Blubb. Das heißt: Verschwinde!", "Blubb, blubb! Das übersetze ich lieber nicht.", "Blubb. Das heißt: Gut gekämpft."],
	["Buh! Das war nur die Probe.", "Mein Umhang! Der muss in die Reinigung!", "Ich löse mich auf. Bitte den Umhang aufheben."],
	["Wachs du erst mal so schnell wie ich!", "Vorsicht, ich mache gleich Sporen!", "Ich komme wieder. Nach dem nächsten Regen."],
	["Ohne Sonnencreme kommst du hier nicht weit.", "Meine Brille ist beschlagen! Das zählt nicht!", "Sonnenuntergang. Wie romantisch."],
	["Schau nicht nach unten. Ich tu es auch nicht.", "Huch, ist das hoch hier! Halt mich fest!", "Endlich wieder Boden unter den Füßen."],
	["Aua, mein Rücken. Ich meine: ROAR!", "Knack! Oh. Der Rücken ist wieder drin!", "Nimm das Gold. Ich kaufe mir eine Matratze."],
	["Schon wieder du? Ich hatte doch gerade gewischt!", "Jetzt hole ich meine Mama! Nein, lieber nicht.", "Vielleicht sollte ich etwas ganz anderes machen. Mit Eis."],
	["Plopp! Und schon bin ich gelandet.", "Plopp, plopp! Ich kann auch zweimal!", "Pffft. Das war das Ende vom Plopp."],
	["Dieser Käse gehört mir. Auch die Löcher.", "Du riechst nach Milch, und das macht mir Angst!", "Ich schmelze! Hat jemand Brot?"],
	["Quietsch. Hat jemand Öl dabei?", "Da ist eine Schraube locker. Mehrere sogar!", "Schepper. Bitte in die gelbe Tonne."],
	["Halt! Haben Sie dafür ein Formular?", "Das gibt drei Strafzettel! Mit Durchschlag!", "Fall abgeschlossen. Bitte hier unterschreiben."],
	["B-b-bleib ste-ste-stehen!", "Mir ist so ka-ka-kalt, und du bist schuld!", "Ha-ha-hast du einen Schal für mich?"],
	["Yo! Hier entscheidet der Bass!", "Lauter! Schneller! Mehr Glitzer!", "Die Party ist aus. Wer spült die Gläser?"],
	["Fass mich an und du hast eine neue Frisur.", "Achtung, Hochspannung! Auch bei mir!", "Stecker raus. Gute Nacht."],
	["Uaaah. Können wir das morgen machen?", "Jetzt bin ich wach! Und schlecht gelaunt!", "Danke. Ich lege mich wieder hin."],
	["Ah, Besuch! Und Nachtisch!", "Ich habe noch Platz! Für dich reicht es!", "Ich glaube, ich habe mich verschluckt."],
	["Hier gibt es keine Sonne. Ehrlich. Schau nicht hinter mich.", "Na gut, sie ist hinter mir. Aber nur geliehen!", "Moment! Ich drücke nur noch schnell diesen Knopf. Oh. Der falsche."],
];
BOSS_SAY.push(...BOSS_SAY_4);
const speak = (b, s, t = 3) => { b.say = s; b.sayT = t; };
const guardSize = (b, k) => { b.size = k; b.w = 56 * k; b.h = 66 * k; };

function newGuard(b) {
	if (b.big) return;
	const q = guardOf(G.n), old = G.deaths > 0 && ["late", "nap"].includes(q.kind);
	b.name = q.name; b.kind = old ? "" : q.kind;
	G.twin = null; if (b.kind === "twins") makeTwin(b);
	if (b.kind === "late") b.y -= 1000;
	if (b.kind === "shrink") { b.size0 = b.size; guardSize(b, b.size0 * 1.5); } else if (b.kind === "grow") { b.size0 = b.size; guardSize(b, b.size0 * 0.6); }
}
function guardWakes(b) {
	const m = G.L.enemies.filter((e) => e.nap && e.x < G.L.arena.x0).length;
	if (m > 2) { spill(G.p.x, G.p.y - 20, Math.min(16, m)); G.texts.push({ x: G.p.x, y: G.p.y - 74, s: `Psst! ${m} schlafen noch`, col: "#8ff0ff", t: 2.2 }); }
	if (b.kind === "hen") meet("x:riesenhuhn");
	if (b.kind === "late") { b.st = "late"; b.t = 2.1; return; }
	if (b.kind === "nap") { b.st = "nap"; b.fade = 1; }
	speak(b, b.big ? BOSS_SAY[b.look][0] : b.kind === "twins" ? "Halt! Wir sind zu zweit!" : vary("g" + (b.kind || "hi"), GUARD_SAY[b.kind || "hi"]), 3.4);
}
// Runs before the rules of the fight. Returns true while the guard does not fight yet.
function stepGuard(b, dt) {
	if (b.sayT > 0 && Math.abs(b.x - G.p.x) < VW * 0.7) b.sayT -= dt; // in a narrow window he may still be out of sight
	const u = b.hp / b.max;
	if (b.st === "nap") { if (u >= 1) return true; b.st = "rest"; b.t = 0.7; b.fade = 0; speak(b, vary("woken", GUARD_SAY.woken)); return false; }
	if (b.st === "late") {
		if ((b.t -= dt) > 0) return true;
		b.y += 1100 * dt; if (b.y < G.L.arena.y) return true;
		b.y = G.L.arena.y; b.st = "rest"; b.t = 0.9; G.shake = 0.35; sfx.boom(); puff(b.x, b.y, "#c9b48a", 24, 240); speak(b, vary("glate", GUARD_SAY.late)); return true;
	}
	if (b.size0) {
		const k = b.size0 * (b.kind === "shrink" ? 0.6 + 0.9 * u : 1.6 - u);
		guardSize(b, b.size + clamp(k - b.size, -dt, dt));
	}
	if (b.pair !== undefined) return false;
	if (!b.said && u < 0.5) {
		b.said = true;
		if (b.kind === "hen") { b.bare = true; sfx.cluck(); puff(b.x, b.y - b.h / 2, "#fff", 34, 260); henRain(4); }
		speak(b, b.big ? BOSS_SAY[b.look][1] : { hen: vary("bare", GUARD_SAY.bare), shrink: vary("small", GUARD_SAY.small), grow: vary("tall", GUARD_SAY.tall) }[b.kind] || vary("low", GUARD_SAY.low));
	}
	return false;
}
const givesUp = (b) => b.kind === "coward" && b.hp < b.max * 0.3;
// The last words. A coward really runs away.
// Chicken day: every beaten monster lets a hen go.
function henOut(e) {
	if (!dayIs("hens") || G.room || G.L.life.pets.length > 60) return;
	G.L.life.pets.push({ kind: "hen", x: e.x, y: e.y - 8, x0: e.x, dir: Math.sign(e.x - G.p.x) || 1, vy: -300, drop: true, scare: 2, life: 14 }); sfx.cluck();
}
function guardFalls(b) {
	const run = b.kind === "coward";
	G.bye = { x: b.x, y: G.L.arena.y, t: run ? 4 : 3.4, run, look: b.look, size: b.size, h: b.h, say: b.pair !== undefined ? TWIN_BYE[0] : b.big ? BOSS_SAY[b.look][2] : vary(run ? "quit" : "bye", GUARD_SAY[run ? "quit" : "bye"]), name: b.name };
}
function stepBye(dt) { const q = G.bye; if (!q) return; if ((q.t -= dt) <= 0) G.bye = null; else if (q.run) q.x += 170 * dt; }
function drawBoss(c, b, t) {
	at(c, b.x + (b.st === "tele" ? Math.sin(t * 50) * 2 : 0), b.y, () => {
		if (b.flash > 0) c.globalAlpha = 0.8;
		if (b.kind === "hen" && !b.bare) { c.scale(2.7 * (b.dir || 1), 2.7); PET_ART.hen(c, { kind: "hen" }, t, b.st === "charge" ? Math.sin(t * 18) : 0); } else if (b.st === "nap") { c.translate(34, -26); c.rotate(-1.45); drawMonster(c, b.look, 0, { ...b, dir: 1, open: 0.05, arm: 0 }); } else drawMonster(c, b.look, t + (b.pair || 0) * 1.3, b);
		if (b.pair !== undefined) twinHat(c, b);
	}, 1, b.size);
	if (b.st === "nap") drawNap(c, { id: 0, x: b.x, y: b.y, h: b.h }, t);
}
function drawBye(c, t) {
	const q = G.bye; if (!q || !q.run) return;
	at(c, q.x, q.y - Math.abs(Math.sin(t * 14)) * 7, () => { c.globalAlpha = Math.min(1, q.t); drawMonster(c, q.look, t, { dir: 1, open: 0.9, arm: 1 }); path(c, [16, -44, 22, -84], false); line(c, INK, 5); path(c, [16, -44, 22, -84], false); line(c, "#d59a5b", 2.6); form(c, [22, -84, 36, -88 + Math.sin(t * 12) * 3, 50, -82, 47, -64, 34, -68 + Math.sin(t * 12) * 3, 20, -66, 22, -84], "#fff", INK, 1.8); }, 1, q.size);
}
function drawGuardTalk(c, X, Y) {
	const b = G.boss, q = b.hp > 0 && b.awake && b.sayT > 0 ? b : G.bye, late = !b.awake && b.kind === "late" && b.hp > 0 || b.st === "late" && b.t > 0;
	const above = (x, y, s, name) => { const k = balloon(c, s, name), by = Math.max(Y + (VH > VW ? 120 : 64), y - k.h - 12), bx = clamp(x - k.wd / 2, X + 8, X + VW - k.wd - 8); c.save(); c.globalAlpha *= veil(mouthOf(s, name), bx, by, k); drawBalloon(c, k, bx, by, x, Math.max(y, by + k.h + 6)); c.restore(); };
	if (late) { // a note where the guard should stand
		const { x } = G.L.guard, y = G.L.arena.y; if (x < X - 120 || x > X + VW + 120) return;
		box(c, x - 2.5, y - 34, 5, 35, 1, "#8f5a2a"); line(c, INK, 1.6); above(x, y - 34, "Bin gleich zurück! Bitte nichts befreien.", b.name); return;
	}
	if (q && q.say && q.x > X - 60 && q.x < X + VW + 60) above(q.x, q.y - Math.min(q.h, 150) - 4, q.say, q.own || q.name);
	const d = G.twin; if (d && b.hp > 0 && b.awake && d.sayT > 0 && !(b.sayT > 0)) above(d.x, d.y - Math.min(d.h, 150) - 4, d.say, d.own); else if (d && G.bye && G.bye.t < 1.8) above(d.x, G.L.arena.y - 40, TWIN_BYE[1], d.own);
}

// Dares -------------------------------------------------------------------------------------

// One extra goal in every level. Nobody has to, but it pays, and the map remembers it.
const DARE_TEXT = {
	time: "Befreie den Blue Bly in {n} Sekunden", hits: "Lass dich höchstens {n} Mal treffen", hit1: "Lass dich höchstens ein Mal treffen", coins: "Sammle 90 Prozent der Münzen", guard: "Besiege den Wächter ohne einen Treffer",
	peace: "Besiege höchstens {n} Monster", hunter: "Besiege mindestens {n} Monster", boss: "Schaffe den Boss ohne Blautrank und ohne Niederlage",
};
const DARE_ORDER = ["coins", "guard", "time", "peace", "hits", "hunter"];
const RANKS = [[0, "Angsthase"], [3, "Hasenfuß"], [10, "Mutiger Hopser"], [25, "Draufgänger"], [45, "Wagehals"], [75, "Löwenzahn"], [110, "Heldenhase"], [160, "Käfigknacker"], [220, "Schrecken der Wächter"], [299, "Legende mit langen Löffeln"]];
const dareSum = () => Object.keys(save.dare).length;
const rank = (m = dareSum()) => RANKS.filter((r) => r[0] <= m).pop()[1];
function dareOf(L, n) {
	if (L.boss) return { kind: "boss", n: 0 };
	let kind = DARE_ORDER[(n + worldOf(n)) % 6];
	if (kind === "peace" && L.halls.length) kind = "hunter";
	const foes = L.enemies.filter((e) => e.x < L.width).length;
	const m = { time: Math.ceil((((L.width / RUN) * 1.4 + 14 + L.halls.length * 16) / 5)) * 5, hits: n > 100 ? 3 : n > 40 ? 2 : 1, peace: 3, hunter: Math.max(1, Math.floor(foes * 0.8)) }[kind] || 0;
	return { kind, n: m };
}
const dareText = (d) => DARE_TEXT[d.kind === "hits" && d.n === 1 ? "hit1" : d.kind].replace("{n}", d.n);
const dareGift = (n) => 25 * Math.round(coinValue(worldOf(n)));
// Can it still be done? At the end this is the answer.
function dareOk(d, end) {
	switch (d.kind) {
		case "time": return G.t <= d.n;
		case "hits": return (G.hurts || 0) <= d.n;
		case "guard": return !G.hurtBoss;
		case "peace": return (G.mine || 0) <= d.n;
		case "boss": return !G.drunk && !G.deaths;
		case "coins": return !end || G.picked >= G.total * 0.9;
		default: return !end || (G.mine || 0) >= d.n;
	}
}
function stepDare() {
	const d = G.dare; if (!d || d.lost || G.won) return;
	if (!dareOk(d)) { d.lost = true; if (!save.dare[G.n]) G.texts.push({ x: G.p.x, y: G.p.y - 104, s: "Mutprobe verpasst", col: "#ffb3c1", t: 1.8 }); }
	else if (!d.told && (d.kind === "coins" && G.picked >= G.total * 0.9 || d.kind === "hunter" && (G.mine || 0) >= d.n)) { d.told = true; G.texts.push({ x: G.p.x, y: G.p.y - 104, s: "Mutprobe geschafft!", col: "#8ff0ff", t: 2 }); sfx.flag(); }
}
// The first seconds of a level tell what is special today and what the dare is.
function opening() {
	if (G.job || G.n < 3 || G.room) return "";
	const q = G.quirk, a = q ? 6.6 : 1.8; // after the title has gone
	if (q && G.t > 1.8 && G.t < a) return QUIRKS[q][1];
	return G.t > a && G.t < a + 5 && !save.dare[G.n] ? "Mutprobe: " + dareText(G.dare) : "";
}

// Riddles -----------------------------------------------------------------------------------

// The right answer comes first, a number at the end is the part one has to know. Riddles live from their language, so English has its own.
const QUIZ = LANG === "en" ? [
	["What has keys but cannot open a door?", "A piano", "A janitor", "A pocket"], ["What gets wetter the more it dries?", "A towel", "A fish", "The sun"], ["What has a neck but no head?", "A bottle", "A giraffe", "A sock"], ["What goes up but never comes down?", "Your age", "A frog", "A ball"],
	["Which room has no doors?", "A mushroom", "The kitchen", "The cellar"], ["What has hands but cannot clap?", "A clock", "An octopus", "A chicken"], ["What has teeth but cannot bite?", "A comb", "A shark", "Grandpa"], ["What can you catch but not throw?", "A cold", "A hen", "A carrot"],
	["What has one eye but cannot see?", "A needle", "A pirate", "A potato"], ["Which band never plays music?", "A rubber band", "A big band", "A brass band"], ["What kind of tree fits in your hand?", "A palm", "An oak", "A pine"], ["What is full of holes but holds water?", "A sponge", "A cheese", "A fork"],
	["What runs but has no legs?", "Water", "A rabbit", "A table"], ["How many legs does a spider have?", "Eight", "Six", "Ten"], ["Which animal carries its house around?", "The snail", "The mole", "The owl"], ["How many hearts does an octopus have?", "Three", "One", "Eight"],
	["Which bird cannot fly but swims well?", "The penguin", "The owl", "The parrot"], ["How do owls mostly hunt?", "At night", "At lunch", "Online"], ["What do caterpillars turn into?", "Butterflies", "Snakes", "Noodles"], ["Which planet is closest to the sun?", "Mercury", "Mars", "Neptune"],
	["What do bees make?", "Honey", "Jam", "Noise only"], ["How many legs do three hens and a sheep have?", "Ten", "Eight", "Sixteen"], ["What is 7 times 8?", "56", "54", "78"], ["What is half of 400 levels?", "200", "150", "100"],
	["A hen lays an egg a day. How many in two weeks?", "14", "7", "12"], ["Which number comes next: 2, 4, 8, 16?", "32", "18", "24"], ["You have 3 carrots and eat 2. How many are left?", "One", "Three", "Zero"], ["Lars jumps 3 pits with 4 coins each. How many coins?", "12", "7", "34"],
	["What does Grandpa Rabbit keep losing?", "His glasses", "His temper", "His tail"], ["What is Flash Fritz made of?", "Fire", "Butter", "Paper"], ["Who stole the sun?", "Rudi", "Lotte", "A hen", 3], ["What does Zornak sell today?", "Ice cream", "Castles", "Shoes", 3], ["Why was the octopus so offended?", "No letter", "No cake", "No signal", 4], ["What is Nele the mermaid's job?", "Dentist", "Singer", "Pilot", 4], ["What is Captain Fishbone looking for?", "His map", "His bones", "His ship", 4],
	["What happens if you hit five hens?", "Hens rain down", "Nothing", "They pay you"], ["Who dug all the trapdoors?", "Manni", "Lars", "The mayor"], ["What helps against Flamm Grudo?", "Water", "Firewood", "A blanket"], ["What do you do with a trampoline sheep?", "Jump on it", "Shear it", "Read to it"],
	["Which month has 28 days?", "All of them", "Only February", "None"], ["What is heavier: a kilo of feathers or of stones?", "Both the same", "The stones", "The feathers"], ["What comes once in a minute and twice in a moment?", "The letter M", "The bus", "A sneeze"], ["What is the end of everything?", "The letter G", "Level 300", "Pudding"],
] : [
	["Was hat Zähne und kann nicht beißen?", "Ein Kamm", "Ein Hai", "Opa Hase"], ["Was wird beim Trocknen nass?", "Ein Handtuch", "Ein Fisch", "Die Sonne"], ["Was hat einen Hals, aber keinen Kopf?", "Eine Flasche", "Eine Giraffe", "Eine Socke"], ["Welcher Hahn kräht nie?", "Der Wasserhahn", "Der Gockel", "Der Frühaufsteher"],
	["Was geht hinauf und kommt nie herunter?", "Dein Alter", "Ein Frosch", "Ein Ball"], ["Welcher Bär kann fliegen?", "Der Hubschraubär", "Der Eisbär", "Der Teddybär"], ["Welche Schlange beißt nicht?", "Die an der Kasse", "Die Kobra", "Die Kreuzotter"], ["Was hat Hände und kann nicht klatschen?", "Eine Uhr", "Ein Tintenfisch", "Ein Huhn"],
	["Welcher Stuhl hat keine Beine?", "Der Fahrstuhl", "Der Hochstuhl", "Der Klappstuhl"], ["Welcher Vogel legt nie Eier?", "Der Spaßvogel", "Die Ente", "Die Eule"], ["Was hat ein Auge und kann nicht sehen?", "Eine Nadel", "Ein Pirat", "Ein Maulwurf"], ["Welcher Schuh passt an keinen Fuß?", "Der Handschuh", "Der Turnschuh", "Der Gummistiefel"],
	["Welche Mutter hat keine Kinder?", "Die Schraubenmutter", "Die Großmutter", "Die Bärenmutter"], ["Welches Tier trägt sein Haus herum?", "Die Schnecke", "Der Maulwurf", "Die Eule"], ["Wie viele Beine hat eine Spinne?", "Acht", "Sechs", "Zehn"], ["Wie viele Herzen hat ein Krake?", "Drei", "Eins", "Acht"],
	["Welcher Vogel kann nicht fliegen, aber gut tauchen?", "Der Pinguin", "Der Papagei", "Die Eule"], ["Wann jagen Eulen am liebsten?", "Nachts", "Zum Mittag", "Nur montags"], ["Was wird aus einer Raupe?", "Ein Schmetterling", "Eine Schlange", "Eine Nudel"], ["Welcher Planet ist der Sonne am nächsten?", "Merkur", "Mars", "Neptun"],
	["Woraus machen Bienen Honig?", "Aus Nektar", "Aus Zucker", "Aus Pudding"], ["Wie viele Beine haben drei Hühner und ein Schaf?", "Zehn", "Acht", "Sechzehn"], ["Was ist 7 mal 8?", "56", "54", "78"], ["Was ist die Hälfte von 400 Leveln?", "200", "150", "100"],
	["Ein Huhn legt jeden Tag ein Ei. Wie viele in zwei Wochen?", "14", "7", "12"], ["Welche Zahl kommt dann: 2, 4, 8, 16?", "32", "18", "24"], ["Du hast 3 Möhren und isst 2. Wie viele bleiben?", "Eine", "Drei", "Keine"], ["Lars springt über 3 Gruben mit je 4 Münzen. Wie viele Münzen?", "12", "7", "34"],
	["Was sucht Opa Hase ständig?", "Seine Brille", "Seine Zähne", "Den Ausgang"], ["Woraus ist Fritz Funke?", "Aus Feuer", "Aus Butter", "Aus Papier"], ["Wer hat die Sonne geklaut?", "Rudi", "Lotte", "Ein Huhn", 3], ["Was verkauft Zornak heute?", "Eis", "Burgen", "Schuhe", 3], ["Warum war der Krake beleidigt?", "Kein Brief", "Kein Kuchen", "Kein Netz", 4], ["Was ist Meerjungfrau Nele von Beruf?", "Zahnärztin", "Sängerin", "Pilotin", 4], ["Was sucht Käpt'n Gräte?", "Seine Karte", "Seine Gräten", "Sein Schiff", 4],
	["Was passiert, wenn du fünf Hühner haust?", "Es regnet Hühner", "Gar nichts", "Sie bezahlen dich"], ["Wer hat die Falltüren gegraben?", "Manni", "Lars", "Der Bürgermeister"], ["Was hilft gegen Flamm Grudo?", "Wasser", "Brennholz", "Eine Decke"], ["Was macht man mit einem Trampolinschaf?", "Draufspringen", "Vorlesen", "Bügeln"],
	["Welcher Monat hat 28 Tage?", "Alle", "Nur der Februar", "Keiner"], ["Was ist schwerer: ein Kilo Federn oder ein Kilo Steine?", "Beides gleich", "Die Steine", "Die Federn"], ["Was kommt einmal in jeder Minute und zweimal im Moment?", "Der Buchstabe M", "Der Bus", "Ein Nieser"], ["Was steht mitten in Rom?", "Der Buchstabe O", "Ein Käfig", "Opa Hase"],
	["Wie heißt der Bruder vom Elf?", "Der Zwölf", "Der Zehn", "Der Zwerg"], ["Was liegt am Strand und spricht undeutlich?", "Eine Nuschel", "Eine Krabbe", "Kasimir"], ["Was ist orange und läuft durch den Wald?", "Eine Wanderine", "Eine Möhre", "Rudi"], ["Was ist braun und sitzt hinter Gittern?", "Eine Knastanie", "Ein Blue Bly", "Schokolade"],
];
const QUIZ_N = 5, QUIZ_YES = ["Richtig! Du bist ja schlauer als ich. Fast.", "Stimmt! Das hat vor dir nur ein Schaf gewusst.", "Genau! Eine Feder für dich.", "Richtig! Ich bin beeindruckt. Und ich blinzle nie."], QUIZ_NO = ["Leider falsch. Aber schön gestanden.", "Falsch! Das Huhn oben wusste es auch nicht.", "Nein. Mach dir nichts draus, es ist ja dunkel hier.", "Knapp daneben. Also ziemlich weit."];
ROOMS.quiz = "Die Rätseleule";
MINI.quiz = { name: "Rätseleule", k: 14, text: "Fünf Rätsel, je drei Antworten. Stell dich auf die richtige und bleib stehen.", score: (v) => (v ? `${v} von ${QUIZ_N} richtig` : "Noch nicht gerätselt") };
GAME_SAY.quiz = ["Huhu! Stell dich auf die richtige Antwort und bleib stehen!", "Fünf Rätsel, drei Antworten. Bereit? Ich blinzle nie."];
const plateX = (R, i) => R.x0 + 86 + i * 106;
function askNext(Q) {
	const part = save.won3 ? 4 : save.won2 ? 3 : 1, [q, ...a] = vary("quiz" + part, QUIZ.filter((k) => !(k[4] > part))), order = [0, 1, 2].sort(() => Math.random() - 0.5);
	Object.assign(Q, { q, a: order.map((i) => a[i]), right: order.indexOf(0), pick: -1, hold: 0, st: "run", t: 0, no: Q.no + 1 });
}
GAMES.quiz = (R, Q, p, dt) => {
	const h = Q.host; Q.no = Q.no || 0;
	if (!Q.met) { Q.met = true; meet("x:eulalia"); }
	if (Q.st === "wait") { if (Q.t > 3.7) askNext(Q); return; }
	if (Q.st === "run") {
		const i = [0, 1, 2].findIndex((k) => Math.abs(p.x - plateX(R, k)) < 36);
		if (i >= 0 && p.ground && Math.abs(p.vx) < 40 && Q.t > 0.9) { if (i !== Q.pick) { Q.pick = i; Q.hold = 0; } Q.hold += dt; } else { Q.hold = 0; Q.pick = -1; }
		if (Q.hold > 1) {
			const ok = Q.pick === Q.right; Q.st = "told"; Q.t = 0; Q.ok = ok; mood(h, vary(ok ? "quizyes" : "quizno", ok ? QUIZ_YES : QUIZ_NO), 2.6);
			if (ok) { Q.score++; sfx.win(); puff(p.x, R.y - 30, "#ffe45c", 22, 200); } else { sfx.cluck(); G.L.life.pets.push({ kind: "hen", x: p.x + 4, y: R.top + 30, x0: p.x, dir: 1, vy: 0, drop: true, life: 9, lim: [R.x0 + 14, R.x1 - 60] }); }
		}
	} else if (Q.st === "told" && Q.t > 2.7) { if (Q.no < QUIZ_N) askNext(Q); else gameOver(R, Q.score, 2 + Q.score * 4); }
};
// Breaks a line of any font for the width it has.
function wrap(c, s, w) { const out = []; let l = ""; for (const k of tr(s).split(" ")) { if (l && c.measureText(l + " " + k).width > w) { out.push(l); l = k; } else l = l ? l + " " + k : k; } out.push(l); return out; }
function drawQuiz(c, R, Q, t, X, Y) {
	for (let i = 0; i < 3; i++) {
		const x = plateX(R, i), told = Q.st === "told", good = told && i === Q.right, bad = told && i === Q.pick && !good;
		box(c, x - 36, R.y - 3, 72, 9, 4, good ? "#5fd36a" : bad ? "#ff6a6a" : i === Q.pick ? "#ffe45c" : "#c9a0ff"); line(c, INK, 2);
		if (Q.st === "run" && i === Q.pick) { box(c, x - 32, R.y - 1.4, 64 * Math.min(1, Q.hold), 5, 2.4, "#ff8a2a"); }
		if (!Q.a || Q.st === "done" || Q.st === "wait") continue;
		c.font = "800 13px Nunito, 'Trebuchet MS', sans-serif"; const l = wrap(c, Q.a[i], 92), y = R.y - 86 - l.length * 8;
		box(c, x - 51, y, 102, l.length * 16 + 9, 8, good ? "#d8ffdc" : bad ? "#ffd9d9" : "#fff"); line(c, INK, 2); c.fillStyle = INK; c.textAlign = "center"; l.forEach((s, k) => c.fillText(s, x, y + 17 + k * 16));
	}
	at(c, Q.host.x, Q.host.y - 1, () => { box(c, -15, -14, 30, 15, 3, "#8f5a2a"); line(c, INK, 1.8); c.translate(0, -14); PET_ART.owl(c, {}, t, 0); }, 1, 1.35);
	if (Q.a && (Q.st === "run" || Q.st === "told" && !(Q.host.sayT > 0))) {
		c.font = "800 15px Nunito, 'Trebuchet MS', sans-serif"; const w = Math.min(VW - 16, R.x1 - R.x0 - 36), x = VW > R.x1 - R.x0 ? (R.x0 + R.x1) / 2 : X + VW / 2, l = wrap(c, Q.q, w - 28), h = l.length * 19 + 32, y = Math.max(R.top + 10, Y + 70);
		box(c, x - w / 2, y, w, h, 12, "#fff"); line(c, INK, 2.4); c.textAlign = "center"; c.fillStyle = INK; l.forEach((s, k) => c.fillText(s, x, y + 40 + k * 19 - 2)); c.font = "800 12px Nunito, 'Trebuchet MS', sans-serif"; c.fillStyle = "#1d5fd8"; c.fillText(`Rätsel ${Q.no} von ${QUIZ_N}, ${Q.score} richtig`, x, y + 17);
	}
}

// Cards for the album
ODD_CARD.eulalia = ["Eule Eulalia", "Stellt Fragen, blinzelt nie und kennt jede Antwort. Sagt sie."]; ODD_CARD.riesenhuhn = ["Riesenhuhn", "Ein ganz normales Huhn. Mit Reißverschluss."];
ODD_ART.eulalia = (c, t) => at(c, 0, 0, () => PET_ART.owl(c, {}, t, 0), 1, 2.4); ODD_ART.riesenhuhn = (c, t) => { at(c, 0, 0, () => PET_ART.hen(c, { kind: "hen" }, t, 0), 1, 2.8); for (let i = 0; i < 6; i++) box(c, -14 + (i % 2) * 3, -30 + i * 4, 3, 2.4, 1, "#c4d0ea"); };

// More to say ---------------------------------------------------------------------------------

// more: everywhere. 1, 2, 3: only in that part of the story, because it would be wrong elsewhere.
const FOLK_MORE = {
	opa: { more: ["Ich habe die Abkürzung genommen. Jetzt bin ich seit Dienstag hier.", "Mutprobe? Ich bin mal in kaltes Wasser gestiegen. Bis zum Knöchel!", "Merk dir: Wer zuletzt hüpft, hüpft am weitesten. Oder so.", "Kennst du die Eule im Keller? Sie hat mich gefragt, was 7 mal 8 ist. Ich bin gegangen."], 1: ["{boss}? Den kenne ich noch als kleines Flämmchen. Hat immer gezündelt."], 2: ["Zornak? Der hat früher bei mir Äpfel geklaut. Und jetzt Burgen!", "Diese Tempel! Zu meiner Zeit hatten wir einen Schuppen."], 3: ["Pass auf meine Rakete auf! Im Handschuhfach liegt noch ein Käsebrot.", "Ohne Sonne wird meine Wäsche nicht trocken. Beeil dich, Junge!", "Schwerelos! Endlich tut mein Knie nicht mehr weh."] },
	fritz: { more: ["Ich wollte zur Feuerwehr. Das Bewerbungsgespräch war kurz.", "Der Wächter vom Käfig? Der ist nett. Er weint bei Liebesfilmen.", "Halt mal kurz. Ach nein, lieber nicht. Ist heiß."], 3: ["Im All gibt es keine Luft. Mir ist ganz schummrig.", "Ohne Sonne bin ich hier die beliebteste Lampe."] },
	manni: { more: ["Oben schieben sie Wache, unten schiebe ich Erde.", "Wenn der Wächter schläft: Der erste Schlag zählt dreimal. Psst.", "Die Eule wohnt bei mir zur Untermiete. Sie zahlt in Rätseln."], 3: ["Ich habe zu tief gegraben. Jetzt bin ich im All.", "Käsemond? Ich habe nur kurz gebuddelt. Es hat geschmeckt."] },
	zausel: { more: ["Ich wollte den Wächter kleiner zaubern. Jetzt wächst er. Entschuldigung.", "Das mit den Hühnern war Absicht. Das mit dem Wind auch. Nein, war es nicht.", "Zauberspruch vergessen? Einfach laut niesen. Hat dieselbe Wirkung."] },
	knut: { more: ["Beim Versteckspiel klappere ich immer. Total unfair.", "Ich habe eine Mutprobe gemacht. Seitdem fehlt mir eine Rippe.", "Humor ist, wenn man trotzdem lacht. Humerus ist mein Oberarm."], 1: ["Der Hund von Flamm Grudo hat mein Schienbein vergraben."], 2: ["Zornaks Drache hat mein Schienbein vergraben. Drachen sind auch nur Hunde."], 3: ["Skelette brauchen keinen Raumanzug. Endlich mal ein Vorteil."] },
	gisela: { more: ["Ich habe den Wächter erschreckt. Er mich auch. Jetzt sind wir befreundet.", "Früher war ich ein Vorhang. Die Karriere lief.", "Ich habe gestern an die Tür geklopft und bin hindurchgefallen."], 3: ["Hier im All hört mich keiner spuken. Sehr frustrierend."] },
	klapper: { more: ["Schlaftag ist mein Lieblingstag. Dann bin ich der Lauteste.", "Der Wächter wollte mich ausleihen. Ich sei ihm zu eng.", "Ich habe einen Käfer im Helm. Wir singen zweistimmig."] },
	detlef: { more: ["Käfigwächter werden besser bezahlt. Die haben aber auch keine Freunde.", "Ich streike heute im Sitzen. Im Kopf. Siehst du ja nicht."], 2: ["Zornak zahlt uns in Kieselsteinen. Es sind nicht mal schöne.", "Zornak kennt nicht mal meinen Namen. Er nennt mich Dings."], 3: ["Zornak verkauft jetzt Eis. Ich bekomme Mitarbeiterrabatt!", "Seit Zornak weg ist, streike ich nur noch aus Gewohnheit.", "Rudi zahlt besser. Aber er klaut es abends zurück."] },
	fredi: { more: ["Rutschtag? Das ist bei mir jeder Tag.", "Ich habe einen kühlen Kopf. Der Rest ist auch kühl."] },
	kasimir: { more: ["Windtag! Endlich! Und mein Schiff liegt auf dem Grund.", "Mein Huhn sagt, wir müssen nach Westen. Ich höre nicht auf Hühner. Meistens.", "Den Wächter kenne ich. Der war mal mein Smutje. Furchtbare Suppe."] },
	lotte: { more: ["Ich habe drei Mutproben geschafft! Eine davon war Spinat.", "Der Wächter hat gesagt, er ist kein Huhn. Das sagen Hühner immer.", "Weißt du, was du noch nicht hast? Einen Keks. Ich auch nicht mehr.", "Die Eule hat gesagt, ich bin schlau. Ich habe sie bestochen."], 3: ["Ich bin heimlich mitgeflogen. Sag Opa nichts!", "Sterne sind nur Glühwürmchen, die nicht runterkommen."] },
	ada: { more: ["Hier gibt es kein Oben und kein Unten. Nur Links und Aua.", "Ein Wächter hat mich nach meinem Ausweis gefragt. Er schwebte gerade vorbei.", "Meine Zahnpasta ist mir entkommen. Sie umkreist jetzt den Käsemond.", "Drei, zwei, eins, null! Ach, ich übe nur."] },
	piep: { more: ["Witz wird geladen. Bitte warten. Witz abgestürzt.", "Ich habe die Eule im Schach geschlagen. Mit dem Brett.", "Ihr Passwort ist unsicher: Moehre123.", "Update verfügbar. Ich kann jetzt auch traurig piepen."] },
	zorni: { more: ["Heute im Angebot: Drache-Nuss. Keine Sorge, ohne Drache.", "Früher haben sie vor mir gezittert. Heute nur noch vom Eis.", "Dämon Detlef will Rabatt. Der Mann streikt sogar beim Schlecken.", "Eine Kugel aufs Haus. Das Haus war mal eine Burg."] },
};
FOLK.opa.lines = FOLK.opa.lines.filter((s) => !s.includes("kleines Flämmchen")); FOLK.knut.lines = FOLK.knut.lines.filter((s) => !s.includes("Flamm Grudo")); FOLK.detlef.lines = FOLK.detlef.lines.filter((s) => !s.includes("Zornak"));
function folkLine(who) { const k = FOLK_MORE[who] || {}, p = partOf(G.n); return vary(who + p, [...FOLK[who].lines, ...(k.more || []), ...(k[p] || [])]); }
PIG_TEXT.push("Bitte nicht füttern", "Zu verkaufen: ein Käfig", "Rudi, ruf deine Mutter an", "Du machst das toll!", "Achtung, tieffliegendes Schwein", "Heute Hühnersuppe. Ohne Huhn", "Wer das liest, springt zu kurz", "Mehr Möhren für alle!");
OUCH.push("Au! Dabei wollte ich dir gerade Geld geben.", "Falsche Richtung! Die Monster sind woanders.", "Ich sehe, du übst noch.", "Das kitzelt! Nein, warte, das tut weh.");
