"use strict";
// Blue World: the music. Every world has two songs that take turns from level to level,
// the bosses have one and Flamm Grudo has his own.
//
// Melodies are written in eighths, one bar per word. A digit is a step of the scale
// (0 = key note, 7 = one octave higher, a = 10, b = 11; x, y, z = 1, 2, 3 steps below),
// "-" holds the note, "." is a rest. Chords are the steps of the scale from 1 to 7.
// Each song has a part A and a part B of four bars; tail replaces the last bar when a
// part is repeated.

const SCALES = {
	major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10],
	harmonic: [0, 2, 3, 5, 7, 8, 11], desert: [0, 1, 4, 5, 7, 8, 10],
};
// Drums in sixteenths: k kick, s snare, h hat, o open hat.
const DRUMS = {
	pop: { k: "x.....x.x.......", s: "....x.......x...", h: "x.x.x.x.x.x.x.x.", o: "..............x." },
	light: { k: "x.........x.....", s: "........x.......", h: "x...x.x.x...x.x.", o: "................" },
	beach: { k: "x.....x...x.....", s: "...x..x....x..x.", h: "x.xxx.xxx.xxx.xx", o: "................" },
	slow: { k: "x.........x.....", s: "........x......x", h: "....x.......x...", o: "................" },
	desert: { k: "x.....x.x...x...", s: "...x......x...x.", h: "x.xxx.xxx.xxx.xx", o: "................" },
	mine: { k: "x...x...x...x...", s: "....x..x....x...", h: "..x...x...x...x.", o: "................" },
	drive: { k: "x..x..x.x..x..x.", s: "....x.......x...", h: "x.xxx.xxx.xxx.xx", o: "......x.......x." },
	battle: { k: "x.x...x.x.x...x.", s: "....x..x....x.xx", h: "xxxxxxxxxxxxxxxx", o: "................" },
};
DRUMS.march = { k: "x.......x.......", s: "x..xx.x.x..xx.xx", h: "................", o: "............x..." };
DRUMS.half = { k: "x..x............", s: "........x.......", h: "x...x...x...x...", o: "................" };
DRUMS.none = { k: "................", s: "................", h: "x.......x.......", o: "................" };

// leads: instrument of part A and of part B. drums: the same. vol evens out the loudness.
const SONGS = [
	[
		{ vol: 0.88, bpm: 138, key: 67, scale: "major", drums: "pop drive", leads: "chip flute", chords: "stab", bass: "bounce",
			A: ["1 5 6 4", "4-2-0-24 6-4-1-46 7-5-2-57 5-3-543-", "5-4-3-1-"], B: ["4 5 3 6", "7-5-7-87 8-6-8-98 9-6-4-67 7---5-..", "7-9-7-5-"] },
		{ vol: 0.92, bpm: 94, key: 72, scale: "major", drums: "light beach", leads: "marimba flute", chords: "arp", bass: "long",
			A: ["1 3 4 5", "7---4-2- 6---4-2- 5-7-5-3- 4---6---", "8-6-4---"], B: ["6 4 1 5", "9---7-5- 7-5-3--- 4-5-4-2- 1-2-4---", "6---8---"] },
	], [
		{ vol: 1.12, bpm: 102, key: 69, scale: "dorian", drums: "light half", leads: "bell harp", chords: "arp", bass: "long",
			A: ["1 4 1 7", "0-247-4- 5-375-3- 4-2-4-7- 6---3-1-", "8-6-3-6-"], B: ["3 4 1 5", "9-6-4-6- 7-5-3-57 4---2-4- 6-4-1---", "8---6---"] },
		{ vol: 1.13, bpm: 142, key: 62, scale: "minor", drums: "pop drive", leads: "harp chip", chords: "stab", bass: "pump",
			A: ["1 7 6 7", "7.4.7.9. 8.6.3.6. 7.5.2.5. 6.3.6.8.", "8---a---"], B: ["4 1 7 1", "a-7-5-3- 9-7-4--- 8-6-3-1- 2---4---", "7-------"] },
	], [
		{ vol: 1.10, bpm: 114, key: 67, scale: "major", drums: "beach beach", leads: "marimba chip", chords: "stab", bass: "bounce", swing: 0.14,
			A: ["1 4 5 1", "4.42.4-5 7.75.3-5 6.64.1-4 4.20.2--", "2.10---."], B: ["6 2 5 1", "7-57-97- 8-58-5-3 6-46-86- 7---4-2-", "7---7.7."] },
		{ vol: 0.94, bpm: 82, key: 65, scale: "major", drums: "half slow", leads: "flute marimba", chords: "stab", bass: "walk", swing: 0.14,
			A: ["1 5 4 4", "4---2-4- 6---4--- 5-3-5-7- 5-------", "7-5-3-0-"], B: ["2 5 1 6", "5-3-1-3- 4-6-8--- 7-4-2-4- 5---2---", "7---9---"] },
	], [
		{ vol: 0.73, bpm: 78, key: 64, scale: "harmonic", drums: "slow none", leads: "organ flute", chords: "pad", bass: "long",
			A: ["1 6 4 5", "4---2-1- 2---0-y- 3---5-3- 4-x-1---", "6-4-1-x-"], B: ["4 1 6 5", "7-5-3--- 4-2-0--- 5-7-2-0- 1---x---", "4---6---"] },
		{ vol: 1.27, bpm: 128, key: 69, scale: "harmonic", drums: "light mine", leads: "harp reed", chords: "stab", bass: "walk",
			A: ["1 1 4 5", "0.0.2.4. 2...0... 3.3.5.7. 4...1...", "6...4..."], B: ["6 1 4 5", "9.7.5.2. 7.4.2.0. 5.3.0.3. 1.4.6.8.", "8.6.4.1."] },
	], [
		{ vol: 0.90, bpm: 90, key: 65, scale: "lydian", drums: "none light", leads: "bell flute", chords: "arp", bass: "long",
			A: ["1 2 1 2", "4--78-7- 8--53-5- 7--42-4- 5---3-1-", "5---8---"], B: ["6 5 3 2", "9-7-5-7- 8-6-4-6- 6-4-2-4- 5-3-1---", "3-5-8---"] },
		{ vol: 1.07, bpm: 144, key: 62, scale: "dorian", drums: "drive pop", leads: "chip brass", chords: "arp", bass: "pump",
			A: ["1 3 7 4", "4-4-7-9- 9-6-4-6- 8-6-3-6- 7---5---", "7-a-7-5-"], B: ["3 7 4 1", "6---9--- a---8-6- 7-5-3-5- 4-------", "7---b---"] },
	], [
		{ vol: 0.88, bpm: 126, key: 62, scale: "major", drums: "pop light", leads: "flute chip", chords: "arp", bass: "bounce",
			A: ["4 5 3 6", "5-7-9-7- 8-6-4--- 6-4-9-6- 7-5-2---", "7-5-7-9-"], B: ["4 5 1 1", "7--5--3- 8--6--4- 9--7--4- 7-------", "4-7-9-7-"] },
		{ vol: 0.91, bpm: 76, key: 65, scale: "lydian", drums: "none half", leads: "organ bell", chords: "pad", bass: "long",
			A: ["1 2 3 2", "7---9--- 8---5--- 6---4--- 5---3-1-", "8-------"], B: ["6 5 2 1", "7---9-7- 6---8--- 5---8-5- 7---4---", "9---b---"] },
	], [
		{ vol: 1.11, bpm: 100, key: 64, scale: "desert", drums: "desert desert", leads: "reed harp", chords: "none", bass: "drone",
			A: ["1 2 1 7", "0-1-2-4- 5-3-1-3- 4-3-2-0- 1---x---", "3-1-x-1-"], B: ["4 1 2 1", "7-5-3-5- 4---2--- 5-3-1-2- 0-------", "0---7---"] },
		{ vol: 1.26, bpm: 146, key: 62, scale: "minor", drums: "drive desert", leads: "harp brass", chords: "stab", bass: "gallop",
			A: ["1 7 6 5", "7-777-9- 6-666-8- 5-555-7- 4---6---", "8-6-4---"], B: ["1 4 7 3", "b-9-7-9- a-7-5-7- 8-6-3-6- 9---6---", "9---b---"] },
	], [
		{ vol: 1.10, bpm: 120, key: 60, scale: "minor", drums: "mine drive", leads: "chip brass", chords: "stab", bass: "pump",
			A: ["1 1 6 7", "0.002.0. 4.442.0. 5.557.5. 6.663.1-", "6.668.6-"], B: ["4 1 4 5", "7-5-3-5- 4-2-0-2- 3-5-7-8- 6---4---", "8---6---"] },
		{ vol: 1.33, bpm: 86, key: 64, scale: "dorian", drums: "mine half", leads: "brass marimba", chords: "none", bass: "march",
			A: ["1 1 4 4", "0---4-2- 0---7-4- 3---5-7- 7-5-3---", "5---3---"], B: ["7 1 7 1", "6---8-6- 7-4-2--- 8---6-3- 4---0---", "7---4---"] },
	], [
		{ vol: 0.99, bpm: 152, key: 66, scale: "minor", drums: "drive battle", leads: "brass chip", chords: "pad", bass: "pump",
			A: ["1 6 3 7", "7-747-47 7-575-7- 9-6-4-6- 8-6-3---", "8---a---"], B: ["4 6 7 1", "a-7-5-7- 9-7-5--- 8-6-8-a- b---9-7-", "7-------"] },
		{ vol: 1.05, bpm: 106, key: 62, scale: "desert", drums: "desert slow", leads: "reed bell", chords: "arp", bass: "drone",
			A: ["1 2 7 1", "7-8-9-7- 8---5-3- 6-8-6-3- 4-------", "4-2-0---"], B: ["2 1 2 1", "a-8-5-8- 9-7-4--- 5-8-a-8- 7-------", "b---7---"] },
	], [
		{ vol: 0.93, bpm: 136, key: 60, scale: "harmonic", drums: "drive battle", leads: "organ brass", chords: "pad", bass: "gallop",
			A: ["1 6 4 5", "7---4-7- 9---7-5- a---7-5- 8---6-4-", "b-a-8-6-"], B: ["6 4 1 5", "9-7-5-7- a-7-5-3- b-9-7-4- 8-6-8---", "6-8-b---"] },
		{ vol: 0.93, bpm: 98, key: 62, scale: "minor", drums: "march march", leads: "brass flute", chords: "pad", bass: "march",
			A: ["1 6 7 1", "0---2-4- 5---7-5- 6---8-6- 7-------", "7---b---"], B: ["6 7 1 5", "9---7-5- a---8-6- b---9-7- 8---6-4-", "8-4-6-8-"] },
	],
];
const BOSS_SONG = { vol: 1.15, bpm: 160, key: 64, scale: "minor", drums: "battle drive", leads: "chip brass", chords: "stab", bass: "gallop",
	A: ["1 1 6 7", "0.0240.4 7.4.2.0. 5.5795.7 8.6.3.6.", "8.a.8.6."], B: ["4 1 6 5", "7-a-7-5- 4-7-4-2- 5-7-9-7- 6-4-1---", "8-6-4---"] };
const GRUDO_SONG = { vol: 0.91, bpm: 170, key: 62, scale: "harmonic", drums: "battle battle", leads: "organ brass", chords: "pad", bass: "pump",
	A: ["1 6 1 5", "7-6-7-4- 9-7-5--- 7-9-b-9- 8-6-4-6-", "8---b---"], B: ["4 1 5 1", "a---9-8- 7---4--- 8---6-4- 7-4-2-0-", "7---b---"] };

// 32 bars: the parts return with other voices, and one stretch is quiet.
const FORM = [
	{ part: "A" }, { part: "A", tail: 1, second: 1 }, { part: "B" }, { part: "B", tail: 1, echo: 1 },
	{ part: "A", quiet: 1, echo: 1, swap: 1 }, { part: "A", tail: 1, second: 1, arp: 1 }, { part: "B", swap: 1, second: 1 }, { part: "B", tail: 1, second: 1, high: 1 },
];
const BARS = FORM.length * 4;

// Instruments, built from plain waves: [multiple of the pitch, length, wave, volume, held].
// Length 0 lasts as long as the written note, other lengths count in seconds.
const PLAY = {
	chip: [[1, 0, "square", 0.11, 1]],
	flute: [[1, 0, "triangle", 0.3, 1], [2, 0, "triangle", 0.05, 1], [1, 0.05, "noise", 0.03, 0]],
	bell: [[1, 1.5, "triangle", 0.3, 0], [2.76, 0.7, "triangle", 0.1, 0], [5.4, 0.25, "triangle", 0.05, 0]],
	marimba: [[1, 0.42, "triangle", 0.42, 0], [4, 0.1, "triangle", 0.16, 0]],
	harp: [[1, 0.6, "sawtooth", 0.22, 0], [2, 0.35, "triangle", 0.1, 0]],
	brass: [[1, 0, "sawtooth", 0.09, 1], [1.007, 0, "sawtooth", 0.08, 1], [0.5, 0, "square", 0.035, 1]],
	organ: [[1, 0, "triangle", 0.18, 1], [2, 0, "triangle", 0.1, 1], [3, 0, "triangle", 0.07, 1], [0.5, 0, "triangle", 0.12, 1]],
	reed: [[1, 0, "square", 0.06, 1], [1.004, 0, "sawtooth", 0.07, 1], [2, 0, "triangle", 0.06, 1]],
};
// Bass figures: [sixteenth, step above the chord's key note, length]; "n" leads to the next chord.
const BASS = {
	bounce: [[0, 0, 3], [4, 4, 2], [6, 0, 2], [8, 0, 3], [11, 7, 1.5], [14, "n", 2]],
	pump: [0, 2, 4, 6, 8, 10, 12, 14].map((q) => [q, q === 14 ? "n" : q % 8 === 6 ? 7 : 0, 1.7]),
	long: [[0, 0, 7.5], [8, 4, 7.5]],
	walk: [[0, 0, 3.4], [4, 2, 3.4], [8, 4, 3.4], [12, "n", 3.4]],
	march: [[0, 0, 2.5], [4, 4, 2.5], [8, 0, 2.5], [12, 4, 2.5]],
	gallop: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15].map((q) => [q, q > 13 ? "n" : 0, 0.9]),
	drone: [[0, "d", 15.5], [6, "d", 1.5], [10, "d", 1.5]],
};

// Turns a song into a list of notes for every sixteenth. at counts from that sixteenth.
function compose(song, shift = 0) {
	const s16 = 60 / song.bpm / 4, scale = SCALES[song.scale], steps = Array.from({ length: BARS * 16 }, () => []), loud = song.vol || 1;
	const hz = (deg, oct = 0) => 440 * Math.pow(2, (song.key + shift - 69 + oct * 12 + scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7)) / 12);
	const degree = (c) => ("xyz".includes(c) ? -1 - "xyz".indexOf(c) : parseInt(c, 16));
	const add = (i, f0, f1, sec, type, vol, hold = 0) => {
		const swing = song.swing && i % 4 === 2 ? song.swing * 4 * s16 : 0;
		if (steps[i]) steps[i].push([f0, f1, sec, type, vol * loud, swing, hold]);
	};
	const play = (name, i, f, len, vol) => { for (const [m, sec, wave, v, hold] of PLAY[name]) if (f * m < 6500) add(i, wave === "noise" ? 3000 : f * m, wave === "noise" ? 0 : f * m, sec || len * s16, wave, v * vol, hold); };
	const leads = song.leads.split(" "), drums = song.drums.split(" ");
	FORM.forEach((F, k) => {
		const [chordText, text, tail] = song[F.part], chords = chordText.split(" ").map((c) => c - 1), bars = text.split(" "), side = F.part === "A" ? 0 : 1;
		const lead = leads[F.swap ? 1 - side : side], D = DRUMS[drums[side]];
		if (F.tail) bars[3] = tail;
		for (let b = 0; b < 4; b++) {
			const i0 = (k * 4 + b) * 16, ch = chords[b], fill = b === 3 && k % 2 === 1;
			for (let e = 0; e < 8; e++) {
				const c = bars[b][e];
				if (c === "-" || c === ".") continue;
				let len = 1;
				while (e + len < 8 && bars[b][e + len] === "-") len++;
				const i = i0 + e * 2, d = degree(c), L = len * 2 * 0.94;
				play(lead, i, hz(d), L, F.quiet ? 0.8 : 1);
				if (F.high) play(leads[1 - side], i, hz(d, 1), L, 0.35);
				if (F.second) { let u = d - 2; while (![0, 2, 4].includes((((u - ch) % 7) + 7) % 7)) u--; play(leads[1 - side], i, hz(u), L, 0.45); }
				if (F.echo) play(lead, i + 3, hz(d), L * 0.7, 0.25);
			}
			const tones = [ch, ch + 2, ch + 4].map((d) => (d > 5 ? d - 7 : d)), pick = song.bpm > 120 ? 2 : 1;
			if (song.chords === "arp" || F.arp) for (let q = 0; q < 16; q += pick) { const f = hz(tones[[0, 1, 2, 1][(q / pick) % 4]], 1); add(i0 + q, f, f, 0.22, "triangle", 0.09); }
			if (song.chords === "stab" && !F.quiet) for (const q of [2, 6, 10, 14]) for (const d of tones) add(i0 + q, hz(d), hz(d), 0.15, "square", 0.035);
			if (song.chords === "pad" || F.quiet) for (const d of tones) add(i0, hz(d), hz(d), 15.5 * s16, "triangle", 0.06, 1);
			const next = chords[(b + 1) % 4], low = (d) => hz(d > 4 ? d - 7 : d, -1);
			for (const [q, d, len] of F.quiet ? BASS.long : BASS[song.bass]) {
				const f = low(d === "n" ? (next > ch ? next - 1 : next + 1) : d === "d" ? 0 : ch + d);
				add(i0 + q, f, f, len * s16, "triangle", 0.21, 1); add(i0 + q, f, f, Math.min(0.12, len * s16), "square", 0.045);
			}
			for (let q = 0; q < 16; q++) {
				if (F.quiet && !(b === 3 && q > 7)) continue;
				if ((fill || F.quiet) && q > 11) { add(i0 + q, 1500, 0, 0.09, "noise", 0.1 + (q - 12) * 0.03); add(i0 + q, 420 - (q - 12) * 70, 120, 0.1, "triangle", 0.2); continue; }
				if (D.k[q] === "x") add(i0 + q, 190, 48, 0.17, "triangle", 0.42);
				if (D.s[q] === "x") { const v = drums[side] === "march" && q % 4 ? 0.5 : 1; add(i0 + q, 1600, 0, 0.14, "noise", 0.2 * v); add(i0 + q, 330, 170, 0.09, "triangle", 0.14 * v); }
				if (D.h[q] === "x") add(i0 + q, 7000, 0, 0.045, "noise", q % 4 ? 0.045 : 0.075);
				if (D.o[q] === "x") add(i0 + q, 6000, 0, 0.2, "noise", 0.07);
			}
			if (b === 0 && k && !F.quiet && k % 2 === 0) add(i0, 4500, 0, 0.9, "noise", 0.1);
		}
	});
	return { steps, s16, seconds: steps.length * s16 };
}
// Which song belongs to a level: the two songs of a world take turns. When a song comes
// back after two levels it starts at another part.
function songFor(n, fight) {
	const w = worldOf(n);
	if (w > 29) return songFor4(n, fight);
	if (fight && w > 19) return { id: "boss" + n, song: n === 300 ? RUDI_SONG : BOSS_SONG_3, shift: n === 300 ? 0 : [0, 3, -1, 2, 5, 1, 4, -2, 6, 0][w - 20], from: 0 };
	if (fight && w > 9) return { id: "boss" + n, song: n === 200 ? ZORNAK_SONG : BOSS_SONG_2, shift: n === 200 ? 0 : [0, 3, 5, 1, -1, 4, 2, 6, -2, 0][w - 10], from: 0 };
	if (fight) return { id: "boss" + n, song: n === 100 ? GRUDO_SONG : BOSS_SONG, shift: n === 100 ? 0 : [0, 3, -2, 1, 5, 2, -1, 4, 3][w], from: 0 };
	const turn = ((n - 1) % 10) >> 1;
	return { id: "w" + n, song: SONGS[w][(n - 1) % 2], shift: [0, 2, -1, 1, 3][turn], from: [0, 8, 0, 8, 0][turn] };
}
