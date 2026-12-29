"use strict";
// Blue World, part 4: songs for worlds 31 to 40, for their bosses and for Kunibert Krake.
// The notation is explained in musik.js.

Object.assign(PLAY, {
	aqua: [[1, 0, "triangle", 0.24, 1], [2.004, 0, "triangle", 0.07, 1], [0.5, 0.2, "triangle", 0.12, 0]],
	sonar: [[2, 0.9, "triangle", 0.2, 0], [2, 0.5, "triangle", 0.06, 0], [3.01, 0.16, "triangle", 0.07, 0]],
	squeeze: [[1, 0, "square", 0.05, 1], [2.006, 0, "square", 0.035, 1], [1.004, 0, "sawtooth", 0.06, 1]],
	drops: [[1, 0.2, "triangle", 0.34, 0], [3, 0.06, "triangle", 0.16, 0]],
});
Object.assign(DRUMS, {
	wave: { k: "x.......x.......", s: "............x...", h: "x..x..x.x..x..x.", o: "......x........." },
	shanty: { k: "x.....x.x.......", s: "....x.......x.x.", h: "x...x...x...x...", o: "..x.......x....." },
	bubble: { k: "x..x....x.......", s: "....x.......x..x", h: "..x.x.x...x.x.x.", o: "................" },
	deep: { k: "x...............", s: "..........x.....", h: "........x.......", o: "................" },
});
SONGS.push(
	[ // Sonnenriff
		{ vol: 1.00, bpm: 112, key: 67, scale: "major", drums: "wave beach", leads: "marimba aqua", chords: "arp", bass: "bounce", swing: 0.12,
			A: ["1 4 5 1", "4-7-9-7- 6-8-b-8- 9-8-6-8- 7---4---", "b---9---"], B: ["6 4 1 5", "9---7-9- a---8-6- 7-9-7-4- 6---5---", "8-9-b---"] },
		{ vol: 1.23, bpm: 126, key: 65, scale: "lydian", drums: "bubble pop", leads: "drops synth", chords: "stab", bass: "bounce",
			A: ["1 2 6 5", "7.7.9.7. 8.8.a.8. 9-7-5-7- 8---6---", "8-9-b---"], B: ["4 5 3 6", "a-8-6-8- b-9-8-6- 9-7-5-7- 9---7---", "7---4---"] },
	], [ // Seegraswald
		{ vol: 1.03, bpm: 90, key: 69, scale: "dorian", drums: "wave none", leads: "aqua harp", chords: "arp", bass: "long",
			A: ["1 4 1 7", "7---9-7- 5---7--- 4-7-9-b- a---8---", "8---6---"], B: ["3 7 4 1", "b---9-7- a---8-6- 9-7-5-3- 4-------", "7-------"] },
		{ vol: 0.99, bpm: 118, key: 64, scale: "major", drums: "bubble hop", leads: "pizz flute", chords: "stab", bass: "walk",
			A: ["1 5 6 3", "4.7.9.7. 8.6.8.b. 9.7.5.7. 9---6---", "6---4---"], B: ["4 1 2 5", "a-7-5-7- 9-7-4-7- 8-5-3-5- 8---b---", "8---6---"] },
	], [ // Quallenbucht
		{ vol: 1.04, bpm: 84, key: 70, scale: "lydian", drums: "deep wave", leads: "glass aqua", chords: "arp", bass: "long",
			A: ["1 2 1 6", "7---b--- c---8--- 9-b-9-7- 5---7---", "7-------"], B: ["4 3 2 5", "a---c-a- b---9--- a-8-5-8- 6---8---", "b-------"] },
		{ vol: 1.17, bpm: 122, key: 62, scale: "minor", drums: "disco bubble", leads: "synth sonar", chords: "stab", bass: "pump",
			A: ["1 6 3 7", "7-9-7-4- 5-7-9-c- b-9-6-9- a---8---", "8---6---"], B: ["6 7 1 5", "c-9-7-9- d-a-8-a- b-9-7-4- 6---8---", "8-6-4---"] },
	], [ // Schiffsfriedhof
		{ vol: 1.29, bpm: 132, key: 62, scale: "dorian", drums: "shanty shanty", leads: "squeeze brass", chords: "stab", bass: "march",
			A: ["1 1 7 1", "7-7-7-9- b---7--- a-a-a-8- 6---3---", "b-9-7---"], B: ["3 7 1 5", "9-9-b-9- 8-6-3-6- 7-7-9-7- 6-4-1---", "4---7---"] },
		{ vol: 0.91, bpm: 88, key: 60, scale: "harmonic", drums: "deep mine", leads: "organ squeeze", chords: "pad", bass: "long",
			A: ["1 4 5 1", "7---4--- a---7--- 8-6-4-6- 7---9---", "7-------"], B: ["6 4 2 5", "9---7-5- a---7--- 8-5-3-5- 6---8---", "b---8---"] },
	], [ // Perlental
		{ vol: 1.32, bpm: 98, key: 69, scale: "major", drums: "light wave", leads: "cembalo glass", chords: "arp", bass: "walk",
			A: ["1 5 6 3", "9-7-4-7- 8-6-3-6- 9-7-5-7- 6---9---", "9---7---"], B: ["4 1 2 5", "a-c-a-7- 9-b-9-7- 8-a-8-5- 6---8---", "8-9-b---"] },
		{ vol: 1.18, bpm: 116, key: 66, scale: "lydian", drums: "hop light", leads: "bell harp", chords: "stab", bass: "bounce", swing: 0.14,
			A: ["1 2 5 1", "b.9.7.9. c.a.8.a. b.8.6.8. 9---7---", "7---b---"], B: ["6 2 4 5", "9---7-5- 8---5-3- 7-a-c-a- b---8---", "b-------"] },
	], [ // Blubberberge
		{ vol: 1.28, bpm: 136, key: 57, scale: "minor", drums: "bubble drive", leads: "drops acid", chords: "stab", bass: "pump",
			A: ["1 7 6 7", "7.7.9.7. a.8.6.8. 9.7.5.7. 8---a---", "a-8-6---"], B: ["4 1 5 6", "a-c-a-7- b-9-7-9- 8-b-8-6- 9---7---", "b---8---"] },
		{ vol: 1.03, bpm: 104, key: 61, scale: "desert", drums: "desert mine", leads: "reed drops", chords: "none", bass: "drone",
			A: ["1 2 1 7", "7---8-7- 8-a-8--- 7-6-4-2- 3---1---", "8---6---"], B: ["4 2 7 1", "a-8-7-5- 8---5-3- 6-8-6-3- 4-------", "7-------"] },
	], [ // Eismeer
		{ vol: 0.98, bpm: 94, key: 71, scale: "lydian", drums: "light deep", leads: "bell choir", chords: "arp", bass: "long",
			A: ["1 2 6 5", "7-9-b-9- 8-a-c-a- 9---7--- 8---6---", "8---b---"], B: ["4 5 3 1", "a---c--- b---9-8- 9-7-5-7- 7-------", "7---4---"] },
		{ vol: 1.25, bpm: 144, key: 64, scale: "major", drums: "march drive", leads: "brass sonar", chords: "stab", bass: "gallop",
			A: ["1 1 4 5", "4-4-7-7- 9-9-7--- a-a-7-5- 6---8---", "8-9-b---"], B: ["6 3 4 5", "9-7-5-7- 9-6-4-6- a-7-5-3- 4---6---", "b---8---"] },
	], [ // Unterstadt
		{ vol: 1.18, bpm: 120, key: 63, scale: "dorian", drums: "disco robot", leads: "synth sonar", chords: "stab", bass: "pump",
			A: ["1 4 7 1", "7.9.b.9. a.7.5.7. 8.6.8.a. 9---7---", "b---9---"], B: ["3 6 4 5", "9-b-9-6- c-9-7-9- a-7-a-c- b---8---", "8---6---"] },
		{ vol: 0.94, bpm: 92, key: 65, scale: "minor", drums: "half bubble", leads: "aqua synth", chords: "pad", bass: "walk",
			A: ["1 6 4 5", "7---b-9- 9---7-5- a---7-5- 8---4---", "8---6---"], B: ["3 7 1 6", "9-b-d-b- a-8-6-8- 9-7-4-7- 5---7---", "b---9---"] },
	], [ // Tiefseegraben
		{ vol: 0.87, bpm: 76, key: 57, scale: "harmonic", drums: "deep none", leads: "sonar theremin", chords: "pad", bass: "drone",
			A: ["1 1 4 5", "b------- 7---9--- a-----7- 8-------", "8---6---"], B: ["6 4 2 1", "9---7--- a---c--- 8---5--- 7-------", "4-------"] },
		{ vol: 1.32, bpm: 130, key: 59, scale: "minor", drums: "mine battle", leads: "acid sonar", chords: "stab", bass: "gallop",
			A: ["1 7 1 6", "7.4.7.9. 8.6.8.a. b.9.7.4. 9---5---", "9---7---"], B: ["4 5 6 7", "a-7-a-c- b-8-b-d- c-9-7-9- a---8---", "a-8-6---"] },
	], [ // Krakenburg
		{ vol: 1.26, bpm: 138, key: 62, scale: "harmonic", drums: "knight shanty", leads: "brass squeeze", chords: "stab", bass: "march",
			A: ["1 5 1 4", "7-7-9-b- 8-6-4-6- 7-9-b-9- a---7---", "a---c---"], B: ["6 4 2 5", "9-c-9-7- a-c-a-7- 8-a-8-5- 6---8---", "b-8-6---"] },
		{ vol: 0.81, bpm: 108, key: 60, scale: "harmonic", drums: "temple half", leads: "organ aqua", chords: "pad", bass: "long",
			A: ["1 4 5 1", "b---9-7- c---a-7- b---8-6- 7-------", "7---9---"], B: ["6 2 5 1", "9---c--- a---8--- b-d-b-8- 7-------", "7---b---"] },
	],
);
const BOSS_SONG_4 = { vol: 1.26, bpm: 158, key: 59, scale: "minor", drums: "battle bubble", leads: "squeeze synth", chords: "stab", bass: "gallop",
	A: ["1 7 6 5", "7.9.b.9. a.8.6.8. 9.7.5.7. 8-6-4-6-", "8-9-b---"], B: ["4 6 7 5", "a-c-a-7- c-9-7-9- d-a-8-a- b---8---", "b-8-6---"] };
const KRAKEN_SONG = { vol: 0.97, bpm: 166, key: 57, scale: "harmonic", drums: "battle shanty", leads: "brass organ", chords: "pad", bass: "gallop",
	A: ["1 4 1 5", "7-7-b-9- a-c-a-7- b-9-7-9- 8-6-4-6-", "8-b-d---"], B: ["6 4 2 5", "c---9-7- a---c-a- 8-a-8-5- b-8-6-4-", "b---8---"] };
function songFor4(n, fight) {
	const w = worldOf(n), turn = ((n - 1) % 10) >> 1;
	if (fight) return { id: "boss" + n, song: n === 400 ? KRAKEN_SONG : BOSS_SONG_4, shift: n === 400 ? 0 : [0, 3, 5, 1, 4, -2, 2, -1, 6, 0][w - 30], from: 0 };
	return { id: "w" + n, song: SONGS[w][(n - 1) % 2], shift: [0, 2, -1, 1, 3][turn], from: [0, 8, 0, 8, 0][turn] };
}
