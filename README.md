# FORGED!: Every 20 seconds the restorer repaints an uncaught lie somewhere else. 64 paintings, 683 lies, 5 modes, 12 stamps, 192 stars.

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laowu199377/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laowu199377/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for make.fun's **Make the best spot the
difference game** (`best-spot-the-difference-game-20261215-0400`).
Referrer: **golden-panda-13-3529**.

You are the gallery authenticator. Two paintings hang side by side: the
original, and a forgery with 7–14 lies planted in it. But this forger has a
restorer on staff — **every 20 seconds, one lie you have not caught yet is
painted back to match the original, and a brand-new lie appears somewhere
else.** The count never changes; your memory of the canvas does. A brush
countdown bar ticks across the top, paint splatters where the old lie died,
and your combo resets. Catch them all before the painting rewrites itself
out from under you.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server, e.g. `node serve.ts`). No network, no build step, no dependencies.

- **Click a difference** in either painting — green rings mark caught lies,
  the counter up top says how many remain
- **Evidence column** — eight chips between the paintings track each kind of
  lie (recoloured 1/1, moved 0/1…); a kind fully caught turns green
- **Hold Space (Blink)** — both paintings merge into one frame flashing
  original/forgery, and lies jump out
- **Magnifier** — a brass lens follows your mouse, zooming 2.0×
- **H** — hint: the curator circles a suspicious corner (−300)
- **Arrows + Enter** — full keyboard marking · **←/→** switch campaign wing · **1–5** pick a mode ·
  **R** replay the painting · **M** mute · **Esc** back to the gallery
- Wrong clicks cost 150 and break your combo; fast catches chain combo
  bonuses, and beating the restorer's clock pays extra

## Sixty-four paintings, 683 lies, five modes, twelve stamps

The campaign hangs **64 paintings in four wings of sixteen**. Sixteen locales
— Harbor at Dusk, The Morning Market, Observatory Roof, Platform Nine, The
Little Bakery, Walled Garden, The Long Library, Lighthouse Point, Festival
Square, The Clockmaker, Aquarium Hall, Rooftops 6 a.m., The Night Tram,
Winter Fair, The Tea Room and Sunset Vineyard — are hung four times over:
**Wing I, The First Hanging** as first painted; **Wing II, After Rain**
repainted in wet blues with two cast members recast; **Wing III, By
Lamplight** in deep violet dark with three recast; and **Wing IV, The
Forger's Cut** in oxblood with four recast and the most lies. Nine guest prop
kinds join from Wing II on — anchor, camera, guitar, snowman, pumpkin, crown,
gem, rocket and candle — taking the cast to 42 vector prop kinds, and every
painting keeps its locale's signature prop (the harbor never loses its boat).
Lie counts ramp from 7 in the first painting to 14 in the last; each wing
starts a step higher than the one before. The hangings differ in atmosphere
too — Wing II rains, Wing III glows by lamplight, Wing IV bleeds oxblood at
the edges (identical in both copies; the weather is not a lie) — and the HUD
catalogues every canvas as e.g. `49/64 · Harbor at Dusk, The Forger's Cut`. Every painting is individually
selectable from the gallery menu (wing tabs, or ←/→), individually starred,
and counted in code as `SCENES.length` = 16 locales × 4 wings = 64, with 192
stars to collect.

Every scene is procedurally painted from a seed — vector props, backdrops,
canvas grain, no image files. Props are placed where they belong — birds,
kites, moons and rockets up top, fish, boats and anchors in the water, trees
and houses standing mid-canvas, crates, cats and pumpkins on the ground,
indoor smalls and cameras on their shelves — so a lie reads as a lie, not as
clutter.

Modes: **Campaign** (all 64 paintings across four wings, 7–14 lies ramping
up, star ratings saved, 192 stars to collect),
**Daily Forgery** (one seeded painting per day, drawn from all 64), **Blitz
90** (90 seconds, painting after painting, +12s per exposure, wrong clicks
−3s), **Zen Gallery** (no clock, no restorer) and **Mirror Room** (the
forgery hangs mirrored, left is right).

The eight lies: recoloured, painted out, painted in, moved, resized,
flipped, re-patterned (stripes/dots/chequer) and recounted — every prop
wears little brass studs, and sometimes the forgery gets the count wrong.
The 64 campaign paintings hide **683 lies in total** (147 + 163 + 179 + 194
across the four wings, summed in code as `TOTAL_LIES`), cast from 42 vector
prop kinds (`PROP_KIND_COUNT`). Twelve **authenticator stamps** track a
lifetime of play — First Exposure, Wing Walker, Half the Gallery, Full
Catalogue, Star Collector, The 192 Club, Lie Hunter (100 lies), Lie
Archivist (683 lies), Combo x10, Wet Paint Survivor (20 repaints), Flawless
Eye and Five Rooms (a clear in every mode) — shown as a stamp row along the
gallery floor and counted on the results card.

Progress, stars, stamps and best scores persist in `localStorage`; all sound
is synthesised WebAudio (chimes, brush swishes, a wrong-note thud).

## Layout

- `game/` — the playable game: `index.html` plus ES modules in `game/src/`
  (`scenes` lie engine, `paint` vector art, `engine` rules and the restorer,
  `render` gallery wall, `audio`, `shots`, `main`, `random`)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny static server for local play-testing
- `shots.json` + `game/src/shots.js` — the staged screenshot scenes
  (`?shot=play|map|mirror|results`), each driven through the real engine
- `screenshots/` — four real renders of the game at 1280×800

## Screenshots

1. `1-play.jpg` — mid-hunt in Wing IV's harbor (painting 49 of 64): five
   lies ringed, five still hiding, the evidence column tracking each kind,
   the restorer seven seconds from repainting, magnifier in hand
2. `2-map.jpg` — the gallery: five modes, the four wing tabs, Wing III's
   sixteen paintings (33–48 of 64) with their stars, and the stamp row
   (7 of 12 earned, 214 lies caught lifetime)
3. `3-mirror.jpg` — Mirror Room at Lighthouse Point, By Lamplight, forgery
   flipped, evidence column between the frames
4. `4-results.jpg` — painting 64 exposed: stars and the full tally

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 laowu199377.
