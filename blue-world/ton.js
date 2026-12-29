"use strict";
// Blue World: sound. Every sound is a list of notes
// [from Hz, to Hz, seconds, wave, volume, start, held]. A held note keeps its volume,
// the others fade like a plucked string. The wave "noise" is for drums.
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
	power: [523, 698, 880, 1175].map((f, i) => [f, f * 1.02, 0.12, "square", 0.15, i * 0.06]),
	chest: [[392, 392, 0.08, "triangle", 0.3, 0], [587, 587, 0.08, "triangle", 0.3, 0.08], [880, 890, 0.22, "square", 0.15, 0.16]],
	stomp: [[320, 70, 0.22, "triangle", 0.4, 0], [900, 0, 0.12, "noise", 0.18, 0]],
	orb: [[300, 700, 0.25, "triangle", 0.26, 0], [604, 1390, 0.22, "square", 0.05, 0.02]],
	lid: [[180, 90, 0.12, "square", 0.24, 0], [800, 0, 0.1, "noise", 0.14, 0.02]],
	talk: [[420, 520, 0.06, "triangle", 0.26, 0], [560, 470, 0.07, "triangle", 0.26, 0.08], [500, 640, 0.08, "triangle", 0.26, 0.17]],
	fairy: [1047, 1319, 1568, 2093, 1760].map((f, i) => [f, f * 1.01, 0.16, "triangle", 0.2, i * 0.05]),
	cluck: [[620, 480, 0.06, "sawtooth", 0.16, 0], [600, 470, 0.06, "sawtooth", 0.16, 0.1], [560, 980, 0.18, "sawtooth", 0.18, 0.2]],
	quack: [[360, 250, 0.12, "sawtooth", 0.2, 0], [350, 240, 0.12, "sawtooth", 0.18, 0.17]],
	pet: [[700, 900, 0.08, "triangle", 0.26, 0], [900, 760, 0.1, "triangle", 0.24, 0.08]],
	boing: [[170, 560, 0.16, "triangle", 0.36, 0], [560, 300, 0.14, "triangle", 0.26, 0.15]],
	steal: [[900, 500, 0.09, "square", 0.15, 0], [800, 420, 0.09, "square", 0.15, 0.1], [700, 340, 0.12, "square", 0.15, 0.2]],
	swim: [[260, 420, 0.1, "triangle", 0.2, 0]],
	blub: [[240, 520, 0.09, "triangle", 0.3, 0], [320, 700, 0.08, "triangle", 0.24, 0.1]],
	zap: [[1400, 500, 0.08, "sawtooth", 0.14, 0], [1600, 420, 0.1, "square", 0.1, 0.07]],
	oink: [[240, 170, 0.1, "sawtooth", 0.2, 0], [260, 150, 0.14, "sawtooth", 0.2, 0.15]],
	test: [523, 659, 784, 1047, 784, 1047, 1319].map((f, i) => [f, f, 0.26, "square", 0.3, i * 0.16]),
	silent: [[440, 440, 0.05, "triangle", 0, 0]],
};
const sfx = Object.fromEntries(Object.keys(SOUNDS).map((k) => [k, () => playSound(k)]));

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
			out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 8;
			const room = ac.createGain(); room.gain.value = 0.85; out.connect(room); room.connect(ac.destination);
			nextNote = 0; asked = Date.now();
		}
		const now = ac, src = ac.createBufferSource();
		src.buffer = ac.createBuffer(1, 1, 22050); src.connect(ac.destination); src.start(0);
		const p = now.resume();
		if (p) p.then(() => { if (now === ac && now.state === "running") { asked = 0; wake.failed = 0; } }).catch(() => {});
	} catch { ac = null; }
}
wake.failed = 0;
let hiss = null;
function schedule([f0, f1, len, type, vol, at, hold], base, loud = 1) {
	const g = ac.createGain(), t = base + at;
	let o;
	vol *= loud;
	if (type === "noise") {
		if (!hiss || hiss.sampleRate !== ac.sampleRate) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
		const cut = ac.createBiquadFilter();
		o = ac.createBufferSource(); o.buffer = hiss; o.loop = true;
		cut.type = "highpass"; cut.frequency.value = f0;
		o.connect(cut); cut.connect(g);
	} else {
		o = ac.createOscillator(); o.type = type;
		o.frequency.setValueAtTime(f0, t);
		if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
		o.connect(g);
	}
	if (hold) {
		g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012);
		g.gain.linearRampToValueAtTime(vol * 0.7, t + len * 0.75); g.gain.linearRampToValueAtTime(0, t + len);
	} else {
		g.gain.setValueAtTime(Math.max(0.0001, vol), t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
	}
	g.connect(out);
	o.start(t); o.stop(t + len + 0.01);
}

// Way b -------------------------------------------------------------------------

const RATE = 16000, MUSIC = 0.55, EFFECTS = 1.4, files = {}, pool = [];
let song = null, songKey = "", turn = 0;
function mixNote(mix, [f0, f1, len, type, vol, at, hold]) {
	const n = mix.length, from = Math.round(at * RATE), k = Math.round(len * RATE), slide = Math.pow(Math.max(20, f1) / f0, 1 / k);
	const fade = Math.pow(0.0001 / Math.max(0.0001, vol), 1 / k), edge = Math.exp((-2 * Math.PI * Math.min(f0, RATE * 0.4)) / RATE);
	let ph = 0, f = f0 / RATE, v = vol, low = 0;
	for (let i = 0; i < k; i++) {
		let s;
		if (type === "noise") { const r = Math.random() * 2 - 1; low += (r - low) * (1 - edge); s = r - low; } else {
			ph += f; if (ph >= 1) ph -= 1; f *= slide;
			s = type === "square" ? (ph < 0.5 ? 1 : -1) : type === "sawtooth" ? 2 * ph - 1 : 1 - 4 * Math.abs(ph - 0.5);
		}
		if (hold) { const u = i / k; mix[(from + i) % n] += s * vol * Math.min(1, i / (0.012 * RATE)) * (u < 0.75 ? 1 - 0.4 * u : 2.8 * (1 - u)); } else { mix[(from + i) % n] += s * v; v *= fade; }
	}
}
function wav(notes) {
	const mix = new Float32Array(Math.ceil(RATE * Math.max(...notes.map((a) => a[5] + a[2]))));
	for (const a of notes) mixNote(mix, a);
	return pack(mix);
}
function pack(mix) {
	const n = mix.length, b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer), put = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
	put(0, "RIFF"); put(8, "WAVEfmt "); put(36, "data");
	v.setUint32(4, 36 + n * 2, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); v.setUint32(40, n * 2, true);
	for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.tanh(mix[i] * 1.3) * 32000, true);
	let s = "";
	for (let i = 0; i < b.length; i += 8190) s += btoa(String.fromCharCode.apply(null, b.subarray(i, i + 8190)));
	return "data:audio/wav;base64," + s;
}
// A whole song takes a while, so it is mixed in small bites between the pictures.
const songFiles = new Map();
let mixing = "";
function mixSong(id, piece) {
	if (mixing === id) return;
	mixing = id;
	const mix = new Float32Array(Math.round(piece.seconds * RATE));
	let i = 0;
	const bite = () => {
		if (mixing !== id) return;
		const end = performance.now() + 5;
		while (i < piece.steps.length && performance.now() < end) { for (const a of piece.steps[i]) mixNote(mix, [...a.slice(0, 4), a[4] * MUSIC, i * piece.s16 + a[5], a[6]]); i++; }
		if (i < piece.steps.length) { setTimeout(bite, 12); return; }
		if (songFiles.size > 1) songFiles.delete(songFiles.keys().next().value);
		songFiles.set(id, pack(mix)); mixing = "";
	};
	bite();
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
	if (way === "a") { if (ac && ac.state === "running") for (const a of SOUNDS[key]) schedule(a, ac.currentTime + 0.005, EFFECTS); return; }
	if (pool.length < 6) return;
	const q = pool[1 + (turn++ % 5)]; // element 0 belongs to the music
	q.e.src = file(key, () => wav(SOUNDS[key].map((a) => [...a.slice(0, 4), a[4] * EFFECTS, a[5]])));
	q.e.play().catch(() => {});
}
// Called with every picture. Bosses have their own song; the guardians only speed things up.
let piece = null, pieceId = "";
function music() {
	const film = screen === "film" && FILM && !FILM.stop, on = save.sound && (film || (screen === "play" && !paused && G && !G.hush)), b = on && !film && G.boss, awake = !!(b && b.awake && b.hp > 0), rush = awake && !b.big ? 1.12 : 1;
	if (on) {
		const s = film ? FILM.song : songFor(G.song || G.n, awake && b.big);
		if (s.id !== pieceId) { pieceId = s.id; piece = compose(s.song, s.shift); beat = s.from * 16; nextNote = 0; }
	}
	if (way === "b") {
		if (!on) { if (song && songKey) { song.pause(); songKey = ""; } return; }
		if (!pool.length || !pool[0].ok) return;
		song = pool[0].e;
		if (songKey === pieceId) { if (song.playbackRate !== rush) song.playbackRate = rush; return; }
		if (!songFiles.has(pieceId)) { mixSong(pieceId, piece); return; }
		songKey = pieceId;
		if (song.dataset.id !== pieceId) { song.src = songFiles.get(pieceId); song.dataset.id = pieceId; }
		song.loop = true;
		song.play().catch(() => { songKey = ""; });
		return;
	}
	if (!on || !ac || ac.state !== "running") { nextNote = 0; return; }
	if (!nextNote || nextNote < ac.currentTime - 0.5) nextNote = ac.currentTime + 0.05;
	while (nextNote < ac.currentTime + 0.15) { for (const a of piece.steps[beat % piece.steps.length]) schedule(a, nextNote, MUSIC); beat++; nextNote += piece.s16 / rush; }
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
