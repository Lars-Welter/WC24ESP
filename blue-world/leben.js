"use strict";
// Blue World: life in all levels. Trapdoors with cellars, secret passages, animals,
// fairies, odd people who talk, thieves and ambushes. addLife(L, n) puts them on top of a
// finished level with dice of their own, so the ground of every level stays as it is.

// Titles by day, one for every world.
const MOTTOS_1 = [
	["Ab auf die Wiese", "Splitter, überall Splitter", "Sand in den Schuhen", "Wo bin ich hier?", "Zieh dich warm an", "Kopf in den Wolken", "Trockene Kehle", "Abwärts", "Heiße Füße", "Die Burg brennt"],
	["Besuch am Wegrand", "Opa wartet schon", "Leute gibt es hier", "Kaffeeklatsch", "Kalte Nachbarn", "Gäste aus den Wolken", "Plausch im Staub", "Stimmen im Stollen", "Heiße Gespräche", "Letzte Freunde"],
	["Hühnerchaos", "Gack im Wald", "Strandhühner", "Gegacker im Nebel", "Tiefkühlhühner", "Hühner können fliegen", "Staubige Federn", "Hühner unter Tage", "Grillgefahr", "Huhn im Schloss"],
	["Nachtwanderung", "Funkelnde Nacht", "Mond über dem Meer", "Irrlichter", "Polarnacht", "Zu den Sternen", "Wüstennacht", "Schicht im Dunkeln", "Rote Nacht", "Mitternacht"],
	["Diebesbande", "Rudi war hier", "Strandräuber", "Lange Finger", "Taschen zuhalten!", "Luftpiraten", "Haltet den Dieb!", "Rudi gräbt mit", "Heiße Ware", "Rudis großer Coup"],
	["Feenflug", "Glitzer im Wald", "Feen am Strand", "Licht im Nebel", "Feenstaub im Schnee", "Flügel, überall Flügel", "Oase der Feen", "Glitzer im Gestein", "Funkelnde Hilfe", "Letzter Feenstaub"],
	["Hasenritt", "Galopp im Wald", "Strandgalopp", "Hopp durchs Moor", "Schlittenfahrt ohne Schlitten", "Regenschirm zwecklos", "Staubwolke", "Ritt durch den Stollen", "Heiße Hufe", "Sturm auf die Festung"],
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
	detlef: { name: "Dämon Detlef", where: 0, from: 101, gift: 5, lines: ["Wir streiken! Mehr Pause, weniger Lars!", "Überstunden seit Level 51. Und die Kantine! Nur Lava.", "Geh ruhig weiter. Ich habe dich nicht gesehen. Feierabend.", "Zornak zahlt uns in Kieselsteinen. Es sind nicht mal schöne.", "Ich bin eigentlich Yogalehrer. Der Baum. Der Hund. Der Dämon.", "Wenn du gewinnst, brauchst du noch einen Türsteher?", "{boss} hat mein Pausenbrot verbrannt. Schon wieder.", "Betriebsausflug war in die Lava. Fanden nicht alle gut.", "Ich habe drei Kinder und einen Drachen. Der Drache ist braver.", "Unsere Forderung: Fackeln mit Bewegungsmelder!", "Das Schild ist schwer. Kannst du mal kurz mitstreiken?", "Böse lachen musste ich in der Abendschule lernen. Mua. Ha.", "Zornak kennt nicht mal meinen Namen. Er nennt mich Dings.", "{waffe}? Oha. Ich trete lieber gleich der Gewerkschaft bei."] },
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
	const calmTypes = L.enemies.map((e) => e.type).filter((k) => ["glut", "frog", "spit", "rock", "imp", "shield", "lancer", "mage", "beetle", "golem", "robo", "wheel", "bandit", "blob", "krabbe", "schild"].includes(k)), plain = L.sea ? "krabbe" : "glut";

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
			for (let i = 0, m = 2 + (n > 30 ? 1 : 0) + (n > 80 ? 1 : 0) + (n > 150 ? 1 : 0); i < m; i++) L.enemies.push({ type: calmTypes.length ? pick(calmTypes) : plain, ...at(7 + i * 2.4), lim: [R.x0 + 90, R.x1 - 60] });
			coins(6, 9, 11); L.chests.push({ ...at(18), type: rnd() < 0.5 ? "gold" : "shield" });
		}
		if (kind === "party") { coins(4, 10, 9); F.folk.push({ ...at(12), who: "lotte", line: 5, party: true, dir: -1 }); }
		if (kind === "hens") { for (let i = 0; i < 9; i++) F.pets.push({ ...at(3 + i * 1.3), kind: "hen", x0: at(8).x, lim: [R.x0 + 14, R.x1 - 60] }); coins(5, 7, 9); }
		if (kind === "grotto") { pick([1, 2, 3, 4]); coins(3, 4, 11); coins(11, 3, 11); F.fairies.push({ x: at(8.5).x, y: R.y - 60, kind: "angel" }); }
		if (kind === "sleeper" || kind === "bath") { coins(3, 4, 11); coins(12, 3, 11); coins(7, 4, 7); R.host = { ...at(9), t: 0, awake: 0 }; }
		if (kind === "mole") { coins(9, 5, 11); F.folk.push({ ...at(6), who: "manni", line: int(0, 5), dir: -1, potion: true }); }
		L.rooms.push(R);
		return R;
	};

	// one secret passage in every level with room for it
	if (n > 2) {
		const c = place(4, (k) => k > 16);
		if (c > 0) F.doors.push({ ...spot(c), in: inside(c), st: 0, t: rnd() * 3, room: room(["treasure", "dance", "grotto", "mole", "race", "quiz", "catch"][(n * 3 + w) % 7], spot(c)) });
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
		F.ambush.push({ ...spot(c), n: 2 + (n > 40 ? 1 : 0) + (n > 130 ? 1 : 0), types: calmTypes.length ? [pick(calmTypes), pick(calmTypes)] : [plain] });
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
	// Two fairies never wait one behind the other: at least a whole screen lies between them.
	const spreadFairies = () => {
		const own = F.fairies.filter((f) => f.x < end * T), kept = F.doors.filter((d) => d.room.kind === "grotto").map((d) => d.x), far = (x) => kept.every((q) => Math.abs(q - x) >= FAIRY_GAP * T);
		for (const f of own) {
			if (!far(f.x)) {
				const ok = free.filter((c) => far((c + 0.5) * T) && used.every(([u, d]) => Math.abs(u - c) >= Math.min(3, d)) && !near(L.items, (c + 0.5) * T, 3));
				if (!ok.length) { F.fairies.splice(F.fairies.indexOf(f), 1); continue; }
				const s = spot(ok[(n * 7 + kept.length * 13) % ok.length]); f.x = s.x; f.y = s.y - 92;
			}
			kept.push(f.x);
		}
		for (const c of L.crates) if (c.pop === "fairy") { if (far(c.x)) kept.push(c.x); else c.pop = "clown"; }
	};
	// power-ups and a mount for part 1 as well
	if (!two && n > 5) for (let i = 0, m = day === 5 || day === 7 ? 2 : 1; i < m; i++) { const c = place(4); if (c > 0) L.items.push({ x: spot(c).x, y: spot(c).y - 82, type: pick(["shield", "fury", "freeze", "gold", "shield", "star"]) }); }
	if (!two && day === 6) L.items.push({ x: 8.5 * T, y: g[8] * T - 50, type: RIDES[n < 30 ? 1 : 1 + w % 4] });
	// a surprise in some crates, a flying pig now and then
	L.crates.forEach((c, i) => { const v = rnd(); if (v < 0.42) c.pop = ["hens", "fairy", "clown"][(n + i) % 3]; });
	spreadFairies();
	if (n % 6 === 3) F.pig = { at: L.arena.x0 * (0.3 + rnd() * 0.3), t: -1, text: PIG_TEXT[Math.floor(n / 6) % PIG_TEXT.length] };
}

const FAIRY_GAP = 26;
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
			mood(q, (q.party && !q.gave ? f.lines[5] : folkLine(q.who)).replace("{n}", levelNo(G.n)).replace("{welt}", WORLDS[G.L.w].name).replace("{boss}", WORLDS[G.L.w].boss).replace("{waffe}", WEAPONS[save.eq].name), 5.5); sfx.talk();
			if (!q.gave) {
				q.gave = true;
				if (q.potion && save.pot < maxPot(save)) { save.pot++; say(q.x, q.y - 90, "+1 Blautrank", "#8ff0ff"); } else if (f.gift) spill(q.x, q.y - 12, f.gift);
				if (f.spell) q.cast = 1.3;
			}
		} else if (!close && Math.abs(dx) > 170) { q.near = false; if (Math.abs(dx) > 240) q.sayT = Math.min(q.sayT || 0, 0.25); } // out of earshot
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
		if (!R.sprung) { R.sprung = true; if (R.kind === "sleeper") ambush({ x: G.p.x, y: R.y, n: 2, types: [G.L.sea ? "krabbe" : "glut"] }, true); else spill(R.host.x, R.host.y - 40, 6); }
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
	hen(c, a, t, s) {
		const m = blinks(t) ? "b" : ""; for (const [i, x] of [-3, 3].entries()) { const q = s * (i ? -4 : 4); path(c, [x, -8, x + q, 0], false); line(c, INK, 3.6); path(c, [x, -8, x + q, 0], false); line(c, "#ffa53a", 1.8); path(c, [x + q - 2, 0.6, x + q, -0.6, x + q + 3.4, 0.6], false); line(c, "#ffa53a", 1.6); }
		part(c, "hen" + m, -19, -36, 21, -2, (p) => { for (const [x, y] of [[-15, -26], [-17, -21], [-16, -16.6]]) form(p, [-8, -14, x, y - 3, x - 1, y + 1, x + 3, y + 5, -7, -10], "#eef3ff", INK, 1.2); form(p, [-12, -17, -8, -16, -2, -17, 3, -19, 4, -27, 12, -30, 12.6, -19, 12, -5, -1, -5, -13, -6, -12, -17], "#ffffff", INK, 1.6); oval(p, 3, -8, 7, 3, "#e4ecfb"); hairs(p, [4, -13, 8, -15, 7, -10], "#c3d0ea", 1.1); for (const [x, y] of [[4.8, -29], [8, -30.4], [11, -28.6]]) ball(p, x, y, 2.3, 2.6, "#ff4a4a", INK, 0.9); form(p, [12, -24, 18.6, -21.6, 12, -18.8], "#ffa53a", INK, 1); path(p, [12.4, -21.4, 16.4, -21.4], false); line(p, "#c96a10", 0.7); form(p, [11.6, -19, 10.4, -15, 12.4, -14.6, 14.4, -15.6, 13, -19], "#ff4a4a", INK, 0.8); petEye(p, 8.4, -23, 1.8, m); oval(p, 7, -20, 1.6, 1, "#ffb8c8"); });
		c.save(); c.translate(1, -13); c.rotate(-0.1 - (a.scare > 0 || a.drop ? Math.abs(Math.sin(t * 24)) * 1.1 : 0)); part(c, "henF", -13, -6, 4, 7, (p) => { form(p, [2, -2, -3, -6, -10, -4, -12, -1, -9, 0, -10, 3, -6, 3, -4, 6, 2, 2], "#e4ecfb", INK, 1.2); cur(p, [-1, 0, -5, -1, -8, -1.6], "#b0c0e0", 0.8); }, 1.4); c.restore();
	},
	sheep(c, a, t, s) {
		const q = a.squash > 0 ? 0.7 : 1, m = blinks(t) ? "b" : ""; c.save(); c.scale(1 / q, q); feet(c, [-8, -4, 5, 9], -8, "#6a6282", s);
		part(c, "schaf" + m, -21, -33, 25, -2, (p) => { fluff(p, -17, -15, 3.4, 3.4, 7, 0.2, "#fff", INK, 1.2); fluff(p, 0, -15.4, 16.4, 11.4, 17, 0.17, "#ffffff", INK, 1.6, 4); for (const [x, y] of [[-10, -17], [-4, -11], [3, -18], [-3, -22], [6, -11], [-11, -11]]) { p.beginPath(); p.arc(x, y, 2.6, 2.6, 6.6); line(p, "#cdd8f0", 1.2); } form(p, [9.4, -22, 5, -23.6, 4.6, -19, 8, -18, 11, -19], "#6a6282", INK, 1.2); form(p, [10, -21, 10, -25.6, 15, -25.6, 20.6, -25.6, 21, -19, 21.4, -11, 16, -11, 10.6, -11, 10, -21], "#6a6282", INK, 1.5); fluff(p, 14.6, -25, 5, 3.2, 8, 0.2, "#fff", INK, 1.2); petEye(p, 16.6, -19.4, 2, m, "#8ab0ff"); oval(p, 19.6, -14.8, 1.1, 0.9, "#ffb0c0"); cur(p, [19.4, -13.4, 17.6, -12.4, 16, -13.4], INK, 0.8); oval(p, 13.6, -15.6, 1.5, 1, "#ff9ab8"); ball(p, 11.6, -9, 2.2, 2.4, "#ffc933", INK, 1); }); c.restore();
	},
	hedgehog(c, a, t, s) {
		const m = blinks(t) ? "b" : "", spikes = (p, x, y, rx, ry, a0, a1, n, col, len) => { p.beginPath(); for (let i = 0; i <= n; i++) { const u = a0 + ((a1 - a0) * i) / n, v = u + (a1 - a0) / n / 2; p.lineTo(x + Math.cos(u) * rx, y + Math.sin(u) * ry); if (i < n) p.lineTo(x + Math.cos(v) * (rx + len), y + Math.sin(v) * (ry + len)); } p.closePath(); p.fillStyle = col; p.fill(); line(p, INK, 1.1); };
		if (a.hide) { part(c, "igelK", -17, -26, 17, 7, (p) => { spikes(p, 0, -9, 9, 8, 0, TAU, 16, "#7a5236", 4.6); spikes(p, 0, -9, 5.4, 4.8, 0.2, TAU + 0.2, 12, "#93663f", 4); for (let i = 0; i < 12; i++) cur(p, [Math.cos(i) * 3, -9 + Math.sin(i * 1.7) * 3, Math.cos(i) * 4, -9 + Math.sin(i * 1.7) * 4, Math.cos(i) * 5.6, -9 + Math.sin(i * 1.7) * 5.4], "#c99a6a", 0.8); }); return; }
		feet(c, [-5, 6], -4, "#d9a878", s);
		part(c, "igel" + m, -19, -27, 22, 1, (p) => { spikes(p, -1, -6, 10, 8.4, 2.9, 6.1, 9, "#7a5236", 6); form(p, [-11, -2.6, -11, -13, 0, -13.4, 9, -13, 17, -5, 9, 1, -11, -2.6], "#f0c899", INK, 1.4); spikes(p, -3, -7, 7, 5.6, 2.9, 6.4, 8, "#93663f", 4.4); cur(p, [-6, -10, -7, -13, -8.4, -15], "#c99a6a", 0.9); cur(p, [-1, -11, -1, -14, -1.6, -17], "#c99a6a", 0.9); ball(p, 4, -12, 2.6, 2.6, "#f0c899", INK, 1); oval(p, 4, -12, 1.2, 1.3, "#ff9ab0"); ball(p, 17.2, -5.4, 2.2, 2, INK); oval(p, 16.6, -6.2, 0.7, 0.6, "#fff"); petEye(p, 9.6, -7.6, 1.8, m); oval(p, 8, -4, 1.7, 1, "#ff9ab0"); cur(p, [14.6, -3.4, 13, -2, 11.4, -2.8], INK, 0.9); ball(p, -4, -19, 3.4, 3.2, "#ff5a5a", INK, 1); cur(p, [-4, -22, -3.6, -23.6, -2.6, -24], "#6b4a2f", 1); leafBlob(p, -1.8, -23, 1.7, "#6fc46a", 1); });
	},
	duck(c, a, t, s) {
		const m = blinks(t) ? "b" : ""; for (const [i, x] of [-3, 3].entries()) { const q = s * (i ? -4 : 4); path(c, [x, -6, x + q, -1], false); line(c, INK, 3.6); path(c, [x, -6, x + q, -1], false); line(c, "#ff8a2a", 1.8); shape(c, [x + q - 1.6, -1.4, x + q + 4, 0.8, x + q - 2, 0.9], "#ff8a2a", INK, 0.8); }
		part(c, "ente" + m, -19, -31, 23, -1, (p) => { p.beginPath(); p.moveTo(-17, -16.4); p.bezierCurveTo(-13, -14.6, -9, -14.4, -4, -14.6); p.bezierCurveTo(1, -14.8, 2, -17, 2, -20); p.lineTo(12, -19); p.bezierCurveTo(12.4, -14, 14.4, -9.6, 10.4, -5.6); p.bezierCurveTo(6, -1.6, -6, -1.8, -10.4, -5); p.bezierCurveTo(-13.6, -7.6, -14, -12, -17, -16.4); p.closePath(); p.fillStyle = "#ffdf5a"; p.fill(); line(p, INK, 1.5); ball(p, 7, -21, 6.8, 6.4, "#ffdf5a", INK, 1.5); oval(p, 6, -15.6, 4.4, 3, "#ffdf5a"); form(p, [4, -26.6, 3, -30, 6, -29, 8, -30.4, 8.4, -27], "#ffdf5a", INK, 1); form(p, [-8, -12, -2, -15, 3, -11, 0, -6.4, -6, -7, -9, -8, -8, -12], "#f5c63a", INK, 1.1); cur(p, [-5, -9.6, -2, -8.6, 0.6, -10], "#c98f12", 0.8); form(p, [12, -21.6, 17, -23, 21, -20.4, 18, -17, 12, -18], "#ff8a2a", INK, 1.1); cur(p, [12.6, -19.6, 16, -19, 19.6, -20], "#a84a10", 0.7); petEye(p, 8.6, -22.6, 1.9, m); oval(p, 7.6, -18.6, 1.8, 1.1, "#ffb060"); });
	},
	crab(c, a, t, s) {
		const m = blinks(t) ? "b" : ""; for (const k of [-1, 1]) { for (const j of [6, 10]) { const pp = [k * j, -6, k * (j + 6), -8, k * (j + 7 + s), 0]; path(c, pp, false); line(c, INK, 3.8); path(c, pp, false); line(c, "#ff8a68", 1.9); } const y = -20 + Math.sin(t * 5 + k) * 2; path(c, [k * 10, -10, k * 15, y + 5], false); line(c, INK, 4); path(c, [k * 10, -10, k * 15, y + 5], false); line(c, "#ff8a68", 1.8); c.save(); c.translate(k * 16, y); c.scale(k, 1); part(c, "schere", -9, -10, 9, 7, (p) => { form(p, [-5, 3, -8, -5, -3, -8, -1, -6, 0, -2, 1.4, -7, 5, -8, 8, -3, 4, 5, 0, 6.4, -5, 3], "#ff6a4a", INK, 1.4); cur(p, [-4, 0, -5, -3.6, -2.8, -5.6], "#ffc0ac", 1); }); c.restore(); }
		part(c, "krabbe" + m, -15, -26, 15, 0, (p) => { for (const k of [-1, 1]) { rope(p, [k * 4, -13, k * 4.4, -16, k * 4, -18], "#ff8a68", 1.4, INK, 1.8); petEye(p, k * 4, -20, 2.7, m, "#3a7ad0"); } p.beginPath(); p.ellipse(0, -9, 12.4, 7.8, 0, 0, TAU); p.fillStyle = "#ff6f50"; p.fill(); line(p, INK, 1.6); for (const [x, y, r] of [[-7, -12.4, 1.4], [6.6, -13, 1.2], [0, -14, 1]]) oval(p, x, y, r, r * 0.8, "#ffa98f"); form(p, [-3.6, -8.4, 0, -7.4, 3.6, -8.4, 2, -4.4, 0, -4.4, -2, -4.4, -3.6, -8.4], "#8a2430", INK, 0.9); for (const x of [-8, 8]) oval(p, x, -8, 2, 1.2, "#ff9ec2"); cur(p, [-9, -11, -8, -14.6, -4, -15.6], "#ffd0c4", 1.1); });
	},
	snail(c, a, t) {
		const k = Math.sin(t * 2) * 1.5, m = blinks(t) ? "b" : ""; c.beginPath(); c.moveTo(-15 - k, 0); c.bezierCurveTo(-10, -5, -2, -6, 5, -6); c.bezierCurveTo(10, -6.4, 8, -11, 9, -13.6); c.bezierCurveTo(11, -17.4, 18, -17, 19, -12); c.bezierCurveTo(20, -7, 19.6, -4, 18 + k, -1.6); c.quadraticCurveTo(17 + k, 0.4, 14, 0.4); c.closePath(); c.fillStyle = lin(c, 0, -16, 0, 1, "#fbedc6", "#dcc080"); c.fill(); line(c, INK, 1.5); for (const x of [-9, -4, 1, 6]) cur(c, [x, -0.4, x + 1.4, -1.6, x + 3, -0.6], "#c9ac70", 0.8);
		part(c, "schnecke" + m, -15, -27, 22, 0, (p) => { for (const x of [11.6, 16.4]) { rope(p, [x, -14, x + 1, -18, x + 1.8, -20], "#f2dfae", 1.2, INK, 1.8); petEye(p, x + 1.9, -21.4, 2, m, "#5a8a3a"); } cur(p, [12.4, -9.6, 14.4, -8, 16.8, -9.8], INK, 1); oval(p, 11.4, -10.6, 1.5, 0.9, "#ff9ab0"); ball(p, -2, -12.4, 10.6, 10.4, "#d58ae6", INK, 1.6); p.beginPath(); for (let i = 0; i < 30; i++) { const r = i * 0.29, q = i * 0.42; p.lineTo(-2 + Math.cos(q) * r, -12.4 + Math.sin(q) * r); } line(p, "#8a4aa6", 2); for (let i = 0; i < 6; i++) oval(p, -2 + Math.cos(i * 1.05 + 0.4) * 8.4, -12.4 + Math.sin(i * 1.05 + 0.4) * 8.2, 0.9, 0.9, "#ffe0ff"); petals(p, -6, -21, 2.8, 5, "#fff", "#ffd84a", INK, 0.6); }); 
	},
	penguin(c, a, t, s) {
		const m = blinks(t) ? "b" : ""; c.save(); if (a.slide > 0) { c.translate(-4, -9); c.rotate(1.45); c.translate(0, 12); } for (const x of [-4, 5]) ball(c, x, -1, 5, 2.6, "#ffa53a", INK, 1.1); c.rotate(s * 0.08);
		for (const k of [-1, 1]) { c.save(); c.translate(k * 10, -20); c.rotate(-k * (0.35 + (a.slide > 0 ? 0.9 : Math.abs(s) * 0.4))); part(c, "pingF", -4, -3, 4, 15, (p) => ball(p, 0, 6, 3, 8, "#33448a", INK, 1.2), 1.2); c.restore(); }
		part(c, "ping" + m, -14, -35, 15, 0, (p) => { form(p, [-10.6, -10, -12, -31, 0, -31.4, 12, -31, 11, -10, 9.6, -0.6, 0, -0.6, -9.6, -0.6, -10.6, -10], "#33448a", INK, 1.6); form(p, [-5, -8, -7, -26, -2, -28, 2, -28.4, 3, -26, 5, -28.6, 9, -27, 11.4, -24, 9.6, -9, 8, -1.8, 2, -1.8, -4, -2, -5, -8], "#ffffff"); fluff(p, 2.4, -8, 6, 5.6, 12, 0.08, "#eef4ff"); petEye(p, -0.4, -23, 2.1, m, "#3a7ad0"); petEye(p, 7, -23, 2, m, "#3a7ad0"); form(p, [1, -20.8, 4, -22, 10.6, -19.4, 5, -16.8, 1, -18.8], "#ffa53a", INK, 1); for (const x of [-2.4, 9]) oval(p, x, -19, 1.7, 1.1, "#ffa8c0"); form(p, [-10, -16, 2, -11.6, 11, -16, 11, -12.8, 2, -8.6, -10, -12.8], "#ff5a6a", INK, 1.1); for (const x of [-5, 1, 6]) cur(p, [x, -13.4 + Math.abs(x - 1) * -0.2, x + 0.6, -12, x, -10.6], "#fff", 0.9); cur(p, [-3, -34, 0, -34.6, -1, -31.4], INK, 1.3); }); c.restore();
	},
	cat(c, a, t, s) {
		const m = blinks(t) ? "b" : "", w = Math.sin(t * 3) * 4; feet(c, [-9, -5, 5, 9], -7, "#ff9d4a", s); rope(c, [-11, -12, -24, -14, -19 + w, -29], "#ff9d4a", 3.6); cur(c, [-19.6 + w * 0.7, -24, -19.6 + w * 0.8, -26, -19 + w, -29], "#fff3e0", 3.2);
		part(c, "katze" + m, -15, -37, 27, -3, (p) => { fluff(p, -1, -12, 12.4, 7.8, 24, 0.045, "#ffa556", INK, 1.6); for (const x of [-7, -2.4, 2]) cur(p, [x, -18.6, x - 1, -16, x + 0.6, -13], "#d9691e", 1.9); oval(p, 1, -7, 7, 2.6, "#fff0dc"); for (const [x, d] of [[7, -1], [18, 1]]) { form(p, [x - 3, -24, x + d * 1.4, -33.6, x + d * 1.6, -33, x + 4, -30, x + 3.4, -24], "#ffa556", INK, 1.4); shape(p, [x - 1.2, -26, x + d * 1.2, -30.4, x + 2, -26], "#ff9ec2"); } fluff(p, 12.5, -21, 8.8, 7.4, 20, 0.045, "#ffa556", INK, 1.6); for (const x of [10.4, 12.6, 14.8]) cur(p, [x, -27.6, x, -26, x + 0.2, -24.8], "#d9691e", 1.3); oval(p, 13.2, -17.4, 4.2, 2.6, "#fff0dc"); petEye(p, 9.4, -21.6, 2.1, m, "#5fae3a"); petEye(p, 16.4, -21.6, 2.1, m, "#5fae3a"); form(p, [12, -19, 13.2, -19.8, 14.4, -19, 13.2, -17.6], "#ff6a8a", INK, 0.6); cur(p, [13.2, -17.8, 12.4, -16, 10.6, -16.8], INK, 0.9); cur(p, [13.2, -17.8, 14, -16, 15.8, -16.8], INK, 0.9); for (const y of [0, 2]) { cur(p, [18, -18.6 + y, 21, -19 + y, 25, -19.6 + y * 1.4], INK, 0.6); cur(p, [7.6, -18.4 + y, 5, -18.6 + y, 1.6, -19 + y * 1.4], INK, 0.6); } cur(p, [6, -15, 12, -11.6, 18.6, -14.6], "#3f78f0", 2.2); ball(p, 12, -12, 2, 2.1, "#ffc933", INK, 0.9); });
	},
	pig(c, a, t, s) {
		const q = a.squash > 0 ? 0.7 : 1, m = blinks(t) ? "b" : ""; c.save(); c.scale(1 / q, q); feet(c, [-9, -5, 6, 10], -7, "#ff9ec2", s); c.beginPath(); c.arc(-17, -16, 3.4, 0, 5); line(c, INK, 3.4); c.beginPath(); c.arc(-17, -16, 3.4, 0, 5); line(c, "#ff9ec2", 1.6);
		part(c, "schwein" + m, -18, -35, 26, -2, (p) => { p.beginPath(); p.ellipse(-1, -14, 15.4, 10.8, 0, 0, TAU); p.fillStyle = "#ffbcd4"; p.fill(); line(p, INK, 1.7); for (const [x, y, r] of [[-8, -18, 3], [-3, -8, 2.4], [-11, -11, 1.8]]) oval(p, x, y, r, r * 0.75, "#ff9ec2"); for (const [x, d] of [[7.4, -1], [16, 1]]) form(p, [x - 3, -22, x + d * 3, -31, x + d * 4, -30.6, x + 5, -27, x + 3, -21.6], "#ff94b8", INK, 1.3); ball(p, 12, -17, 9, 8.4, "#ffbcd4", INK, 1.6); ball(p, 17.4, -14.6, 4.8, 4.2, "#ff94b8", INK, 1.2); oval(p, 15.8, -14.6, 0.9, 1.3, "#a83a64"); oval(p, 19, -14.6, 0.9, 1.3, "#a83a64"); petEye(p, 9.4, -19.4, 2, m); petEye(p, 16.6, -20.4, 1.8, m); cur(p, [12.4, -11.4, 14.4, -9.8, 17, -10.2], INK, 0.9); oval(p, 8, -14.6, 1.8, 1.1, "#ff8ab0"); cur(p, [-9, -21, -2, -24.6, 3, -23.6], "#ffe4ee", 1.4); }); c.restore();
	},
	owl(c, a, t) {
		path(c, [-14, -0.5, 14, -0.5], false); line(c, INK, 5.4); path(c, [-14, -0.5, 14, -0.5], false); line(c, "#a86a34", 3); leafBlob(c, 13, -2, 3, "#6fc46a", 2);
		part(c, "eule", -15, -31, 15, 2, (p) => { fluff(p, 0, -14, 11.4, 13.2, 22, 0.05, "#b5834f", INK, 1.6); fluff(p, 0, -9, 7.4, 8.4, 14, 0.08, "#f0dcb8"); scales(p, -4, -12, 4, -4, 4, "#c99a62", 0.9); for (const k of [-1, 1]) { form(p, [k * 8, -20, k * 14, -14, k * 11, -4, k * 8, -6, k * 7.4, -12], "#93663a", INK, 1.2); for (const x of [-1.6, 0, 1.6]) cur(p, [k * 3.6 + x, -1.4, k * 3.6 + x, 0.4, k * 3.6 + x * 1.3, 1], "#ffa53a", 1.3); } });
		c.save(); c.translate(0, -21); c.rotate(a.hide ? Math.sin(t * 3) * 0.5 : 0); part(c, "euleK" + (Math.sin(t * 1.3) > 0.96 ? "b" : ""), -13, -13, 13, 9, (p) => { form(p, [-10, -2, -12, -8, -9.6, -12, -5, -10, 0, -7.6, 5, -10, 9.6, -12, 12, -8, 10, -2, 9, 5, 0, 5.4, -9, 5, -10, -2], "#b5834f", INK, 1.4); for (const k of [-1, 1]) { ball(p, k * 4.7, 0, 5, 5.2, "#fff6e4", INK, 1.1); if (Math.sin(t * 1.3) > 0.96) lid(p, k * 4.7, 0, 3.4, false); else { oval(p, k * 4.7, 0, 3.6, 3.9, "#ffb52a"); oval(p, k * 4.7, 0.2, 2.4, 2.8, INK); oval(p, k * 4.7 - 0.9, -1.1, 1, 1, "#fff"); } } form(p, [-1.8, 1.8, 0, 1, 1.8, 1.8, 1, 4, 0, 6, -1, 4, -1.8, 1.8], "#ffa53a", INK, 0.9); }); c.restore();
	},
	squirrel(c, a, t, s) {
		const m = blinks(t) ? "b" : ""; c.save(); c.translate(-6, -6); c.rotate(Math.sin(t * 2.4) * 0.05); part(c, "hornS", -19, -30, 9, 6, (p) => { form(p, [2, 3, -18, 0, -13, -18, -9, -29, 0, -24, 6, -20, 1, -15, -3, -12, 3, -4], "#e0742f", INK, 1.5); cur(p, [-2, 0, -12, -4, -8, -17, -6, -22, -1, -20.6], "#ffb57a", 2.6); hairs(p, [-11, -8, -11, -14, -5, -24], "#b9521a", 1.4, 0.9); }); c.restore(); feet(c, [-2, 5], -5, "#b9521a", s);
		part(c, "horn" + m, -9, -33, 18, -1, (p) => { fluff(p, 1, -10, 7.6, 8.6, 16, 0.05, "#f0863f", INK, 1.5); fluff(p, 3.4, -8, 4.4, 6, 10, 0.08, "#ffe8cc"); for (const x of [2.6, 8.4]) { form(p, [x - 2, -24, x - 1.4, -31, x + 0.6, -32, x + 2.6, -29, x + 2.4, -24], "#f0863f", INK, 1.2); cur(p, [x, -30, x + 0.4, -32, x + 0.8, -33], "#b9521a", 1); } fluff(p, 6.4, -20, 7, 6, 16, 0.045, "#f0863f", INK, 1.5); oval(p, 9.4, -17.6, 3.6, 2.4, "#ffe8cc"); petEye(p, 7.6, -21, 2.2, m); ball(p, 12.8, -19.4, 1.3, 1.1, INK); cur(p, [12, -18, 10.6, -16.8, 9.2, -17.4], INK, 0.9); oval(p, 5, -17.8, 1.6, 1, "#ff9a9a"); ball(p, 9.4, -10, 3.4, 3.8, "#b5743a", INK, 1.1); form(p, [5.8, -11.6, 7, -14.6, 9.4, -14.4, 12, -14.4, 13, -11.6, 9.4, -10.6, 5.8, -11.6], "#7a4a22", INK, 0.9); ball(p, 5.8, -9, 1.9, 1.7, "#f0863f", INK, 0.9); });
	},
	bly(c, a, t, s) { c.save(); c.translate(0, a.run ? -Math.abs(s) * 7 : 0); c.scale(a.size || 1, a.size || 1); drawBly(c, t, a.col, 1); c.restore(); },
	turtle(c, a, t, s) {
		const m = blinks(t) ? "b" : ""; if (!a.hide) { feet(c, [-8, 7], -4, "#8adc98", s); shape(c, [-14, -4, -19, -2.4, -14, -1.4], "#8adc98", INK, 1.1); part(c, "schildK" + m, 6, -20, 25, -3, (p) => { form(p, [8, -7, 12, -9, 11, -14, 13, -18.6, 18, -18, 23.6, -17, 22.4, -11, 20, -6.6, 14, -7, 8, -4], "#8adc98", INK, 1.4); petEye(p, 17.4, -13.6, 1.9, m, "#3a7a4a"); cur(p, [21.6, -11, 19.4, -8.8, 16.6, -9.8], INK, 1); oval(p, 14.6, -10.6, 1.5, 0.9, "#ff9ab0"); }); }
		part(c, "schildP" + (a.hide ? 1 : 0), -18, -26, 18, 2, (p) => { p.beginPath(); p.moveTo(-14.6, -3); p.bezierCurveTo(-13, -29, 13, -29, 14.6, -3); p.closePath(); p.fillStyle = "#4caf78"; p.fill(); line(p, INK, 1.7); for (const [x, y, r] of [[-7.6, -8, 3.4], [7.6, -8, 3.4], [0, -15, 4], [0, -6.4, 2.8]]) { p.beginPath(); for (let i = 0; i < 6; i++) p.lineTo(x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r * 0.9); p.closePath(); p.fillStyle = "#86dca8"; p.fill(); line(p, "#2a7a50", 1.1); } cur(p, [-9, -14, -6, -20, -1, -21], "#c8f7d8", 1.4); box(p, -15.6, -4.6, 31, 4.8, 2.2, "#f2dfae"); line(p, INK, 1.3); for (const x of [-10, -4, 2, 8]) cur(p, [x, -3.6, x + 0.4, -2, x, -0.8], "#c9ac70", 0.8); if (a.hide) for (const x of [6, 10]) { oval(p, x, -7.6, 1.6, 2, "#fff"); oval(p, x + 0.3, -7.4, 0.8, 1.1, INK); } });
	},
};
function drawPet(c, a, t) { PET_ART[a.kind](c, a, t, a.run || a.drop ? Math.sin(t * 18) : 0); }

function drawRunner(c, a, t) {
	const s = a.run ? Math.sin(t * 20) : 0, hop = a.run ? -Math.abs(Math.sin(t * 11)) * (a.kind === "gold" ? 12 : 4) : 0, m = blinks(t) ? "b" : "";
	c.save(); c.translate(0, hop);
	if (a.kind === "gold") { halo(c, "gold", 0, -16, 34, "255,228,92"); drawBly(c, t * 1.6, "#ffcf3a", 1); star4(c, -20, -30 + Math.sin(t * 6) * 4, 6, "#fff"); star4(c, 18, -36 - Math.sin(t * 6) * 4, 5, "#fff"); star4(c, 20, -8 + Math.sin(t * 5) * 3, 4, "#fff6c0"); }
	else {
		c.save(); c.translate(-9, -10); c.rotate(-0.5 + s * 0.15); ringTail(c, "#b0b9cf", "#434a64"); c.restore(); feet(c, [-4, 5], -7, "#434a64", s);
		part(c, "rudiS", -24, -40, -1, -11, (p) => { form(p, [-17, -31, -23, -22, -19, -15, -12, -11.6, -5, -15, -1, -22, -8, -31], "#d0944f", INK, 1.6); form(p, [-17, -31, -16, -35, -18, -37, -12, -35, -7, -37, -9, -35, -8, -31], "#d0944f", INK, 1.2); path(p, [-17, -31, -8, -31], false); line(p, "#8f5a2a", 2.4); shape(p, [-19, -24, -14, -25, -13.4, -20, -18.4, -19], "#e8b878", "#8f5a2a", 0.9); star(p, -9.6, -21, 2.6, "#ffe45c"); });
		part(c, "rudi" + m, -12, -43, 19, -2, (p) => { fluff(p, 0, -15, 10.4, 11.2, 24, 0.04, "#a7b0c8", INK, 1.6); fluff(p, 2.4, -12, 6.2, 7.4, 13, 0.08, "#e6eaf6"); for (const k of [-1, 1]) { ball(p, 4 + k * 7.4, -34.4, 4.2, 4.6, "#a7b0c8", INK, 1.3); oval(p, 4 + k * 7.4, -34, 2, 2.4, "#ffb0c4"); } fluff(p, 4, -27, 11.8, 9, 26, 0.04, "#a7b0c8", INK, 1.6); form(p, [-7, -31, -1, -34, 4, -30.6, 9, -34, 15, -31, 15.4, -25, 9.6, -24.4, 6, -24.6, 4, -27.4, 2, -24.6, -2, -24.4, -7.4, -25, -7, -31], "#343a55"); oval(p, 5.4, -22, 5, 3.4, "#e6eaf6"); for (const x of [-0.6, 8.8]) { if (m) lid(p, x, -28.4, 2.4, false, "#fff"); else eye(p, x, -28.4, 3, 3.4, "#5a8a3a", 0.4); } ball(p, 6.4, -23.8, 1.9, 1.5, INK); oval(p, 5.8, -24.4, 0.6, 0.5, "#fff"); cur(p, [6.4, -22.4, 5.4, -20, 2.6, -21.4], INK, 1); cur(p, [6.4, -22.4, 7.6, -20.2, 10, -21.6], INK, 1); for (const x of [-5, 13]) oval(p, x, -23, 1.6, 1, "#ff9ab8"); for (const y of [0, 2]) cur(p, [11.6, -23 + y, 14.6, -23.4 + y, 18, -23.4 + y * 1.4], INK, 0.5); rope(p, [-7, -17, -9, -20, -8, -24], "#a7b0c8", 2.6, INK, 2.2); });
		if (a.st) drawCoin(c, -12, -40, t);
	}
	c.restore();
}

function drawFairy(c, f, t) {
	const [col] = FAIRIES[f.kind], y = Math.sin((f.t || 0) * 2) * 8, hair = f.kind === "bunny" ? "#7a3ac9" : "#ff8a3a";
	for (let i = 1; i < 6; i++) { const k = (t * 1.4 + i * 0.37) % 1; c.globalAlpha = 0.8 * (1 - k); star4(c, Math.sin(i * 2.4 + t) * 13, y + 8 + k * 32, 5 * (1 - k) + 1, i % 2 ? "#fff" : col); } c.globalAlpha = 1;
	c.save(); c.translate(0, y); part(c, "fglow", -40, -40, 40, 40, (p) => { p.fillStyle = rad(p, 0, 0, 40, "rgba(255,255,255,.75)", "rgba(255,255,255,0)"); p.fillRect(-40, -40, 80, 80); }, 0);
	const u = Math.sin(t * 26) * 0.3;
	for (const k of [-1, 1]) for (const [a, l, h] of [[-0.75, 17, 6], [0.35, 12, 4.6]]) { c.save(); c.scale(k, 1); c.rotate(a + u); part(c, "wing" + l + col, 0, -8, 24, 8, (p) => { form(p, [1, 0, l * 0.5, -h * 1.7, l * 1.3, -h * 0.4, l * 1.34, h * 0.9, l * 0.6, h * 0.9, l * 0.3, h * 0.6, 1, 0], "rgba(235,250,255,.88)", "#6fa8e8", 1.1); cur(p, [2, 0, l * 0.5, -h * 0.4, l * 1.1, 0], "#a9d0f5", 0.7); cur(p, [l * 0.5, -1, l * 0.8, h * 0.4, l, h * 0.4], "#a9d0f5", 0.6); oval(p, l * 1.06, -h * 0.1, 1.5, 1.3, col); }, 0); c.restore(); }
	for (const x of [-2.4, 2.4]) { rope(c, [x, 11, x, 15, x + Math.sin(t * 6) * 1.5, 18.6], "#f6c79e", 2, INK, 1.8); oval(c, x + Math.sin(t * 6) * 1.5 + 0.4, 19.4, 2, 1.4, col); }
	part(c, "fairy" + f.kind + (blinks(t) ? 1 : 0), -12, -28, 13, 16, (p) => {
		form(p, [-3, -4, -5, 4, -8.4, 11, -5.6, 14.6, -3, 12, 0, 16, 3, 12, 5.6, 14.6, 8.4, 11, 5, 4, 3, -4, 0, -6, -3, -4], col, INK, 1.4); cur(p, [-1, 0, -2.6, 6, -3, 10], dk(col, 0.25), 0.8); cur(p, [1.6, 0, 3, 5, 3.4, 9], dk(col, 0.25), 0.8); cur(p, [-3.6, 1.4, 0, 3.4, 3.8, 1.4], "#fff", 1.4); rope(p, [-3.4, -1, -7.6, 2, -6.4, 6], "#f6c79e", 2, INK, 1.8);
		ball(p, 0, -11, 7.4, 7.2, "#f9d2ae", INK, 1.4); for (const k of [-1, 1]) { if (blinks(t)) lid(p, k * 2.8 + 0.3, -10.4, 1.6, false); else eye(p, k * 2.8 + 0.3, -10.4, 2, 2.6, "#3a8ad8", 0.2); oval(p, k * 5.2, -7.4, 1.4, 0.9, "#ff9ab0"); } cur(p, [-1.4, -7, 0.3, -5.4, 2, -7], INK, 1);
		form(p, [-7.8, -8.6, -9.6, -19, 0, -20, 9.6, -19, 7.8, -8.6, 7.4, -13, 4, -14.6, 1, -11.6, -2.4, -15, -5, -12.4, -7.8, -8.6], hair, INK, 1.3); cur(p, [-4.6, -16.6, 0, -18.6, 4, -17], lt(hair, 0.4), 1.1); ball(p, 0, -21.6, 3.8, 3.6, hair, INK, 1.2); petals(p, 5.4, -17.4, 2.8, 5, "#fff", "#ffd84a", INK, 0.6);
	});
	rope(c, [4, 2, 9, 1, 12, -4], "#f6c79e", 2, INK, 1.8); cur(c, [11.6, -3, 13, -5, 14, -8], "#a86a34", 1.4); star(c, 14, -9, 5, "#ffe45c"); line(c, INK, 1); c.restore();
}

const FOLK_ART = {
	opa(c, t) {
		drawBly(c, t * 0.4, "#8fb0dc", 1);
		part(c, "opa", -14, -32, 24, 6, (p) => {
			for (const k of [-1, 1]) { cur(p, [k * 2.4, -23, k * 5.4, -26, k * 9.4, -22.6], INK, 3.4); cur(p, [k * 2.4, -23, k * 5.4, -26, k * 9.4, -22.6], "#fff", 2); ball(p, k * 5.1, -16.4, 5, 5.4, "rgba(255,255,255,.14)", "#8f5a2a", 1.5); cur(p, [k * 7, -19.4, k * 8.2, -18, k * 8.4, -16.4], "#fff", 0.9); } cur(p, [-0.8, -17, 0, -17.8, 0.8, -17], "#8f5a2a", 1.4);
			form(p, [-9, -8.4, -11, -2, -7.4, 0.4, -6, 4, -3, 2.6, 0, 6.4, 3, 2.6, 6, 4, 7.4, 0.4, 11, -2, 9, -8.4, 5, -5.6, 0, -8, -5, -5.6, -9, -8.4], "#fff", INK, 1.3); for (const x of [-5, -1.6, 1.8, 5]) cur(p, [x, -5, x * 1.3, -2, x * 0.9, 1.4], "#c3cfe6", 0.7); form(p, [0, -8.6, -4, -10, -7, -6.8, -3.4, -5.4, 0, -7.4, 3.4, -5.4, 7, -6.8, 4, -10, 0, -8.6], "#fff", INK, 1);
			rope(p, [18, 1, 18.6, -11, 18, -21, 17.4, -26, 13.6, -24.6], "#a86a34", 2.2); cur(p, [18.4, -3, 18.8, -11, 18.4, -18], "#d9a066", 0.6); ball(p, 13, -9, 3, 2.8, "#8fb0dc", INK, 1.2);
		});
	},
	lotte(c, t, q) {
		const j = q && q.party ? -Math.abs(Math.sin(t * 6)) * 16 : 0; c.save(); c.translate(0, j); c.scale(0.86, 0.86); drawBly(c, t * 1.4, "#ff9ec2", 1); lotteBow(c); c.restore();
	},
	fritz(c, t) {
		flameBody(c, 28, 36, t * 1.2, ["#ff9a4a", "#ffc36a", "#ffeaa0"]);
		part(c, "fritz" + (blinks(t) ? 1 : 0), -14, -28, 24, 4, (p) => {
			for (const k of [-1, 1]) { ball(p, k * 6, -1, 4, 2.4, "#c94a1a", INK, 1.2); if (blinks(t)) lid(p, k * 5, -14.6, 2.8, false); else eye(p, k * 5, -14.6, 3.7, 4.5, "#c9601a", 0.4); cur(p, [k * 8, -20, k * 5, -22.4, k * 2.4, -21.2], "#a8401a", 1.5); oval(p, k * 9.2, -9.4, 2.2, 1.4, "#ff7a6a"); }
			form(p, [-3.4, -9, 0, -7.6, 3.4, -9, 2, -4.6, 0, -4.4, -2, -4.6, -3.4, -9], "#8a2a1a", INK, 0.9); fangs(p, [-1.4, -8.4], 0.8); rope(p, [9, -8, 13, -6, 15.4, -10], "#ff9a4a", 3); ball(p, 15.8, -10.6, 2.6, 2.4, "#ffc36a", INK, 1.1);
		});
		cur(c, [14.6, -4, 16, -12, 17, -20], "#3f9e4a", 2.2); cur(c, [16, -9, 20, -9, 21, -12.6], "#5fc46a", 2.4); petals(c, 17, -23, 6.4, 7, "#ff9ec2", "#ffe45c", INK, 0.8, t);
	},
	manni(c, t) {
		part(c, "manni" + (blinks(t) ? 1 : 0), -23, -40, 23, 8, (p) => {
			ball(p, 0, -1, 20, 5.4, "#7a5636", INK, 1.5); for (const [x, y, r] of [[-15, -3.4, 3], [13, -4, 3.6], [-7, 1, 2.6], [6, 2, 2.2], [18, -1, 2]]) stone(p, x, y, r, "#a8794e", x, "#4a2f18", 0.9);
			fluff(p, 0, -14, 13, 15, 26, 0.05, "#6a5870", INK, 1.7); fluff(p, 3, -7.6, 8, 7.6, 14, 0.1, "#a48fae"); hairs(p, [-8, -10, -9, -16, -7, -4, 2, -4, 5, -7], "#4a3b50", 1.1);
			for (const k of [-1, 1]) { ball(p, k * 13, -8, 5.8, 4.4, "#ffb3a0", INK, 1.3); for (const q of [-2.6, 0, 2.6]) shape(p, [k * 13 + q - 1, -4.6, k * 13 + q, -1.2, k * 13 + q + 1, -4.6], "#fff4e0", INK, 0.7); }
			ball(p, 9, -15.4, 5.4, 4, "#ff8fa0", INK, 1.3); oval(p, 10.4, -16.6, 1.7, 1, "#fff"); for (const q of [-13, -11.6]) cur(p, [12, q, 16, q, 19, q - 1], INK, 0.6); cur(p, [2, -10.4, 6, -7.6, 9.4, -10], INK, 1.3); box(p, 4.4, -9.4, 2.6, 2.4, 0.6, "#fff"); line(p, INK, 0.7);
			for (const k of [-1, 1]) { ball(p, 2 + k * 5, -21, 4.6, 4.6, "#cdeeff", "#7a4a1a", 1.8); if (blinks(t)) lid(p, 2 + k * 5, -21, 2, false); else oval(p, 2.6 + k * 5, -20.8, 1.4, 1.9, INK); cur(p, [k * 5, -23, 1 + k * 5, -24, 2.6 + k * 5, -23.8], "#fff", 0.9); }
			p.beginPath(); p.arc(0, -25, 12.4, 3.14, 0); p.closePath(); p.fillStyle = "#ffc933"; p.fill(); line(p, INK, 1.6); form(p, [-14.6, -25, 0, -28.4, 15.6, -24.6, 0, -23, -14.6, -25], "#e8a01a", INK, 1.2); cur(p, [-7, -34, -8.6, -31, -9, -27.4], "#fff0a8", 1.4); ball(p, 7, -31, 4.4, 4, "#fffbe0", INK, 1.3); oval(p, 7, -31, 2.2, 2, "#ffe45c");
		}); halo(c, "lamp", 9, -31, 20, "255,240,170");
	},
	zausel(c, t) {
		const y = Math.sin(t * 2);
		part(c, "zausel" + (blinks(t) ? 1 : 0), -18, -40, 18, 5, (p) => {
			for (const k of [-1, 1]) form(p, [k * 3, 1, k * 3, -4, k * 8, -3, k * 13, -3, k * 11.4, 1.4, k * 7, 2.4, k * 3, 1], "#8f5a2a", INK, 1.2);
			form(p, [-14, 0, -12, -16, -7, -27, 0, -30, 7, -27, 12, -16, 14, 0, 10, -2.6, 7, 0, 3.4, -2.4, 0, 0, -3.4, -2.4, -7, 0, -10, -2.6, -14, 0], "#6a3ac9", INK, 1.7); cur(p, [-9, -4, -8, -14, -6, -20], "#4a2496", 1); cur(p, [9.4, -4, 8.4, -14, 6, -20], "#4a2496", 1); for (const [x, q] of [[-9.6, -6], [9.4, -9], [5.4, -4]]) star(p, x, q, 2.8, "#ffe45c");
			ball(p, 0, -31, 8.4, 7.8, "#f6c79e", INK, 1.5); if (blinks(t)) for (const x of [-2.4, 4]) lid(p, x, -33, 2, false, INK); else { eye(p, -2.4, -33, 2.5, 3, "#3a7ad0", 0.4); eye(p, 4, -33, 2.7, 3.2, "#3a7ad0", 0.4); } for (const [a, b] of [[-5, -1], [1.6, 6.6]]) { cur(p, [a, -36, (a + b) / 2, -38, b, -36.4], INK, 2.6); cur(p, [a, -36, (a + b) / 2, -38, b, -36.4], "#fff", 1.5); }
			form(p, [-8.4, -31, -11.6, -20, -7.6, -14, -5, -7, 0, -5, 6, -8, 8.4, -14, 11.6, -20, 8.4, -31, 5, -25.6, 0.6, -27.6, -4, -25.6, -8.4, -31], "#fff", INK, 1.4); for (const x of [-5, -1.6, 2, 5.4]) cur(p, [x, -24, x * 1.5, -17, x * 0.6, -10], "#c3cfe6", 0.8); ball(p, 1.4, -29.4, 3.2, 2.5, "#ff9e8a", INK, 1); oval(p, 0.6, -30.2, 1, 0.7, "#ffd8cc"); for (const x of [-6, 6.6]) oval(p, x, -29.4, 1.6, 1.1, "#ffa8a0");
		});
		c.save(); c.translate(0, -36); c.rotate(y * 0.03); part(c, "zhat", -16, -28, 16, 6, (p) => { form(p, [-10.6, 0, -8, -14, -2, -24, 5, -22, 5.6, -14, 8, -8, 10.6, 0, 0, 3, -10.6, 0], "#6a3ac9", INK, 1.6); cur(p, [-2, -23, 2, -16, 1, -10], "#4a2496", 0.9); star(p, 0.6, -9, 4, "#ffe45c"); star(p, -4.6, -4, 2, "#fff"); form(p, [-14, 1, 0, -4, 14, 1, 0, 5.4, -14, 1], "#7d4ae0", INK, 1.5); cur(p, [-10, -0.6, 0, -4, 10, -0.8], "#ffc933", 1.6); }); c.restore();
		rope(c, [11, -13, 16, -20, 20, -29], "#a86a34", 2.2); ball(c, 13, -16.6, 2.8, 2.6, "#f6c79e", INK, 1.2); halo(c, "wand", 21, -31, 16, "160,240,255"); star(c, 21, -31, 5.4 + Math.sin(t * 8) * 1.4, "#8ff0ff"); line(c, INK, 1); star4(c, 27, -38 + y * 2, 2.6, "#fff");
	},
	knut(c, t) {
		const k = Math.sin(t * 7), b = (p1, w = 2.8) => { path(c, p1, false); line(c, INK, w + 2.4); for (let i = 0; i < p1.length; i += 2) ball(c, p1[i], p1[i + 1], w * 0.72, w * 0.68, "#f4f0e2", INK, 1); path(c, p1, false); line(c, "#f4f0e2", w); };
		for (const [x, s] of [[-5, -1], [5.4, 1]]) form(c, [x - 4, 1, x - 4, -3.4, x + s, -3.6, x + 6, -3, x + 6, 1, x, 2, x - 4, 1], "#e8323c", INK, 1.2);
		b([-3, -16, -7 - k * 3, -8, -5, -2]); b([3, -16, 8 - k * 3, -8, 5, -2]); form(c, [-6, -17.6, -3, -14, 0, -15.4, 3, -14, 6, -17.6, 0, -20.6, -6, -17.6], "#f4f0e2", INK, 1.3); b([0, -17, k, -32], 3); for (const y of [-21.6, -25.4, -29.2]) b([-7 + (y + 29) * 0.12, y + 0.8, 0, y - 0.6, 7 - (y + 29) * 0.12, y + 0.8], 2.2);
		b([-6, -30, -14, -26 + k * 8, -11, -36 + k * 6]); b([6, -30, 14, -34 + k * 8, 17, -24 + k * 6]); for (const [x, y] of [[-11, -38 + k * 6], [17.6, -22 + k * 6]]) ball(c, x, y, 3, 2.8, "#f4f0e2", INK, 1.2);
		form(c, [-5, -32.6, -1, -31, 0, -30.6, 1, -31, 5, -32.6, 5, -28, 0, -29.4, -5, -28, -5, -32.6], "#ff5a8a", INK, 1.1);
		c.save(); c.translate(k, -40); c.rotate(k * 0.14); part(c, "knut", -14, -26, 14, 13, (p) => { form(p, [-9.8, -1, -9.6, -9.4, 0, -9.4, 9.6, -9.4, 9.8, -1, 9, 4, 5.6, 5, 5.6, 10.4, 0, 10.8, -5.6, 10.4, -5.6, 5, -9, 4, -9.8, -1], "#fbf8ec", INK, 1.6); for (const q of [-1, 1]) { oval(p, q * 3.9, 0, 3.1, 3.6, INK); oval(p, q * 3.9, 0.4, 1.4, 1.7, "#ffd84a"); oval(p, q * 3.9 - 0.4, -0.2, 0.5, 0.5, "#fff"); oval(p, q * 7.4, 4, 1.8, 1, "#ffb3c4"); } shape(p, [-1.4, 4.6, 0, 2.6, 1.4, 4.6], INK); cur(p, [-4.6, 6, 0, 8, 4.6, 6], INK, 1.1); for (const x of [-2.6, 0, 2.6]) cur(p, [x, 6.2, x, 7.4, x, 8.8], INK, 0.8); cracks(p, "#c9c2a8", 0.8, [5, -8, 4, -5.4, 6, -4]); box(p, -11, -12, 22, 3.4, 1.4, "#26346e"); line(p, INK, 1.1); box(p, -7, -22, 14, 11, 2, "#26346e"); line(p, INK, 1.2); box(p, -7, -14.4, 14, 3, 0, "#ff5a8a"); cur(p, [-4.6, -20, -5, -18, -4.8, -15.6], "#6f86d8", 1.2); }); c.restore();
	},
	gisela(c, t) {
		const y = Math.sin(t * 2.4) * 4 - 6, w = Math.sin(t * 3) * 1.4; c.save(); c.translate(0, y); halo(c, "geist", 0, -20, 32, "210,225,255");
		soft(c, -22, -46, 24, 9, (p) => {
			p.globalAlpha = 0.94; form(p, [-14, -1, -17, -22, -12, -31, -7, -38, 0, -38, 7, -38, 12, -31, 17, -22, 14, -1, 11, 5 + w, 7, 0, 3.6, -5, 0, 1, -3.6, 6 - w, -7, 0, -11, -6, -14, -1], "#f4f7ff", INK, 1.7); p.globalAlpha = 1;
			for (const k of [-1, 1]) { form(p, [k * 12, -20, k * 20, -20 + w * 2, k * 18, -14 + w, k * 14, -12, k * 12, -14], "#f4f7ff", INK, 1.4); eye(p, k * 5, -23, 3.7, 4.6, "#6a5ad8", 0); oval(p, k * 9.6, -16.6, 2.6, 1.7, "#ffb3d1"); }
			ball(p, 0, -14, 2.8, 2.6 + Math.sin(t * 3), "#8a3a6a", INK, 1); oval(p, 0, -13, 1.5, 1, "#ff8ab0"); hairs(p, [-9, -8, 8, -9, -6, -31], "#c9d3f0", 1.4, 0.8);
			form(p, [7, -35, 3, -42, -0.6, -39.6, 1, -34.6, 7, -35, 12, -30, 15.4, -33.4, 14.6, -39, 7, -35], "#ff6aa8", INK, 1.2); ball(p, 7, -35, 2, 2, "#ffd0e4", INK, 1);
		}); c.restore();
	},
	klapper(c, t) {
		const k = Math.sin(t * 9) * 0.6;
		part(c, "klapperL", -22, -36, 22, 4, (p) => {
			for (const x of [-8, 2]) { box(p, x, -12, 6.4, 9, 2, "#9fb0cc"); line(p, INK, 1.4); ball(p, x + 3.2, -8, 2.6, 2.4, "#d5e0f2", INK, 0.9); form(p, [x - 1, 1, x - 1, -4, x + 3, -4, x + 10, -3.6, x + 9, 1, x + 4, 1.8, x - 1, 1], "#7f90b0", INK, 1.3); }
			for (const s of [-1, 1]) { box(p, s * 14 - 2.6, -25, 5.4, 13, 2, "#b9c8e0"); line(p, INK, 1.3); for (const q of [-21, -17]) cur(p, [s * 14 - 2, q, s * 14, q + 1, s * 14 + 2, q], "#7f90b0", 0.8); ball(p, s * 14, -11, 3.2, 3, "#8a96b8", INK, 1.2); }
			box(p, -11, -32, 22, 21, 6, "#b9c8e0"); line(p, INK, 1.7); path(p, [0, -31, 0, -12], false); line(p, "#7f90b0", 1.4); heart(p, 0, -23, 4.4); box(p, -11, -16, 22, 4, 1, "#8f5a2a"); line(p, INK, 1); box(p, -3, -16.6, 6, 5.2, 1, "#ffc933"); line(p, INK, 0.9); for (const [x, y] of [[-8, -28.6], [8, -28.6], [-8, -19], [8, -19]]) oval(p, x, y, 0.9, 0.9, "#6c7a9c"); cur(p, [-7, -29.6, -8.6, -25, -8.4, -21], "#fff", 1.3);
			for (const s of [-1, 1]) { ball(p, s * 13, -28, 5.4, 5.2, "#9fb0cc", INK, 1.4); cur(p, [s * 13 - 2.4, -29.4, s * 13, -31, s * 13 + 2, -30], "#fff", 1); }
		});
		c.save(); c.translate(0, -35 + k); c.rotate(k * 0.12); const lamp = Math.sin(t * 1.7) > -0.4; part(c, "klapperK" + lamp, -18, -30, 12, 5, (p) => {
			form(p, [0, -14, -2, -24, -9, -26, -16, -26, -16, -17, -11, -20, -8, -16, -4, -19, 0, -14], "#ff5a6a", INK, 1.3); cur(p, [-2, -17, -6, -23, -12, -22], "#ffb0b8", 0.9); box(p, -9, -14, 18, 15, 7, "#b9c8e0"); line(p, INK, 1.7); box(p, -6.6, -10, 14.4, 5.4, 2.4, INK); if (lamp) for (const x of [-1.4, 4]) { oval(p, x, -7.3, 1.8, 2, "#ffe45c"); oval(p, x - 0.5, -8, 0.6, 0.6, "#fff"); } for (const x of [-2.4, 0.4, 3.2]) cur(p, [x, -2.6, x, -1.6, x, -0.6], "#6c7a9c", 1); cur(p, [-5, -12, -7, -9, -6.6, -4], "#fff", 1.2); ball(p, -8, -7, 1.6, 1.6, "#ffc933", INK, 0.8);
		}); c.restore();
	},
	detlef(c, t) {
		part(c, "detlef" + (blinks(t) ? 1 : 0), -18, -46, 22, 4, (p) => {
			rope(p, [-10, -9, -17, -6, -15, -15], "#c24a78", 2.4); shape(p, [-18, -14, -15, -21, -12.4, -14], "#8a3a5a", INK, 1.1);
			for (const x of [-5, 5]) form(p, [x - 4, 1, x - 4, -9, x, -9, x + 4, -9, x + 6.4, 1, x + 1, 2, x - 4, 1], "#8a3a5a", INK, 1.4); fluff(p, 0, -20, 13, 14, 24, 0.05, "#c24a78", INK, 1.7); fluff(p, 2, -14, 8.4, 8, 14, 0.1, "#f5b0c4"); hairs(p, [-9, -14, -9.6, -20, 10.6, -24], "#93305a", 1.2);
			for (const k of [-1, 1]) { form(p, [k * 4, -31, k * 7, -41, k * 12.6, -43, k * 13.6, -35, k * 10.6, -28, k * 7, -29, k * 4, -31], "#f4e6c4", INK, 1.4); cur(p, [k * 7, -35, k * 9, -34.4, k * 11.6, -35.6], "#c9b080", 0.9); if (blinks(t)) lid(p, k * 4.8 + 1, -24.6, 3, false); else { eye(p, k * 4.8 + 1, -24.6, 3.9, 4.2, "#a8602a", 0.4); clipTo(p, () => { p.beginPath(); p.rect(k * 4.8 - 4, -30, 10, 3.6); }, () => oval(p, k * 4.8 + 1, -24.6, 4.4, 4.7, "#93305a")); } cur(p, [k * 4.8 - 2.6, -26.6, k * 4.8 + 1, -27.4, k * 4.8 + 4.8, -26.6], INK, 1.3); oval(p, 1 + k * 8, -19, 2, 1.3, "#ff8aa8"); }
			cur(p, [-2, -14.6, 1.4, -17.8, 4.6, -14.8], INK, 1.4); fangs(p, [-0.6, -16], 0.8); rope(p, [10, -18, 15, -14, 16, -12], "#c24a78", 4); ball(p, 16, -11.6, 3.2, 3, "#c24a78", INK, 1.3);
		});
		rope(c, [15.6, -7, 16.6, -26, 18, -45], "#a86a34", 2.2); c.save(); c.translate(19, -52); c.rotate(Math.sin(t * 4) * 0.08); c.scale(G && G.L.life && FOLK_FLIP.v, 1); box(c, -25, -10, 50, 19, 3, "#fff"); line(c, INK, 1.7); for (const k of [-1, 1]) oval(c, k * 21.6, -7, 1, 1, "#8d98b4"); c.fillStyle = "#d8321a"; c.font = "12px 'Titan One', 'Arial Black', sans-serif"; c.textAlign = "center"; c.fillText("STREIK", 0, 4); c.restore();
	},
	fredi(c, t) {
		for (const k of [-1, 1]) { const y = Math.sin(t * 3 + k) * 3; rope(c, [k * 9, -27, k * 16, -28, k * 20, -34 + y], "#6b3f1f", 1.8, INK, 2); cur(c, [k * 17, -31 + y, k * 21, -31 + y, k * 24, -33], "#6b3f1f", 1.8); }
		part(c, "fredi" + (blinks(t) ? 1 : 0), -18, -64, 20, 5, (p) => {
			for (const [y, r, q] of [[-10, 15.4, 12.4], [-26, 11.4, 10.2], [-40.4, 9.2, 8.6]]) { ball(p, 0, y, r, q, "#ffffff", INK, 1.6); cur(p, [-r * 0.6, y + q * 0.5, 0, y + q * 1.1, r * 0.6, y + q * 0.5], "#cfe2fb", 2); } for (let i = 0; i < 9; i++) star4(p, -11 + rnd(i) * 22, -4 - rnd(i + 5) * 26, 1.2, "#a9cdf5");
			if (blinks(t)) for (const x of [-1.4, 4.8]) lid(p, x, -42, 1.8, false); else { eye(p, -1.4, -42, 2.5, 3, "#2f6fd0", 0.4); eye(p, 4.8, -42, 2.3, 2.9, "#2f6fd0", 0.4); } for (const x of [-4.6, 7]) oval(p, x, -38, 1.7, 1.1, "#ffb3c8"); shape(p, [2, -40.4, 15, -37.6, 2, -36.6], "#ff8a2a", INK, 1.1); for (const x of [5, 8.4]) cur(p, [x, -39.6, x + 0.7, -38.4, x, -37.4], "#d9601a", 0.7); for (let i = 0; i < 4; i++) oval(p, -3.4 + i * 2.6, -35.8 + (i === 0 || i === 3 ? -0.7 : 0), 0.8, 0.8, INK);
			for (const y of [-28, -23]) { ball(p, 2, y, 2, 2, "#3f78f0", INK, 0.9); oval(p, 1.4, y - 0.6, 0.6, 0.6, "#fff"); } form(p, [-8, -33, -12, -27, -10.6, -20, -6, -20.6, -6.4, -28, -4, -33], "#e8323c", INK, 1.1); cur(p, [-10.6, -23, -8.4, -22, -6.4, -23.4], "#fff", 1.1); form(p, [-9.6, -35.4, 0, -31.4, 9.6, -35.4, 9.6, -31.6, 0, -28, -9.6, -31.6, -9.6, -35.4], "#e8323c", INK, 1.2);
			form(p, [-12, -47.6, 0, -50.6, 12, -47.6, 0, -45.4, -12, -47.6], "#26346e", INK, 1.3); box(p, -7.4, -61, 14.8, 13, 2, "#26346e"); line(p, INK, 1.3); box(p, -7.4, -52.4, 14.8, 3.2, 0, "#e8323c"); cur(p, [-5, -59.6, -5.4, -57, -5, -54], "#6f86d8", 1.3); petals(p, 6, -53, 3, 5, "#fff", "#ffd84a", INK, 0.6);
		}); const d = (t * 0.7) % 1; form(c, [-9, -34 + d * 30, -11.4, -30.4 + d * 30, -9, -29.4 + d * 30, -6.6, -30.4 + d * 30, -9, -34 + d * 30], "#7fd0ff");
	},
	kasimir(c, t) {
		drawBly(c, t * 0.8, "#4fb0a0", 1);
		part(c, "kasimir", -21, -43, 21, 6, (p) => {
			cur(p, [-12, -23, 0, -20, 14, -13], INK, 1.5); ball(p, 5.4, -16.4, 5, 5.4, "#1c2450", INK, 1.2); cur(p, [2.4, -18.6, 4, -20.4, 6, -20.2], "#6f86d8", 1); form(p, [-13, -7, 0, 0, 13, -7, 12, -3, 0, 3.4, -12, -3, -13, -7], "#e8323c", INK, 1.2); for (const x of [-7, -1, 5.4]) oval(p, x, -1.8 - Math.abs(x) * 0.2, 1, 1, "#fff");
			form(p, [-18, -26, -13, -36, -6, -34, 0, -44, 6, -34, 13, -36, 18, -26, 0, -32, -18, -26], "#26346e", INK, 1.6); cur(p, [-15.6, -27.6, 0, -33.4, 15.6, -27.6], "#ffc933", 1.4); ball(p, 0, -36, 2.9, 2.6, "#fff", INK, 0.8); for (const k of [-1, 1]) oval(p, k * 1.1, -36.2, 0.7, 0.9, INK); cur(p, [-4, -31.6, 0, -34, 4, -33], "#fff", 1.1);
		});
		c.save(); c.translate(-17, -26); c.scale(0.55, 0.55); PET_ART.hen(c, {}, t, 0); c.restore();
	},
};
const FOLK_FLIP = { v: 1 };

function balloon(c, s, name, max = 176) {
	c.font = "700 14px Nunito, 'Trebuchet MS', sans-serif"; s = tr(s); name = tr(name); const lines = []; let cur = "";
	for (const w of s.split(" ")) { if (c.measureText(cur + " " + w).width > max && cur) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
	lines.push(cur); const wide = Math.max(...lines.map((l) => c.measureText(l).width)); c.font = "800 11px Nunito, 'Trebuchet MS', sans-serif"; const nameW = name ? c.measureText(name).width : 0, top = name ? 14 : 0;
	return { lines, name, top, wd: Math.max(nameW, wide) + 20, h: lines.length * 17 + 12 + top };
}
// The balloon with its corner at bx, by. tx, ty: the mouth it belongs to
function drawBalloon(c, b, bx, by, tx, ty) {
	const { lines, name, top, wd, h } = b, side = ty < by + h + 4, k = side ? (tx < bx ? -1 : 1) : 0, mx = clamp(tx, bx + 16, bx + wd - 16), my = clamp(ty, by + 14, by + h - 14), far_ = Math.hypot(tx - mx, ty - by - h);
	const tail = side ? [k < 0 ? bx + 1.5 : bx + wd - 1.5, my - 7, k < 0 ? Math.max(tx, bx - 16) : Math.min(tx, bx + wd + 16), clamp(ty, my - 12, my + 12), k < 0 ? bx + 1.5 : bx + wd - 1.5, my + 7] : [mx - 7, by + h - 1.5, mx + (tx - mx) * Math.min(1, 20 / far_), by + h + (ty - by - h) * Math.min(1, 20 / far_), mx + 7, by + h - 1.5];
	box(c, bx, by, wd, h, 10, "#fff"); line(c, INK, 2); path(c, tail, false); c.fillStyle = "#fff"; c.fill(); line(c, INK, 2);
	c.textAlign = "left"; c.font = "700 14px Nunito, 'Trebuchet MS', sans-serif"; c.fillStyle = INK; lines.forEach((l, i) => c.fillText(l, bx + 10, by + 20 + top + i * 17));
	if (name) { c.font = "800 11px Nunito, 'Trebuchet MS', sans-serif"; c.fillStyle = "#1d5fd8"; c.fillText(name, bx + 10, by + 16); }
}
const inBox = (o, w, h, bx, by, b, d = 0) => o.x + w > bx - d && o.x - w < bx + b.wd + d && o.y > by - d && o.y - h < by + b.h + d;
const foesNear = () => G.L.enemies.filter((e) => !e.dead && Math.abs(e.x - G.p.x) < 420);
// A bubble turns to glass as soon as Lars, a monster or a shot is behind it. m remembers how far it has faded.
function veil(m, bx, by, b) {
	const dt = clamp(G.t - (m.t ?? G.t), 0, 0.1), hit = inBox(G.p, 13, 46, bx, by, b, 4) || foesNear().some((e) => inBox(e, 16, 34, bx, by, b)) || G.shots.some((q) => inBox(q, 6, 6, bx, by, b));
	m.t = G.t; const goal = hit ? 0.22 : 1; m.a = m.a === undefined ? goal : m.a + clamp(goal - m.a, -7 * dt, 3.5 * dt); return m.a;
}
const mouthOf = (s, name) => { const all = (G.mouths = G.mouths || {}), k = name + s; return (all[k] = all[k] || {}); };
// Only one of the people along the way talks at a time. The bubble stands where it hides least: Lars first, then monsters, then coins.
// loud: whoever matters right now (guards at night, hosts of the little games) always gets a bubble.
function bubble(c, x, y, s, X, name = "", loud = false) {
	const b = balloon(c, s, name), m = mouthOf(s, name), T0 = G.turn, now = G.t;
	if (!loud) { if (T0 && T0.m !== m && now - T0.t < 0.15 && now >= T0.t) return; G.turn = { m, t: now }; }
	if (now - (m.t ?? -9) > 0.5) { m.at = undefined; m.a = undefined; }
	const left = (k) => clamp(x - b.wd * k, X + 8, X + VW - b.wd - 8), up = y - b.h - 10;
	const cost = ([k, h]) => { const bx = left(k), by = up - h; return (inBox(G.p, 16, 50, bx, by, b, 6) ? 60 : 0) + foesNear().filter((e) => inBox(e, 16, 34, bx, by, b, 4)).length * 25 + G.L.coins.filter((q) => !q.got && inBox(q, 9, 18, bx, by, b)).length * 4 + (h ? 3 + h / 20 : 0) + Math.abs(k - 0.5) * 4 + (by < G.camY + 6 ? 200 : 0); };
	if (!m.at || now > m.next && cost(m.at) >= 25) { m.at = [[0.5, 0], [0.12, 0], [0.88, 0], [0.5, 34], [0.12, 34], [0.88, 34]].map((q) => [cost(q), q]).sort((u, v) => u[0] - v[0])[0][1]; m.next = now + 0.8; if (m.k === undefined || m.a === undefined) [m.k, m.h] = m.at; }
	const f = Math.min(1, clamp(now - (m.t ?? now), 0, 0.1) * 9); m.k += (m.at[0] - m.k) * f; m.h += (m.at[1] - m.h) * f;
	const bx = left(m.k), by = up - m.h, a = c.globalAlpha, sign = G.job && G.job.calm && signBox(); if (sign && bx < sign.x1 && bx + b.wd > sign.x0 && by < sign.y1 && y > sign.y0) return; // the sign of a house hides it
	c.globalAlpha = a * veil(m, bx, by, b); drawBalloon(c, b, bx, by, x, y); c.globalAlpha = a;
}

// The back wall of a room, painted before the ground.
function drawRoomBack(c, t) {
	const R = G.room, th = WORLDS[G.L.w], col = { party: ["#4a2a8a", "#2a1a5a"], grotto: ["#2a6a9a", "#1a3a6a"], bath: ["#8fd8e8", "#5fb0cc"], hens: ["#c98a4b", "#8f5a2a"], sleeper: ["#2a2f5e", "#1a1c40"], treasure: ["#6a4a7a", "#3a2a52"], mole: ["#7a5a3e", "#4a3424"], foes: ["#5e2a3a", "#331626"], catch: ["#c98a4b", "#8f5a2a"], dance: ["#4a2a8a", "#2a1a5a"], race: ["#8fd6f5", "#3f94dc"], quiz: ["#4a3a7e", "#241a4c"], gears: ["#5a6190", "#2c3158"] }[R.kind];
	const g = c.createLinearGradient(0, R.top, 0, R.y); g.addColorStop(0, col[1]); g.addColorStop(1, col[0]); c.fillStyle = g; c.fillRect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 8);
	c.save(); c.beginPath(); c.rect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 8); c.clip();
	const w = R.x1 - R.x0, mid = R.x0 + w / 2;
	roomWall(c, R, col);
	if (R.kind === "race") for (let i = 0; i < 24; i++) { const x = R.x0 + 60 + i * 98; at(c, x, R.y - 6 - (i % 2) * 14, () => { drawBly(c, t * 1.4 + i, ["#2d9bff", "#ff9ec2", "#28c3f0", "#8fd36a"][i % 4], 1); }, i % 2 ? 1 : -1, 0.6); path(c, [x - 49, R.top + 8, x, R.top + 26, x + 49, R.top + 8], false); line(c, "#fff", 2); for (let k = 0; k < 4; k++) { path(c, [x - 38 + k * 22, R.top + 14, x - 24 + k * 22, R.top + 16, x - 31 + k * 22, R.top + 32]); c.fillStyle = ["#ff7aa8", "#ffe45c", "#5fd36a", "#ff8a2a"][k]; c.fill(); } }
	if (R.kind === "party" || R.kind === "dance") {
		for (let i = 0; i < 7; i++) { const a = t * 0.7 + i * 0.9, x = mid + Math.sin(a) * w * 0.6; path(c, [mid - 4, R.top + 44, x - 40, R.y + 8, x + 40, R.y + 8, mid + 4, R.top + 44]); c.fillStyle = `hsla(${i * 51},95%,70%,.2)`; c.fill(); }
		path(c, [mid, R.top, mid, R.top + 26], false); line(c, "#fff", 2); halo(c, "disko", mid, R.top + 42, 60, "220,230,255"); oval(c, mid, R.top + 42, 17, 17, "#dfe8ff"); line(c, INK, 1.8); for (let i = 0; i < 9; i++) box(c, mid - 13 + (i % 3) * 9, R.top + 30 + Math.floor(i / 3) * 9, 7, 7, 1, `hsl(${(i * 70 + t * 200) % 360},85%,75%)`);
		for (let i = 0; i < 6; i++) { const x = R.x0 + 120 + i * 62; if (Math.abs(i - 4) < 0.5) continue; at(c, x, R.y - Math.abs(Math.sin(t * 6 + i)) * 18, () => { c.rotate(Math.sin(t * 6 + i) * 0.18); drawBly(c, t + i, ["#2d9bff", "#4a7dff", "#28c3f0", "#6f8bff"][i % 4], 1); path(c, [-7, -28, 0, -44, 7, -28]); c.fillStyle = `hsl(${i * 60},90%,62%)`; c.fill(); line(c, INK, 1.2); }, 1, 1.05); }
	}
	if (R.kind === "treasure") for (const x of [R.x0 + 150, R.x1 - 150]) at(c, x, R.y + 2, () => goldHeap(c, t));
	if (R.kind === "grotto") for (let i = 0; i < 9; i++) at(c, R.x0 + 30 + i * 64, R.y + 2, () => { halo(c, "grotte" + (i % 3), 0, -20, 40, ["143,240,255", "201,160,255", "255,158,194"][i % 3]); c.scale(1.5, 1.5 + (i % 3) * 0.3); part(c, "grotte" + (i % 3), -16, -34, 16, 4, shards(["#8ff0ff", "#c9a0ff", "#ff9ec2"][i % 3], 28), 1.6); star4(c, -4, -18, 2 + Math.sin(t * 2 + i) * 1.6); });
	if (R.kind === "mole") at(c, 0, R.y, () => moleShop(c, R.x0, R.x1));
	if (R.kind === "foes") for (let i = 0; i < 4; i++) drawTorch(c, R.x0 + 80 + i * 175, R.y - 120, t, th);
	c.restore();
}
// Solid earth all around the room, painted after the ground.
function drawRoomFront(c, t, X, Y) {
	const R = G.room, th = WORLDS[G.L.w];
	c.beginPath(); c.rect(X - 30, Y - 30, VW + 60, VH + 60); c.rect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 6); c.fillStyle = th.dark; c.fill("evenodd");
	c.save(); c.beginPath(); c.rect(X - 30, Y - 30, VW + 60, VH + 60); c.rect(R.x0 - 1, R.top - 1, R.x1 - R.x0 + 2, R.y - R.top + 8); c.clip("evenodd");
	for (let i = 0; i < 46; i++) { const x = R.x0 - 260 + ((i * 173) % (R.x1 - R.x0 + 520)), y = R.top - 150 + ((i * 97) % 640); at(c, x, y, () => part(c, "erdstein" + G.L.w + (i % 5), -26, -20, 26, 20, (p) => { const col = i % 2 ? lt(th.dark, 0.12) : lt(th.dark, 0.06); stone(p, 0, 0, 9 + (i % 5) * 3, col, i, dk(th.dark, 0.3), 1.6); cur(p, [-6 - (i % 5), -3, -2, -8 - (i % 5), 5, -7], lt(th.dark, 0.26), 1.6); }, 0)); }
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
		at(c, h.x, h.y, () => part(c, "wanne", -73, -47, 73, 5, (p) => { box(p, -62, -38, 124, 34, 14, "#fff"); line(p, INK, 2.2); for (const x of [-30, 0, 30]) petals(p, x, -20, 6, 5, "#a9d8ff", "#ffe45c", null); box(p, -68, -42, 136, 9, 4, "#e8f2ff"); line(p, INK, 1.8); for (const x of [-46, 40]) { ball(p, x, -3, 7, 5, "#ffc933", INK, 1.4); oval(p, x - 2, -4.4, 2, 1.2, "#fff3b0"); } }, 2.4));
		for (let i = 0; i < 9; i++) { const k = (t * 0.4 + i * 0.23) % 1; oval(c, h.x - 52 + i * 13, h.y - 46 + Math.sin(i * 2) * 3, 8, 7, "rgba(255,255,255,.92)"); oval(c, h.x - 60 + i * 15, h.y - 54 - k * 70, 4 * (1 - k) + 1, 4 * (1 - k) + 1, "rgba(255,255,255,.7)"); }
		at(c, h.x + 44, h.y - 45 + Math.sin(t * 3) * 2, () => PET_ART.duck(c, {}, t, 0), -1, 0.8);
	} else {
		const b = 1 + Math.sin(t * 2) * 0.03; at(c, h.x, h.y, () => part(c, "bett", -80, -60, 80, 4, (p) => { box(p, -74, -22, 148, 20, 5, "#8f5a2a"); line(p, INK, 2); for (const y of [-16, -9]) cur(p, [-68, y, 0, y + 2, 66, y], "#6b3f1f", 1.2); box(p, 60, -52, 12, 52, 4, "#8f5a2a"); line(p, INK, 2); ball(p, 66, -54, 5, 5, "#c98a4b", INK, 1.5); form(p, [19, -28, 22, -38, 42, -37, 62, -38, 66, -28, 62, -18, 42, -19, 22, -18, 19, -28], "#fff", INK, 1.6); cur(p, [28, -24, 40, -21, 54, -25], "#c4d0ea", 1.4); }, 2.4));
		c.save(); c.translate(h.x + 34, h.y - 34); c.rotate(up ? 0.9 : 1.2); c.scale(0.86 * b, 0.86); c.translate(0, 26); drawMonster(c, 0, up ? t : 0, { dir: -1, open: up ? 0.9 : 0.12 + Math.sin(t * 2) * 0.1, arm: 0 }); c.restore();
		c.beginPath(); c.moveTo(h.x - 76, h.y - 14); c.quadraticCurveTo(h.x - 40, h.y - 66 - Math.sin(t * 2) * 4, h.x + 12, h.y - 44); c.lineTo(h.x + 16, h.y - 12); c.closePath(); c.fillStyle = "#4a7dff"; c.fill(); line(c, INK, 2); for (let i = 0; i < 4; i++) star(c, h.x - 54 + i * 18, h.y - 26 - (i % 2) * 8, 4, "#ffe45c");
		if (!up) for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = "#fff"; c.font = `${12 + k * 14}px 'Titan One', sans-serif`; c.textAlign = "center"; c.fillText("Z", h.x + 40 + k * 26 + Math.sin(k * 7) * 6, h.y - 70 - k * 62); c.globalAlpha = 1; }
	}
}

function drawLife(c, t, seen) {
	const F = G.L.life; if (!F) return;
	for (const d of F.lids) if (seen(d.x)) drawLid(c, d, t);
	for (const d of F.doors) if (seen(d.x)) at(c, d.x, d.y, () => drawSecret(c, d, t));
	for (const q of F.clowns || []) { q.t += 0.016; const k = Math.min(1, q.t * 5), y = -42 * k + Math.sin(q.t * 16) * 9 * Math.exp(-q.t * 2); at(c, q.x, q.y, () => drawClown(c, y));}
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
		c.save(); c.translate(w, 0); part(c, "spaehbusch", -28, -37, 28, 5, (p) => { leaves(p, [[-13, -9, 10], [12, -9, 10.5], [-5, -20, 11], [7, -19, 10], [0, -9, 12]], "#3fae6e", 3); for (const [x, y] of [[-15, -14], [13, -19], [2, -28]]) petals(p, x, y, 3.2, 5, "#ff9ec2", "#ffe45c", null); }); if (u < 1.3) for (const k of [-1, 1]) eye(c, k * 5, -13, 3.7, 4.2, "#ffb52a", Math.sin(t * 2)); c.restore();
	} else if (d.st === 0) {
		c.save(); c.translate(w, 0); part(c, "wandriss", -20, -49, 20, 4, (p) => { box(p, -17, -46, 34, 46, 4, "rgba(255,255,255,.16)"); path(p, [-3, -46, 4, -35, -5, -25, 5, -14, -2, 0], false); line(p, INK, 3.4); path(p, [4, -35, 13, -30], false); line(p, INK, 2); path(p, [-5, -25, -14, -20, -13, -14], false); line(p, INK, 2); path(p, [-1.4, -46, 5.6, -35, -3.4, -25, 6.6, -14, -0.4, 0], false); line(p, "rgba(255,255,255,.35)", 1.2); for (const [x, r] of [[-9, 3], [8, 4], [13, 2.4]]) stone(p, x, 0, r, "#b9b4c8", x + 20, INK, 1); }, 0); if (u < 1.3) for (const k of [-1, 1]) oval(c, k * 4 + 1, -22, 1.8, 2.2, "#ffe45c"); c.restore();
	} else {
		part(c, "gang" + (d.in ? 1 : 0), -30, -50, 30, 6, (p) => { const o = (g) => { p.beginPath(); p.moveTo(-20 - g, 1); p.quadraticCurveTo(-20 - g, -40 - g, 0, -40 - g); p.quadraticCurveTo(20 + g, -40 - g, 20 + g, 1); p.closePath(); }; o(5); p.fillStyle = INK; p.fill(); o(0); p.fillStyle = lin(p, 0, -40, 0, 0, "#2a1c50", "#0a0620"); p.fill(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; stone(p, Math.cos(a) * 21.6, -14 + Math.sin(a) * 25 + (i === 0 || i === 8 ? 8 : 0), 5.4, d.in ? "#b9b4c8" : i % 2 ? "#a86a34" : "#8f5a2a", i, INK, 1.2); } if (!d.in) for (const x of [-22, 21]) leafBlob(p, x, -2, 5, "#5fbf72", x + 30); }, 2);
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
	c.save(); c.globalAlpha = G.night; c.save(); c.translate(mx, my); c.scale(r / 46, r / 46);
	part(c, "nachtmond", -90, -90, 90, 90, (p) => { p.fillStyle = rad(p, 0, 0, 90, "rgba(210,225,255,.6)", "rgba(200,220,255,.22)", "rgba(200,220,255,0)"); p.fillRect(-90, -90, 180, 180); oval(p, 0, 0, 47, 47, rad(p, -12, -14, 64, "#ffffff", "#f2f4ff", "#c4cef4")); for (const [x, y, k] of [[-0.35, -0.2, 0.2], [0.3, 0.3, 0.26], [0.2, -0.45, 0.13], [-0.2, 0.5, 0.12]]) { oval(p, x * 46, y * 46, k * 46, k * 42, "#c4cdf0"); oval(p, x * 46 + 1, y * 46 + 1.6, k * 38, k * 32, "#d4dbf6"); } }, 0); c.restore();
	for (let i = 0; i < 16; i++) { c.globalAlpha = G.night * (0.45 + Math.sin(t * 2 + i * 1.7) * 0.35); star4(c, (i * 197) % VW, 70 + ((i * 83) % (VH * 0.35)), 4 + (i % 3)); }
	for (let i = 0; i < 11; i++) { const x = ((i * 157 - X + Math.sin(t * 0.8 + i) * 34) % (VW + 60) + VW + 60) % (VW + 60) - 30, y = LH * 0.62 - Y + Math.sin(t * 1.1 + i * 2) * 60 - (i % 4) * 26; c.globalAlpha = G.night * (0.5 + Math.sin(t * 3 + i * 2.1) * 0.45); halo(c, "gluehwurm", x, y, 14, "220,255,110"); oval(c, x, y, 2.6, 2.6, "#eaff8a"); }
	c.restore();
}
function drawPig(c, t) {
	const q = G.L.life && G.L.life.pig; if (!q || q.t < 0 || G.room) return;
	const x = VW + 60 - q.t * 105, y = 92 + Math.sin(q.t * 2.2) * 12; if (x < -330) return;
	c.save(); c.translate(x, y); c.font = "14px 'Titan One', 'Arial Black', sans-serif"; const w = c.measureText(q.text).width + 26;
	path(c, [18, -14, 48, -12], false); line(c, INK, 1.6); c.beginPath(); c.moveTo(48, -26); for (let i = 0; i <= 8; i++) c.lineTo(48 + (w * i) / 8, -26 + Math.sin(t * 6 + i) * 2.5); for (let i = 8; i >= 0; i--) c.lineTo(48 + (w * i) / 8, 0 + Math.sin(t * 6 + i) * 2.5); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(c, INK, 1.8); c.fillStyle = "#d8321a"; c.textAlign = "left"; c.fillText(q.text, 61, -8);
	c.scale(-1, 1); for (const k of [0.6, 1]) { c.save(); c.translate(-2, -20); c.rotate(-0.5 + Math.sin(t * 18) * 0.5); oval(c, -2, -10, 5, 13 * k, "#fff"); line(c, INK, 1.3); for (const u of [-4, 0]) cur(c, [u, -4, u - 1, -11, u + 1, -18 * k], "#a9c4ee", 1.1); c.restore(); } PET_ART.pig(c, {}, t, Math.sin(t * 9)); c.restore();
}
function drawWarp(c, X, Y) {
	const W = G.warp; if (!W) return;
	const k = W.t < 0.36 ? 1 - W.t / 0.36 : (W.t - 0.36) / 0.36, r = Math.max(0, k) * Math.hypot(VW, VH);
	c.beginPath(); c.rect(-10, -10, VW + 20, VH + 20); c.moveTo(G.p.x - X + r, G.p.y - 24 - Y); c.arc(G.p.x - X, G.p.y - 24 - Y, r, 0, Math.PI * 2, true); c.fillStyle = "#07031a"; c.fill();
}
