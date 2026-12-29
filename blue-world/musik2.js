"use strict";
// Blue World, part 2: songs for worlds 11 to 20, for their bosses and for Zornak.
// The notation is explained in musik.js.

Object.assign(PLAY, {
	pizz: [[1, 0.2, "sawtooth", 0.26, 0], [2, 0.1, "square", 0.05, 0]],
	choir: [[1, 0, "triangle", 0.2, 1], [1.006, 0, "triangle", 0.14, 1], [2.01, 0, "triangle", 0.06, 1], [1.5, 0, "triangle", 0.04, 1]],
	cembalo: [[1, 0.5, "sawtooth", 0.17, 0], [2, 0.4, "square", 0.06, 0], [4, 0.2, "triangle", 0.05, 0]],
});
Object.assign(DRUMS, {
	hop: { k: "x..x......x..x..", s: "....x..x....x...", h: "x.x.x.x.x.x.x.x.", o: "..............x." },
	drip: { k: "x...............", s: "..........x.....", h: "x..x..x...x..x..", o: "................" },
	temple: { k: "x..x..x...x.x...", s: ".....x.....x...x", h: "x...x...x...x...", o: "................" },
	knight: { k: "x...x...x...x...", s: "..xx..x...xx..xx", h: "x.......x.......", o: "................" },
});
SONGS.push(
	[ // Hasenhügel
		{ vol: 1.14, bpm: 148, key: 69, scale: "major", drums: "hop drive", leads: "pizz chip", chords: "stab", bass: "bounce",
			A: ["1 4 5 1", "4.7.4.2. 5.3.5.7. 6.4.6.8. 7---4---", "9-7-4-7-"], B: ["6 4 2 5", "7-9-7-5- 7-5-3-5- 8-5-3-5- 8---6---", "8-6-4---"] },
		{ vol: 0.94, bpm: 104, key: 65, scale: "lydian", drums: "light hop", leads: "flute pizz", chords: "arp", bass: "walk",
			A: ["1 2 5 1", "4--57-4- 5--68-5- 6-8-6-4- 4---2---", "7---9---"], B: ["3 6 2 5", "9---6-4- 7---5-2- 8-5-3-5- 6---4---", "8---b---"] },
	], [ // Tropfsteinhöhlen
		{ vol: 1.02, bpm: 84, key: 64, scale: "minor", drums: "drip half", leads: "bell choir", chords: "arp", bass: "long",
			A: ["1 6 3 7", "7...4... 5...7.9. 6...4.2. 3---1---", "8---6---"], B: ["4 1 6 5", "a---7--- 9---7-4- 7-5-2-5- 4---6---", "8---4---"] },
		{ vol: 1.19, bpm: 124, key: 60, scale: "dorian", drums: "mine pop", leads: "marimba harp", chords: "none", bass: "pump",
			A: ["1 4 1 7", "0.2.4.7. 5.7.5.3. 4.2.0.2. 3-1---..", "6.8.6.3."], B: ["3 4 7 1", "9.6.4.6. 7.5.3.5. 8.6.3.1. 2---4---", "7-------"] },
	], [ // Dschungeltempel
		{ vol: 1.14, bpm: 118, key: 62, scale: "dorian", drums: "temple beach", leads: "marimba reed", chords: "none", bass: "walk",
			A: ["1 1 4 7", "4-424-7- 4-424-2- 5-353-7- 6-3-1---", "8-6-3---"], B: ["4 1 7 1", "a-7-5-7- 9---7-4- 8-6-8-a- 9-7-4---", "7---b---"] },
		{ vol: 0.97, bpm: 92, key: 67, scale: "desert", drums: "temple half", leads: "choir marimba", chords: "arp", bass: "drone",
			A: ["1 2 1 7", "7---4--- 5---8--- 7-4-2-4- 3---1---", "6-3-1---"], B: ["2 4 1 1", "8-5-3-5- 7---a--- 9-7-4-2- 4-------", "7-------"] },
	], [ // Versunkene Stadt
		{ vol: 0.95, bpm: 88, key: 66, scale: "major", drums: "half light", leads: "harp flute", chords: "arp", bass: "long",
			A: ["1 3 4 5", "4-7-9-7- 6-9-6-4- 5-7-a-7- 8---6---", "8---b---"], B: ["6 3 4 1", "9---7-5- 6---4-2- 3-5-7-5- 4---2---", "7---4---"] },
		{ vol: 1.02, bpm: 132, key: 64, scale: "minor", drums: "pop hop", leads: "chip bell", chords: "stab", bass: "bounce",
			A: ["1 3 7 4", "7-4-7-9- 9-6-4-6- 8-6-8-a- 7---5---", "a-7-5---"], B: ["6 7 1 5", "9-7-5-7- a-8-6-8- b-9-7-9- 8---6---", "8-6-4---"] },
	], [ // Geisterburg
		{ vol: 1.11, bpm: 96, key: 62, scale: "harmonic", drums: "slow knight", leads: "cembalo organ", chords: "none", bass: "march",
			A: ["1 5 1 4", "0-2-4-7- 6-4-1-4- 7-4-2-4- 5---3---", "7-5-3-5-"], B: ["6 4 5 1", "9---7-5- 7---5-3- 6-8-6-4- 7-------", "7---4---"] },
		{ vol: 1.00, bpm: 140, key: 60, scale: "harmonic", drums: "drive pop", leads: "organ cembalo", chords: "stab", bass: "pump",
			A: ["1 6 2 5", "7-9-7-4- 7-5-2-5- 8-5-3-5- 6---4---", "8-6-4-6-"], B: ["1 4 6 5", "b-9-7-9- a-7-5-7- 9-7-5-2- 4---6---", "8---b---"] },
	], [ // Pilzgrotten
		{ vol: 1.19, bpm: 110, key: 68, scale: "lydian", drums: "hop light", leads: "bell pizz", chords: "stab", bass: "bounce", swing: 0.14,
			A: ["1 2 1 5", "4.7.9.7. 8.5.3.5. 7.4.2.4. 6---1---", "8---6---"], B: ["6 2 3 1", "7-5-9-5- 8-5-a-5- 9-6-4-6- 7---4---", "7-9-b---"] },
		{ vol: 1.18, bpm: 150, key: 63, scale: "major", drums: "pop drive", leads: "pizz marimba", chords: "arp", bass: "pump",
			A: ["1 6 4 5", "7.7.9.7. 5.5.7.5. 3.5.7.a. 8---6---", "b-8-6-4-"], B: ["4 5 6 1", "a-7-5-3- 8-6-4-1- 9-7-5-2- 4---7---", "9---7---"] },
	], [ // Sonnentempel
		{ vol: 0.98, bpm: 108, key: 65, scale: "desert", drums: "desert temple", leads: "reed choir", chords: "none", bass: "drone",
			A: ["1 2 7 1", "4-5-4-2- 3-5-8-5- 6-3-1-3- 2---0---", "4---7---"], B: ["4 2 7 1", "a---7-5- 8---5-3- 6-8-a-8- 9-7-4---", "7---b---"] },
		{ vol: 1.31, bpm: 136, key: 62, scale: "desert", drums: "drive desert", leads: "brass harp", chords: "stab", bass: "gallop",
			A: ["1 1 2 7", "7-747-9- 7-4-2--- 8-585-a- 8-6-3---", "6---8---"], B: ["4 1 2 1", "7-a-7-5- 9-7-4-2- 8-5-3-1- 0---4---", "7-------"] },
	], [ // Himmelsschloss
		{ vol: 0.96, bpm: 128, key: 67, scale: "major", drums: "knight pop", leads: "brass flute", chords: "arp", bass: "march",
			A: ["1 4 1 5", "4---7-9- a---7-5- 9-7-4-7- 8---6---", "6-8-b---"], B: ["6 3 4 5", "9-7-5-7- 9-6-4-6- a-7-5-3- 4---8---", "b---8---"] },
		{ vol: 0.94, bpm: 80, key: 72, scale: "lydian", drums: "none light", leads: "choir harp", chords: "pad", bass: "long",
			A: ["1 2 6 5", "4---7--- 5---8--- 7---5-2- 4---1---", "6---4---"], B: ["4 5 3 1", "5-7-5-3- 6-8-6-4- 6---4-2- 0---4---", "7-------"] },
	], [ // Drachenburg
		{ vol: 0.94, bpm: 144, key: 61, scale: "minor", drums: "knight battle", leads: "brass organ", chords: "pad", bass: "gallop",
			A: ["1 7 6 5", "4-7-7-9- 8-6-3-6- 7-5-2-5- 6---8---", "4-6-8-b-"], B: ["1 3 4 5", "b---9-7- 9---6-4- a---7-5- 8-6-4---", "8---b---"] },
		{ vol: 1.38, bpm: 100, key: 59, scale: "harmonic", drums: "knight slow", leads: "cembalo brass", chords: "none", bass: "march",
			A: ["1 4 5 1", "0---2-4- 5---7-5- 6-4-1-4- 7---4---", "7---9---"], B: ["6 4 1 5", "7-5-7-9- a-7-5-7- 9-7-4-2- 4---6---", "8-6-4---"] },
	], [ // Dämonenpalast
		{ vol: 1.00, bpm: 156, key: 62, scale: "harmonic", drums: "battle drive", leads: "organ cembalo", chords: "stab", bass: "pump",
			A: ["1 2 5 1", "7-4-7-9- 8-5-3-5- 6-8-b-8- 9---7---", "b-9-7-4-"], B: ["4 1 6 5", "a-7-a-7- 9-7-4-7- 9-5-7-5- 8---6---", "8-b-8---"] },
		{ vol: 0.96, bpm: 112, key: 60, scale: "minor", drums: "knight march", leads: "choir brass", chords: "pad", bass: "march",
			A: ["1 6 4 5", "7---4-2- 5---7-9- a---7-5- 8---6---", "6-4-1---"], B: ["6 7 1 1", "9-7-5-7- a-8-6-8- b---9-7- 4---7---", "7-------"] },
	],
);
const BOSS_SONG_2 = { vol: 1.30, bpm: 166, key: 61, scale: "harmonic", drums: "battle knight", leads: "brass cembalo", chords: "stab", bass: "gallop",
	A: ["1 4 1 5", "7.4.7.9. a.7.5.3. 7-9-7-4- 8.6.4.6.", "8.b.8.6."], B: ["6 4 2 5", "9-7-5-7- a-7-5-7- 8-5-3-5- 6---8---", "b-8-6---"] };
const ZORNAK_SONG = { vol: 0.83, bpm: 176, key: 59, scale: "harmonic", drums: "battle battle", leads: "organ choir", chords: "pad", bass: "gallop",
	A: ["1 2 6 5", "7-9-b-9- a-8-5-8- 9-7-5-2- 4-6-8---", "b---8---"], B: ["4 5 1 1", "a---7-5- b---8-6- 9-b-9-7- 4-2-0---", "7---b---"] };
