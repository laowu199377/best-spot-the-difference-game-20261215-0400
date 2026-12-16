// Boot, input and the loop. FORGED! — click lies, hold Space to blink-compare,
// H for a hint, arrows + Enter to mark by keyboard, M mute, Esc back to gallery.
import { Game, MODES } from './engine.js';
import { draw, getButtons, PANELS, W, H } from './render.js';
import { SCENE_W, SCENE_H, paintingLabel } from './scenes.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const game = new Game();
const view = { mouse: { x: W / 2, y: H / 2, inside: false }, keyboardCursor: null };

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

function paint() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17110d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(ctx, game, view);
}

function announce(message) { status.textContent = message; }

function activate(id) {
  sfx.unlock();
  if (id.startsWith('mode:')) {
    const mode = id.slice(5);
    game.start(mode, 0);
    announce(`${MODES.find((m) => m.id === mode).name}. ${game.totalDiffs} lies to find.`);
  } else if (id.startsWith('wing:')) {
    game.menuWing = Number(id.slice(5));
    sfx.wing();
    announce(`Wing ${game.menuWing + 1} of 4. Sixteen paintings.`);
  } else if (id.startsWith('scene:')) {
    game.start('campaign', Number(id.slice(6)));
    announce(`${paintingLabel(game.sceneIndex)}. ${game.totalDiffs} lies to find.`);
  } else if (id === 'hint') game.hint();
  else if (id === 'menu') { game.screen = 'menu'; game.blinkHeld = false; announce('Back in the gallery.'); }
  else if (id === 'mute') announce(sfx.toggleMute() ? 'Muted.' : 'Sound on.');
  else if (id === 'next') { game.nextScene(); announce(`${paintingLabel(game.sceneIndex)}. ${game.totalDiffs} lies.`); }
  else if (id === 'replay') { game.start(game.mode, game.sceneIndex, game.runSeed); announce('Same painting, fresh eyes.'); }
  // 'blink' is hold-to-compare, handled by pointerdown/up below.
}

function panelAt(x, y) {
  return PANELS.findIndex((p) => x >= p.x && x <= p.x + SCENE_W && y >= p.y && y <= p.y + SCENE_H);
}

function markAt(x, y) {
  const i = panelAt(x, y);
  if (i < 0) return false;
  const panel = PANELS[i];
  let lx = x - panel.x;
  if (i === 1 && game.mode === 'mirror') lx = SCENE_W - lx;
  const before = game.remaining;
  game.clickAt(lx, y - panel.y, i);
  if (game.remaining < before) announce(`Lie caught. ${game.remaining} left.`);
  if (game.screen === 'results') announce(game.won ? `Forgery exposed. ${game.stars} stars.` : 'Time up.');
  return true;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  view.mouse = { x: p.x, y: p.y, inside: true };
});
canvas.addEventListener('pointerleave', () => { view.mouse.inside = false; });
canvas.addEventListener('pointerdown', (event) => {
  sfx.unlock();
  const p = toGameCoords(event);
  view.mouse = { x: p.x, y: p.y, inside: true };
  view.keyboardCursor = null;
  const button = getButtons(game).find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) {
    if (button.id === 'blink') { game.blinkHeld = true; game.blinkPhase = 0; sfx.blink(); }
    else { sfx.click(); activate(button.id); }
    return;
  }
  if (game.screen === 'play' && !game.blinkHeld) markAt(p.x, p.y);
});
window.addEventListener('pointerup', () => { if (game.blinkHeld) game.blinkHeld = false; });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.key === ' ') {
    event.preventDefault();
    if (game.screen === 'play' && !game.blinkHeld) {
      game.blinkHeld = true; game.blinkPhase = 0; sfx.unlock(); sfx.blink();
    }
    return;
  }
  if (event.key === 'Escape') { activate('menu'); return; }
  if (key === 'm') { activate('mute'); return; }
  if (key === 'h' && game.screen === 'play') { game.hint(); return; }
  if (key === 'r' && (game.screen === 'play' || game.screen === 'results')) { activate('replay'); return; }
  if (game.screen === 'menu' && /^[1-5]$/.test(key)) { activate(`mode:${MODES[Number(key) - 1].id}`); return; }
  if (game.screen === 'menu' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
    const step = event.key === 'ArrowRight' ? 1 : 3; // +3 wraps leftwards
    activate(`wing:${(game.menuWing + step) % 4}`);
    event.preventDefault();
    return;
  }
  if (game.screen === 'results' && event.key === 'Enter') { activate('next'); return; }
  if (game.screen !== 'play') return;
  const step = event.shiftKey ? 42 : 16;
  if (!view.keyboardCursor) view.keyboardCursor = { x: PANELS[1].x + SCENE_W / 2, y: PANELS[1].y + SCENE_H / 2 };
  const c = view.keyboardCursor;
  if (event.key === 'ArrowLeft') c.x = Math.max(PANELS[0].x, c.x - step);
  else if (event.key === 'ArrowRight') c.x = Math.min(PANELS[1].x + SCENE_W, c.x + step);
  else if (event.key === 'ArrowUp') c.y = Math.max(PANELS[0].y, c.y - step);
  else if (event.key === 'ArrowDown') c.y = Math.min(PANELS[0].y + SCENE_H, c.y + step);
  else if (event.key === 'Enter') { sfx.unlock(); markAt(c.x, c.y); }
  else return;
  event.preventDefault();
  view.mouse = { x: c.x, y: c.y, inside: true };
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') game.blinkHeld = false;
});

if (shot) {
  stageShot(shot, game, view);
  let painted = 0;
  const paintShot = () => {
    paint();
    painted++;
    if (painted < 3) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paintShot);
} else {
  announce('FORGED! 64 paintings, 683 lies, 5 modes, 12 stamps, 192 stars. Pick a mode, a wing, or a painting. The forgery repaints itself every 20 seconds.');
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    game.update(dt);
    paint();
  };
  requestAnimationFrame(frame);
}
