// Game state: modes, scoring, the restorer's 20-second repaint, hints, combos.
import { makeLevel, plantLie, unplantLie, diffCountFor, LIE_KINDS, LIE_LABEL, SCENES, LEVEL_COUNT } from './scenes.js';
import { createRandom, hashSeed } from './random.js';
import { sfx } from './audio.js';

export const MODES = [
  { id: 'campaign', name: 'Campaign', blurb: `${LEVEL_COUNT} paintings, 7–14 lies each` },
  { id: 'daily', name: 'Daily Forgery', blurb: 'One seeded painting a day' },
  { id: 'blitz', name: 'Blitz 90', blurb: '90 seconds, painting after painting' },
  { id: 'zen', name: 'Zen Gallery', blurb: 'No clock, no restorer' },
  { id: 'mirror', name: 'Mirror Room', blurb: 'The forgery hangs mirrored' },
];

export const RESTORER_PERIOD = 20;

// Twelve authenticator stamps, earned from lifetime save stats (lies caught,
// paintings exposed per mode, flawless clears, repaints survived). The menu
// shows the stamp row; every threshold below is checked against real play.
export const STAMPS = [
  { id: 'first', name: 'First Exposure', test: (s) => totalClears(s) >= 1 },
  { id: 'wing', name: 'Wing Walker', test: (s) => starredPaintings(s) >= 16 },
  { id: 'half', name: 'Half the Gallery', test: (s) => starredPaintings(s) >= 32 },
  { id: 'full', name: 'Full Catalogue', test: (s) => starredPaintings(s) >= LEVEL_COUNT },
  { id: 'stars96', name: 'Star Collector', test: (s) => totalStars(s) >= 96 },
  { id: 'stars192', name: 'The 192 Club', test: (s) => totalStars(s) >= 192 },
  { id: 'hunter', name: 'Lie Hunter', test: (s) => (s.stats?.lies || 0) >= 100 },
  { id: 'archivist', name: 'Lie Archivist', test: (s) => (s.stats?.lies || 0) >= 683 },
  { id: 'combo', name: 'Combo x10', test: (s) => (s.stats?.bestCombo || 0) >= 10 },
  { id: 'wet', name: 'Wet Paint Survivor', test: (s) => (s.stats?.repaints || 0) >= 20 },
  { id: 'flawless', name: 'Flawless Eye', test: (s) => (s.stats?.flawless || 0) >= 3 },
  { id: 'rooms', name: 'Five Rooms', test: (s) => MODES.every((m) => (s.stats?.clears?.[m.id] || 0) >= 1) },
];
function totalStars(save) { return Object.values(save.stars || {}).reduce((a, b) => a + b, 0); }
function starredPaintings(save) { return Object.values(save.stars || {}).filter((v) => v > 0).length; }
function totalClears(save) { return Object.values(save.stats?.clears || {}).reduce((a, b) => a + b, 0); }
export function earnedStamps(save) { return STAMPS.filter((st) => st.test(save)); }
export function freshStats() { return { lies: 0, clears: {}, bestCombo: 0, repaints: 0, flawless: 0 }; }
const SAVE_KEY = 'forged-save-v1';

export function loadSave() {
  try {
    const save = JSON.parse(window.localStorage.getItem(SAVE_KEY)) || { stars: {}, best: {} };
    save.stars = save.stars || {}; save.best = save.best || {};
    save.stats = { ...freshStats(), ...(save.stats || {}) };
    save.stats.clears = save.stats.clears || {};
    return save;
  } catch { return { stars: {}, best: {}, stats: freshStats() }; }
}
export function storeSave(save) {
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

export function dailySeed(date = new Date()) {
  return hashSeed(`forged-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`);
}

export class Game {
  constructor() {
    this.screen = 'menu'; // menu | play | results
    this.save = loadSave();
    this.menuWing = 0; // which of the four wings the gallery menu is showing
    this.mode = 'campaign';
    this.toast = '';
    this.toastT = 0;
    this.resetRun();
  }

  resetRun() {
    this.level = null;
    this.sceneIndex = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.timeLeft = 0;
    this.restorerIn = RESTORER_PERIOD;
    this.restorations = 0;
    this.foundLog = [];
    this.hintMark = null;
    this.ripples = [];
    this.brushAnim = null;
    this.blinkHeld = false;
    this.blinkPhase = 0;
    this.chain = 0;
    this.finished = false;
    this.stars = 0;
  }

  start(mode, sceneIndex = 0, seed = null) {
    this.resetRun();
    this.mode = mode;
    this.screen = 'play';
    const baseSeed = seed ?? (mode === 'daily' ? dailySeed() : Math.floor(Math.random() * 1e9));
    this.runSeed = baseSeed;
    if (mode === 'daily') sceneIndex = baseSeed % SCENES.length;
    if (mode === 'blitz') { this.timeLeft = 90; sceneIndex = baseSeed % SCENES.length; }
    this.loadScene(sceneIndex, baseSeed);
    this.say(mode === 'mirror'
      ? 'The forgery hangs in a mirror. Trust nothing.'
      : 'Find every lie before the restorer repaints one.');
  }

  loadScene(sceneIndex, seed) {
    this.sceneIndex = ((sceneIndex % SCENES.length) + SCENES.length) % SCENES.length;
    this.menuWing = SCENES[this.sceneIndex].wing; // gallery reopens on this wing
    this.level = makeLevel(this.sceneIndex, seed, diffCountFor(this.sceneIndex, this.mode));
    this.restorerIn = RESTORER_PERIOD;
    this.hintMark = null;
    this.brushAnim = null;
    this.sceneElapsed = 0;
  }

  get remaining() { return this.level ? this.level.diffs.filter((d) => !d.found).length : 0; }
  get foundCount() { return this.level ? this.level.diffs.filter((d) => d.found).length : 0; }
  get totalDiffs() { return this.level ? this.level.diffs.length : 0; }
  get restorerActive() { return this.mode !== 'zen' && this.screen === 'play' && !this.finished; }

  say(text) { this.toast = text; this.toastT = 3.4; }

  update(dt) {
    if (this.toastT > 0) this.toastT -= dt;
    for (const r of this.ripples) r.t += dt;
    this.ripples = this.ripples.filter((r) => r.t < 0.7);
    if (this.brushAnim) {
      this.brushAnim.t += dt;
      if (this.brushAnim.t > 1.15) this.brushAnim = null;
    }
    if (this.hintMark) {
      this.hintMark.t += dt;
      if (this.hintMark.t > 2.6) this.hintMark = null;
    }
    if (this.screen !== 'play' || this.finished) return;
    this.elapsed += dt;
    this.sceneElapsed += dt;
    if (this.blinkHeld) this.blinkPhase += dt;
    if (this.mode === 'blitz') {
      this.timeLeft -= dt;
      if (this.timeLeft <= 10.05 && Math.ceil(this.timeLeft) !== Math.ceil(this.timeLeft + dt)) sfx.tick();
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.finish(false); return; }
    }
    if (this.restorerActive && this.remaining > 0) {
      this.restorerIn -= dt;
      if (this.restorerIn <= 0) this.repaint();
    }
  }

  // The signature move: one unfound lie is painted back to match, and a brand-new
  // lie appears somewhere else. The count never changes; your memory does.
  repaint() {
    const unfound = this.level.diffs.filter((d) => !d.found);
    if (!unfound.length) { this.restorerIn = RESTORER_PERIOD; return; }
    const rng = createRandom((this.runSeed ^ (this.restorations * 2654435761) ^ (this.elapsed * 1000)) >>> 0);
    const victim = rng.pick(unfound);
    const oldSpot = { x: victim.x, y: victim.y };
    unplantLie(this.level, victim);
    this.level.diffs.splice(this.level.diffs.indexOf(victim), 1);
    const used = new Set(this.level.diffs.map((d) => d.objId));
    let fresh = null;
    for (let tries = 0; tries < 24 && !fresh; tries++) {
      fresh = plantLie(this.level, rng, rng.pick(LIE_KINDS), used);
    }
    if (fresh) this.level.diffs.push(fresh);
    this.restorations++;
    this.save.stats.repaints++;
    this.restorerIn = RESTORER_PERIOD;
    this.brushAnim = { x: oldSpot.x, y: oldSpot.y, t: 0 };
    this.combo = 0;
    sfx.brush();
    const lines = [
      'The restorer repainted a lie! It moved. Watch the brush…',
      'Brushwork! One lie just changed its story.',
      'The forgery is wet paint again — a lie relocated.',
      'Repainted! What you memorised is no longer true.',
    ];
    this.say(lines[this.restorations % lines.length]);
  }

  // x,y in painting coordinates (already un-mirrored by the caller).
  clickAt(x, y, panel) {
    if (this.screen !== 'play' || this.finished || !this.level) return null;
    const hit = this.level.diffs.find((d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r + 14);
    if (hit) {
      hit.found = true;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const gain = 500 + this.combo * 100 + (this.restorerActive ? Math.round(this.restorerIn) * 5 : 0);
      this.score += gain;
      this.foundLog.push(hit.type);
      this.save.stats.lies++;
      this.save.stats.bestCombo = Math.max(this.save.stats.bestCombo, this.combo);
      this.ripples.push({ x: hit.x, y: hit.y, panel, t: 0, good: true, text: `+${gain}` });
      if (this.hintMark && Math.hypot(this.hintMark.x - hit.x, this.hintMark.y - hit.y) < 90) this.hintMark = null;
      sfx.found(this.combo);
      this.say(`Lie caught: ${LIE_LABEL[hit.type]}. ${this.remaining} to go.`);
      if (this.remaining === 0) this.sceneCleared();
      return hit;
    }
    this.mistakes++;
    this.combo = 0;
    this.score = Math.max(0, this.score - 150);
    if (this.mode === 'blitz') this.timeLeft = Math.max(0, this.timeLeft - 3);
    this.ripples.push({ x, y, panel, t: 0, good: false, text: this.mode === 'blitz' ? '−3s' : '−150' });
    sfx.wrong();
    this.say('That part is honest. −150.');
    return null;
  }

  hint() {
    if (this.screen !== 'play' || this.finished || !this.remaining) return;
    const unfound = this.level.diffs.filter((d) => !d.found);
    const target = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintsUsed++;
    this.score = Math.max(0, this.score - 300);
    this.combo = 0;
    // Circle a neighbourhood, not the lie itself.
    const a = Math.random() * Math.PI * 2;
    this.hintMark = {
      x: Math.min(500, Math.max(60, target.x + Math.cos(a) * 34)),
      y: Math.min(440, Math.max(60, target.y + Math.sin(a) * 34)),
      t: 0,
    };
    sfx.hint();
    this.say('The curator circles a suspicious corner. −300.');
  }

  sceneCleared() {
    const timeBonus = this.mode === 'blitz' ? 0 : Math.max(0, 600 - Math.floor(this.sceneElapsed) * 4);
    this.score += timeBonus;
    if (this.mode === 'blitz') {
      this.chain++;
      this.save.stats.clears.blitz = (this.save.stats.clears.blitz || 0) + 1;
      storeSave(this.save);
      this.timeLeft += 12;
      sfx.win();
      this.say(`Painting exposed! +12s. Next forgery…`);
      const next = (this.sceneIndex + 1 + Math.floor(Math.random() * 5)) % SCENES.length;
      this.loadScene(next, Math.floor(Math.random() * 1e9));
      return;
    }
    this.finish(true);
  }

  finish(won) {
    this.finished = true;
    this.won = won;
    const par = this.totalDiffs * 26;
    this.stars = !won ? 0
      : (this.mistakes === 0 && this.hintsUsed === 0 && this.sceneElapsed < par) ? 3
      : (this.mistakes <= 2 && this.hintsUsed <= 1) ? 2 : 1;
    if (won && this.mode === 'campaign') {
      const prev = this.save.stars[this.sceneIndex] || 0;
      this.save.stars[this.sceneIndex] = Math.max(prev, this.stars);
    }
    if (won && this.mode !== 'blitz') {
      this.save.stats.clears[this.mode] = (this.save.stats.clears[this.mode] || 0) + 1;
      if (this.mistakes === 0 && this.hintsUsed === 0) this.save.stats.flawless++;
    }
    const bestKey = this.mode === 'blitz' ? 'blitz' : this.mode === 'daily' ? 'daily' : null;
    if (bestKey) this.save.best[bestKey] = Math.max(this.save.best[bestKey] || 0, this.score);
    storeSave(this.save);
    this.screen = 'results';
    if (won && this.mode === 'campaign' && this.sceneIndex === LEVEL_COUNT - 1) sfx.fanfare();
    else if (won || this.chain > 0) sfx.win(); else sfx.lose();
  }

  nextScene() {
    if (this.mode === 'campaign') {
      const next = (this.sceneIndex + 1) % SCENES.length;
      const keepScore = this.score;
      this.start('campaign', next);
      this.score = keepScore;
    } else {
      this.start(this.mode, this.sceneIndex);
    }
  }
}
