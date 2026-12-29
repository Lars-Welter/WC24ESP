"use strict";
// Blue World: sound. Every sound is a list of notes [from Hz, to Hz, seconds, wave, volume, start].
// Way "a" plays them with Web Audio. Way "b" turns them into WAV files for ordinary
// audio elements, for browsers in which Web Audio stays silent.

const AUDIO_KEY = "blue-world-audio";
let way = "a", ac = null, out = null, asked = 0, still = null, nextNote = 0, beat = 0;
try { if (localStorage.getItem(AUDIO_KEY) === "b") way = "b"; } catch { /* no storage */ }
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const SOUNDS = {
	jump: [[330, 660, 0.14, "square", 0.16, 0]],
	coin: [[980, 990, 0.05, "square", 0.14, 0], [1320, 1330, 0.12, "square", 0.14, 0.05]],
	swing: [[620, 260, 0.09, "triangle", 0.3, 0]],
	hit: [[440, 180, 0.1, "square", 0.2, 0]],
	kill: [[600, 110, 0.24, "sawtooth", 0.24, 0]],
	hurt: [[420, 140, 0.3, "sawtooth", 0.3, 0]],
	boom: [[260, 60, 0.45, "sawtooth", 0.34, 0], [520, 90, 0.2, "square", 0.14, 0]],
	spring: [[300, 1200, 0.22, "triangle", 0.34, 0]],
	flag: [[520, 525, 0.1, "square", 0.18, 0], [780, 785, 0.18, "square", 0.18, 0.1]],
	win: [523, 659, 784, 1047].map((f, i) => [f, f, 0.22, "square", 0.2, i * 0.11]),
	test: [523, 659, 784, 1047, 784, 1047, 1319].map((f, i) => [f, f, 0.26, "square", 0.3, i * 0.16]),
	silent: [[440, 440, 0.05, "triangle", 0, 0]],
};
const sfx = Object.fromEntries(Object.keys(SOUNDS).map((k) => [k, () => playSound(k)]));

const TUNE = [0, 4, 7, 9, 7, 4, 2, 4, 5, 9, 12, 9, 7, 4, 2, -1], BASS = [0, 0, -3, -3, -7, -7, -5, -5];
const pace = (boss) => (boss ? 0.14 : 0.19);
function musicNotes(i, w, boss) {
	const step = pace(boss), root = 523 * Math.pow(2, ((w * 2) % 7) / 12);
	const f = (k) => root * Math.pow(2, (k - (boss && (k === 4 || k === 9) ? 1 : 0)) / 12), notes = [];
	const high = f(TUNE[(i + (i >> 4) * 3) % 16]), low = f(BASS[(i >> 2) % 8]) / 2;
	if (i % 8 !== 5) notes.push([high, high, step * 0.95, "triangle", 0.24, 0]);
	if (i % 2 === 0) notes.push([low / 2, low / 2, step * 1.6, "triangle", 0.18, 0], [low, low, step * 0.8, "square", 0.035, 0]);
	return notes;
}

// Way a -------------------------------------------------------------------------

// Safari starts sound only inside a tap or key press, puts it to sleep again
// ("interrupted") and mutes it with the ring switch unless we ask for playback.
function wake() {
	if (!save.sound) return;
	if (way === "b") { unlockPool(); return; }
	try {
		if (navigator.audioSession) navigator.audioSession.type = "playback";
		else if (APPLE && !still) { still = new Audio(wav(SOUNDS.silent)); still.loop = true; still.play().catch(() => { still = null; }); }
	} catch { /* the ring switch decides */ }
	try {
		if (ac && ac.state === "running") return;
		// A context that did not wake up although we asked for it is replaced once, then way b takes over.
		if (ac && asked && Date.now() - asked > 1500) {
			ac.close().catch(() => {}); ac = null;
			if (++wake.failed > 1) { way = "b"; unlockPool(); return; }
		}
		if (!ac) {
			ac = new (window.AudioContext || window.webkitAudioContext)();
			out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 8; out.connect(ac.destination);
			nextNote = 0; asked = Date.now();
		}
		const now = ac, src = ac.createBufferSource();
		src.buffer = ac.createBuffer(1, 1, 22050); src.connect(ac.destination); src.start(0);
		const p = now.resume();
		if (p) p.then(() => { if (now === ac && now.state === "running") { asked = 0; wake.failed = 0; } }).catch(() => {});
	} catch { ac = null; }
}
wake.failed = 0;
function schedule([f0, f1, len, type, vol, at], base) {
	const o = ac.createOscillator(), g = ac.createGain(), t = base + at;
	o.type = type;
	o.frequency.setValueAtTime(f0, t);
	o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
	g.gain.setValueAtTime(Math.max(0.0001, vol), t);
	g.gain.exponentialRampToValueAtTime(0.0001, t + len);
	o.connect(g); g.connect(out);
	o.start(t); o.stop(t + len);
}

// Way b -------------------------------------------------------------------------

const RATE = 16000, files = {}, pool = [];
let song = null, songKey = "", turn = 0;
function wav(notes, seconds = 0) {
	const n = Math.ceil(RATE * (seconds || Math.max(...notes.map((a) => a[5] + a[2])))), mix = new Float32Array(n);
	for (const [f0, f1, len, type, vol, at] of notes) {
		let ph = 0;
		const from = Math.round(at * RATE), k = Math.round(len * RATE);
		for (let i = 0; i < k; i++) {
			const u = i / k, x = ph % 1;
			ph += (f0 * Math.pow(f1 / f0, u)) / RATE;
			const s = type === "square" ? (x < 0.5 ? 1 : -1) : type === "sawtooth" ? 2 * x - 1 : 1 - 4 * Math.abs(x - 0.5);
			mix[(from + i) % n] += s * vol * Math.pow(0.0001 / Math.max(0.0001, vol), u);
		}
	}
	const b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer), put = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
	put(0, "RIFF"); put(8, "WAVEfmt "); put(36, "data");
	v.setUint32(4, 36 + n * 2, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); v.setUint32(40, n * 2, true);
	for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.tanh(mix[i] * 1.5) * 32000, true);
	let s = "";
	for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
	return "data:audio/wav;base64," + btoa(s);
}
const file = (key, make) => files[key] || (files[key] = make());
// An element that has played once inside a tap may be started by the game later on.
function unlockPool() {
	if (!pool.length) for (let i = 0; i < 6; i++) { const e = new Audio(); e.preload = "auto"; pool.push({ e, ok: false, busy: false }); }
	for (const q of pool) if (!q.ok && !q.busy) {
		q.busy = true; q.e.src = file("silent", () => wav(SOUNDS.silent));
		q.e.play().then(() => { q.ok = true; q.busy = false; }, () => { q.busy = false; });
	}
}

// Both --------------------------------------------------------------------------

function playSound(key) {
	if (!save.sound) return;
	if (way === "a") { if (ac && ac.state === "running") for (const a of SOUNDS[key]) schedule(a, ac.currentTime + 0.005); return; }
	if (pool.length < 6) return;
	const q = pool[1 + (turn++ % 5)]; // element 0 belongs to the music
	q.e.src = file(key, () => wav(SOUNDS[key]));
	q.e.play().catch(() => {});
}
// Called with every picture.
function music() {
	const on = save.sound && screen === "play" && !paused && G, boss = !!(on && G.boss && G.boss.awake && G.boss.hp > 0);
	if (way === "b") {
		if (!on) { if (song && songKey) { song.pause(); songKey = ""; } return; }
		const key = "song" + G.L.w + boss;
		if (key === songKey || !pool.length || !pool[0].ok) return;
		songKey = key; song = pool[0].e;
		const step = pace(boss), all = [];
		for (let i = 0; i < 64; i++) for (const a of musicNotes(i, G.L.w, boss)) all.push([...a.slice(0, 5), i * step]);
		song.src = file(key, () => wav(all, 64 * step)); song.loop = true;
		song.play().catch(() => { songKey = ""; });
		return;
	}
	if (!on || !ac || ac.state !== "running") { nextNote = 0; return; }
	if (!nextNote || nextNote < ac.currentTime - 0.5) nextNote = ac.currentTime + 0.05;
	while (nextNote < ac.currentTime + 0.15) { for (const a of musicNotes(beat, G.L.w, boss)) schedule(a, nextNote); beat++; nextNote += pace(boss); }
}
function setWay(w) {
	way = w; songKey = ""; if (song) song.pause();
	try { localStorage.setItem(AUDIO_KEY, w); } catch { /* only for this visit */ }
}
const soundLabel = () => document.querySelectorAll(".mute").forEach((m) => { m.textContent = save.sound ? "Ton ist an" : "Ton ist aus"; m.setAttribute("aria-pressed", save.sound); });
function setSound(on) {
	save.sound = on; store(); soundLabel();
	if (still && !on) { still.pause(); still = null; }
	if (on) { wake(); setTimeout(sfx.win, 200); }
}

// Every kind of touch or key may be the one that Safari accepts.
for (const k of ["pointerup", "touchend", "click", "keydown"]) addEventListener(k, () => wake(), { capture: true, passive: true });

// The sound test: plays way a, then way b, and keeps the one that was heard.
const testBox = document.getElementById("testBox"), testText = document.getElementById("testText");
function runTest(w) {
	if (!save.sound) { save.sound = true; store(); soundLabel(); }
	setWay(w); wake(); testBox.hidden = false; testBox.dataset.way = w;
	document.getElementById("testYes").hidden = document.getElementById("testNo").hidden = false;
	testText.textContent = w === "a" ? "Es spielt eine Melodie. Hörst du sie?" : "Jetzt spielt sie auf einem anderen Weg. Hörst du sie?";
	testBox.scrollIntoView({ block: "nearest" });
	if (w === "b") { const q = pool[1]; q.busy = true; q.e.src = file("test", () => wav(SOUNDS.test)); q.e.play().then(() => { q.ok = true; q.busy = false; }, () => { q.busy = false; }); }
	else setTimeout(sfx.test, 250);
}
document.getElementById("soundTest").onclick = () => runTest("a");
document.getElementById("testYes").onclick = () => { testText.textContent = "Prima. Das Spiel merkt sich diesen Weg."; document.getElementById("testYes").hidden = document.getElementById("testNo").hidden = true; };
document.getElementById("testNo").onclick = () => {
	if (testBox.dataset.way === "a") { const state = ac ? ac.state : "fehlt"; runTest("b"); testBox.dataset.state = state; return; }
	const os = (navigator.userAgent.match(/OS (\d+)_(\d+)/) || []).slice(1).join(".") || "unbekannt";
	testText.textContent = `Starte den Test noch einmal und drücke, während die Melodie spielt, seitlich am Gerät auf „Lauter“. Schalte auch Bluetooth kurz aus. Technik: iOS ${os}, Weg 1 ${testBox.dataset.state}, Weg 2 ${pool.filter((q) => q.ok).length} von 6.`;
	document.getElementById("testYes").hidden = document.getElementById("testNo").hidden = true;
};
