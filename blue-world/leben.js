"use strict";
// Blue World: life in all levels. Trapdoors with cellars, secret passages, animals,
// fairies, odd people who talk, thieves and ambushes. addLife(L, n) puts them on top of a
// finished level with dice of their own, so the ground of every level stays as it is.

// Titles by day, one for every world.
const MOTTOS_1 = [
	[],
	["Besuch am Wegrand", "Opa wartet schon", "Leute gibt es hier", "Kaffeeklatsch", "Kalte Nachbarn", "Gäste aus den Wolken", "Plausch im Staub", "Stimmen im Stollen", "Heiße Gespräche", "Letzte Freunde"],
	["Hühnerchaos", "Gack im Wald", "Strandhühner", "Gegacker im Nebel", "Tiefkühlhühner", "Hühner können fliegen", "Staubige Federn", "Hühner unter Tage", "Grillgefahr", "Huhn im Schloss"],
	["Nachtwanderung", "Funkelnde Nacht", "Mond über dem Meer", "Irrlichter", "Polarnacht", "Zu den Sternen", "Wüstennacht", "Schicht im Dunkeln", "Rote Nacht", "Mitternacht"],
	["Diebesbande", "Rudi war hier", "Strandräuber", "Lange Finger", "Taschen zuhalten!", "Luftpiraten", "Haltet den Dieb!", "Rudi gräbt mit", "Heiße Ware", "Rudis großer Coup"],
	["Feenflug", "Glitzer im Wald", "Feen am Strand", "Licht im Nebel", "Feenstaub im Schnee", "Flügel, überall Flügel", "Oase der Feen", "Glitzer im Gestein", "Funkelnde Hilfe", "Letzter Feenstaub"],
	["Hasenritt", "Galopp im Wald", "Strandgalopp", "Hopp durchs Moor", "Schlittenfahrt ohne Schlitten", "Über den Wolken", "Staubwolke", "Ritt durch den Stollen", "Heiße Hufe", "Sturm auf die Festung"],
	["Hinterhalt", "Hinter jedem Kristall", "Angriff der Krabben", "Schatten im Nebel", "Frostige Falle", "Überfall von oben", "Sie kommen aus der Asche", "Lauernde Glut", "Umzingelt", "Grudos Leibgarde"],
	["Goldrausch", "Goldene Pfoten", "Piratenschatz", "Gold im Schlamm", "Gold auf Eis", "Münzregen", "Wüstengold", "Goldader", "Flüssiges Gold", "Grudos Schatz"],
	[],
];

const PETS = [["hen", "sheep", "hedgehog"], ["squirrel", "hedgehog", "owl"], ["crab", "duck", "turtle"], ["duck", "snail", "owl"], ["penguin", "penguin", "sheep"], ["sheep", "owl", "duck"], ["snail", "turtle", "hen"], ["cat", "hedgehog", "snail"], ["hen", "pig", "turtle"], ["cat", "hen", "owl"],
	["hen", "sheep", "pig"], ["snail", "cat", "hedgehog"], ["squirrel", "turtle", "hen"], ["crab", "duck", "turtle"], ["cat", "owl", "hen"], ["snail", "hedgehog", "squirrel"], ["cat", "turtle", "hen"], ["sheep", "owl", "pig"], ["hen", "cat", "sheep"], ["pig", "cat", "hen"]];
const PET_TALK = { hen: ["Gack!", "Gack gack!", "Bock?", "Ei, ei, ei!", "Pock pock!", "Das Ei war zuerst da"], sheep: ["Mäh!", "Mäh, Trampolin!", "Rasen mäh ich", "Wolle kaufen?", "Zähl mich nicht!"], hedgehog: ["Pieks!", "Nicht drücken", "Ich bin kuschlig. Innen.", "Frisur sitzt"], duck: ["Quak!", "Quak, mir nach!", "Brot dabei?", "Alles in Reihe!"], crab: ["Zwick!", "Schnipp schnapp", "Ich geh seitwärts", "Nächster, Haare schneiden!"], snail: ["Nur keine Hektik", "Bin gleich da", "Ich bin gerannt!", "Haus dabei, alles gut", "Überhol mich nicht"], penguin: ["Huiii!", "Platz da!", "Bahn frei!", "Schicker Anzug, oder?"], cat: ["Miau", "Schnurr", "Personal! Futter!", "Ich folge dir nicht. Zufall."], pig: ["Oink!", "Grunz, hüpf!", "Schlammbad gefällig?", "Schwein gehabt!"], owl: ["Huhu!", "Schuhu?", "Es ist Tag. Gute Nacht.", "Ich weiß was"], squirrel: ["Meine Nuss!", "Knusper", "Wo hab ich sie vergraben?", "Weg da, Winter kommt!"], turtle: ["Keiner da", "Zimmer besetzt", "Klopf klopf? Nein.", "Später wieder kommen"] };

const FAIRIES = {
	heal: ["#ff9ec2", "Heilfee: Aua weg!"], luck: ["#ffe45c", "Glücksfee: Es regnet Gold!"], wind: ["#c8f4ff", "Windfee: Flieg, Lars!"], guard: ["#7ff0ff", "Schutzfee: Hinter mich!"],
	bunny: ["#c9a0ff", "Kicherfee: Du bist ein Hase!"], angel: ["#ffffff", "Rettungsfee: Ich fang dich auf"], spark: ["#ffd84a", "Sternenfee: Unbesiegbar!"], big: ["#8df08a", "Wachsfee: Iss mehr Spinat!"],
};

// Who one meets. where: 0 anywhere, 1 outside, 2 inside buildings and in dark worlds.
const FOLK = {
	opa: { name: "Opa Hase", where: 1, gift: 4, lines: ["Früher waren die Level noch bergauf. In beide Richtungen!", "Hast du meine Brille gesehen? Ach, da ist sie ja. Auf der Nase.", "Ich habe Flamm Grudo mal besiegt. Beim Kartenspielen.", "Iss Möhren, Junge! Ich bin 104 und sehe jeden Käfig.", "Zu meiner Zeit gab es nur ein Level. Und das war kaputt.", "Level {n}? Da war ich schon. Ist schön da. Bis auf alles.", "Mein Rezept gegen Monster? Mittagsschlaf. Bis sie weg sind.", "{welt}? Hier habe ich meine Hasi kennengelernt. Und meinen Hexenschuss.", "{waffe}? Wir hatten damals nur einen Löffel. Zu dritt.", "Lauf nicht so schnell, Junge. Sonst bist du ja gleich da.", "{boss}? Den kenne ich noch als kleines Flämmchen. Hat immer gezündelt.", "Mein Hörgerät ist kaputt. Was? Nein, danke, ich habe schon gegessen.", "Wenn du fällst, steh auf. Außer es ist gemütlich da unten.", "Ich warte hier auf den Bus. Seit 1974."] },
	fritz: { name: "Fritz Funke", where: 0, gift: 3, lines: ["Nicht hauen! Ich bin Pazifist. Mir ist nur sehr heiß.", "Ich wollte Gärtner werden. Aber alle Blumen brennen ab.", "Hast du mal eine Marmelade? Den Toast mache ich selbst.", "Die anderen Glutlinge lachen über mich. Ich habe Angst im Dunkeln.", "Umarmung? Ach so. Ja. Verstehe. Ich bin aus Feuer.", "Ich schreibe Gedichte: Feuer ist heiß, Eis ist kalt, ich bin Fritz. Ende.", "Bitte nicht pusten, ich bin kitzlig.", "Ich bin kein Monster. Ich bin eine Kerze mit Beinen.", "Regen ist mein Horrorfilm.", "Ich wollte einen Schneemann umarmen. Wir reden nicht mehr darüber.", "{boss} sagt, ich soll böse gucken. So? Grrr. Entschuldigung.", "Zum Geburtstag wollte ich die Kerzen auspusten. Das war Familie!", "Die Blume heißt Petra. Petra, das ist Lars.", "{waffe}? Das sieht gefährlich aus. Ich gehe mal einen Schritt zurück."] },
	manni: { name: "Maulwurf Manni", where: 0, gift: 3, lines: ["Psst: Wenn ein Busch wackelt, hau drauf!", "Ich habe hier alles untergraben. Auch die Falltüren. Tschuldigung.", "Ich suche den Ausgang. Seit Dienstag.", "Bretter im Boden? Drüberspringen! Oder reinfallen. Ist auch lustig.", "Rechts geht es zum Käfig. Oder links. Ich sehe ja nichts.", "Risse in der Wand sind keine Kunst. Hau mal dagegen.", "Ich habe eine Abkürzung gegraben. Sie ist drei Tage länger.", "Oben ist es mir zu hell. Unten ist es mir zu nass. Ich bin schwierig.", "Hast du meinen Presslufthammer gesehen? Ich sehe ihn auch nicht.", "Unter uns ist ein Badezimmer. Bitte anklopfen.", "Mein Navi sagt: Bitte wenden. Seit einer Woche.", "{welt}, sagst du? Ich dachte, ich bin in Australien.", "Wer andern eine Grube gräbt, ist Maulwurf von Beruf.", "Der grüne Punkt auf deiner Karte? Ein Gang von mir. Gern geschehen."] },
	zausel: { name: "Zauberer Zausel", where: 0, gift: 0, spell: true, lines: ["Hokuspokus, Fidibus! Oh. Das war der falsche Spruch.", "Abrakadabra, dreimal Spinat! Hoppla.", "Achtung, ich zaubere! Früher war das strafbar.", "Simsala, äh, wie ging das weiter?", "Mein Zauberstab ist neu. Die Anleitung ist leider auf Krötisch.", "Ich mache dich unsichtbar! Hm. Ich sehe dich noch.", "Bitte zurücktreten. Der letzte Zuschauer ist jetzt ein Hocker.", "Dieser Zauber klappt immer. Also beim nächsten Mal bestimmt.", "Eene meene Hasenbein! Moment, war das eine Drohung?", "Ich habe an der Zauberschule den dritten Platz gemacht. Von hinten.", "Kaninchen aus dem Hut kann jeder. Ich kann Hut aus dem Kaninchen!", "{waffe}? Soll ich da etwas hineinzaubern? Nein? Schade. Ist sicherer."] },
	knut: { name: "Knochen Knut", where: 2, gift: 4, lines: ["Ich tanze für mein Leben gern. Na ja. Ohne Leben.", "Lachst du? Das geht mir durch Mark und Bein.", "Ich mache Diät. Sieht man, oder?", "Der Hund von Flamm Grudo hat mein Schienbein vergraben.", "Komm, wir tanzen! Ich habe niemanden zum Ausgehen.", "Ich spiele Xylofon. Auf mir selbst.", "Mir ist kalt. Der Wind pfeift direkt durch.", "Mein Arzt sagt, ich brauche mehr Fleisch auf den Rippen.", "Ich wollte dir die Hand geben. Hier, behalt sie kurz.", "Ich habe kein Herz, aber ich mag dich trotzdem.", "Früher war ich Sportler. Jetzt bin ich das Gerüst davon.", "Bauchgefühl? Habe ich schon lange nicht mehr.", "{boss} wollte mich einstellen. Ich hatte nicht das Rückgrat, Nein zu sagen.", "Mein Lieblingsessen? Suppe. Sie bleibt nur nicht drin."] },
	gisela: { name: "Geist Gisela", where: 2, gift: 3, lines: ["Buh! Hast du dich erschreckt? Nein? Schade.", "Ich spuke hier nur zur Miete.", "Ich gehe durch Wände. Nur Türen kann ich nicht.", "Das ist kein Bettlaken. Das ist Mode!", "Mein Therapeut sagt, ich soll loslassen. Dann falle ich durch den Boden.", "Kannst du um Mitternacht wiederkommen? Da bin ich gruseliger.", "Huhuuu! War das jetzt besser? Gib mir Punkte von eins bis zehn.", "Ich habe Angst vor Menschen. Die sind so undurchsichtig.", "Gestern habe ich mich im Spiegel erschreckt. Obwohl da keiner war.", "Bitte nicht waschen. Ich laufe ein.", "{welt} ist hübsch, aber die Heizung! Mir geht alles durch.", "Ich wollte Verstecken spielen. Ich war zu gut.", "Die Leere Rüstung schuldet mir noch fünf Taler. Da ist aber nichts zu holen.", "Rassel, rassel! Die Kette ist geliehen."] },
	klapper: { name: "Leere Rüstung", where: 2, gift: 4, lines: ["Hast du einen Ritter gesehen? Er muss irgendwo in mir stecken.", "Klapper. Quietsch. Verzeihung, das war das Frühstück.", "Ich bewache diesen Gang. Vor wem, sagt mir keiner.", "Bitte nicht rütteln. Beim letzten Mal habe ich drei Tage meinen Arm gesucht.", "Innen bin ich ganz weich. Also leer.", "Schickes Schwert! Meins ist beim Rosten.", "Ich verliere leicht den Kopf. Er liegt meistens unter dem Schrank.", "Ein Tropfen Öl, der Herr? Ich nehme auch Salatöl.", "{waffe}! Darf ich mal halten? Nein? Verstehe. Wegen der Finger.", "Letzte Woche hat hier eine Maus gewohnt. Drei Zimmer, Küche, Helm.", "Ich bin bei Gewitter immer sehr angespannt.", "Man sagt, ich sei hohl. Das trifft mich. Es hallt sogar.", "Halt! Wer da? Ach, ich war es selbst.", "Bei mir ist noch ein Platz frei. Größe 54."] },
	detlef: { name: "Dämon Detlef", where: 0, from: 101, gift: 5, lines: ["Wir streiken! Mehr Pause, weniger Lars!", "Überstunden seit Level 101. Und die Kantine! Nur Lava.", "Geh ruhig weiter. Ich habe dich nicht gesehen. Feierabend.", "Zornak zahlt uns in Kieselsteinen. Es sind nicht mal schöne.", "Ich bin eigentlich Yogalehrer. Der Baum. Der Hund. Der Dämon.", "Wenn du gewinnst, brauchst du noch einen Türsteher?", "{boss} hat mein Pausenbrot verbrannt. Schon wieder.", "Betriebsausflug war in die Lava. Fanden nicht alle gut.", "Ich habe drei Kinder und einen Drachen. Der Drache ist braver.", "Unsere Forderung: Fackeln mit Bewegungsmelder!", "Das Schild ist schwer. Kannst du mal kurz mitstreiken?", "Böse lachen musste ich in der Abendschule lernen. Mua. Ha.", "Zornak kennt nicht mal meinen Namen. Er nennt mich Dings.", "{waffe}? Oha. Ich trete lieber gleich der Gewerkschaft bei."] },
	fredi: { name: "Schneemann Fredi", where: 1, gift: 4, lines: ["Mir ist heute so komisch. Irgendwie flüssig.", "Finger weg von meiner Nase! Du bist doch kein Hase? Oh nein.", "Sag dem Feuermonster, ich bin nicht zu Hause.", "Mein Hobby? Rumstehen. Darin bin ich Weltmeister.", "Im Sommer mache ich immer Urlaub. In der Pfütze.", "Kannst du mal am Ohr kratzen? Ich habe Äste.", "Wer hat hier geheizt? Ach so, das Monster.", "Ich bin aus drei Kugeln. Mit Sahne wären es vier.", "Heiße Liebe ist nichts für mich.", "Mein Opa war ein Eiswürfel. Er ist in einer Limo verschwunden.", "Kein Stress. Immer schön cool bleiben. Bitte. Dringend.", "Ich habe abgenommen! Unfreiwillig."] },
	kasimir: { name: "Kapitän Kasimir", where: 1, gift: 4, lines: ["Ahoi! Wo ist das Meer? Eben war es noch da.", "Mein Schiff ist gesunken. Dreimal. Heute.", "Mein Papagei ist ein Huhn. Bitte sag es ihm nicht.", "Ich habe den Schatz vergraben und die Karte gegessen.", "Ein Pirat fürchtet nichts! Ist das eine Krabbe? Hilfe!", "Hisst die Segel! Welche Segel? Gute Frage.", "Ein Auge habe ich beim Kartenlesen verloren. Es liegt noch im Atlas.", "Arrr! Das heißt: Guten Tag.", "Mein Holzbein? Das ist ein Stuhl. Ich sitze nur sehr komisch.", "Ich bin seekrank. Und das an Land.", "{waffe}? Ich hatte mal einen Säbel. Jetzt habe ich einen Brieföffner.", "Das X auf der Karte war ein Marmeladenfleck."] },
	lotte: { name: "Lotte Langohr", where: 1, gift: 3, lines: ["Bist du der echte Lars? Der auf dem Plakat ist größer.", "Wenn ich groß bin, werde ich auch Level.", "Ich spiele Verstecken. Seit gestern sucht mich keiner.", "Kannst du mal kurz den Boden halten? Er ist Lava.", "Ich habe die Hühner freigelassen. Alle. War das falsch?", "Mama sagt, ich darf nicht in den Keller. Da ist die Party.", "Weißt du, wie viele Level es gibt? Ich kann schon bis elf zählen.", "Ich habe {boss} einen Brief geschrieben. Er soll sich schämen.", "Darf ich mal {waffe} halten? Nur ganz kurz? Bis morgen?", "Ich habe ein Bild von dir gemalt. Du hast fünf Beine.", "Warum trägt der Zauberer ein Kleid? Darf ich auch zaubern?", "Der Igel wollte keinen Luftballon. Jetzt gibt es keinen mehr.", "Bist du müde? Ich nicht. Ich habe drei Limos getrunken.", "Wenn du oben bist, winkst du mir dann? Versprochen?"] },
};
const OUCH = ["Aua! Ich bin doch gar kein Monster!", "He! Ich habe Rücken!", "Das sage ich meiner Mama!", "Eins zu null für dich.", "Hauen ist keine Begrüßung!", "Autsch! Das gibt einen blauen Fleck. Passt ja.", "Zielübungen bitte da drüben!", "Ich schreibe mir das auf. Mit Datum.", "Danke, jetzt sitzt der Wirbel wieder.", "Noch einmal, und ich weine. Laut."];
// Short calls that would get dull if they were always the same.
const CALLS = {
	lid: ["Knack!", "Knirsch!", "Huch?", "Oh oh!", "Krks!"], phew: ["Puh, knapp!", "Nicht mit mir!", "Gerade noch!", "Ätsch, Falltür!"],
	trap: ["Hinterhalt!", "Überfall!", "Umzingelt!", "Aus dem Gebüsch!", "Achtung, von beiden Seiten!"],
	secret: ["Ein Geheimgang!", "Da ist doch was!", "Sieh mal einer an!", "Psst, geheim!", "Manni war hier!"],
	thief: ["Rudi sagt danke! Hihi!", "Nur geliehen!", "Meins, meins, meins!", "Finderlohn!", "Tschüssikowski!"], got: ["Erwischt! Alles zurück!", "Hab dich, Rudi!", "Taschen leer, bitte!", "Rudi gibt auf!"],
	gold: ["Fang mich doch!", "Zu langsam!", "Hopp hopp hopp!", "Goldene Pfoten!"], goldGot: ["Goldhase gefangen!", "Volltreffer!", "Schneller als Gold!"],
	bath: ["He! Besetzt! Kannst du nicht anklopfen?", "Handtuch! Wo ist mein Handtuch?", "Mach die Tür zu, es zieht!", "La la laaa... Huch! Wie lange stehst du da schon?"], bathHit: ["Aua! Meine Ente ist Zeugin!", "Nicht in die Badewanne hauen!", "Ich habe Seife in den Augen!"],
	bed: ["Chrrr... püüüh... noch fünf Minuten, Mama...", "Chrrr... nicht der Lars... nicht schon wieder...", "Chrrr... Schäfchen dreihundertzwölf... Mäh...", "Chrrr... Hände weg von meinem Pudding..."], bedHit: ["Wer hat das Licht angemacht?", "Ich war wach! Ich war die ganze Zeit wach!", "Ist schon Montag?"],
	again: ["Nochmal!", "Jetzt aber!", "War nur Aufwärmen", "Zweiter Versuch, gleicher Lars", "Das zählt nicht!", "Ich war kurz abgelenkt", "Staub abklopfen, weiter!"],
	quiet: ["Leise wie eine Maus!", "Auf Samtpfoten!", "Pssst. Geschafft!"], hens: ["Hühner?! Ich wollte Regen!", "Oh. Falscher Vogel.", "Die waren eben noch Tauben!"], ears: ["Oh. Lange Ohren stehen dir aber.", "Hoppla. Hoppel. Hoppla.", "Das geht wieder weg. Glaube ich."],
};
// Draws from a shuffled bag: nothing comes twice before everything was there once.
const bags = {};
function vary(key, list) {
	const b = bags[key] || (bags[key] = { left: [], last: -1 });
	if (!b.left.length) { b.left = list.map((_, i) => i); for (let i = b.left.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b.left[i], b.left[j]] = [b.left[j], b.left[i]]; } if (list.length > 1 && b.left[0] === b.last) b.left.push(b.left.shift()); }
	return list[(b.last = b.left.shift())];
}
const call = (key) => vary(key, CALLS[key]);

const ROOMS = {
	treasure: "Opas Sparstrumpf", foes: "Monsterkeller: Zutritt verboten", party: "Geheime Hasenparty", hens: "Das Hühnerhaus", grotto: "Die Feengrotte", sleeper: "Psst! Nicht wecken", bath: "Das Badezimmer", mole: "Mannis Werkstatt",
};
const PIG_TEXT = ["Lars vor!", "Heute frei", "Grüße an Mama", "Bitte lächeln", "Hier könnte dein Name stehen", "Schweine können fliegen"];

// Placing --------------------------------------------------------------------------------

function addLife(L, n, seed) {
	const rnd = rng(seed ? seed + 71 : n * 9973 + 71), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (l) => l[int(0, l.length - 1)];
	const g = L.g, w = L.w, day = (n - 1) % 10, two = n > 100, end = Math.floor(L.arena.x0 / T) - 5;
	const F = (L.life = { folk: [], pets: [], fairies: [], lids: [], doors: [], runners: [], ambush: [], pig: null });
	L.rooms = [];
	if (!two && !L.motto) L.motto = MOTTOS_1[day][w] || "";
	L.nightfall = !two && day === 3;

	const near = (list, x, d) => (list || []).some((o) => Math.abs(o.x + (o.w || 0) / 2 - x) < d * T + (o.w || 0) / 2);
	const zone = (list, x, d = 0) => (list || []).some((o) => x > o.x0 - d * T && x < o.x1 + d * T);
	const free = [], used = [];
	for (let c = 11; c < end; c++) {
		const x = (c + 0.5) * T;
		if (g[c] === PIT || [-2, -1, 1, 2].some((k) => g[c + k] !== g[c])) continue;
		if (near(L.flags, x, 2.5) || near(L.springs, x, 3) || near(L.spikes, x, 2.5) || near(L.geysers, x, 2) || near(L.crates, x, 1.5) || near(L.chests, x, 2) || near(L.stamps, x, 2) || near(L.axes, x, 2.5) || near(L.bars, x, 4) || near(L.doors, x, 3) || near(L.items, x, 1.5) || near(L.fences, x, 2) || near(L.ports, x, 2)) continue;
		if (zone(L.rain, x) || zone(L.rolls, x) || zone(L.halls, x, 1) || zone(L.belts, x, 3) || zone(L.beams, x, 1) || L.darts.some((d) => x < d.x + T && x > d.x - 15 * T)) continue;
		free.push(c);
	}
	const inside = (c) => !!(L.wall && L.wall[c]);
	const place = (gap, test = () => true) => {
		const ok = free.filter((c) => used.every(([u, d]) => Math.abs(u - c) >= Math.max(gap, d)) && test(c));
		if (!ok.length) return -1;
		const c = pick(ok); used.push([c, gap]); return c;
	};
	const spot = (c) => ({ x: (c + 0.5) * T, y: g[c] * T });
	const calmTypes = L.enemies.map((e) => e.type).filter((k) => ["glut", "frog", "spit", "rock", "imp", "shield", "lancer", "mage", "beetle", "golem", "robo", "wheel", "bandit", "blob"].includes(k));

	// A room of its own, far to the right of the level. back: where one comes out again.
	const room = (kind, back) => {
		if (MINI[kind]) return miniRoom(L, kind, back);
		const pad = (k) => { for (let i = 0; i < k; i++) { g.push(0); if (L.roof) { L.roof.push(0); L.wall.push(0); } } };
		pad(30);
		const a = g.length, k = kind === "foes" ? 22 : kind === "treasure" ? 16 : 18;
		for (let i = 0; i < k; i++) { g.push(12); if (L.roof) { L.roof.push(0); L.wall.push(0); } }
		pad(4);
		const R = { kind, x0: a * T, x1: (a + k) * T, y: 12 * T, top: 4 * T, back, exit: (a + k) * T - 34, start: a * T + 44, name: ROOMS[kind], calm: true };
		const coins = (c, m, r) => { for (let i = 0; i < m; i++) L.coins.push({ x: (a + c + i + 0.5) * T, y: (r + 0.5) * T }); };
		const at = (c) => ({ x: (a + c + 0.5) * T, y: R.y });
		if (kind === "treasure") { coins(4, 8, 11); coins(5, 6, 10); coins(6, 4, 9); L.chests.push({ ...at(13), type: "gold" }); }
		if (kind === "foes") {
			for (let i = 0, m = 2 + (n > 30 ? 1 : 0) + (n > 80 ? 1 : 0) + (n > 150 ? 1 : 0); i < m; i++) L.enemies.push({ type: calmTypes.length ? pick(calmTypes) : "glut", ...at(7 + i * 2.4), lim: [R.x0 + 90, R.x1 - 60] });
			coins(6, 9, 11); L.chests.push({ ...at(18), type: rnd() < 0.5 ? "gold" : "shield" });
		}
		if (kind === "party") { coins(4, 10, 9); F.folk.push({ ...at(12), who: "lotte", line: 5, party: true, dir: -1 }); }
		if (kind === "hens") { for (let i = 0; i < 9; i++) F.pets.push({ ...at(3 + i * 1.3), kind: "hen", x0: at(8).x, lim: [R.x0 + 14, R.x1 - 60] }); coins(5, 7, 9); }
		if (kind === "grotto") for (const [i, k2] of ["heal", "angel", pick(["spark", "wind", "guard", "bunny"])].entries()) F.fairies.push({ x: at(5 + i * 4).x, y: R.y - 60, kind: k2 });
		if (kind === "sleeper" || kind === "bath") { coins(3, 4, 11); coins(12, 3, 11); coins(7, 4, 7); R.host = { ...at(9), t: 0, awake: 0 }; }
		if (kind === "mole") { coins(9, 5, 11); F.folk.push({ ...at(6), who: "manni", line: int(0, 5), dir: -1, potion: true }); }
		L.rooms.push(R);
		return R;
	};

	// one secret passage in every level with room for it
	if (n > 2) {
		const c = place(4, (k) => k > 16);
		if (c > 0) F.doors.push({ ...spot(c), in: inside(c), st: 0, t: rnd() * 3, room: room(["treasure", "dance", "grotto", "mole", "race", "treasure", "catch"][(n * 3 + w) % 7], spot(c)) });
	}
	// people
	const dim = two && w !== 10 || w === 7 || w === 9, who = Object.keys(FOLK).filter((k) => !(FOLK[k].from > n));
	const last = [];
	for (let i = 0, m = day === 1 ? 3 : L.boss ? 1 : g.length > 150 ? 2 : 1; i < m; i++) {
		const c = place(6, (k) => !near(L.enemies, (k + 0.5) * T, 2)); if (c < 0) break;
		const ok = who.filter((k) => !last.includes(k) && (FOLK[k].where === 0 || (FOLK[k].where === 1 ? !inside(c) : inside(c) || dim)) && !(k === "fredi" && w !== 4 && w !== 17) && !(k === "kasimir" && ![2, 5, 13, 17].includes(w)));
		const k = w === 4 && !i ? "fredi" : (w === 2 || w === 13) && !i && !inside(c) ? "kasimir" : n === 2 ? ["opa", "lotte", "manni"][i] : pick(ok);
		last.push(k); F.folk.push({ ...spot(c), who: k, line: (n + i * 2) % FOLK[k].lines.length, dir: -1 });
	}
	// trapdoors
	if (n > 3 && !L.boss) for (let i = 0, m = day === 4 || day === 7 ? 2 : rnd() < 0.72 ? 1 : 0; i < m; i++) {
		const c = place(5, (k) => k > 14 && g[k + 3] === g[k]); if (c < 0) break;
		F.lids.push({ ...spot(c), st: 0, t: 0, room: room(["foes", "hens", "sleeper", "foes", "bath", "treasure", "foes", "party"][(n + i * 3) % 8], { x: (c + 2.4) * T, y: g[c] * T }) });
	}
	// ambushes, thieves, golden rabbits
	if (n > 12 && !L.boss) for (let i = 0, m = day === 7 ? 3 : rnd() < 0.3 + n / 500 ? 1 : 0; i < m; i++) {
		const c = place(7, (k) => k > 20 && [-6, -5, -4, 4, 5, 6].filter((d) => g[k + d] === g[k]).length > 3); if (c < 0) break;
		F.ambush.push({ ...spot(c), n: 2 + (n > 40 ? 1 : 0) + (n > 130 ? 1 : 0), types: calmTypes.length ? [pick(calmTypes), pick(calmTypes)] : ["glut"] });
	}
	// the demons send a few of their own into part 1 already
	const scouts = [["imp", 12], ["beetle", 24], ["shield", 34], ["lancer", 46], ["imp", 50], ["archer", 58], ["mage", 68], ["golem", 80], ["lancer", 84]].filter((k) => k[1] <= n).map((k) => k[0]).slice(-5);
	if (!two && scouts.length && !L.boss) for (let i = 0, m = 1 + Math.floor(n / 19); i < m; i++) {
		const c = place(4, (k) => k > 18 && !near(L.enemies, (k + 0.5) * T, 3)); if (c < 0) break;
		const e = { type: pick(scouts), ...spot(c) }; if (n > 30 && i === 0 && n % 3 === 0 && ["shield", "lancer", "imp"].includes(e.type)) e.captain = true;
		L.enemies.push(e);
	}
	const runs = [];
	if (day === 4) runs.push("thief", "thief"); else if (n > 8 && rnd() < 0.3) runs.push("thief");
	if (day === 8) runs.push("gold", "gold"); else if (rnd() < 0.22) runs.push("gold");
	for (const kind of runs) { const c = place(5); if (c > 0) F.runners.push({ ...spot(c), kind, st: 0, t: 0, dir: -1 }); }
	// animals
	for (let i = 0, m = day === 2 ? 9 : L.boss ? 2 : 4 + Math.floor(g.length / 90); i < m; i++) {
		const c = place(2); if (c < 0) break;
		const s = spot(c); F.pets.push({ ...s, kind: day === 2 && i < 7 ? "hen" : PETS[w][i % 3], x0: s.x, dir: rnd() < 0.5 ? 1 : -1 });
	}
	// fairies float where a jump reaches them
	const kinds = Object.keys(FAIRIES);
	for (let i = 0, m = day === 5 ? 4 : n < 3 ? 1 : 1 + (rnd() < 0.5 ? 1 : 0); i < m; i++) {
		let c = place(3);
		if (c < 0) { const any = g.map((_, k) => k).filter((k) => k > 10 && k < end && g[k] !== PIT && g[k] > 5 && g[k - 1] === g[k] && g[k + 1] === g[k] && !zone(L.halls, k * T, 1) && !near(F.fairies, k * T, 9) && !(L.roof && L.roof[k] > g[k] - 6)); if (!any.length) break; c = pick(any); }
		const s = spot(c); F.fairies.push({ x: s.x, y: s.y - 92, kind: n === 1 ? "luck" : n === 2 ? "heal" : kinds[(n * 5 + i * 3) % kinds.length] });
	}
	// power-ups and a mount for part 1 as well
	if (!two && n > 5) for (let i = 0, m = day === 5 || day === 7 ? 2 : 1; i < m; i++) { const c = place(4); if (c > 0) L.items.push({ x: spot(c).x, y: spot(c).y - 82, type: pick(["shield", "fury", "freeze", "gold", "shield", "star"]) }); }
	if (!two && day === 6) L.items.push({ x: 8.5 * T, y: g[8] * T - 50, type: RIDES[n < 30 ? 1 : 1 + w % 4] });
	// a surprise in some crates, a flying pig now and then
	L.crates.forEach((c, i) => { const v = rnd(); if (v < 0.42) c.pop = ["hens", "fairy", "clown"][(n + i) % 3]; });
	if (n % 6 === 3) F.pig = { at: L.arena.x0 * (0.3 + rnd() * 0.3), t: -1, text: PIG_TEXT[Math.floor(n / 6) % PIG_TEXT.length] };
}

// Rules ------------------------------------------------------------------------------------

function goTo(x, y, room, fall) { G.warp = { t: 0, x, y, room, fall }; sfx.lid(); }
function stepWarp(dt) {
	const W = G.warp, p = G.p, before = W.t < 0.36;
	W.t += dt; p.vx = p.vy = 0;
	if (before && W.fall) p.y += 210 * dt;
	if (before && W.t >= 0.36) {
		Object.assign(p, { x: W.x, y: W.y, ground: true, on: null, atk: -1, inv: Math.max(p.inv, W.room ? 0.7 : 1.4), dir: 1 });
		G.room = W.room; G.safe = { x: W.x, y: W.y }; G.fresh = G.level = undefined; G.trail = []; G.shots = [];
		if (W.room) { banner(W.room.name); if (!W.room.seen && W.room.kind === "foes") sfx.boom(); W.room.seen = true; }
	}
	if (W.t > 0.72) G.warp = null;
}
// Ground under x, or the last solid ground when there is a pit.
const softY = (x, y) => { const r = groundRow(x); return r === PIT || r === 0 ? y : r * T; };
function mood(o, s, t = 2.2) { o.say = s; o.sayT = t; }

function stepLife(dt) {
	const { L, p } = G, F = L.life, R = G.room;
	if (!F) return;
	if (G.bunny > 0) G.bunny -= dt;
	// the way Lars came, for everyone who follows him
	G.trail = G.trail || []; if ((G.trailT = (G.trailT || 0) - dt) <= 0) { G.trailT = 0.05; G.trail.unshift([p.x, p.y]); G.trail.length = Math.min(G.trail.length, 60); }

	for (const d of F.lids) {
		const over = p.ground && !p.on && Math.abs(p.x - d.x) < 24 && Math.abs(p.y - d.y) < 4 && !R;
		if (d.st === 0 && over) { d.st = 1; d.t = 0.18; sfx.lid(); say(d.x, d.y - 62, call("lid"), "#ffd9a0"); }
		else if (d.st === 1 && (d.t -= dt) <= 0) { d.st = 2; d.t = 0; puff(d.x, d.y, "#8f5a2a", 10); if (!(Math.abs(p.x - d.x) < 34)) say(p.x, p.y - 56, call("phew"), "#fff"); }
		if (d.st === 2) { d.t += dt; if (p.ground && !p.on && !R && Math.abs(p.x - d.x) < 34 && Math.abs(p.y - d.y) < 4) { d.st = 3; p.x = d.x; goTo(d.room.start, d.room.y, d.room, true); return; } }
	}
	for (const d of F.doors) {
		d.t += dt;
		if (d.st === 1 && !R) {
			if (p.ground && Math.abs(p.x - d.x) < 20 && Math.abs(p.y - d.y) < 4 && (Math.abs(p.vx) < 30 || inp.down)) { if ((d.stay = (d.stay || 0) + dt) > 0.28) { d.stay = 0; d.st = 2; goTo(d.room.start, d.room.y, d.room, false); return; } } else d.stay = 0;
		}
	}
	if (R) {
		if (R.host) {
			const h = R.host; h.t += dt; if (h.awake > 0) h.awake -= dt;
			if (!R.told && Math.abs(p.x - h.x) < 130) { R.told = true; meet("x:" + R.kind); mood(h, call(R.kind === "bath" ? "bath" : "bed"), 3); }
			if (h.sayT > 0) h.sayT -= dt;
		}
		if (R.kind === "party" && !R.told) { R.told = true; sfx.win(); }
		if (R.game) stepMini(R, dt);
		if (p.x > R.exit - 16 && p.ground) { // also when he has jumped past it
			G.hush = false; if (R.out) { R.out(); return; }
			if (R.kind === "sleeper" && !R.woke && !R.paid) { R.paid = true; G.bonusSpill = 12; }
			goTo(R.back.x, R.back.y, null, false); return;
		}
	} else if (G.bonusSpill) { spill(p.x, p.y - 20, G.bonusSpill); say(p.x, p.y - 60, call("quiet"), "#8ff0ff"); G.bonusSpill = 0; }

	for (const f of F.fairies) {
		f.t = (f.t || (f.x % 6)) + dt;
		if (f.got) continue;
		if (Math.abs(f.x - p.x) < 32 && Math.abs(f.y + Math.sin(f.t * 2) * 8 - (p.y - 24)) < 42) { f.got = true; fairyGift(f.kind, f.x, f.y); }
	}
	F.fairies = F.fairies.filter((f) => !f.got);

	for (const q of F.folk) {
		const dx = p.x - q.x, close = Math.abs(dx) < 105 && Math.abs(p.y - q.y) < 110;
		if (q.sayT > 0) q.sayT -= dt;
		if (Math.abs(dx) < 300) q.dir = Math.sign(dx) || 1;
		if (close && !q.near) {
			const f = FOLK[q.who]; q.near = true; q.line++; meet("k:" + q.who); if (!q.met) { q.met = true; tally("talk"); }
			mood(q, (q.party && !q.gave ? f.lines[5] : vary(q.who, f.lines)).replace("{n}", G.n).replace("{welt}", WORLDS[G.L.w].name).replace("{boss}", WORLDS[G.L.w].boss).replace("{waffe}", WEAPONS[save.eq].name), 5.5); sfx.talk();
			if (!q.gave) {
				q.gave = true;
				if (q.potion && save.pot < maxPot(save)) { save.pot++; say(q.x, q.y - 90, "+1 Blautrank", "#8ff0ff"); } else if (f.gift) spill(q.x, q.y - 12, f.gift);
				if (f.spell) q.cast = 1.3;
			}
		} else if (!close && Math.abs(dx) > 170) q.near = false;
		if (q.cast > 0 && (q.cast -= dt) <= 0) wonder(q);
	}
	for (const a of F.pets) stepPet(a, dt);
	F.pets = F.pets.filter((a) => !(a.life <= 0));
	for (const r of F.runners) stepRunner(r, dt);
	F.runners = F.runners.filter((r) => r.st < 3);
	for (const a of F.ambush) if (!a.done && !R && Math.abs(p.x - a.x) < 30 && Math.abs(p.y - a.y) < 70) { a.done = true; ambush(a); }
	if (F.pig) { const q = F.pig; if (q.t < 0) { if (p.x > q.at && !R) { q.t = 0; sfx.oink(); meet("x:pig"); } } else q.t += dt; }
}

function fairyGift(kind, x, y) {
	meet("f:" + kind); tally("fairy");
	const p = G.p; sfx.fairy(); puff(x, y, FAIRIES[kind][0], 18, 150);
	if (kind === "heal") p.hp = Math.min(maxHp(), p.hp + 4);
	else if (kind === "luck") spill(p.x, p.y - 40, 9);
	else if (kind === "bunny") { G.bunny = 14; }
	else if (kind === "angel") G.angel = true;
	else takePower({ wind: "wings", guard: "shield", spark: "star", big: "giant" }[kind]);
	G.texts.push({ x: p.x, y: p.y - 84, s: FAIRIES[kind][1], col: FAIRIES[kind][0], t: 1.9 });
}
// The spells of Zausel never do what he wants.
function wonder(q) {
	const p = G.p, k = (G.n + q.line) % 4; sfx.fairy(); puff(q.x, q.y - 50, "#c9a0ff", 20, 200); puff(p.x, p.y - 24, "#c9a0ff", 14);
	if (k === 0) henRain(7); else if (k === 1) { G.bunny = 14; mood(q, call("ears"), 4); } else if (k === 2) spill(p.x, p.y - 50, 14); else takePower("giant");
	if (k === 0) mood(q, call("hens"), 4);
}
function henRain(m) {
	const p = G.p;
	for (let i = 0; i < m; i++) { const x = p.x + (i - m / 2) * 38 + 10, r = groundRow(x); if (r === PIT || r === 0) continue; G.L.life.pets.push({ kind: "hen", x, y: p.y - 230 - i * 22, x0: x, dir: i % 2 ? 1 : -1, vy: 0, drop: true, life: 14 }); }
	sfx.cluck();
}
// The boss guards rooms where nobody may be too loud, chickens have a long memory.
function hitLife(r, hits) {
	const F = G.L.life; if (!F) return;
	for (const d of F.doors) if (d.st === 0 && hitBox(r, { x: d.x, y: d.y, w: 34, h: 40 })) { d.st = 1; sfx.chest(); banner(call("secret")); puff(d.x, d.y - 18, d.in ? "#b9b4c8" : "#4fc47a", 22, 190); spill(d.x, d.y - 10, 3); if (!G.job) save.found[G.n] = 1; G.found = true; tally("secret"); }
	for (const a of F.pets) if (!hits.has(a) && hitBox(r, { x: a.x, y: a.y, w: 26, h: 24 })) {
		hits.add(a); a.vy = -260; a.drop = true; a.scare = 1.6; a.dir = Math.sign(a.x - G.p.x) || 1; mood(a, a.kind === "hen" ? "GACK!" : a.kind === "bly" ? vary("ouch", OUCH) : vary(a.kind, PET_TALK[a.kind]), 1.2); puff(a.x, a.y - 14, "#fff", 6);
		if (a.kind === "hen") { sfx.cluck(); if ((G.henHits = (G.henHits || 0) + 1) === 5) { banner("Die Rache der Hühner"); henRain(14); spill(G.p.x, G.p.y - 60, 10); } } else sfx.boing();
	}
	for (const q of F.folk) if (!hits.has(q) && hitBox(r, { x: q.x, y: q.y, w: 26, h: 44 })) { hits.add(q); q.ouch = (q.ouch || 0) + 1; mood(q, vary("ouch", OUCH), 3); sfx.boing(); q.shake = 0.3; }
	for (const a of F.runners) if (a.st === 1 && a.t > 0.3 && hitBox(r, { x: a.x, y: a.y, w: 30, h: 34 })) caught(a);
	const R = G.room;
	if (R && R.host && !hits.has(R.host) && hitBox(r, { x: R.host.x, y: R.host.y, w: 76, h: 60 })) {
		hits.add(R.host); R.woke = true; R.host.awake = 2.5; sfx.boing(); mood(R.host, call(R.kind === "bath" ? "bathHit" : "bedHit"), 3); G.shake = 0.2;
		if (!R.sprung) { R.sprung = true; if (R.kind === "sleeper") ambush({ x: G.p.x, y: R.y, n: 2, types: ["glut"] }, true); else spill(R.host.x, R.host.y - 40, 6); }
	}
}
function ambush(a, quiet) {
	const L = G.L; let m = 0;
	if (!quiet) banner(call("trap")); sfx.boom();
	for (const d of [5, -5, 6.5, -6.5, 8, -4, 4, -8]) {
		const x = a.x + d * T, r = groundRow(x); if (m >= a.n || r * T !== a.y || (G.room && (x < G.room.x0 + 30 || x > G.room.x1 - 60))) continue;
		const e = { type: a.types[m % a.types.length], x, y: a.y }; initEnemy(e, 900 + L.enemies.length); e.stun = 0.7; if (G.room) e.lim = [G.room.x0 + 30, G.room.x1 - 60]; e.t = 0;
		L.enemies.push(e); puff(x, a.y - 16, "#6d4a86", 16, 170); m++;
	}
}
function popCrate(c) {
	if (!c.pop) return;
	if (c.pop === "hens") { for (const d of [1, -1]) G.L.life.pets.push({ kind: "hen", x: c.x, y: c.y - 10, x0: c.x, dir: d, vy: -300, drop: true, scare: 2 }); sfx.cluck(); say(c.x, c.y - 44, "Gack?!", "#fff"); }
	else if (c.pop === "fairy") G.L.life.fairies.push({ x: c.x + 50, y: c.y - 74, kind: ["heal", "luck", "guard"][G.n % 3] });
	else { sfx.boing(); meet("x:clown"); G.L.life.clowns = [...(G.L.life.clowns || []), { x: c.x, y: c.y, t: 0 }]; say(c.x, c.y - 90, "Überraschung!", "#ffe45c"); spill(c.x, c.y - 20, 5); }
}

function stepPet(a, dt) {
	const p = G.p, dx = p.x - a.x, d = Math.abs(dx);
	if (d > 700) return;
	a.t = (a.t || (a.x % 7)) + dt; if (a.sayT > 0) a.sayT -= dt; if (a.scare > 0) a.scare -= dt; if (a.life) a.life -= dt;
	const close = d < (a.kind === "bly" ? 46 : 78) && Math.abs(p.y - a.y) < 60 && !a.drop;
	const floor = softY(a.x, a.y);
	if (a.drop) { a.vy += 1000 * dt; a.y += a.vy * dt; if (a.y >= floor && a.vy > 0) { a.y = floor; a.vy = 0; a.drop = false; } }
	if (close && !a.met) { a.met = true; meet("p:" + a.kind); tally("pet"); if (G.t > (G.petT || 0)) { G.petT = G.t + 0.4; if (a.kind === "bly") { mood(a, vary("chat", CHAT), 4); sfx.talk(); } else mood(a, vary(a.kind, PET_TALK[a.kind]), 1.7); } if (a.kind === "hen") sfx.cluck(); else if (a.kind === "duck") sfx.quack(); else if (a.kind !== "bly") sfx.pet(); if (!a.life && !G.job && !G.room && Math.floor(a.x0) % 2) spill(a.x, a.y - 8, 1); } else if (d > 260) a.met = a.met && a.kind === "duck";
	// ducks and cats come along for a while
	if (a.follow > 0) { a.follow -= dt; const q = G.trail[Math.min(G.trail.length - 1, 9 + (a.slot || 0) * 14)]; if (q) { a.run = Math.abs(q[0] - a.x) > 1; if (a.run) a.dir = Math.sign(q[0] - a.x); a.x += clamp(q[0] - a.x, -420 * dt, 420 * dt); a.y += clamp(q[1] - a.y, -520 * dt, 520 * dt); } if (a.follow <= 0) { a.x0 = a.x; a.y = softY(a.x, a.y); a.met = true; } return; }
	if (close && (a.kind === "duck" || a.kind === "cat") && !a.been && !G.room) { a.been = true; a.follow = 16; a.slot = G.slot = ((G.slot || 0) + 1) % 3; return; }
	if (close && (a.kind === "sheep" || a.kind === "pig") && p.vy > 60 && d < 24 && p.y > a.y - 30 && p.y < a.y - 6) { p.vy = -720; p.cut = false; p.ground = false; p.on = null; a.squash = 0.3; sfx.boing(); mood(a, a.kind === "pig" ? "Oink!" : "Mäh!", 1); }
	if (a.squash > 0) a.squash -= dt;
	const go = (v) => { const nx = a.x + a.dir * v * dt, r = groundRow(nx + a.dir * 12); if (r * T !== floor || r === PIT || (a.lim && (nx < a.lim[0] || nx > a.lim[1]))) a.dir *= -1; else a.x = nx; a.run = v > 0; };
	if (a.drop) { if (groundRow(a.x + a.dir * 14) * T === floor) a.x += a.dir * 60 * dt; return; }
	if ((a.scare > 0 || (close && (a.kind === "hen" || a.kind === "squirrel"))) && a.kind !== "snail" && a.kind !== "turtle" && a.kind !== "hedgehog") { if (a.scare <= 0 || !a.scare) a.dir = -Math.sign(dx) || 1; go(a.kind === "hen" ? 135 : 150); return; }
	if (a.kind === "penguin" && close && Math.abs(p.vx) > 80) { a.slide = 1.1; a.dir = Math.sign(p.vx); }
	if (a.slide > 0) { a.slide -= dt; go(230); return; }
	if (["hedgehog", "turtle", "owl"].includes(a.kind) && d < 95) { a.run = false; a.hide = true; return; }
	a.hide = false;
	const k = (a.t + a.x0) % 5; // stand, stroll, stand
	if (k < 2.4) { a.run = false; return; }
	if (Math.abs(a.x - a.x0) > 70) a.dir = Math.sign(a.x0 - a.x);
	go({ snail: 6, crab: 44, hen: 34, turtle: 12 }[a.kind] || 26);
}

// The raccoon takes a few coins and runs, the golden rabbit only runs.
function stepRunner(a, dt) {
	const p = G.p, dx = p.x - a.x; a.t += dt;
	if (a.sayT > 0) a.sayT -= dt;
	if (a.st === 0) {
		a.dir = Math.sign(dx) || 1;
		if (a.kind === "thief" && Math.abs(dx) < 210 && Math.abs(p.y - a.y) < 80) { const nx = a.x + a.dir * 120 * dt; if (groundRow(nx) * T === a.y) a.x = nx; a.run = true; }
		if (Math.abs(dx) < (a.kind === "thief" ? 24 : 170) && Math.abs(p.y - a.y) < 60) {
			a.st = 1; a.t = 0; a.dir = 1; meet("x:" + a.kind);
			if (a.kind === "thief") { a.loot = G.job ? 0 : Math.min(save.coins, 6 * Math.round(coinValue(G.L.w))); save.coins -= a.loot; mood(a, call("thief"), 2); sfx.steal(); if (a.loot) say(p.x, p.y - 56, "-" + a.loot, "#ff8a8a"); } else { mood(a, call("gold"), 2); sfx.fairy(); }
		}
		return;
	}
	const v = a.kind === "thief" ? 168 : 182, r = groundRow(a.x + 40), far = a.x - p.x;
	a.run = true; a.x += (far > 330 ? 60 : v) * dt; // waits a little if Lars falls behind
	const y = r === PIT || r === 0 ? a.y : r * T; a.y += clamp(y - a.y, -340 * dt, 340 * dt);
	a.air = groundRow(a.x) === PIT;
	if (a.t > 0.6 && Math.abs(a.x - p.x) < 26 && Math.abs(a.y - p.y) < 44) caught(a);
	else if (a.t > 13 || a.x > G.L.arena.x0 - 60 || far < -700) { a.st = 3; puff(a.x, a.y - 10, "#c9b48a", 16); }
}
function caught(a) {
	a.st = 3; tally(a.kind); sfx.chest(); puff(a.x, a.y - 14, a.kind === "thief" ? "#9aa3b8" : "#ffe45c", 20, 200);
	if (a.kind === "thief") { save.coins += a.loot; spill(a.x, a.y - 14, 10); say(a.x, a.y - 50, call("got"), "#8ff0ff"); } else { spill(a.x, a.y - 14, 12); say(a.x, a.y - 50, call("goldGot"), "#ffe45c"); }
}

// Pictures ---------------------------------------------------------------------------------

const dot = (c, x, y, r = 1.5) => oval(c, x, y, r, r * 1.2, INK);
const feet = (c, xs, y, col, s) => { for (const [i, x] of xs.entries()) { path(c, [x, y, x + s * (i % 2 ? -4 : 4), 0], false); line(c, INK, 4.6); path(c, [x, y, x + s * (i % 2 ? -4 : 4), 0], false); line(c, col, 2.4); } };
// All animals look to the right, feet at (0, 0).
const PET_ART = {
	hen(c, a, t, s) { feet(c, [-3, 3], -8, "#ffa53a", s); c.beginPath(); c.moveTo(-15, -22); c.quadraticCurveTo(-9, -15, -2, -17); c.quadraticCurveTo(3, -19, 4, -27); c.quadraticCurveTo(12, -28, 12, -19); c.quadraticCurveTo(12, -5, -1, -5); c.quadraticCurveTo(-14, -6, -15, -22); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.6); c.beginPath(); c.ellipse(-2, -12, 5.5, 3.6 + (a.scare > 0 || a.drop ? Math.abs(Math.sin(t * 24)) * 5 : 0), -0.2, 0, 7); c.fillStyle = "#dfe8f8"; c.fill(); line(c, INK, 1.2); oval(c, 6, -29, 2.4, 2.8, "#ff4a4a"); oval(c, 9.5, -28.5, 2.2, 2.4, "#ff4a4a"); path(c, [12, -23, 18, -21, 12, -19]); c.fillStyle = "#ffa53a"; c.fill(); line(c, INK, 1.1); dot(c, 8.5, -23); },
	sheep(c, a, t, s) { const q = a.squash > 0 ? 0.7 : 1; c.save(); c.scale(1 / q, q); feet(c, [-8, -4, 5, 9], -8, "#5b5470", s); for (const [x, y, r] of [[-10, -14, 7], [-4, -20, 8], [5, -20, 7.5], [9, -13, 7], [0, -11, 9]]) { oval(c, x, y, r + 1.4, r + 1.4, INK); } for (const [x, y, r] of [[-10, -14, 7], [-4, -20, 8], [5, -20, 7.5], [9, -13, 7], [0, -12, 9]]) oval(c, x, y, r, r, "#fff"); oval(c, 15, -18, 5.5, 6.5, "#5b5470"); line(c, INK, 1.4); oval(c, 16.5, -20, 1.7, 2.1, "#fff"); dot(c, 17, -19.6, 1); oval(c, 10, -20, 3.4, 1.8, "#5b5470"); c.restore(); },
	hedgehog(c, a, t, s) { if (a.hide) { for (let i = 0; i < 12; i++) { const k = i * 0.524; path(c, [Math.cos(k) * 7, -9 + Math.sin(k) * 7, Math.cos(k + 0.25) * 14, -9 + Math.sin(k + 0.25) * 11, Math.cos(k + 0.5) * 7, -9 + Math.sin(k + 0.5) * 7]); c.fillStyle = "#7a5236"; c.fill(); line(c, INK, 1); } oval(c, 0, -9, 8, 8, "#93663f"); return; } feet(c, [-5, 6], -4, "#d9a878", s); for (let i = 0; i < 8; i++) { const k = 3.3 + i * 0.36; path(c, [Math.cos(k) * 9, -6 + Math.sin(k) * 7, Math.cos(k + 0.15) * 16, -6 + Math.sin(k + 0.15) * 15, Math.cos(k + 0.4) * 9, -6 + Math.sin(k + 0.4) * 7]); c.fillStyle = "#7a5236"; c.fill(); line(c, INK, 1.1); } c.beginPath(); c.moveTo(-11, -3); c.quadraticCurveTo(-10, -14, 1, -14); c.quadraticCurveTo(9, -13, 17, -5); c.quadraticCurveTo(8, 0, -11, -3); c.closePath(); c.fillStyle = "#e8bd8c"; c.fill(); line(c, INK, 1.4); oval(c, 17, -5.5, 2, 1.8, INK); dot(c, 9, -8.5); },
	duck(c, a, t, s) { feet(c, [-3, 3], -6, "#ff8a2a", s); c.beginPath(); c.moveTo(-15, -15); c.quadraticCurveTo(-8, -13, 0, -14); c.lineTo(3, -21); c.quadraticCurveTo(14, -22, 11, -12); c.quadraticCurveTo(10, -4, 0, -4); c.quadraticCurveTo(-12, -4, -15, -15); c.closePath(); c.fillStyle = "#ffd94a"; c.fill(); line(c, INK, 1.5); oval(c, 7, -21, 6.5, 6.2, "#ffd94a"); line(c, INK, 1.5); box(c, 11, -21.5, 9, 4, 2, "#ff8a2a"); line(c, INK, 1.1); dot(c, 8.5, -23); c.beginPath(); c.arc(-3, -10, 4.5, 0.2, 2.9); line(c, "#d9a81a", 1.6); },
	crab(c, a, t, s) { for (const k of [-1, 1]) { for (const j of [6, 10]) { path(c, [k * j, -6, k * (j + 6), -8, k * (j + 7 + s), 0], false); line(c, INK, 3.4); path(c, [k * j, -6, k * (j + 6), -8, k * (j + 7 + s), 0], false); line(c, "#ff7a5a", 1.8); } const y = -20 + Math.sin(t * 5 + k) * 2; path(c, [k * 10, -10, k * 15, y + 5], false); line(c, INK, 3); oval(c, k * 16, y, 6, 5.4, "#ff6a4a"); line(c, INK, 1.4); path(c, [k * 16, y, k * 14, y - 7, k * 19, y - 7]); c.fillStyle = INK; c.fill(); path(c, [k * 4, -13, k * 4, -19], false); line(c, INK, 1.8); oval(c, k * 4, -20, 2.8, 3, "#fff"); line(c, INK, 1.1); dot(c, k * 4 + 0.6, -20, 1.2); } oval(c, 0, -9, 12, 7.5, "#ff6a4a"); line(c, INK, 1.6); c.beginPath(); c.arc(0, -8, 4, 0.3, 2.8); line(c, INK, 1.3); },
	snail(c, a, t) { const k = Math.sin(t * 2) * 1.5; c.beginPath(); c.moveTo(-14 - k, 0); c.quadraticCurveTo(-4, -7, 8, -5); c.quadraticCurveTo(9, -16, 14, -15); c.quadraticCurveTo(19, -13, 17 + k, 0); c.closePath(); c.fillStyle = "#e8d29a"; c.fill(); line(c, INK, 1.4); for (const x of [12, 16]) { path(c, [x, -14, x + 1.5, -21], false); line(c, INK, 1.4); dot(c, x + 1.6, -21.5, 1.6); } oval(c, -2, -12, 10, 10, "#c97ad9"); line(c, INK, 1.6); c.beginPath(); for (let i = 0; i < 30; i++) { const r = i * 0.27, q = i * 0.42; c.lineTo(-2 + Math.cos(q) * r, -12 + Math.sin(q) * r); } line(c, "#7a3a92", 1.8); },
	penguin(c, a, t, s) { c.save(); if (a.slide > 0) { c.translate(-4, -9); c.rotate(1.45); c.translate(0, 12); } oval(c, -4, -1, 5, 2.4, "#ffa53a"); oval(c, 5, -1, 5, 2.4, "#ffa53a"); c.rotate(s * 0.08); oval(c, 0, -16, 11, 15, "#26346e"); line(c, INK, 1.6); oval(c, 2.5, -13, 7.5, 11, "#fff"); for (const k of [-1, 1]) { c.save(); c.translate(k * 10, -20); c.rotate(-k * (0.35 + (a.slide > 0 ? 0.9 : Math.abs(s) * 0.4))); oval(c, 0, 6, 3, 8, "#26346e"); line(c, INK, 1.2); c.restore(); } oval(c, 1, -25, 2.4, 2.8, "#fff"); oval(c, 7, -25, 2.4, 2.8, "#fff"); dot(c, 1.6, -25, 1.2); dot(c, 7.4, -25, 1.2); path(c, [2, -22, 11, -20, 3, -18.5]); c.fillStyle = "#ffa53a"; c.fill(); line(c, INK, 1); c.restore(); },
	cat(c, a, t, s) { feet(c, [-9, -5, 5, 9], -7, "#ff9d4a", s); c.beginPath(); c.moveTo(-11, -12); c.quadraticCurveTo(-24, -14, -19 + Math.sin(t * 3) * 4, -29); line(c, INK, 6); c.beginPath(); c.moveTo(-11, -12); c.quadraticCurveTo(-24, -14, -19 + Math.sin(t * 3) * 4, -29); line(c, "#ff9d4a", 3.4); oval(c, -1, -12, 12, 7.5, "#ff9d4a"); line(c, INK, 1.6); for (const x of [-6, -1, 4]) { path(c, [x, -18.5, x - 1, -13], false); line(c, "#c95f1a", 2); } path(c, [6, -23, 7, -32, 12, -27, 17, -32, 19, -23]); c.fillStyle = "#ff9d4a"; c.fill(); line(c, INK, 1.5); oval(c, 12.5, -21, 8, 7, "#ff9d4a"); line(c, INK, 1.5); dot(c, 10, -22.5); dot(c, 16, -22.5); path(c, [12, -19.5, 14.5, -19.5, 13.2, -18]); c.fillStyle = "#ff6a8a"; c.fill(); for (const y of [-19, -17]) { path(c, [17, y, 24, y - 1], false); line(c, INK, 0.8); } },
	pig(c, a, t, s) { const q = a.squash > 0 ? 0.7 : 1; c.save(); c.scale(1 / q, q); feet(c, [-9, -5, 6, 10], -7, "#ff9ec2", s); c.beginPath(); c.arc(-17, -16, 3.4, 0, 5); line(c, "#e8709a", 2); oval(c, -1, -14, 15, 10.5, "#ffb3cd"); line(c, INK, 1.7); path(c, [6, -22, 8, -30, 14, -24]); c.fillStyle = "#ff8fb4"; c.fill(); line(c, INK, 1.3); oval(c, 12, -17, 8.5, 8, "#ffb3cd"); line(c, INK, 1.5); oval(c, 18.5, -15, 4, 4.6, "#ff8fb4"); line(c, INK, 1.3); dot(c, 17.6, -15, 0.9); dot(c, 20, -15, 0.9); dot(c, 12, -20); c.restore(); },
	owl(c, a, t) { path(c, [-14, -0.5, 14, -0.5], false); line(c, "#8f5a2a", 4); oval(c, 0, -14, 11, 13, "#a9784a"); line(c, INK, 1.6); oval(c, 0, -9, 7, 8, "#e8cfa6"); c.save(); c.translate(0, -21); c.rotate(a.hide ? Math.sin(t * 3) * 0.5 : 0); path(c, [-10, -3, -9, -11, -3, -7, 3, -7, 9, -11, 10, -3]); c.fillStyle = "#a9784a"; c.fill(); line(c, INK, 1.4); for (const k of [-1, 1]) { oval(c, k * 4.6, 0, 5, 5.4, "#fff"); line(c, INK, 1.3); if (Math.sin(t * 1.3) > 0.96) { path(c, [k * 4.6 - 4, 0, k * 4.6 + 4, 0], false); line(c, INK, 2); } else dot(c, k * 4.6, 0, 2.4); } path(c, [-2, 2, 2, 2, 0, 6]); c.fillStyle = "#ffa53a"; c.fill(); line(c, INK, 1); c.restore(); },
	squirrel(c, a, t, s) { c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(-24, -6, -18, -24); c.quadraticCurveTo(-14, -34, -5, -28); c.quadraticCurveTo(-10, -20, -4, -10); c.closePath(); c.fillStyle = "#d9692a"; c.fill(); line(c, INK, 1.5); feet(c, [-2, 5], -5, "#b9521a", s); oval(c, 1, -10, 7, 8.5, "#e87a3a"); line(c, INK, 1.5); oval(c, 3.5, -8, 4, 6, "#ffe0bd"); path(c, [2, -22, 4, -30, 8, -23]); c.fillStyle = "#e87a3a"; c.fill(); line(c, INK, 1.2); oval(c, 6.5, -20, 6.5, 5.6, "#e87a3a"); line(c, INK, 1.5); dot(c, 8, -21.5); dot(c, 13, -19.5, 1.2); oval(c, 9, -11, 3, 3.6, "#8f5a2a"); line(c, INK, 1); },
	bly(c, a, t, s) { c.save(); c.translate(0, a.run ? -Math.abs(s) * 7 : 0); c.scale(a.size || 1, a.size || 1); drawBly(c, t, a.col, 1); c.restore(); },
	turtle(c, a, t, s) { if (!a.hide) { feet(c, [-8, 7], -4, "#7ad08a", s); oval(c, 15, -12, 5.6, 5, "#7ad08a"); line(c, INK, 1.4); dot(c, 17, -13.4); c.beginPath(); c.arc(16, -10.5, 2.4, 0.3, 2.2); line(c, INK, 1.1); } c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-13, -22, 0, -22); c.quadraticCurveTo(13, -22, 14, -3); c.closePath(); c.fillStyle = "#3f9e6a"; c.fill(); line(c, INK, 1.7); for (const [x, y] of [[-6, -9], [5, -9], [0, -16]]) { oval(c, x, y, 3.8, 3.2, "#6fd09a"); line(c, "#23694a", 1.1); } box(c, -15, -4.5, 30, 4.5, 2, "#e8d29a"); line(c, INK, 1.3); if (a.hide) for (const x of [6, 10]) oval(c, x, -7, 1.4, 1.8, "#fff"); },
};
function drawPet(c, a, t) { PET_ART[a.kind](c, a, t, a.run || a.drop ? Math.sin(t * 18) : 0); }

function drawRunner(c, a, t) {
	const s = a.run ? Math.sin(t * 20) : 0, hop = a.run ? -Math.abs(Math.sin(t * 11)) * (a.kind === "gold" ? 12 : 4) : 0;
	c.save(); c.translate(0, hop);
	if (a.kind === "gold") { oval(c, 0, -14, 26, 24, "rgba(255,228,92,.35)"); drawBly(c, t * 1.6, "#ffcf3a", 1); star(c, -20, -30 + Math.sin(t * 6) * 4, 5, "#fff"); star(c, 18, -36 - Math.sin(t * 6) * 4, 4, "#fff"); }
	else {
		c.save(); c.translate(-12, -10); c.rotate(-0.5 + s * 0.15); for (let i = 0; i < 4; i++) { oval(c, -i * 6, 0, 5.4, 5 - i * 0.4, i % 2 ? "#3a3f55" : "#a9b1c6"); line(c, INK, 1.2); } c.restore();
		feet(c, [-4, 5], -7, "#3a3f55", s); oval(c, 0, -15, 10, 11, "#9aa3b8"); line(c, INK, 1.6); oval(c, 2, -12, 6, 7, "#dfe4f0");
		for (const k of [-1, 1]) { oval(c, 4 + k * 7, -34, 3.6, 4, "#9aa3b8"); line(c, INK, 1.3); } oval(c, 4, -27, 11, 8.6, "#9aa3b8"); line(c, INK, 1.6); box(c, -5, -30.5, 18, 6.5, 3, "#2a2f45"); oval(c, 1, -27.4, 2.3, 2.6, "#fff"); oval(c, 9, -27.4, 2.3, 2.6, "#fff"); dot(c, 1.8, -27, 1.2); dot(c, 9.8, -27, 1.2); oval(c, 13.5, -23.5, 2, 1.6, INK);
		oval(c, -12, -24, 8.5, 9.5, "#c98a4b"); line(c, INK, 1.6); path(c, [-14, -34, -8, -34], false); line(c, "#8f5a2a", 3); if (a.st) drawCoin(c, -12, -38, t);
	}
	c.restore();
}

function drawFairy(c, f, t) {
	const [col] = FAIRIES[f.kind], y = Math.sin((f.t || 0) * 2) * 8;
	for (let i = 1; i < 6; i++) { const k = (t * 1.4 + i * 0.37) % 1; c.globalAlpha = 0.8 * (1 - k); star(c, Math.sin(i * 2.4 + t) * 13, y + 8 + k * 32, 3.4 * (1 - k) + 1, col); } c.globalAlpha = 1;
	const g = c.createRadialGradient(0, y, 4, 0, y, 40); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(-42, y - 42, 84, 84);
	c.save(); c.translate(0, y);
	const u = Math.sin(t * 26) * 0.3;
	for (const k of [-1, 1]) for (const [a, l] of [[-0.75, 17], [0.35, 12]]) { c.save(); c.scale(k, 1); c.rotate(a + u); oval(c, l * 0.7, 0, l * 0.62, 5.6, "rgba(235,250,255,.88)"); line(c, "#6fa8e8", 1.1); c.restore(); }
	path(c, [-7, 13, 0, -4, 7, 13]); c.fillStyle = col; c.fill(); line(c, INK, 1.4); for (const x of [-2.4, 2.4]) { path(c, [x, 13, x + Math.sin(t * 6) * 1.5, 19], false); line(c, "#f6c79e", 2.4); }
	path(c, [4, 2, 12, -5], false); line(c, "#f6c79e", 2.4); star(c, 14, -8, 5, "#ffe45c"); line(c, INK, 1);
	oval(c, 0, -11, 7, 7, "#f6c79e"); line(c, INK, 1.4); c.beginPath(); c.arc(0, -12.5, 7.4, 3.05, 6.4); c.quadraticCurveTo(2, -15, -7, -11); c.closePath(); c.fillStyle = f.kind === "bunny" ? "#7a3ac9" : "#ff8a3a"; c.fill(); line(c, INK, 1.3); oval(c, 0, -20.5, 3.4, 3.2, c.fillStyle); line(c, INK, 1.1);
	dot(c, -2.4, -10.5, 1.1); dot(c, 2.8, -10.5, 1.1); c.beginPath(); c.arc(0.2, -8.6, 2.2, 0.3, 2.8); line(c, INK, 1.1); c.restore();
}

const FOLK_ART = {
	opa(c, t) { drawBly(c, t * 0.4, "#8fb0dc", 1); c.beginPath(); c.moveTo(-9, -9); c.quadraticCurveTo(-7, 5, 0, 4); c.quadraticCurveTo(7, 5, 9, -9); c.quadraticCurveTo(0, -4, -9, -9); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.3); for (const k of [-1, 1]) { oval(c, k * 5, -17, 5, 5.2); line(c, "#8f5a2a", 1.7); } path(c, [18, 0, 18, -22], false); line(c, "#8f5a2a", 3); c.beginPath(); c.arc(14.5, -22, 3.5, 3.2, 6.3); line(c, "#8f5a2a", 3); },
	lotte(c, t, q) { const j = q && q.party ? -Math.abs(Math.sin(t * 6)) * 16 : 0; c.save(); c.translate(0, j); c.scale(0.86, 0.86); drawBly(c, t * 1.4, "#ff9ec2", 1); for (const k of [-1, 1]) { path(c, [0, -30, k * 8, -35, k * 8, -25]); c.fillStyle = "#ffe45c"; c.fill(); line(c, INK, 1.2); } c.restore(); },
	fritz(c, t) { flameBody(c, 28, 36, t * 1.2, ["#ff9a4a", "#ffc36a", "#ffeaa0"]); for (const k of [-1, 1]) { oval(c, k * 5, -14, 3.6, 4.6, "#fff"); line(c, INK, 1.2); dot(c, k * 5 + 0.8, -13, 1.7); path(c, [k * 2.5, -21, k * 8, -19.5], false); line(c, INK, 1.4); } c.beginPath(); c.arc(0, -7.5, 3, 0.2, 2.9); line(c, INK, 1.5); path(c, [14, -4, 17, -20], false); line(c, "#3f9e4a", 2.2); for (let i = 0; i < 5; i++) oval(c, 17 + Math.cos(i * 1.257 + t) * 4.4, -23 + Math.sin(i * 1.257 + t) * 4.4, 2.8, 2.8, "#ff9ec2"); oval(c, 17, -23, 2.4, 2.4, "#ffe45c"); },
	manni(c, t) { oval(c, 0, -1, 19, 5, "#6b4a2f"); line(c, INK, 1.4); oval(c, 0, -14, 13, 15, "#5b4a5e"); line(c, INK, 1.7); oval(c, 3, -8, 8, 8, "#8a7690"); for (const k of [-1, 1]) { oval(c, k * 13, -8, 5.5, 4, "#ffb3a0"); line(c, INK, 1.3); } oval(c, 9, -16, 5, 3.8, "#ff8fa0"); line(c, INK, 1.3); for (const k of [-1, 1]) { oval(c, 2 + k * 5, -21, 4.2, 4.2, "#bfe8ff"); line(c, INK, 1.5); path(c, [2 + k * 5 - 2, -21, 2 + k * 5 + 2, -21], false); line(c, INK, 1.4); } c.beginPath(); c.arc(0, -25, 12, 3.14, 0); c.closePath(); c.fillStyle = "#ffc933"; c.fill(); line(c, INK, 1.6); oval(c, 7, -30, 4, 3.6, "#fff8d0"); line(c, INK, 1.2); },
	zausel(c, t) { path(c, [-14, 0, -7, -26, 7, -26, 14, 0]); c.fillStyle = "#6a3ac9"; c.fill(); line(c, INK, 1.7); for (const [x, y] of [[-5, -8], [4, -14], [6, -4]]) star(c, x, y, 3, "#ffe45c"); oval(c, 0, -31, 8, 7.5, "#f6c79e"); line(c, INK, 1.5); c.beginPath(); c.moveTo(-8, -30); c.quadraticCurveTo(-9, -8, 1, -8); c.quadraticCurveTo(10, -10, 8, -30); c.quadraticCurveTo(0, -24, -8, -30); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.4); dot(c, -2, -33); oval(c, 4, -33, 2.6, 2.8, "#fff"); line(c, INK, 1); dot(c, 4.8, -32.6, 1); oval(c, 2, -29.5, 2.8, 2.2, "#ff9e8a"); path(c, [-12, -36, -1, -60 + Math.sin(t * 2), 4, -50, 12, -37]); c.fillStyle = "#6a3ac9"; c.fill(); line(c, INK, 1.6); star(c, 1, -44, 4, "#ffe45c"); path(c, [11, -14, 20, -28], false); line(c, "#8f5a2a", 3); star(c, 21, -31, 5 + Math.sin(t * 8) * 1.5, "#8ff0ff"); },
	knut(c, t) { const k = Math.sin(t * 7), b = (p1) => { path(c, p1, false); line(c, INK, 5); path(c, p1, false); line(c, "#f4f0e2", 2.8); }; b([-3, -16, -7 - k * 3, -8, -5, 0]); b([3, -16, 8 - k * 3, -8, 5, 0]); b([0, -16, k, -32]); for (const y of [-21, -25, -29]) b([-7, y, 7, y]); b([-6, -30, -14, -26 + k * 8, -11, -36 + k * 6]); b([6, -30, 14, -34 + k * 8, 17, -24 + k * 6]); c.save(); c.translate(k, -40); c.rotate(k * 0.14); oval(c, 0, 0, 9.5, 8.5, "#f4f0e2"); line(c, INK, 1.6); box(c, -5, 5, 10, 6, 2, "#f4f0e2"); line(c, INK, 1.3); for (const q of [-1, 1]) oval(c, q * 3.8, 0, 2.7, 3.2, INK); path(c, [-1.6, 5, 0, 2.6, 1.6, 5]); c.fillStyle = INK; c.fill(); for (const x of [-2, 1]) { path(c, [x, 6, x, 10], false); line(c, INK, 0.9); } box(c, -9, -12, 18, 3, 1, "#26346e"); box(c, -6, -21, 12, 10, 2, "#26346e"); c.restore(); },
	gisela(c, t) { const y = Math.sin(t * 2.4) * 4 - 6; c.save(); c.translate(0, y); c.globalAlpha *= 0.9; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-16, -36, 0, -37); c.quadraticCurveTo(16, -36, 14, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(14 - i * 7 - 3.5, i % 2 ? 5 : -6, 14 - (i + 1) * 7, 0); c.closePath(); c.fillStyle = "#f4f7ff"; c.fill(); line(c, INK, 1.7); for (const k of [-1, 1]) { oval(c, k * 5, -23, 3, 4.4, INK); oval(c, k * 5 + 0.8, -24.6, 1, 1.4, "#fff"); oval(c, k * 9, -17, 2.6, 1.6, "#ffb3d1"); } oval(c, 0, -14, 3, 3.6 + Math.sin(t * 3), "#7a2a5a"); path(c, [8, -34, 2, -40, 4, -32, 14, -38]); c.fillStyle = "#ff6aa8"; c.fill(); line(c, INK, 1.2); c.restore(); },
	klapper(c, t) { const k = Math.sin(t * 9) * 0.6; box(c, -8, -12, 6, 12, 2, "#9fb0cc"); line(c, INK, 1.4); box(c, 2, -12, 6, 12, 2, "#9fb0cc"); line(c, INK, 1.4); box(c, -11, -32, 22, 21, 6, "#b9c8e0"); line(c, INK, 1.7); path(c, [0, -31, 0, -12], false); line(c, "#7f90b0", 1.8); for (const s of [-1, 1]) { oval(c, s * 13, -28, 5, 5, "#9fb0cc"); line(c, INK, 1.4); box(c, s * 14 - 2.5, -25, 5, 13, 2, "#b9c8e0"); line(c, INK, 1.3); } c.save(); c.translate(0, -35 + k); c.rotate(k * 0.12); box(c, -9, -14, 18, 15, 7, "#b9c8e0"); line(c, INK, 1.7); box(c, -6.5, -9.5, 14, 4.5, 2, INK); if (Math.sin(t * 1.7) > -0.4) { oval(c, -1, -7.2, 1.4, 1.6, "#ffe45c"); oval(c, 4, -7.2, 1.4, 1.6, "#ffe45c"); } c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(-4, -28, -15, -20); c.quadraticCurveTo(-7, -20, 0, -14); c.closePath(); c.fillStyle = "#ff5a6a"; c.fill(); line(c, INK, 1.3); c.restore(); },
	detlef(c, t) { box(c, -8, -9, 6, 9, 2, "#8a3a5a"); line(c, INK, 1.4); box(c, 2, -9, 6, 9, 2, "#8a3a5a"); line(c, INK, 1.4); oval(c, 0, -20, 13, 14, "#c24a78"); line(c, INK, 1.7); oval(c, 2, -15, 8, 8, "#f0a0b8"); for (const k of [-1, 1]) { path(c, [k * 5, -31, k * 12, -41, k * 11, -28]); c.fillStyle = "#f4e6c4"; c.fill(); line(c, INK, 1.4); oval(c, k * 4.6 + 1, -25, 3.6, 3.2, "#fff"); line(c, INK, 1.2); dot(c, k * 4.6 + 2, -24.6, 1.4); path(c, [k * 4.6 - 3, -28, k * 4.6 + 5, -28], false); line(c, INK, 2); } c.beginPath(); c.arc(1, -14, 3.6, 3.6, 5.9); line(c, INK, 1.5); path(c, [15, -10, 18, -44], false); line(c, "#8f5a2a", 3); c.save(); c.translate(19, -52); c.rotate(Math.sin(t * 4) * 0.08); c.scale(G && G.L.life && FOLK_FLIP.v, 1); box(c, -25, -10, 50, 19, 3, "#fff"); line(c, INK, 1.7); c.fillStyle = "#d8321a"; c.font = "12px 'Titan One', 'Arial Black', sans-serif"; c.textAlign = "center"; c.fillText("STREIK", 0, 4); c.restore(); },
	fredi(c, t) { oval(c, 0, -10, 15, 12, "#fff"); line(c, INK, 1.6); oval(c, 0, -26, 11, 10, "#fff"); line(c, INK, 1.6); oval(c, 0, -40, 8.5, 8, "#fff"); line(c, INK, 1.6); dot(c, -1, -42); dot(c, 5, -42); path(c, [2, -40, 15, -37.5, 2, -36.5]); c.fillStyle = "#ff8a2a"; c.fill(); line(c, INK, 1.1); for (const y of [-29, -23]) dot(c, 2, y, 1.7); for (const k of [-1, 1]) { path(c, [k * 10, -27, k * 20, -34 + Math.sin(t * 3 + k) * 3, k * 24, -33], false); line(c, "#6b3f1f", 2.4); } box(c, -9, -35, 18, 4.5, 2, "#e8323c"); line(c, INK, 1.2); box(c, -11, -49, 22, 3.4, 1.5, "#26346e"); box(c, -7, -60, 14, 12, 2, "#26346e"); const d = (t * 0.7) % 1; oval(c, -9, -32 + d * 30, 1.8, 2.6 * (1 - d), "#7fd0ff"); },
	kasimir(c, t) { drawBly(c, t * 0.8, "#4fb0a0", 1); oval(c, 5.4, -17, 4.6, 5, INK); path(c, [-12, -22, 14, -14], false); line(c, INK, 1.4); c.beginPath(); c.moveTo(-17, -26); c.quadraticCurveTo(0, -44, 17, -26); c.quadraticCurveTo(0, -31, -17, -26); c.closePath(); c.fillStyle = "#26346e"; c.fill(); line(c, INK, 1.6); oval(c, 0, -33, 2.6, 2.4, "#fff"); path(c, [-4, -29, 4, -31], false); line(c, "#fff", 1.4); c.save(); c.translate(-17, -26); c.scale(0.55, 0.55); PET_ART.hen(c, {}, t, 0); c.restore(); },
};
const FOLK_FLIP = { v: 1 };

function bubble(c, x, y, s, X, name = "") {
	c.font = "700 14px Nunito, 'Trebuchet MS', sans-serif"; c.textAlign = "left";
	const lines = []; let cur = ""; s = tr(s); name = tr(name);
	for (const w of s.split(" ")) { if (c.measureText(cur + " " + w).width > 176 && cur) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
	lines.push(cur);
	c.font = "800 11px Nunito, 'Trebuchet MS', sans-serif"; const nameW = name ? c.measureText(name).width : 0; c.font = "700 14px Nunito, 'Trebuchet MS', sans-serif";
	const wd = Math.max(nameW, ...lines.map((l) => c.measureText(l).width)) + 20, top = name ? 14 : 0, h = lines.length * 17 + 12 + top, bx = clamp(x - wd / 2, X + 8, X + VW - wd - 8), by = y - h - 10;
	box(c, bx, by, wd, h, 10, "#fff"); line(c, INK, 2);
	const tx = clamp(x, bx + 14, bx + wd - 14); path(c, [tx - 7, by + h - 1.5, tx, by + h + 9, tx + 7, by + h - 1.5], false); c.fillStyle = "#fff"; c.fill(); line(c, INK, 2);
	c.fillStyle = INK; lines.forEach((l, i) => c.fillText(l, bx + 10, by + 20 + top + i * 17));
	if (name) { c.font = "800 11px Nunito, 'Trebuchet MS', sans-serif"; c.fillStyle = "#1d5fd8"; c.fillText(name, bx + 10, by + 16); }
}

// The back wall of a room, painted before the ground.
function drawRoomBack(c, t) {
	const R = G.room, th = WORLDS[G.L.w], col = { party: ["#4a2a8a", "#2a1a5a"], grotto: ["#2a6a9a", "#1a3a6a"], bath: ["#8fd8e8", "#5fb0cc"], hens: ["#c98a4b", "#8f5a2a"], sleeper: ["#2a2f5e", "#1a1c40"], treasure: ["#6a4a7a", "#3a2a52"], mole: ["#7a5a3e", "#4a3424"], foes: ["#5e2a3a", "#331626"], catch: ["#c98a4b", "#8f5a2a"], dance: ["#4a2a8a", "#2a1a5a"], race: ["#8fd6f5", "#3f94dc"] }[R.kind];
	const g = c.createLinearGradient(0, R.top, 0, R.y); g.addColorStop(0, col[1]); g.addColorStop(1, col[0]); c.fillStyle = g; c.fillRect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 8);
	c.save(); c.beginPath(); c.rect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 8); c.clip();
	const w = R.x1 - R.x0, mid = R.x0 + w / 2;
	if (R.kind === "bath") for (let x = R.x0; x < R.x1; x += 32) for (let y = R.y - 96; y < R.y; y += 32) { box(c, x + 1, y + 1, 30, 30, 3, (x / 32 + y / 32) % 2 ? "#e8fbff" : "#c4eef6"); }
	else if (R.kind === "hens" || R.kind === "catch") { for (let y = R.top; y < R.y; y += 26) { path(c, [R.x0, y, R.x1, y], false); line(c, "rgba(60,30,10,.4)", 2); } for (let i = 0; i < 4; i++) { const x = R.x0 + 90 + i * 118; box(c, x - 34, R.y - 142, 68, 34, 5, "#6b3f1f"); line(c, INK, 1.8); for (let j = -3; j < 4; j++) { path(c, [x + j * 8, R.y - 110, x + j * 9, R.y - 122], false); line(c, "#ffd76a", 4); } oval(c, x - 6, R.y - 122, 7, 9, "#fff"); line(c, INK, 1.2); oval(c, x + 8, R.y - 121, 7, 9, "#fff3d6"); line(c, INK, 1.2); } }
	else for (let i = 0; i < 26; i++) { const x = R.x0 + ((i * 97) % w), y = R.top + ((i * 61) % (R.y - R.top)); oval(c, x, y, 10 + (i % 4) * 4, 6 + (i % 3) * 3, "rgba(255,255,255,.05)"); }
	if (R.kind === "race") for (let i = 0; i < 24; i++) { const x = R.x0 + 60 + i * 98; at(c, x, R.y - 6 - (i % 2) * 14, () => { drawBly(c, t * 1.4 + i, ["#2d9bff", "#ff9ec2", "#28c3f0", "#8fd36a"][i % 4], 1); }, i % 2 ? 1 : -1, 0.6); path(c, [x - 49, R.top + 8, x, R.top + 26, x + 49, R.top + 8], false); line(c, "#fff", 2); for (let k = 0; k < 4; k++) { path(c, [x - 38 + k * 22, R.top + 14, x - 24 + k * 22, R.top + 16, x - 31 + k * 22, R.top + 32]); c.fillStyle = ["#ff7aa8", "#ffe45c", "#5fd36a", "#ff8a2a"][k]; c.fill(); } }
	if (R.kind === "party" || R.kind === "dance") {
		for (let i = 0; i < 7; i++) { const a = t * 0.7 + i * 0.9, x = mid + Math.sin(a) * w * 0.6; path(c, [mid - 4, R.top + 44, x - 40, R.y + 8, x + 40, R.y + 8, mid + 4, R.top + 44]); c.fillStyle = `hsla(${i * 51},95%,70%,.2)`; c.fill(); }
		path(c, [mid, R.top, mid, R.top + 26], false); line(c, "#fff", 2); oval(c, mid, R.top + 42, 17, 17, "#dfe8ff"); line(c, INK, 1.8); for (let i = 0; i < 9; i++) box(c, mid - 13 + (i % 3) * 9, R.top + 30 + Math.floor(i / 3) * 9, 7, 7, 1, `hsl(${(i * 70 + t * 200) % 360},85%,75%)`);
		for (let i = 0; i < 6; i++) { const x = R.x0 + 120 + i * 62; if (Math.abs(i - 4) < 0.5) continue; at(c, x, R.y - Math.abs(Math.sin(t * 6 + i)) * 18, () => { c.rotate(Math.sin(t * 6 + i) * 0.18); drawBly(c, t + i, ["#2d9bff", "#4a7dff", "#28c3f0", "#6f8bff"][i % 4], 1); path(c, [-7, -28, 0, -44, 7, -28]); c.fillStyle = `hsl(${i * 60},90%,62%)`; c.fill(); line(c, INK, 1.2); }, 1, 1.05); }
	}
	if (R.kind === "treasure") for (const x of [R.x0 + 150, R.x1 - 150]) { path(c, [x - 46, R.y + 2, x - 22, R.y - 26, x, R.y - 36, x + 24, R.y - 24, x + 48, R.y + 2]); c.fillStyle = "#ffc933"; c.fill(); line(c, "#9a5a08", 2); for (let i = 0; i < 12; i++) oval(c, x - 34 + (i * 23) % 70, R.y - 4 - (i * 7) % 20, 4.5, 4.5, i % 2 ? "#ffe88a" : "#ffb52a"); }
	if (R.kind === "grotto") for (let i = 0; i < 9; i++) { const x = R.x0 + 30 + i * 64; at(c, x, R.y + 2, () => { path(c, [-9, 0, -6, -30 - (i % 3) * 14, 2, -44 - (i % 3) * 14, 9, 0]); c.fillStyle = ["#8ff0ff", "#c9a0ff", "#ff9ec2"][i % 3]; c.globalAlpha = 0.6 + Math.sin(t * 2 + i) * 0.2; c.fill(); line(c, "#fff", 1.5); }); }
	if (R.kind === "mole") { box(c, R.x0 + 90, R.y - 40, 90, 8, 3, "#c98a4b"); line(c, INK, 1.6); for (const x of [100, 168]) { box(c, R.x0 + x, R.y - 33, 7, 33, 1, "#8f5a2a"); } for (let i = 0; i < 4; i++) at(c, R.x0 + 108 + i * 18, R.y - 40, () => { path(c, [-5, 0, -2, -9, -2, -15, 2, -15, 2, -9, 5, 0]); c.fillStyle = ["#4fc4ff", "#ff7aa8", "#7de08a", "#ffd84a"][i]; c.fill(); line(c, INK, 1.2); }); for (let i = 0; i < 3; i++) { box(c, R.x1 - 210 + i * 34, R.y - 120, 5, 34, 2, "#8f5a2a"); path(c, [R.x1 - 216 + i * 34, R.y - 122, R.x1 - 199 + i * 34, R.y - 122], false); line(c, "#a9b4cc", 6); } }
	if (R.kind === "foes") for (let i = 0; i < 4; i++) drawTorch(c, R.x0 + 80 + i * 175, R.y - 120, t, th);
	c.restore();
}
// Solid earth all around the room, painted after the ground.
function drawRoomFront(c, t, X, Y) {
	const R = G.room, th = WORLDS[G.L.w];
	c.beginPath(); c.rect(X - 30, Y - 30, VW + 60, VH + 60); c.rect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 6); c.fillStyle = th.dark; c.fill("evenodd");
	c.save(); c.beginPath(); c.rect(X - 30, Y - 30, VW + 60, VH + 60); c.rect(R.x0 - 1, R.top - 1, R.x1 - R.x0 + 2, R.y - R.top + 8); c.clip("evenodd");
	for (let i = 0; i < 46; i++) { const x = R.x0 - 260 + ((i * 173) % (R.x1 - R.x0 + 520)), y = R.top - 150 + ((i * 97) % 640); oval(c, x, y, 9 + (i % 4) * 4, 6 + (i % 3) * 2, "rgba(255,255,255,.07)"); }
	c.restore();
	c.beginPath(); c.rect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 4); line(c, INK, 4); if (R.kind !== "race") cap(c, R.x0, R.y, R.x1 - R.x0, th);
	// the way out: a ladder in a beam of light
	const x = R.exit, g = c.createLinearGradient(0, R.top, 0, R.y); g.addColorStop(0, "rgba(255,255,220,.8)"); g.addColorStop(1, "rgba(255,255,220,.05)"); path(c, [x - 12, R.top, x + 12, R.top, x + 27, R.y, x - 27, R.y]); c.fillStyle = g; c.fill();
	for (const k of [-10, 10]) { path(c, [x + k, R.top, x + k, R.y], false); line(c, INK, 6); path(c, [x + k, R.top, x + k, R.y], false); line(c, "#d59a5b", 3.4); }
	for (let y = R.y - 14; y > R.top + 6; y -= 22) { path(c, [x - 10, y, x + 10, y], false); line(c, INK, 5.4); path(c, [x - 10, y, x + 10, y], false); line(c, "#f0c088", 3); }
	path(c, [x - 6, R.y - 58 + Math.sin(t * 5) * 4, x, R.y - 70 + Math.sin(t * 5) * 4, x + 6, R.y - 58 + Math.sin(t * 5) * 4]); c.fillStyle = "#5fd36a"; c.fill(); line(c, INK, 1.6);
	if (R.host) drawHost(c, R, t);
	if (R.game) drawMini(c, R, t, X, Y);
}
function drawHost(c, R, t) {
	const h = R.host, up = h.awake > 0;
	if (R.kind === "bath") {
		at(c, h.x, h.y - 16 + Math.sin(t * 2) * 2, () => drawMonster(c, 0, t, { dir: G.p.x < h.x ? -1 : 1, open: up ? 0.9 : 0.2, arm: 0.2 }), 1, 0.92);
		box(c, h.x - 62, h.y - 38, 124, 34, 14, "#fff"); line(c, INK, 2.2); box(c, h.x - 68, h.y - 42, 136, 9, 4, "#e8f2ff"); line(c, INK, 1.8); for (const x of [-46, 40]) { oval(c, h.x + x, h.y - 3, 7, 5, "#ffc933"); line(c, INK, 1.4); }
		for (let i = 0; i < 9; i++) { const k = (t * 0.4 + i * 0.23) % 1; oval(c, h.x - 52 + i * 13, h.y - 46 + Math.sin(i * 2) * 3, 8, 7, "rgba(255,255,255,.92)"); oval(c, h.x - 60 + i * 15, h.y - 54 - k * 70, 4 * (1 - k) + 1, 4 * (1 - k) + 1, "rgba(255,255,255,.7)"); }
		at(c, h.x + 44, h.y - 45 + Math.sin(t * 3) * 2, () => PET_ART.duck(c, {}, t, 0), -1, 0.8);
	} else {
		const b = 1 + Math.sin(t * 2) * 0.03; box(c, h.x - 74, h.y - 22, 148, 20, 5, "#8f5a2a"); line(c, INK, 2); box(c, h.x + 60, h.y - 52, 12, 52, 4, "#8f5a2a"); line(c, INK, 2); oval(c, h.x + 42, h.y - 28, 24, 10, "#fff"); line(c, INK, 1.6);
		c.save(); c.translate(h.x + 34, h.y - 34); c.rotate(up ? 0.9 : 1.2); c.scale(0.86 * b, 0.86); c.translate(0, 26); drawMonster(c, 0, up ? t : 0, { dir: -1, open: up ? 0.9 : 0.12 + Math.sin(t * 2) * 0.1, arm: 0 }); c.restore();
		c.beginPath(); c.moveTo(h.x - 76, h.y - 14); c.quadraticCurveTo(h.x - 40, h.y - 66 - Math.sin(t * 2) * 4, h.x + 12, h.y - 44); c.lineTo(h.x + 16, h.y - 12); c.closePath(); c.fillStyle = "#4a7dff"; c.fill(); line(c, INK, 2); for (let i = 0; i < 4; i++) star(c, h.x - 54 + i * 18, h.y - 26 - (i % 2) * 8, 4, "#ffe45c");
		if (!up) for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = "#fff"; c.font = `${12 + k * 14}px 'Titan One', sans-serif`; c.textAlign = "center"; c.fillText("Z", h.x + 40 + k * 26 + Math.sin(k * 7) * 6, h.y - 70 - k * 62); c.globalAlpha = 1; }
	}
}

function drawLife(c, t, seen) {
	const F = G.L.life; if (!F) return;
	for (const d of F.lids) if (seen(d.x)) {
		if (d.st >= 2) { box(c, d.x - 30, d.y - 1, 60, 60, 4, "#0a0620"); line(c, "#6b3f1f", 3); if (d.st === 3 && !G.warp) { for (const [a, b] of [[-3, 5], [5, -2]]) { path(c, [d.x - 32, d.y + a, d.x + 32, d.y + b], false); line(c, INK, 9); path(c, [d.x - 32, d.y + a, d.x + 32, d.y + b], false); line(c, "#c98a4b", 6); } } else for (const k of [-1, 1]) at(c, d.x + k * 30, d.y, () => { c.rotate(1.2); box(c, 0, -3, 28, 6, 2, "#c98a4b"); line(c, INK, 1.6); }, -k); }
		else { const s = d.st ? Math.sin(t * 70) * 1.6 : 0; for (let i = 0; i < 4; i++) { box(c, d.x - 30 + i * 15 + s, d.y - 1.5, 14.4, 8.5, 1.5, i % 2 ? "#b9803f" : "#c98a4b"); line(c, "#5a3414", 1.2); oval(c, d.x - 23 + i * 15 + s, d.y + 2.5, 1.2, 1.2, "#5a3414"); } }
	}
	for (const d of F.doors) if (seen(d.x)) at(c, d.x, d.y, () => drawSecret(c, d, t));
	for (const q of F.clowns || []) { q.t += 0.016; const k = Math.min(1, q.t * 5), y = -42 * k + Math.sin(q.t * 16) * 9 * Math.exp(-q.t * 2); at(c, q.x, q.y, () => { box(c, -13, -14, 26, 14, 3, "#e8323c"); line(c, INK, 1.6); c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(i % 2 ? 5 : -5, -14 + (y + 14) * (i / 12)); line(c, INK, 2); c.translate(0, y - 8); oval(c, 0, 0, 10, 10, "#ffe3c4"); line(c, INK, 1.5); oval(c, -10, -4, 5, 6, "#ff8a2a"); oval(c, 10, -4, 5, 6, "#ff8a2a"); dot(c, -3.5, -2); dot(c, 3.5, -2); oval(c, 0, 1.5, 2.6, 2.6, "#ff3a4a"); c.beginPath(); c.arc(0, 2.5, 5, 0.3, 2.8); line(c, "#d8323c", 2); path(c, [-7, -9, 0, -24, 7, -9]); c.fillStyle = "#4a7dff"; c.fill(); line(c, INK, 1.3); oval(c, 0, -24, 2.8, 2.8, "#ffe45c"); }); }
	for (const q of F.folk) if (seen(q.x)) { FOLK_FLIP.v = q.dir || 1; if (q.shake > 0) q.shake -= 0.016; at(c, q.x + (q.shake > 0 ? Math.sin(t * 60) * 3 : 0), q.y, () => FOLK_ART[q.who](c, t + (q.x % 5), q), q.dir || 1, 1.12); }
	for (const a of F.pets) if (seen(a.x)) at(c, a.x, a.y, () => drawPet(c, a, t + (a.x0 % 5)), a.dir || 1, 0.95);
	for (const a of F.runners) if (seen(a.x)) at(c, a.x, a.y, () => drawRunner(c, a, t), a.dir);
	for (const f of F.fairies) if (seen(f.x)) at(c, f.x, f.y, () => drawFairy(c, f, t));
	if (G.angel && !G.dead) at(c, G.p.x - G.p.dir * 28, G.p.y - 58, () => drawFairy(c, { kind: "angel", t }, t), G.p.dir, 0.62);
}
// Something that is not quite right: a bush that watches you, a crack in the wall.
function drawSecret(c, d, t) {
	const u = d.t % 3.2, w = d.st === 0 && u < 0.5 ? Math.sin(u * 40) * 2.6 : 0;
	if (d.st === 0 && !d.in) {
		c.save(); c.translate(w, 0); for (const [x, y, r] of [[-13, -9, 10], [12, -9, 10.5], [-5, -20, 11], [7, -19, 10], [0, -9, 12]]) oval(c, x, y, r + 1.6, r + 1.6, INK); for (const [x, y, r] of [[-13, -9, 10], [12, -9, 10.5], [-5, -20, 11], [7, -19, 10], [0, -9, 12]]) oval(c, x, y, r, r, "#3fae6e"); for (const [x, y] of [[-14, -13], [-6, -25], [9, -23], [13, -12]]) oval(c, x, y, 3.6, 2.6, "#7fe0a0"); if (u < 1.3) for (const k of [-1, 1]) { oval(c, k * 5, -13, 3.6, 4, "#fff"); line(c, INK, 1.1); dot(c, k * 5 + 1, -12.6, 1.6); } c.restore();
	} else if (d.st === 0) {
		box(c, -17 + w, -46, 34, 46, 4, "rgba(255,255,255,.16)"); path(c, [-3 + w, -46, 4 + w, -35, -5 + w, -25, 5 + w, -14, -2 + w, 0], false); line(c, INK, 3); path(c, [4 + w, -35, 13 + w, -30], false); line(c, INK, 2); path(c, [-5 + w, -25, -14 + w, -20], false); line(c, INK, 2); if (u < 1.3) for (const k of [-1, 1]) oval(c, k * 4 + 1, -22, 1.8, 2.2, "#ffe45c");
	} else {
		c.beginPath(); c.moveTo(-20, 1); c.quadraticCurveTo(-20, -40, 0, -40); c.quadraticCurveTo(20, -40, 20, 1); c.closePath(); c.fillStyle = "#0a0620"; c.fill(); line(c, d.in ? "#b9b4c8" : "#8f5a2a", 5); line(c, INK, 1.4);
		if (d.st === 1) { const y = -54 + Math.sin(t * 5) * 4; path(c, [-8, y - 10, 0, y, 8, y - 10], false); line(c, INK, 7); path(c, [-8, y - 10, 0, y, 8, y - 10], false); line(c, "#ffe45c", 4); }
	}
}
// Speech above everything else, then the pig, then the black circle of a passage.
function drawTalk(c, t, X, seen) {
	const F = G.L.life; if (!F) return;
	for (const q of F.folk) if (seen(q.x) && q.sayT > 0) bubble(c, q.x, q.y - (q.who === "detlef" || q.who === "fredi" || q.who === "zausel" ? 72 : 52), q.say, X, FOLK[q.who].name);
	const h = G.room && G.room.host; if (h && h.sayT > 0) bubble(c, h.x, h.y - 84, h.say, X);
	c.textAlign = "center"; c.font = "15px 'Titan One', 'Arial Black', sans-serif"; c.lineJoin = "round";
	for (const a of F.pets) if (a.kind === "bly" && a.sayT > 0 && seen(a.x)) bubble(c, a.x, a.y - 44, a.say, X, a.name);
	c.textAlign = "center"; c.font = "15px 'Titan One', 'Arial Black', sans-serif"; c.lineJoin = "round";
	for (const a of [...F.pets, ...F.runners]) if (a.sayT > 0 && a.kind !== "bly" && seen(a.x)) { c.globalAlpha = Math.min(1, a.sayT * 3); c.strokeStyle = INK; c.lineWidth = 4; c.strokeText(a.say, a.x, a.y - 44); c.fillStyle = "#fff"; c.fillText(a.say, a.x, a.y - 44); c.globalAlpha = 1; }
}
// A night walk: moon, stars and fireflies shine through the dark.
function drawNightSky(c, X, Y) {
	const t = G.t, mx = VW * 0.78 - X * 0.02, my = VH * 0.2, r = Math.min(46, VH * 0.1);
	c.save(); c.globalAlpha = G.night;
	oval(c, mx, my, r * 1.5, r * 1.5, "rgba(200,220,255,.14)"); oval(c, mx, my, r + 1, r + 1, "#f2f4ff");
	for (const [x, y, k] of [[-0.35, -0.2, 0.2], [0.3, 0.3, 0.26], [0.2, -0.45, 0.13]]) oval(c, mx + x * r, my + y * r, k * r, k * r, "#ccd4f2");
	for (let i = 0; i < 16; i++) { c.globalAlpha = G.night * (0.45 + Math.sin(t * 2 + i * 1.7) * 0.35); star(c, (i * 197) % VW, 70 + ((i * 83) % (VH * 0.35)), 2.6 + (i % 3), "#fff"); }
	for (let i = 0; i < 11; i++) { const x = ((i * 157 - X + Math.sin(t * 0.8 + i) * 34) % (VW + 60) + VW + 60) % (VW + 60) - 30, y = LH * 0.62 - Y + Math.sin(t * 1.1 + i * 2) * 60 - (i % 4) * 26; c.globalAlpha = G.night * (0.5 + Math.sin(t * 3 + i * 2.1) * 0.45); oval(c, x, y, 9, 9, "rgba(220,255,110,.25)"); oval(c, x, y, 2.6, 2.6, "#eaff8a"); }
	c.restore();
}
function drawPig(c, t) {
	const q = G.L.life && G.L.life.pig; if (!q || q.t < 0 || G.room) return;
	const x = VW + 60 - q.t * 105, y = 92 + Math.sin(q.t * 2.2) * 12; if (x < -330) return;
	c.save(); c.translate(x, y); c.font = "14px 'Titan One', 'Arial Black', sans-serif"; const w = c.measureText(q.text).width + 26;
	path(c, [18, -14, 48, -12], false); line(c, INK, 1.6); c.beginPath(); c.moveTo(48, -26); for (let i = 0; i <= 8; i++) c.lineTo(48 + (w * i) / 8, -26 + Math.sin(t * 6 + i) * 2.5); for (let i = 8; i >= 0; i--) c.lineTo(48 + (w * i) / 8, 0 + Math.sin(t * 6 + i) * 2.5); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.8); c.fillStyle = "#d8321a"; c.textAlign = "left"; c.fillText(q.text, 61, -8);
	c.scale(-1, 1); for (const k of [0.6, 1]) { c.save(); c.translate(-2, -20); c.rotate(-0.5 + Math.sin(t * 18) * 0.5); oval(c, -2, -10, 5, 13 * k, "#fff"); line(c, INK, 1.3); c.restore(); } PET_ART.pig(c, {}, t, Math.sin(t * 9)); c.restore();
}
function drawWarp(c, X, Y) {
	const W = G.warp; if (!W) return;
	const k = W.t < 0.36 ? 1 - W.t / 0.36 : (W.t - 0.36) / 0.36, r = Math.max(0, k) * Math.hypot(VW, VH);
	c.beginPath(); c.rect(-10, -10, VW + 20, VH + 20); c.moveTo(G.p.x - X + r, G.p.y - 24 - Y); c.arc(G.p.x - X, G.p.y - 24 - Y, r, 0, Math.PI * 2, true); c.fillStyle = "#07031a"; c.fill();
}
