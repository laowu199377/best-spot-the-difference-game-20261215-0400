// Staged screenshot scenes (?shot=play|map|mirror|results). Each one drives the
// real engine: starts a mode, clicks actual lies, lets the restorer clock run —
// so the frame is a moment a player could really reach, frozen for the camera.
import { PANELS } from './render.js';

function catchLies(game, count) {
  const targets = game.level.diffs.filter((d) => !d.found).slice(0, count);
  for (const d of targets) game.clickAt(d.x, d.y, 1);
  game.ripples = []; // rings stay, the floating score popups have faded by now
}

export function stageShot(name, game, view) {
  if (name === 'map') {
    game.screen = 'menu';
    game.save.stars = { 0: 3, 1: 2, 2: 3, 3: 1, 4: 2, 12: 2, 13: 1 };
    game.save.best.blitz = 12400;
    view.mouse = { x: 271, y: 388, inside: true }; // hovering the market card
    return;
  }
  if (name === 'mirror') {
    game.start('mirror', 7, 20261215); // Lighthouse Point, mirrored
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
    game.start('campaign', 2, 777); // Observatory Roof
    catchLies(game, game.totalDiffs);
    game.elapsed = 96;
    game.restorations = 2;
    return;
  }
  // Default: mid-hunt in the harbor — some lies ringed, several still hiding,
  // the restorer seven seconds from repainting one, magnifier in hand.
  game.start('campaign', 0, 20261215);
  catchLies(game, 4);
  game.elapsed = 83;
  game.sceneElapsed = 83;
  game.restorerIn = 7;
  game.restorations = 2;
  game.toast = 'The restorer repainted a lie! It moved. Watch the brush…';
  game.toastT = 3;
  view.mouse = { x: PANELS[1].x + 430, y: PANELS[1].y + 322, inside: true };
}
