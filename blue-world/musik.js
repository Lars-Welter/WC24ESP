"use strict";
// Blue World: the music. One song for each world, one for the bosses, one for Flamm Grudo.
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
const SONGS = [
	{ bpm: 132, key: 67, scale: "major", drums: "pop", lead: "square", chords: "stab",
		A: ["1 5 6 4", "4-2-0-24 6-4-1-46 7-5-2-57 5-3-543-", "5-4-3-1-"], B: ["4 5 3 6", "7-5-7-87 8-6-8-98 9-6-4-67 7---5-..", "7-9-7-5-"] },
	{ bpm: 118, key: 69, scale: "dorian", drums: "light", lead: "triangle", chords: "arp",
		A: ["1 4 1 7", "0-247-4- 5-375-3- 4-2-4-7- 6---3-1-", "8-6-3-6-"], B: ["3 4 1 5", "9-6-4-6- 7-5-3-57 4---2-4- 6-4-1---", "8---6---"] },
	{ bpm: 114, key: 67, scale: "major", drums: "beach", lead: "square", chords: "stab", swing: 0.14,
		A: ["1 4 5 1", "4.42.4-5 7.75.3-5 6.64.1-4 4.20.2--", "2.10---."], B: ["6 2 5 1", "7-57-97- 8-58-5-3 6-46-86- 7---4-2-", "7---7.7."] },
	{ bpm: 96, key: 64, scale: "harmonic", drums: "slow", lead: "triangle", chords: "arp",
		A: ["1 6 4 5", "4---2-1- 2---0-y- 3---5-3- 4-x-1---", "6-4-1-x-"], B: ["4 1 6 5", "7-5-3--- 4-2-0--- 5-7-2-0- 1---x---", "4---6---"] },
	{ bpm: 110, key: 65, scale: "lydian", drums: "light", lead: "triangle", chords: "arp",
		A: ["1 2 1 2", "4--78-7- 8--53-5- 7--42-4- 5---3-1-", "5---8---"], B: ["6 5 3 2", "9-7-5-7- 8-6-4-6- 6-4-2-4- 5-3-1---", "3-5-8---"] },
	{ bpm: 126, key: 62, scale: "major", drums: "pop", lead: "square", chords: "arp",
		A: ["4 5 3 6", "5-7-9-7- 8-6-4--- 6-4-9-6- 7-5-2---", "7-5-7-9-"], B: ["4 5 1 1", "7--5--3- 8--6--4- 9--7--4- 7-------", "4-7-9-7-"] },
	{ bpm: 104, key: 64, scale: "desert", drums: "desert", lead: "sawtooth", chords: "stab",
		A: ["1 2 1 7", "0-1-2-4- 5-3-1-3- 4-3-2-0- 1---x---", "3-1-x-1-"], B: ["4 1 2 1", "7-5-3-5- 4---2--- 5-3-1-2- 0-------", "0---7---"] },
	{ bpm: 122, key: 60, scale: "minor", drums: "mine", lead: "square", chords: "stab",
		A: ["1 1 6 7", "0.002.0. 4.442.0. 5.557.5. 6.663.1-", "6.668.6-"], B: ["4 1 4 5", "7-5-3-5- 4-2-0-2- 3-5-7-8- 6---4---", "8---6---"] },
	{ bpm: 138, key: 66, scale: "minor", drums: "drive", lead: "sawtooth", chords: "pad",
		A: ["1 6 3 7", "7-747-47 7-575-7- 9-6-4-6- 8-6-3---", "8---a---"], B: ["4 6 7 1", "a-7-5-7- 9-7-5--- 8-6-8-a- b---9-7-", "7-------"] },
	{ bpm: 140, key: 60, scale: "harmonic", drums: "drive", lead: "sawtooth", chords: "pad",
		A: ["1 6 4 5", "7---4-7- 9---7-5- a---7-5- 8---6-4-", "b-a-8-6-"], B: ["6 4 1 5", "9-7-5-7- a-7-5-3- b-9-7-4- 8-6-8---", "6-8-b---"] },
];
const BOSS_SONG = { bpm: 154, key: 64, scale: "minor", drums: "battle", lead: "sawtooth", chords: "pad",
	A: ["1 1 6 7", "0.0240.4 7.4.2.0. 5.5795.7 8.6.3.6.", "8.a.8.6."], B: ["4 1 6 5", "7-a-7-5- 4-7-4-2- 5-7-9-7- 6-4-1---", "8-6-4---"] };
const GRUDO_SONG = { bpm: 162, key: 62, scale: "harmonic", drums: "battle", lead: "sawtooth", chords: "pad",
	A: ["1 6 1 5", "7-6-7-4- 9-7-5--- 7-9-b-9- 8-6-4-6-", "8---b---"], B: ["4 1 5 1", "a---9-8- 7---4--- 8---6-4- 7-4-2-0-", "7---b---"] };

// 32 bars: the parts return with other instruments, and one stretch is quiet.
const FORM = [
	{ part: "A" }, { part: "A", tail: 1, echo: 1 }, { part: "B", echo: 1 }, { part: "B", tail: 1, high: 1 },
	{ part: "A", second: 1, arp: 1 }, { part: "A", tail: 1, second: 1, arp: 1 }, { part: "B", quiet: 1, arp: 1 }, { part: "B", tail: 1, second: 1, echo: 1 },
];
const BARS = FORM.length * 4;

// Turns a song into a list of notes for every sixteenth. at counts from that sixteenth.
function compose(song, shift = 0) {
	const s16 = 60 / song.bpm / 4, scale = SCALES[song.scale], steps = Array.from({ length: BARS * 16 }, () => []);
	const hz = (deg, oct = 0) => 440 * Math.pow(2, (song.key + shift - 69 + oct * 12 + scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7)) / 12);
	const degree = (c) => ("xyz".includes(c) ? -1 - "xyz".indexOf(c) : parseInt(c, 16));
	const add = (i, f0, f1, len, type, vol, hold = 0, late = 0) => {
		const swing = song.swing && i % 4 === 2 ? song.swing * 4 * s16 : 0;
		if (steps[i]) steps[i].push([f0, f1, len * s16, type, vol, swing + late, hold]);
	};
	const leadVol = { square: 0.1, triangle: 0.24, sawtooth: 0.11 }[song.lead], D = DRUMS[song.drums];
	FORM.forEach((F, k) => {
		const [chordText, text, tail] = song[F.part], chords = chordText.split(" ").map((c) => c - 1), bars = text.split(" ");
		if (F.tail) bars[3] = tail;
		for (let b = 0; b < 4; b++) {
			const i0 = (k * 4 + b) * 16, ch = chords[b], fill = b === 3;
			// melody, a second voice on the chord note below and an echo
			for (let e = 0; e < 8; e++) {
				const c = bars[b][e];
				if (c === "-" || c === ".") continue;
				let len = 1;
				while (e + len < 8 && bars[b][e + len] === "-") len++;
				const i = i0 + e * 2, d = degree(c), L = len * 2 * 0.94, v = leadVol * (F.quiet ? 0.7 : 1);
				add(i, hz(d, F.high ? 1 : 0), hz(d, F.high ? 1 : 0), L, F.quiet ? "triangle" : song.lead, F.quiet ? 0.18 : F.high ? v * 0.8 : v, 1);
				add(i, hz(d) * 1.004, hz(d) * 1.004, L, "triangle", v * 0.55, 1);
				if (F.second) { let u = d - 2; while (![0, 2, 4].includes((((u - ch) % 7) + 7) % 7)) u--; add(i, hz(u), hz(u), L, "triangle", 0.1, 1); }
				if (F.echo) add(i + 3, hz(d), hz(d), L * 0.7, "triangle", 0.05, 1);
			}
			// chords
			const tones = [ch, ch + 2, ch + 4].map((d) => (d > 5 ? d - 7 : d));
			const pick = song.bpm > 130 ? 2 : 1;
			if (song.chords === "arp" || F.arp) for (let q = 0; q < 16; q += pick) { const f = hz(tones[[0, 1, 2, 1][(q / pick) % 4]], 1); add(i0 + q, f, f, 1.6, "triangle", 0.07); }
			if (song.chords === "stab" && !F.quiet) for (const q of [2, 6, 10, 14]) for (const d of tones) add(i0 + q, hz(d), hz(d), 1.3, "square", 0.03);
			if (song.chords === "pad" || F.quiet) for (const d of tones) add(i0, hz(d), hz(d), 15.5, "triangle", 0.055, 1);
			// bass: key note, fifth and octave, with a step towards the next chord
			const next = chords[(b + 1) % 4], low = (d) => hz(d > 4 ? d - 7 : d, -1), walk = next > ch ? next - 1 : next + 1;
			const line = F.quiet ? [[0, ch, 8], [8, ch + 4, 8]] : song.chords === "pad" ? [0, 2, 4, 6, 8, 10, 12, 14].map((q) => [q, q === 14 ? walk : q % 8 === 6 ? ch + 7 : ch, 1.8]) : [[0, ch, 3], [4, ch + 4, 2], [6, ch, 2], [8, ch, 3], [11, ch + 7, 1.5], [14, walk, 2]];
			for (const [q, d, len] of line) { add(i0 + q, low(d), low(d), len, "triangle", 0.2, 1); add(i0 + q, low(d), low(d), len * 0.6, "square", 0.035); }
			// drums, with a fill before each new part
			for (let q = 0; q < 16; q++) {
				if (F.quiet && !(fill && q > 7)) { if (q % 4 === 0) add(i0 + q, 7000, 0, 0.5, "noise", 0.05); continue; }
				if (fill && q > 11) { add(i0 + q, 1500, 0, 0.9, "noise", 0.1 + (q - 12) * 0.03); add(i0 + q, 420 - (q - 12) * 70, 120, 0.9, "triangle", 0.2); continue; }
				if (D.k[q] === "x") add(i0 + q, 190, 48, 1.5, "triangle", 0.42);
				if (D.s[q] === "x") { add(i0 + q, 1600, 0, 1.3, "noise", 0.2); add(i0 + q, 330, 170, 0.8, "triangle", 0.14); }
				if (D.h[q] === "x") add(i0 + q, 7000, 0, 0.4, "noise", q % 4 ? 0.045 : 0.075);
				if (D.o[q] === "x") add(i0 + q, 6000, 0, 1.8, "noise", 0.07);
			}
			if (b === 0 && !F.quiet) add(i0, 4500, 0, 9, "noise", 0.1);
		}
	});
	return { steps, s16, seconds: steps.length * s16 };
}
// Which song belongs to a level. Neighbouring levels differ in key and starting point.
function songFor(n, fight) {
	const w = worldOf(n);
	if (fight) return { id: "boss" + n, song: n === 100 ? GRUDO_SONG : BOSS_SONG, shift: n === 100 ? 0 : [0, 3, -2, 1, 5, 2, -1, 4, 3][w], from: 0 };
	return { id: "w" + n, song: SONGS[w], shift: [0, 2, -1, 3, 1][n % 5], from: ((n - 1) % 4) * 8 };
}
