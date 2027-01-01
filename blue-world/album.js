"use strict";
// Blue World: the album with a card for everyone Lars has met, and the three difficulties.

// hit: what a blow of Lars is worth, dmg: what he takes, back: how much a guardian recovers
// when Lars has to start again, rest: how long the guardians catch their breath.
const MODES = [
	{ name: "Gemütlich", text: "Treffer tun nur halb so weh, und Lars schlägt kräftiger zu. Gut zum Kennenlernen.", hit: 1.5, dmg: 0.5, back: 0, rest: 1.3, coins: 1 },
	{ name: "Normal", text: "So ist das Spiel gedacht. Es fängt leicht an und wird schwer.", hit: 1, dmg: 1, back: 0.33, rest: 1, coins: 1 },
	{ name: "Heldenhaft", text: "Mehr Monster, schneller und zäher. Rüstung hilft nur wenig, und Bosse erholen sich. Dafür gibt es mehr Münzen und eine Krone auf der Karte.", hit: 0.55, big: 0.75, dmg: 1.5, back: 0.5, late: 0.1, rest: 0.6, coins: 1.5, pace: 1.22, bite: 5, more: 3 },
];
// Levels that people compare are the same for everybody.
// pace: how fast monsters and their shots are. bite: a hit takes at least this part of all hearts.
// more: every so many monsters one brings a friend. late: what a boss gets back after the third defeat.
// big: hit, but for guardians, so that a fight is fast and not just long.
const mode = () => (G && G.job && G.job.mode) || MODES[G && G.job && G.job.fair ? 1 : save.mode];
function setMode(i) { save.mode = i; if (G) G.low = Math.min(G.low === undefined ? i : G.low, i); store(); }

const SETS = ["Tiere", "Feen", "Leute", "Monster", "Bosse", "Kurioses"];
const PET_CARD = {
	hen: ["Huhn", "Legt Eier und sehr viel Wert auf Pünktlichkeit."], sheep: ["Trampolinschaf", "Draufspringen erlaubt. Es zählt mit."], hedgehog: ["Igel", "Außen pieksig, innen Pudding."],
	squirrel: ["Eichhörnchen", "Hat 400 Nüsse versteckt und 399 davon vergessen."], owl: ["Eule", "Weiß alles. Sagt aber nichts vor."], crab: ["Krabbe", "Geht seitwärts durchs Leben und kommt trotzdem an."],
	duck: ["Ente", "Läuft jedem hinterher, der wichtig aussieht."], turtle: ["Schildkröte", "Seit Montag unterwegs. Es war ein anderer Montag."], snail: ["Schnecke", "Weltrekord über einen Meter: gestern bis heute."],
	penguin: ["Pinguin", "Rutscht überall hin. Auch dahin, wo er nicht will."], cat: ["Katze", "Begleitet dich, tut aber so, als wäre das Zufall."], pig: ["Schwein", "Springt wie ein Gummiball und findet das normal."],
};
const FAIRY_CARD = { heal: ["Heilfee", "Pustet auf jedes Aua."], luck: ["Glücksfee", "Hat ein Loch im Geldbeutel. Zum Glück für dich."], wind: ["Windfee", "Leiht dir ihre Flügel, sie hat noch welche."], guard: ["Schutzfee", "Stellt sich vor dich. Sie ist zwölf Zentimeter groß."], bunny: ["Kicherfee", "Verwandelt Leute in Hasen und lacht sich kaputt."], angel: ["Rettungsfee", "Fängt dich auf, wenn du in die Lava fällst. Einmal."], spark: ["Sternenfee", "Macht dich unbesiegbar, bis der Glitzer alle ist."], big: ["Wachsfee", "Sie war selbst mal klein."] };
const FOLK_CARD = { opa: "104 Jahre alt und noch nie pünktlich geweckt worden.", fritz: "Ein Glutling, der keiner Fliege etwas verbrennt.", manni: "Von ihm sind alle Falltüren. Es tut ihm leid.", zausel: "Jeder Spruch sitzt. Nur wo, weiß keiner.", knut: "Tanzt, bis die Knochen klappern.", gisela: "Spukt zur Miete.", klapper: "Außen Ritter, innen Luft.", detlef: "Dämon, Vater von drei Kindern, im Streik.", fredi: "Hat Angst vor Heizungen.", kasimir: "Kapitän ohne Schiff, mit Huhn.", lotte: "Will auch mal gegen Monster kämpfen. Lass sie doch mitspielen!" };
const FOE_CARD = {
	glut: ["Glutling", "Der Anfänger unter den Monstern. Brennt für seinen Beruf."], frog: ["Glutfrosch", "Hüpft los, bevor er weiß, wohin."], fly: ["Feuerflügel", "Fliegt immer dieselbe Runde. Mag keine Veränderung."],
	spit: ["Spuckvulkan", "Schlechte Manieren, gute Wurfkraft."], rock: ["Brocken", "Drei Zentner Sturheit."], ghost: ["Rauchgeist", "Riecht nach Lagerfeuer."], imp: ["Kobold", "Rennt dir hinterher und hat vergessen, warum."],
	shield: ["Schildwache", "Von vorn unverwundbar, von hinten beleidigt."], lancer: ["Lanzenträger", "Sticht erst zu und fragt nie."], archer: ["Bogenschütze", "Trifft fast alles, nur selten dich."], bat: ["Fledermaus", "Hängt rum. Und dann plötzlich nicht mehr."],
	spider: ["Spinne", "Strickt gern. Auch über Durchgängen."], mage: ["Schattenmagier", "Ist weg. Nein, da. Nein, weg."], beetle: ["Bombenkäfer", "Hat eine sehr kurze Zündschnur."], worm: ["Erdwurm", "Kommt nur raus, um zu beißen."],
	golem: ["Steingolem", "Stampft auf, wenn er seinen Willen nicht bekommt."], wisp: ["Irrlicht", "Kreist um die Säule und denkt nach."], mimic: ["Truhenmonster", "Sieht aus wie ein Schatz und benimmt sich nicht so."], gargoyle: ["Wasserspeier", "Tut so, als wäre er aus Stein. Ist er auch."],
};
const ODD_CARD = { pig: ["Fliegendes Schwein", "Werbung am Himmel, seit die Vögel zu teuer sind."], clown: ["Kastenteufel", "Wohnt in einer Kiste und findet das lustig."], bath: ["Badegast", "Der Mann in der Wanne. Bitte anklopfen."], sleeper: ["Langschläfer", "Träumt von Schäfchen und schnarcht im Takt."], thief: ["Rudi Raffzahn", "Klaut nur, was glänzt. Gibt alles zurück, wenn man ihn erwischt."], gold: ["Goldener Hase", "Schnell, glänzend, eingebildet."] };
const BOSS_CARD = [
	"Hat jeden Morgen Zahnweh und lässt es an anderen aus.", "Versteckt sich hinter Kristallen. Man sieht seine Ohren.", "Kocht vor Wut, und das Meer gleich mit.", "Raucht. Sollte er nicht.", "Mag Eis nur geschmolzen.", "Wird schnell laut und ist schnell wieder leer.", "Staubt überall, putzt nie.", "Hart wie Schlacke, im Herzen Schrott.", "Die letzte Wache. Hat seit Jahren nicht gegessen.", "Das große Feuermonster. Hat Angst vor Gießkannen.",
	"Rennt mit dem Kopf durch die Wand. Türen findet er langweilig.", "Ihm tropft es ständig auf den Kopf.", "Bewacht den Tempel seit tausend Jahren. Ohne Pause.", "Tief im Keller, tief beleidigt.", "Adel verpflichtet. Er spukt nur mit Umhang.", "Wächst nach Regen.", "Trägt Sonnenbrille unter der Maske.", "Ein Ritter mit Höhenangst. Sag es keinem.", "Schläft auf Gold und klagt über den Rücken.", "Der Dämonenkönig. Seine Mutter nennt ihn Zorni.",
];
// Cards for part 3 are added in welt3.js.
const cards = () => [
	...Object.keys(PET_CARD).map((k) => ({ id: "p:" + k, set: 0, name: PET_CARD[k][0], text: PET_CARD[k][1], w: PETS.findIndex((l) => l.includes(k)), draw: (c, t) => at(c, 0, 0, () => drawPet(c, { kind: k }, t), 1, 1.7) })),
	...Object.keys(FAIRY_CARD).map((k) => ({ id: "f:" + k, set: 1, name: FAIRY_CARD[k][0], text: FAIRY_CARD[k][1], w: -1, draw: (c, t) => at(c, 0, -20, () => drawFairy(c, { kind: k, t }, t), 1, 1.8) })),
	...Object.keys(FOLK_CARD).map((k) => ({ id: "k:" + k, set: 2, name: FOLK[k].name, text: FOLK_CARD[k], w: { fredi: 4, kasimir: 2, detlef: 10 }[k] || -1, draw: (c, t) => at(c, 0, 0, () => FOLK_ART[k](c, t, {}), 1, 1.25) })),
	...Object.keys(FOE_CARD).map((k) => ({ id: "e:" + k, set: 3, name: FOE_CARD[k][0], text: FOE_CARD[k][1], w: foeWorld(k), draw: (c, t) => at(c, 0, ["fly", "wisp", "bat", "spider", "ufo", "stern"].includes(k) ? -14 : 0, () => drawEnemy(c, { type: k, dir: 1, id: 1, ground: true, out: 1, woke: true, x: 0, y: 0, h: 24, top: -14, w: 28 }, t), 1, k === "golem" ? 1.05 : 1.45) })),
	...WORLDS.map((w, i) => ({ id: "b:" + i, set: 4, name: w.boss, text: BOSS_CARD[i] || "", w: i, draw: (c, t) => at(c, 0, 0, () => drawMonster(c, i, t, { dir: 1, open: 0.5, arm: 0.2 }), 1, i > 9 ? 0.66 : 0.8) })),
	...Object.keys(ODD_CARD).map((k) => ({ id: "x:" + k, set: 5, name: ODD_CARD[k][0], text: ODD_CARD[k][1], w: -1, draw: ODD_ART[k] })),
];
const foeWorld = (k) => { const i = WORLDS.findIndex((w) => w.first && w.first.includes(k)); if (i >= 0) return i; const j = WORLDS.findIndex((w, q) => q > 9 && w.foes && w.foes.includes(k)); return { glut: 0, frog: 0, fly: 0, spit: 1, rock: 2, ghost: 4, imp: 1, beetle: 2, shield: 3, lancer: 4, archer: 5, mage: 6, golem: 8 }[k] ?? j; };
const ODD_ART = {
	pig(c, t) { at(c, 0, -10, () => { for (const k of [0.7, 1]) { c.save(); c.translate(-2, -20); c.rotate(-0.5); oval(c, -2, -10, 5, 13 * k, "#fff"); line(c, INK, 1.3); c.restore(); } PET_ART.pig(c, {}, t, 0); }, 1, 1.5); },
	clown(c) { at(c, 0, 0, () => { box(c, -13, -14, 26, 14, 3, "#e8323c"); line(c, INK, 1.6); c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(i % 2 ? 5 : -5, -14 - i * 1.6); line(c, INK, 2); oval(c, 0, -36, 10, 10, "#ffe3c4"); line(c, INK, 1.5); oval(c, -10, -40, 5, 6, "#ff8a2a"); oval(c, 10, -40, 5, 6, "#ff8a2a"); oval(c, -3.5, -38, 1.6, 1.8, INK); oval(c, 3.5, -38, 1.6, 1.8, INK); oval(c, 0, -34.5, 2.6, 2.6, "#ff3a4a"); c.beginPath(); c.arc(0, -33, 5, 0.3, 2.8); line(c, INK, 1.6); }, 1, 1.4); },
	bath(c, t) { at(c, 0, 0, () => { at(c, 0, -16, () => drawMonster(c, 0, t, { dir: 1, open: 0.3, arm: 0.2 }), 1, 0.92); box(c, -62, -38, 124, 34, 14, "#fff"); line(c, INK, 2.2); for (let i = 0; i < 9; i++) oval(c, -52 + i * 13, -46 + Math.sin(i * 2) * 3, 8, 7, "rgba(255,255,255,.95)"); }, 1, 0.62); },
	sleeper(c, t) { at(c, -4, 0, () => { box(c, -60, -20, 120, 18, 5, "#8f5a2a"); line(c, INK, 2); oval(c, 38, -26, 20, 9, "#fff"); line(c, INK, 1.6); c.save(); c.translate(30, -30); c.rotate(1.2); c.scale(0.7, 0.7); c.translate(0, 26); drawMonster(c, 0, 0, { dir: -1, open: 0.12, arm: 0 }); c.restore(); c.beginPath(); c.moveTo(-60, -12); c.quadraticCurveTo(-30, -56, 12, -40); c.lineTo(16, -10); c.closePath(); c.fillStyle = "#4a7dff"; c.fill(); line(c, INK, 2); }, 1, 0.7); },
	thief(c, t) { at(c, 0, 0, () => drawRunner(c, { kind: "thief", dir: 1, t }, t), 1, 1.35); },
	gold(c, t) { at(c, 0, 0, () => drawRunner(c, { kind: "gold", dir: 1, t }, t), 1, 1.35); },
};

// Someone is met for the first time: a card for the album.
function meet(id) {
	if (!save.met || save.met[id]) return;
	const k = cards().find((q) => q.id === id);
	if (!k) return;
	save.met[id] = 1;
	if (G) G.texts.push({ x: G.p.x, y: G.p.y - 100, s: "Neue Karte: " + k.name, col: "#ffe45c", t: 2.2 });
	const set = cards().filter((q) => q.set === k.set);
	if (!save.met["set" + k.set] && set.every((q) => save.met[q.id])) {
		save.met["set" + k.set] = 1; save.coins += setGift(); sfx.win(); banner(`Album: ${SETS[k.set]} komplett`);
	}
}
const setGift = () => 60 * Math.round(coinValue(worldOf(save.top)));
// Bosses beaten before the album existed.
function oldBosses(s) { for (let w = 0; w < WORLDS.length; w++) if (s.stars[(w + 1) * 10]) s.met["b:" + w] = 1; }

function buildAlbum() {
	const all = cards(), have = all.filter((k) => save.met[k.id]).length, hint = save.built.includes("bibliothek");
	$("albumSum").textContent = `${have} von ${all.length} Karten. ` + (hint ? "Die Bibliothek verrät dir, wo die anderen stecken." : "Wen Lars trifft oder besiegt, der bekommt hier eine Karte.");
	$("cards").innerHTML = SETS.map((name, i) => {
		const l = all.filter((k) => k.set === i), n = l.filter((k) => save.met[k.id]).length;
		return `<h2>${name} <small>${n} von ${l.length}</small></h2><ul>${l.map((k) => {
			const on = !!save.met[k.id], where = k.set === 4 ? (k.w * 10 + 10 > save.top ? "Wartet in Level " + levelNo(k.w * 10 + 10) : "Noch nicht besiegt") : k.w >= 0 ? `Ab Welt ${k.w + 1}` : "Gibt es überall";
			return `<li class="${on ? "" : "un"}"><canvas width="168" height="150" data-card="${k.id}" aria-hidden="true"></canvas><h3${on && tr(k.name).split(" ").some((q) => q.length > 11) ? ' class="long"' : ""}>${on ? k.name : "?"}</h3><p>${on ? k.text : hint ? where : "Noch nicht getroffen"}</p></li>`;
		}).join("")}</ul>`;
	}).join("");
	const by = Object.fromEntries(all.map((k) => [k.id, k]));
	for (const e of document.querySelectorAll("[data-card]")) { const c = e.getContext("2d"); c.translate(84, 128); c.scale(1.5, 1.5); c.save(); by[e.dataset.card].draw(c, 1.1); c.restore(); }
}

function buildMode() {
	$("modes").innerHTML = MODES.map((m, i) => `<button data-mode="${i}" class="${i === save.mode ? "main" : ""}" aria-pressed="${i === save.mode}" ${i === save.mode ? "data-first" : ""}><b>${m.name}</b><span>${m.text}</span></button>`).join("");
}
