"use strict";
// Blue World, part 3: songs for worlds 21 to 30, for their bosses and for Rudi 3000.
// The notation is explained in musik.js.

Object.assign(PLAY, {
	synth: [[1, 0, "square", 0.07, 1], [1.008, 0, "square", 0.05, 1], [2, 0.12, "sawtooth", 0.05, 0]],
	theremin: [[1, 0, "triangle", 0.28, 1], [1.012, 0, "triangle", 0.1, 1], [3, 0, "triangle", 0.025, 1]],
	acid: [[1, 0.22, "sawtooth", 0.2, 0], [0.5, 0.18, "square", 0.08, 0]],
	glass: [[2, 1.1, "triangle", 0.18, 0], [5.02, 0.5, "triangle", 0.05, 0], [1, 0.5, "triangle", 0.14, 0]],
});
Object.assign(DRUMS, {
	orbit: { k: "x.......x..x....", s: "....x.......x...", h: "..x...x...x...x.", o: "..............x." },
	robot: { k: "x..xx...x..xx...", s: "....x..x....x.x.", h: "xxxxxxxxxxxxxxxx", o: "................" },
	disco: { k: "x...x...x...x...", s: "....x.......x...", h: "x...x...x...x...", o: "..x...x...x...x." },
	sleepy: { k: "x.........x.....", s: "........x.......", h: "x.....x.....x...", o: "................" },
});
SONGS.push(
	[ // Mondwiesen
		{ vol: 0.92, bpm: 92, key: 67, scale: "lydian", drums: "orbit light", leads: "theremin glass", chords: "arp", bass: "long",
			A: ["1 2 1 5", "4---7--- 8---5--- 9-7-4-2- 4---1---", "8---6---"], B: ["6 2 3 1", "9---c--- a---8-5- 9-6-4-6- 7-------", "7---9---"] },
		{ vol: 1.10, bpm: 126, key: 64, scale: "major", drums: "orbit pop", leads: "synth bell", chords: "stab", bass: "bounce",
			A: ["1 6 4 5", "4.7.9.7. 5-7-9-7- 7.a.7.5. 8---6---", "8-6-b---"], B: ["4 5 3 6", "a-7-5-7- b-8-6-8- 9-6-4-6- 7---5---", "9---7---"] },
	], [ // Käsemond
		{ vol: 1.29, bpm: 134, key: 65, scale: "major", drums: "hop light", leads: "pizz reed", chords: "stab", bass: "walk", swing: 0.14,
			A: ["1 5 1 4", "4.4.7.4. 6.6.8.6. 7.9.7.4. 5---7---", "a---7---"], B: ["2 5 3 6", "8.5.3.5. 8.6.4.6. 9.6.4.2. 5---4---", "9---7---"] },
		{ vol: 0.93, bpm: 100, key: 69, scale: "lydian", drums: "beach hop", leads: "marimba flute", chords: "arp", bass: "bounce",
			A: ["1 2 5 1", "7-4-2-4- 8-5-3-5- 6-8-b-8- 9---7---", "7---4---"], B: ["4 1 2 5", "a---7-5- 9---7-4- 8-a-8-5- 6---4---", "8---6---"] },
	], [ // Rostplanet
		{ vol: 1.24, bpm: 112, key: 60, scale: "dorian", drums: "robot mine", leads: "acid brass", chords: "none", bass: "pump",
			A: ["1 1 4 7", "0.4.7.4. 0.4.8.7. 3.5.7.a. 6-4-1---", "8---6---"], B: ["3 4 7 1", "9-6-4-6- a-7-5-3- 8-6-4-1- 2---4---", "7-------"] },
		{ vol: 1.27, bpm: 138, key: 57, scale: "minor", drums: "drive robot", leads: "brass acid", chords: "stab", bass: "gallop",
			A: ["1 7 6 5", "7-7-9-b- 8-6-8-a- 7-5-7-9- 8---6---", "6-8-b---"], B: ["1 3 4 5", "b-9-7-4- 9-6-4-2- a-7-5-7- 8-6-4---", "b---8---"] },
	], [ // Ringstadt
		{ vol: 1.14, bpm: 120, key: 63, scale: "major", drums: "disco robot", leads: "synth glass", chords: "arp", bass: "pump",
			A: ["1 3 6 4", "7-4-7-9- 9-6-9-b- 9-7-5-7- a---7---", "a---7---"], B: ["6 4 1 5", "9-7-9-c- a-7-a-c- b-9-7-4- 6---8---", "b-------"] },
		{ vol: 0.96, bpm: 96, key: 66, scale: "dorian", drums: "orbit half", leads: "glass choir", chords: "pad", bass: "long",
			A: ["1 4 1 7", "7---b--- a---7-5- 9-7-4-2- 3---1---", "6---8---"], B: ["3 4 6 5", "9---6-4- a---7-5- c-9-7-5- 8---6---", "8---4---"] },
	], [ // Eiskomet
		{ vol: 1.09, bpm: 146, key: 68, scale: "minor", drums: "drive orbit", leads: "bell synth", chords: "arp", bass: "gallop",
			A: ["1 6 3 7", "b-9-7-9- c-9-7-5- b-9-6-4- 8---a---", "8---6---"], B: ["4 5 1 6", "a-7-5-7- b-8-6-8- 9-7-4-7- 9---c---", "9---7---"] },
		{ vol: 0.95, bpm: 88, key: 71, scale: "lydian", drums: "sleepy light", leads: "glass theremin", chords: "arp", bass: "long",
			A: ["1 2 1 6", "7---9--- 8---5--- 7-9-b-9- c---9---", "7-------"], B: ["2 5 3 1", "8-a-c-a- b---8-6- 9---6-4- 7-------", "7---4---"] },
	], [ // Neonplanet
		{ vol: 1.23, bpm: 128, key: 62, scale: "minor", drums: "disco disco", leads: "acid synth", chords: "stab", bass: "pump",
			A: ["1 6 7 1", "7.77.9.7 9.99.c.9 8.88.a.8 b-9-7-4-", "7.77.9.b"], B: ["4 5 6 7", "a-7-a-c- b-8-b-8- 9-7-5-7- 8---6---", "8---6---"] },
		{ vol: 1.08, bpm: 118, key: 65, scale: "dorian", drums: "disco robot", leads: "synth bell", chords: "stab", bass: "bounce",
			A: ["1 4 1 7", "4-7-9-7- 5-7-a-7- 9-7-4-7- 8-6-3---", "6-8-a-8-"], B: ["3 7 4 1", "9---b-9- 8---a-8- a-7-5-3- 4---7---", "b-------"] },
	], [ // Gewitterriese
		{ vol: 0.95, bpm: 108, key: 59, scale: "harmonic", drums: "temple knight", leads: "organ brass", chords: "pad", bass: "march",
			A: ["1 4 5 1", "7---4-2- 5-7-a-7- 8-6-8-b- 9---7---", "9---7---"], B: ["6 4 2 5", "9-7-5-7- a-7-5-3- 8-5-3-5- 6---8---", "b-8-6---"] },
		{ vol: 1.03, bpm: 142, key: 61, scale: "minor", drums: "battle orbit", leads: "synth choir", chords: "stab", bass: "gallop",
			A: ["1 7 1 5", "b-9-7-9- a-8-6-8- b-9-7-4- 6---8---", "8-6-4---"], B: ["6 3 4 5", "c-9-7-9- b-9-6-9- a-7-5-7- 8---b---", "8---6---"] },
	], [ // Traumnebel
		{ vol: 0.95, bpm: 78, key: 70, scale: "major", drums: "sleepy none", leads: "glass flute", chords: "arp", bass: "long",
			A: ["1 5 6 4", "7---4--- 6---8--- 9-7-5-7- a-------", "a---7---"], B: ["4 3 2 1", "c---a-7- b---9-6- a-8-5-8- 7-------", "7-------"] },
		{ vol: 0.98, bpm: 104, key: 67, scale: "lydian", drums: "light sleepy", leads: "harp theremin", chords: "none", bass: "walk",
			A: ["1 2 3 2", "4-7-9-b- 5-8-a-8- 6-9-b-9- a---8---", "8-5-3---"], B: ["6 2 5 1", "9---7-5- 8---a-c- b-8-6-8- 7-------", "7-9-b---"] },
	], [ // Schwarzes Loch
		{ vol: 0.77, bpm: 98, key: 58, scale: "desert", drums: "robot slow", leads: "theremin organ", chords: "none", bass: "drone",
			A: ["1 2 1 7", "4---5-4- 5---8--- 7-5-4-2- 3---1---", "8---6---"], B: ["2 4 2 1", "8---a-8- a-7-5-7- 8-5-3-1- 4-------", "7-------"] },
		{ vol: 0.97, bpm: 140, key: 60, scale: "harmonic", drums: "drive battle", leads: "acid theremin", chords: "stab", bass: "pump",
			A: ["1 2 5 1", "7.4.7.9. 8.5.8.a. b.8.6.8. 9---7---", "9---7---"], B: ["4 6 2 5", "a-c-a-7- 9-c-9-7- 8-a-8-5- 6---8---", "b---8---"] },
	], [ // Rudis Sonnenpalast
		{ vol: 1.19, bpm: 150, key: 64, scale: "major", drums: "knight disco", leads: "brass synth", chords: "stab", bass: "march",
			A: ["1 4 5 1", "4-7-9-b- a-7-a-c- b-8-6-8- 9---7---", "b-8-b---"], B: ["6 4 2 5", "c-9-7-9- a-7-5-7- a-8-5-8- b---8---", "b-------"] },
		{ vol: 1.31, bpm: 122, key: 62, scale: "harmonic", drums: "disco battle", leads: "cembalo acid", chords: "arp", bass: "bounce",
			A: ["1 5 1 4", "7-9-b-9- 8-6-8-b- 9-7-4-7- a---7---", "a---7---"], B: ["6 2 5 1", "9-c-9-7- 8-a-8-5- 6-8-b-8- 7---4---", "9---7---"] },
	],
);
const BOSS_SONG_3 = { vol: 1.23, bpm: 160, key: 60, scale: "minor", drums: "battle disco", leads: "synth brass", chords: "stab", bass: "gallop",
	A: ["1 6 7 5", "7.7.b.9. c.9.7.9. a-8-6-8- b.8.6.8.", "b.d.b.8."], B: ["4 5 6 5", "a-7-5-7- b-8-6-8- c-9-7-9- b---8---", "b-8-6---"] };
const RUDI_SONG = { vol: 0.96, bpm: 170, key: 62, scale: "harmonic", drums: "robot battle", leads: "acid organ", chords: "pad", bass: "pump",
	A: ["1 4 5 1", "7-9-b-9- a-c-a-7- b-8-6-8- 9.7.4.7.", "9---7---"], B: ["6 2 5 1", "c---9-7- a---8-5- b-d-b-8- 7-4-2-0-", "9---7---"] };
