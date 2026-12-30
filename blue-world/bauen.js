"use strict";
// Blue World: the level of the day and the building kit. Both give Lars fixed equipment, so
// that a level is the same for everybody.

// What Lars has in his hands in a world, about as strong as somebody who plays the story.
function kitFor(w) {
	const eq = w < 10 ? Math.min(9, w + 1) : w < 20 ? Math.min(18, 10 + Math.floor((w - 10) * 0.9)) : w < 30 ? Math.min(22, 18 + Math.floor((w - 18) / 2.4)) : Math.min(25, 22 + Math.floor((w - 29) / 2.6));
	return { own: [...new Set([0, eq])], eq, hearts: Math.min(10, 2 + Math.floor(w / 2)), armor: Math.min(6, Math.floor((w + 1) / 3)), magnet: true, pot: 2, wear: 0, mount: 0, lift: {} };
}

// Level of the day ----------------------------------------------------------------------------

const GHOST_KEY = "blue-world-ghost";
let ghost = null; // the best run of today: [tenth of a second] -> x, y
const dateText = (d) => LANG === "en" ? new Date(Math.floor(d / 10000), (Math.floor(d / 100) % 100) - 1, d % 100).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : `${d % 100}.${Math.floor(d / 100) % 100}.${Math.floor(d / 10000)}`;
function dayPlan(d = today()) {
	const r = rng(d * 31 + 5), w = Math.floor(r() * 30), n = w * 10 + 1 + Math.floor(r() * 9);
	return { d, w, n, seed: Math.floor(r() * 2e9) + 1 };
}
function dayJob() {
	const { d, w, n, seed } = dayPlan(), path = [];
	return {
		fair: true, kit: kitFor(w), label: "Level des Tages", title: "Level des Tages", seed, n, path,
		make: () => makeLevel(n, { seed }),
		step() { if (!G.room && !G.dead && path.length / 2 < G.t * 10 && path.length < 6000) path.push(Math.round(G.p.x), Math.round(G.p.y)); },
		draw(c, t) { if (!ghost || ghost.d !== d) return; const i = Math.floor(G.t * 10) * 2; if (i + 3 >= ghost.p.length) return; const u = (G.t * 10) % 1, a = ghost.p, x = a[i] + (a[i + 2] - a[i]) * u, y = a[i + 1] + (a[i + 3] - a[i + 1]) * u; c.save(); c.globalAlpha = 0.32; at(c, x, y, () => drawLars(c, { t, run: a[i + 2] !== a[i] ? t * 13 : 0, weapon: save.eq, armor: 0, fit: 0, swing: -1 }), a[i + 2] < a[i] ? -1 : 1); c.restore(); },
		end() {
			const ms = Math.round(G.t * 1000), again = save.day.d === d, best = !again || ms < save.day.t, gift = again ? 0 : 30 * Math.round(coinValue(worldOf(save.top)));
			if (best) { ghost = { d, t: ms, p: path }; try { localStorage.setItem(GHOST_KEY, JSON.stringify(ghost)); } catch { /* then without a ghost */ } }
			if (!again) { save.day.k++; tally("day"); }
			save.day.d = d; if (best) save.day.t = ms;
			giveBack(); save.coins += gift; store();
			dayNews = `Geschafft in ${clockText(ms)}!` + (again && best ? " Neue Bestzeit!" : again ? ` Deine Bestzeit ist ${clockText(save.day.t)}.` : ` Dafür gibt es ${de(gift)} Münzen.`);
			show("day");
		},
	};
}
let dayNews = "";
function buildDay() {
	const { d, w, n } = dayPlan(), k = kitFor(w), done = save.day.d === d;
	if (!ghost) try { ghost = JSON.parse(localStorage.getItem(GHOST_KEY)); if (!ghost || !Array.isArray(ghost.p)) ghost = null; } catch { ghost = null; }
	$("dayDate").textContent = `Heute, ${dateText(d)}: ${WORLDS[w].name}`;
	$("dayText").textContent = dayNews || `Alle spielen heute dasselbe Level mit derselben Ausrüstung: ${WEAPONS[k.eq].name}, ${5 + k.hearts} Herzen, zwei Blautränke. Wer ist am schnellsten?`;
	$("dayBest").textContent = done ? `Deine Bestzeit heute: ${clockText(save.day.t)}. Der blasse Lars im Level ist dein bester Lauf.` : save.day.k ? `Schon ${save.day.k} Mal mitgemacht.` : "";
	$("dayGo").textContent = done ? "Schneller schaffen" : "Los geht's"; $("dayShare").hidden = !done; $("dayMsg").textContent = "";
	dayNews = "";
	photo($("dayPic"), n, dayJob(), 9, 20);
}
const homeLink = () => (/^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) ? location.origin + location.pathname : "https://lerex.org/");
async function pass(text, msg) {
	text = tr(text);
	if (navigator.share && document.body.classList.contains("touch")) { try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
	msg.textContent = (await copyText(text)) ? "Kopiert. Jetzt kannst du es verschicken." : "Kopieren klappt hier nicht. Mach ein Bildschirmfoto.";
}
const shareDay = () => pass(`Blue World, Level des Tages vom ${dateText(save.day.d)}: Ich habe es in ${clockText(save.day.t)} geschafft. Bist du schneller? ${homeLink()}`, $("dayMsg"));

// Building kit ----------------------------------------------------------------------------------

// The position in this list is part of the level codes: add new parts only at the end.
const BLOCKS = [
	["patrol", "Wiese"], ["gap", "Abgrund"], ["stones", "Inseln"], ["crumble", "Bröselstein"], ["mover", "Fähre"], ["lifts", "Aufzüge"], ["spikes", "Stacheln"], ["storeys", "Etagen"],
	["steps", "Hügel"], ["spring", "Sprungpilz"], ["geysers", "Feuersäulen"], ["rain", "Feuerregen"], ["crates", "Kisten"], ["axes", "Pendel"], ["stamps", "Stampfer"], ["drips", "Tropfsteine"],
	["bars", "Feuerkette"], ["darts", "Pfeile"], ["rolls", "Rollkugeln"], ["stairs", "Treppe"], ["treasure", "Schatz"], ["hall", "Wache"], ["flag", "Flagge"], ["power", "Power-up"],
	["hens", "Hühner"], ["folk", "Besuch"], ["house", "Tür"], ["fairy", "Fee"],
	["lasers", "Laser"], ["belts", "Laufband"], ["beam", "Aufwind"], ["ports", "Teleporter"],
];
const BLOCK_MAX = 24, LEVEL_KEY = "blue-world-levels", LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ!-";
const cleanName = (s) => [...s.toUpperCase().replace(/ß/g, "SS")].filter((c) => LETTERS.includes(c)).join("").slice(0, 16);
const levelSum = (v) => v.reduce((a, x, i) => (a * 37 + x * (i + 3) + 11) % 1021, 17);
function levelCode(q) {
	const name = cleanName(q.name).trim(), v = [1, q.w, (q.boss ? 1 : 0) + (q.dark ? 2 : 0), q.seed & 31, q.list.length, ...q.list, name.length, ...[...name].map((c) => LETTERS.indexOf(c))], c = levelSum(v);
	return [...v, c >> 5, c & 31].map((x) => SIGNS[x]).join("").match(/.{1,4}/g).join("-");
}
function levelFrom(text) {
	const m = text.match(/#L=([0-9A-Za-z-]+)/), t = (m ? m[1] : text).toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"), v = [...t].map((c) => SIGNS.indexOf(c));
	if (v.length < 8 || v.length > 60 || v.includes(-1) || v[0] !== 1) return null;
	const c = v.splice(-2), n = v[4], list = v.slice(5, 5 + n), k = v[5 + n], name = v.slice(6 + n);
	if (levelSum(v) !== c[0] * 32 + c[1] || v[1] > 29 || !n || n > BLOCK_MAX || list.length !== n || list.some((i) => !BLOCKS[i]) || name.length !== k) return null;
	return { w: v[1], boss: !!(v[2] & 1), dark: !!(v[2] & 2), seed: v[3], list, name: name.map((i) => LETTERS[i]).join("") };
}
function myLevels() { try { return JSON.parse(localStorage.getItem(LEVEL_KEY)).filter((c) => typeof c === "string" && levelFrom(c)).slice(0, 30); } catch { return []; } }
function keepLevels(l) { try { localStorage.setItem(LEVEL_KEY, JSON.stringify(l)); return true; } catch { return false; } }

function builtJob(q, back) {
	const n = q.w * 10 + (q.boss ? 10 : 5), name = q.name.trim() || "Mein Level";
	return {
		fair: true, kit: kitFor(q.w), label: name, title: name, n,
		make() {
			const L = makeLevel(n, { list: q.list.map((i) => BLOCKS[i][0]), boss: q.boss, dark: q.dark, seed: (q.w * 1009 + q.seed * 131 + 7) * 97 });
			const F = (L.life = { folk: [], pets: [], fairies: [], lids: [], doors: [], runners: [], ambush: [], pig: null }), who = Object.keys(FOLK), kinds = Object.keys(FAIRIES); L.rooms = [];
			L.marks.forEach((m, i) => {
				if (m.key === "hens") for (let k = -2; k < 3; k++) F.pets.push({ x: m.x + k * 24, y: m.y, x0: m.x, kind: k % 2 ? PETS[q.w][Math.abs(k)] : "hen", dir: k < 0 ? -1 : 1 });
				else if (m.key === "folk") F.folk.push({ x: m.x, y: m.y, who: who[(q.seed + i * 3) % who.length], line: q.seed + i, dir: -1 });
				else F.fairies.push({ x: m.x, y: m.y - 92, kind: kinds[(q.seed + i * 3) % kinds.length] });
			});
			return L;
		},
		end() { builtNews = `„${name}“ geschafft in ${clockText(Math.round(G.t * 1000))}` + (G.deaths ? "" : ", ohne Niederlage") + "!"; back(); },
	};
}
let work = null, sel = 0, builtNews = "", slot = -1; // the level on the workbench, the chosen part
const fresh = () => ({ w: Math.min(29, worldOf(save.top)), boss: false, dark: false, seed: Math.floor(Math.random() * 32), list: [0, 1, 12, 22, 7], name: "" });

// A picture of a place in a level, painted by the game itself.
function photo(canvas, n, job, col, cols) {
	const keep = [G, cx, VW, VH, scale, loan], own = job.kit ? Object.fromEntries(Object.keys(job.kit).map((k) => [k, save[k]])) : {};
	try {
		Object.assign(save, job.kit || {}); newGame(n, job);
		cx = canvas.getContext("2d"); VW = cols * T; VH = (VW * canvas.height) / canvas.width; scale = canvas.width / VW;
		const c = clamp(col, 0, G.L.g.length - 1); let r = c; while (r > 0 && (G.L.g[r] === PIT || !G.L.g[r])) r--;
		G.p.x = (r + 0.5) * T; G.p.y = G.L.g[r] * T; G.t = 1.3; drawGame();
	} finally { Object.assign(save, own); [G, cx, VW, VH, scale, loan] = keep; }
}
let iconsFor = -1;
function blockIcons() {
	if (iconsFor === work.w) return;
	iconsFor = work.w;
	for (const e of document.querySelectorAll("[data-icon]")) {
		const i = +e.dataset.icon, q = { ...work, list: [i], seed: 3, boss: false, dark: false, name: "" }, job = builtJob(q, () => {});
		let col = 16; const L = job.make(); for (const [k, x] of L.parts) if (k === BLOCKS[i][0]) col = x + ({ patrol: 4, gap: 1, stones: 5, hall: 8, flag: 1, power: 0, house: 5, spring: 6, spikes: 4, crates: 1 }[k] ?? 5);
		photo(e, q.w * 10 + 5, job, col, 13);
	}
}
function buildBench() {
	const on = !!work; $("bEdit").hidden = !on; $("bHome").hidden = on; $("bTry").hidden = !on;
	$("bNews").textContent = builtNews; $("bNews").hidden = !builtNews; builtNews = "";
	if (!on) {
		const l = myLevels();
		$("bMine").innerHTML = l.map((c, i) => { const q = levelFrom(c); return `<li><b>${q.name.trim() || "Mein Level"}</b><span>${WORLDS[q.w].name}, ${q.list.length} Teile${q.boss ? ", mit Boss" : ""}</span><div class="pair"><button data-bplay="${i}" class="main">Spielen</button><button data-bopen="${i}">Umbauen</button></div></li>`; }).join("");
		$("bNone").hidden = l.length > 0; $("bAsk").hidden = true; $("bMsg").textContent = "";
		return;
	}
	if (!$("bAdd").childElementCount) $("bAdd").innerHTML = BLOCKS.map(([, name], i) => `<button data-badd="${i}"><canvas width="168" height="100" data-icon="${i}" aria-hidden="true"></canvas>${name}</button>`).join("");
	if (!$("bWorld").childElementCount) $("bWorld").innerHTML = WORLDS.map((w, i) => `<option value="${i}">${i + 1}: ${w.name}</option>`).join("");
	$("bWorld").value = work.w; if (document.activeElement !== $("bName")) $("bName").value = work.name;
	$("bBoss").setAttribute("aria-pressed", work.boss); $("bBoss").textContent = work.boss ? "Am Ende: " + WORLDS[work.w].boss : "Am Ende: Käfigwächter";
	$("bDark").setAttribute("aria-pressed", work.dark); $("bDark").textContent = work.dark ? "Drinnen ist es dunkel" : "Drinnen ist es hell";
	sel = clamp(sel, 0, Math.max(0, work.list.length - 1));
	$("bRow").innerHTML = work.list.map((k, i) => `<li><button data-bsel="${i}" class="${i === sel ? "main" : ""}" aria-pressed="${i === sel}">${i + 1}. ${BLOCKS[k][1]}</button></li>`).join("");
	const now = $("bRow").children[sel]; if (now) $("bRow").scrollLeft = now.offsetLeft - $("bRow").clientWidth / 2 + now.offsetWidth / 2;
	$("bLeft").disabled = sel < 1; $("bRight").disabled = sel >= work.list.length - 1; $("bDel").disabled = work.list.length < 2;
	$("bFull").hidden = work.list.length < BLOCK_MAX; document.querySelectorAll("[data-badd]").forEach((b) => (b.disabled = work.list.length >= BLOCK_MAX));
	const job = builtJob(work, () => {}), L = job.make(), mine = L.parts.filter(([k]) => k !== "house" || true);
	photo($("bPic"), job.n, job, (mine[sel] ? mine[sel][1] : 8) + 4, 26);
	const code = levelCode(work); $("bCode").textContent = code; $("bShareMsg").textContent = "";
	const l = myLevels(); if (slot < 0) { l.unshift(code); slot = 0; } else l[slot] = code; keepLevels(l.slice(0, 30));
	setTimeout(blockIcons, 30);
}
const bench = () => show("build");
function benchClick(b) {
	const d = b.dataset, l = myLevels();
	if (d.bplay) play(0, builtJob(levelFrom(l[+d.bplay]), bench));
	else if (d.bopen) { slot = +d.bopen; work = levelFrom(l[slot]); sel = 0; bench(); }
	else if (d.bsel) { sel = +d.bsel; buildBench(); }
	else if (d.badd) { work.list.splice(sel + 1, 0, +d.badd); sel++; sfx.flag(); buildBench(); }
	else if (b.id === "bNew") { work = fresh(); slot = -1; sel = 0; bench(); }
	else if (b.id === "bLeft" || b.id === "bRight") { const j = sel + (b.id === "bLeft" ? -1 : 1), q = work.list; [q[sel], q[j]] = [q[j], q[sel]]; sel = j; buildBench(); }
	else if (b.id === "bDel") { work.list.splice(sel, 1); sel = Math.max(0, sel - 1); buildBench(); }
	else if (b.id === "bBoss") { work.boss = !work.boss; buildBench(); }
	else if (b.id === "bDark") { work.dark = !work.dark; buildBench(); }
	else if (b.id === "bDice") { work.seed = (work.seed + 1 + Math.floor(Math.random() * 30)) % 32; buildBench(); }
	else if (b.id === "bTry") play(0, builtJob(work, bench));
	else if (b.id === "bCopy") copyText(levelCode(work)).then((ok) => ($("bShareMsg").textContent = ok ? "Code kopiert." : "Kopieren klappt hier nicht. Schreib den Code ab."));
	else if (b.id === "bLink") pass(`Mein Blue-World-Level „${work.name.trim() || "Mein Level"}“: ${homeLink()}#L=${levelCode(work)}`, $("bShareMsg"));
	else if (b.id === "bWipe") { l.splice(slot, 1); keepLevels(l); work = null; bench(); }
	else if (b.id === "bGot") { l.unshift(levelCode(got)); keepLevels(l.slice(0, 30)); $("bIn").value = ""; bench(); }
	else if (b.id === "bPlayGot") play(0, builtJob(got, bench));
	else return false;
	return true;
}
let got = null;
function askLevel(text) {
	got = levelFrom(text); $("bAsk").hidden = !got; $("bMsg").textContent = got ? "" : "Dieser Code stimmt nicht. Vergleiche ihn bitte noch einmal.";
	if (got) $("bAskT").textContent = `„${got.name.trim() || "Mein Level"}“ spielt in ${WORLDS[got.w].name} und hat ${got.list.length} Teile.`;
}
// Somebody opened a link with a level in it.
function linkLevel() {
	if (!/^#L=/.test(location.hash)) return false;
	const text = location.hash; try { history.replaceState(null, "", location.pathname + location.search); } catch { /* the address stays */ }
	work = null; show("build"); $("bIn").value = text.slice(3); askLevel(text); return true;
}
