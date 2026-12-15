# FORGED!: The forgery repaints itself every 20 seconds. 16 scenes, 5 modes, 8 kinds of lies.

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laowu199377/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laowu199377/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for make.fun's **Make the best spot the
difference game** (`best-spot-the-difference-game-20261215-0400`).
Referrer: **golden-panda-13-3529**.

You are the gallery authenticator. Two paintings hang side by side: the
original, and a forgery with 7–12 lies planted in it. But this forger has a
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
- **Arrows + Enter** — full keyboard marking · **1–5** pick a mode ·
  **R** replay the painting · **M** mute · **Esc** back to the gallery
- Wrong clicks cost 150 and break your combo; fast catches chain combo
  bonuses, and beating the restorer's clock pays extra

## Sixteen paintings, five modes, eight kinds of lies

Every scene is procedurally painted from a seed — vector props, backdrops,
canvas grain, no image files: Harbor at Dusk, The Morning Market, Observatory
Roof, Platform Nine, The Little Bakery, Walled Garden, The Long Library,
Lighthouse Point, Festival Square, The Clockmaker, Aquarium Hall, Rooftops,
6 a.m., The Night Tram, Winter Fair, The Tea Room and Sunset Vineyard. Props
are placed where they belong — birds, kites and moons up top, fish and boats
in the water, trees and houses standing mid-canvas, crates and cats on the
ground, indoor smalls on their shelves — so a lie reads as a lie, not as
clutter.

Modes: **Campaign** (all 16 paintings, 7–12 lies ramping up, star ratings
saved, 48 stars to collect),
**Daily Forgery** (one seeded painting per day), **Blitz 90** (90 seconds,
painting after painting, +12s per exposure, wrong clicks −3s), **Zen
Gallery** (no clock, no restorer) and **Mirror Room** (the forgery hangs
mirrored, left is right).

The eight lies: recoloured, painted out, painted in, moved, resized,
flipped, re-patterned (stripes/dots/chequer) and recounted — every prop
wears little brass studs, and sometimes the forgery gets the count wrong.
Progress, stars and best scores persist in `localStorage`; all sound is
synthesised WebAudio (chimes, brush swishes, a wrong-note thud).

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

1. `1-play.jpg` — mid-hunt in the harbor: four lies ringed, three still
   hiding, the evidence column tracking each kind, the restorer seven
   seconds from repainting, magnifier in hand
2. `2-map.jpg` — the gallery: five modes and all sixteen campaign paintings
3. `3-mirror.jpg` — Mirror Room at Lighthouse Point, forgery flipped,
   evidence column between the frames
4. `4-results.jpg` — forgery exposed: stars and the full tally

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 laowu199377.
