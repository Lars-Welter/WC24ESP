# How it works and how to extend it

[Deutsch](TECHNIK.md) · **English**

Blue World runs without libraries and without a build step. `index.html` loads the files as plain scripts,
they share one namespace. The texts in the code are German, the comments are English.

| File | Content |
| --- | --- |
| `english2.js`, `english.js` | all texts in English and the change of language |
| `welt.js`, `welt2.js`, `welt3.js`, `welt4.js` | worlds, weapons, prices and the level parts for parts 1 to 4, also clothes, mounts and power-ups |
| `malen.js` | painting tools: light and shadow, a store for pictures, eyes, fur, Lars |
| `landschaft.js` | the 40 landscapes, sky, ground, caves, rooms, air and traps |
| `figuren.js`, `figuren2.js`, `figuren3.js`, `figuren4.js` | drawings: Blue Blys, monsters, bosses, weapons, mounts |
| `musik.js`, `musik2.js`, `musik3.js`, `musik4.js` | songs as note text and their translation into sounds |
| `ton.js` | playing music and sounds, sound test |
| `regeln2.js`, `regeln3.js`, `regeln4.js` | rules for parts 2 to 4: swimming and air, gates, traps, power-ups, riding, enemies, boss attacks, lasers, updraughts |
| `leben.js` | trapdoors, secret passages, rooms, animals, fairies, characters, thieves and ambushes in all levels |
| `album.js` | cards, difficulty |
| `dorf.js` | Rabbit Village, houses, tasks, the page “More” |
| `minispiele.js` | catching chickens, dancing, race |
| `zuzweit.js` | Lotte Longear, second keyboard and gamepads |
| `bauen.js` | daily level, level builder, codes and links for your own levels |
| `launen.js` | special days, names and moods of the guards, dares, the riddle owl, more sayings |
| `zugaben.js` | postcards, lever rooms, rabbit children, twins, hats, seasons and the chest of finds |
| `spielarten.js` | boss parade, mirror world, fishing, raids and ghost races |
| `begleiter.js` | eggs and companions: what they can do, how they follow, the page to choose one |
| `keller.js` | Grandpa's endless cellar and the trophy shelf |
| `film.js`, `film4.js` | the films, the trips between the worlds and the cinema |
| `spiel.js` | rules of the game, input, menus, saves |
| `stil.css` | look of the menus |

## How a level is made

`makeLevel(n)` builds a level from parts such as `gap`, `stairs`, `axes` or `hall`. Chance is tied to the
level number, so every level looks the same for everyone. If you change the parts, you also change the levels
that exist.

Ten days are built for every world, five of them are played. `DAYS` in `welt.js` names the three in the middle for
each world: the lever room, the rabbit child and a special day. The first day and the boss are always part of the way.
`PATH` holds all 200 levels of the way with their inner number from 1 to 400. Saves, codes and links use the inner
number, players see `levelNo(n)`. `nextLevel(n)` gives the next level of the way.

A tile is 32 points wide, a level is 14 tiles high. `g` holds the height of the ground for every column,
`roof` that of the ceiling. `PIT` stands for an abyss.

In part 2 each of the ten days of a world has its own plan (`PLAN`): outside, inside, which parts and how
long. Day 3 sets up a guard with a gate, for example, day 7 is dark, day 8 is full of chests.

After that `addLife(L, n)` in `leben.js` puts everything alive on top. It has a chance of its own, so ground,
coins and traps of a level stay the same if you change something here. Secret rooms are extra columns to the
right behind the level (`L.rooms`). `G.room` tells whether Lars is in one of them.

`zugaben.js` rolls dice of its own to choose which level gets a lever room, a rabbit child or twins (`planOf`). That
does not change the ground either.

A world with `sea: true` is under water. There `swim` takes over from gravity and `stepAir` counts the air. Rooms behind
trapdoors are dry (`wet()` is false then).

## Other ways to play

Boss parade, raid, race, daily level and your own levels run as a `job`: an object with a level (`make`), equipment
(`kit`), a step of its own (`step`), a display (`over`) and an end (`end`). `play(n, job)` starts it, and `giveBack` hands
back the real equipment afterwards. The cellar also uses `mode` (a difficulty for each floor), `dead` (what happens after
the last defeat) and `pal` (companions allowed). `kelPlan` makes each floor from a random number and the number of the
floor; the basket is kept in `localStorage` under `blue-world-keller`. In the mirror world only the picture and the keys are turned round.

## The course of the game

The game calculates in fixed steps of 1/120 second (`step`) and then draws a picture (`paint`). That way it
behaves the same on slow and fast devices.

## Adding something

**A weapon:** add an entry to `WEAPONS` and draw it in `ARMS`, with the tip pointing up. New weapons belong at
the end of the list, because saves remember the position. Weapons get stronger with their position. The shop,
the button for changing weapons and the improvements rely on that. `save.lift` remembers for each improved weapon
which weapon of the list it now equals in strength. `arm()` returns the weapon with the matching damage.

**A special day:** entry in `QUIRKS`, effect in `addQuirk` or with `dayIs(...)` at the right place. The levels
themselves do not change.

**A riddle:** a line in `QUIZ` with the question, the right answer and two wrong ones, separately for German and
English.

**An enemy:** values in `KIND2` (life, width, height, coins), behaviour in `FOE_STEP`, drawing in `FOES2`. Then
add the name to a world under `foes`.

**A saying:** short calls are in `CALLS`, level titles in `MOTTOS_1` and `MOTTOS`, the lines after a win in
`FREED`. `vary` shuffles a list like a deck of cards: nothing comes twice before everything had its turn.

**A character:** name, place and sayings in `FOLK`, drawing in `FOLK_ART`. Animals are in `PETS`, `PET_TALK`
and `PET_ART`, fairies in `FAIRIES`.

**A house:** an entry at the end of `HOUSES`, drawing in `HOUSE_ART`.

**A part for the level builder:** an entry at the end of `BLOCKS`. The position is part of the level codes.

**A drawing:** `part(c, name, x0, y0, x1, y1, fn)` in `malen.js` paints a picture once, gives it light and
shadow and takes it from the store after that. The name has to hold everything the picture depends on, the
colour for example. Whatever moves all the time goes through `soft`. Both leave out light and shadow when
`FINE` is 0. Those are the simple graphics.

**A film:** the films are in `FILMS`. Every scene has a sentence (`say`), a minimum length in seconds
(`min`), sounds (`snd`) and a drawing `draw(c, t)`. `trip(w)` builds the trip to a world, the line of its boss
is in `TAUNT`. A speech bubble is added with `says`. It needs the spot above the head of the figure and does the
rest by itself.

**A text:** write it in German where it is needed. The English version goes into the list `ENGLISH` in
`english.js`, German on the left, English on the right. Anything that changes gets a bracket: `{n}`, `{m}` and
`{k}` are numbers, all others are texts that are translated themselves. If an entry is missing, the German text
is shown.

**A hat:** an entry at the end of `HUTS` with name, sentence, price and drawing. The position is part of the save code, and
there is no room for more than 16 hats.

**A lever room:** a line in `RIDDLES`. `lev` says for every lever where it stands and which gates it opens. `gearNext` looks
for the way out and also gives the hint.

**A raid:** a line in `RAIDS` with level, name and sentence.

**A song:** the note text is explained at the top of `musik.js`. Every world has two songs that take turns from
level to level.

## Putting it online

On lerex.org the selection from `startseite/` comes first, the game lies behind it in `spiele/blue-world/`.
`startseite/packen.sh` puts both together. `startseite/README.md` says how to add another game.

The game also runs on its own: upload all files into a folder on your web space, `docs`, `startseite` and the two
`README` files are not needed there. The
file `.htaccess` is only for Apache. It leads `www` and the former address `/blue-world/` to the main address,
because the browser keeps the save per address.

With every new version, raise the number behind `?v=` in `index.html`. Otherwise a browser mixes old and new
files from its cache.

## Saves

They are in `localStorage` under `blue-world-save`. When loading, `cleanSave` checks every value.
Saves without the field `cut` are from the time with ten levels per world and are converted. A copy of the old save
stays under `blue-world-400`.

The code holds level, coins, equipment, difficulty, Rabbit Village and the number of stars. It has 16
characters in part 1, 24 in part 2 and 28 as soon as part 3, houses or another difficulty come in, and
36 from part 4 on or with hats. Improved weapons follow after that, two in every four
more characters, and count in the checksum. Older codes still work. Codes made since the way got shorter have a different
check number (`SHORT`), which tells the game whether the stars were counted for ten or five levels per world. A checksum
finds typing errors. Letters that look like digits do not occur.

Album, chest of finds, secret passages and your own levels are not in the code. Your own levels are stored under
`blue-world-levels`, the best races under `blue-world-races`, the language under `blue-world-lang`, the chosen graphics under
`blue-world-grafik`.

The call `window.claude` only concerns the version on claude.ai. Everywhere else it is skipped.
