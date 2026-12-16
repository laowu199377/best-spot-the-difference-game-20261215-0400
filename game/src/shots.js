// Staged screenshot scenes (?shot=play|map|mirror|results). Each one drives the
// real engine: starts a mode, clicks actual lies, lets the restorer clock run —
// so the frame is a moment a player could really reach, frozen for the camera.
// The four frames tour the 64-painting campaign: a Wing IV harbor mid-hunt,
// the Wing III gallery wall, a mirrored Wing III lighthouse, and the results
// card for the final painting.
import { PANELS } from './render.js';

function catchLies(game, count) {
  const targets = game.level.diffs.filter((d) => !d.found).slice(0, count);
  for (const d of targets) game.clickAt(d.x, d.y, 1);
  game.ripples = []; // rings stay, the floating score popups have faded by now
}

export function stageShot(name, game, view) {
  if (name === 'map') {
    game.screen = 'menu';
    game.menuWing = 2; // Wing III, By Lamplight — paintings 33-48
    game.save.stars = {
      0: 3, 1: 2, 2: 3, 3: 1, 4: 2, 12: 2, 13: 1, // Wing I progress
      16: 3, 18: 2, 21: 1, 27: 2, // Wing II
      32: 3, 33: 2, 35: 3, 39: 1, 44: 2, // Wing III, the wall on show
      48: 1, 55: 2, // a toe in Wing IV
    };
    game.save.best.blitz = 12400;
    // Lifetime stats behind the stamp row: 7 of 12 stamps earned so far.
    game.save.stats = { lies: 214, clears: { campaign: 18, daily: 1, blitz: 2, zen: 1, mirror: 2 },
      bestCombo: 11, repaints: 23, flawless: 4 };
    view.mouse = { x: 271, y: 406, inside: true }; // hovering the market card
    return;
  }
  if (name === 'mirror') {
    game.start('mirror', 39, 20261215); // Lighthouse Point, By Lamplight, mirrored
    catchLies(game, 3);
    game.elapsed = 74;
    game.sceneElapsed = 74;
    game.restorerIn = 13;
    game.toastT = 0;
    // magnifier over the mirrored forgery's boats
    view.mouse = { x: PANELS[1].x + 330, y: PANELS[1].y + 352, inside: true };
    return;
  }
  if (name === 'results') {
    game.start('campaign', 63, 777); // Sunset Vineyard, The Forger's Cut — painting 64
    catchLies(game, game.totalDiffs);
    game.elapsed = 96;
    game.restorations = 2;
    game.toastT = 0;
    // The full catalogue exposed: every painting three-starred (192 stars),
    // all twelve stamps earned, 697 lies caught across every mode.
    game.save.stars = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i, 3]));
    game.save.stats = { lies: 697, clears: { campaign: 64, daily: 3, blitz: 4, zen: 2, mirror: 3 },
      bestCombo: 14, repaints: 41, flawless: 9 };
    return;
  }
  // Default: mid-hunt in Wing IV's harbor — five lies ringed, five still
  // hiding, the evidence column tracking each kind, the restorer seven
  // seconds from repainting one, magnifier in hand.
  game.start('campaign', 48, 20261215);
  catchLies(game, 5);
  game.elapsed = 83;
  game.sceneElapsed = 83;
  game.restorerIn = 7;
  game.restorations = 2;
  game.toast = 'The restorer repainted a lie! It moved. Watch the brush…';
  game.toastT = 3;
  view.mouse = { x: PANELS[1].x + 452, y: PANELS[1].y + 330, inside: true }; // lens on a forgery boat
}
