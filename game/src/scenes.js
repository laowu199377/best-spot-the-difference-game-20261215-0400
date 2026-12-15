// The twelve paintings and the lie engine. Every scene is generated from a seed:
// a backdrop, a cast of vector props, and 7-12 differences of eight kinds planted
// in the forgery. The restorer can un-plant a lie and plant a fresh one elsewhere.
import { createRandom } from './random.js';

export const SCENE_W = 560;
export const SCENE_H = 500;

export const LIE_KINDS = [
  'recolor', 'vanish', 'appear', 'shift', 'scale', 'flip', 'pattern', 'count',
];
export const LIE_LABEL = {
  recolor: 'recoloured', vanish: 'painted out', appear: 'painted in',
  shift: 'moved', scale: 'resized', flip: 'flipped', pattern: 're-patterned',
  count: 'recounted',
};

// kind pools per painting; every prop is drawn by paint.js from primitives.
export const SCENES = [
  { name: 'Harbor at Dusk', back: 'harbor', sky: ['#2b4a73', '#e88ca0'], ground: '#274b63', accent: '#ffb454',
    props: ['boat', 'lamp', 'crate', 'bird', 'barrel', 'flag', 'fish', 'shell'] },
  { name: 'The Morning Market', back: 'market', sky: ['#f7c873', '#fdeec9'], ground: '#b5724a', accent: '#c9403d',
    props: ['umbrella', 'apple', 'crate', 'bottle', 'hat', 'flower', 'bread', 'cat'] },
  { name: 'Observatory Roof', back: 'observatory', sky: ['#101a3a', '#3a4a8c'], ground: '#232c52', accent: '#ffd76a',
    props: ['telescope', 'star', 'moon', 'book', 'lamp', 'gear', 'kite', 'bird'] },
  { name: 'Platform Nine', back: 'station', sky: ['#8fb6c9', '#e8f0e9'], ground: '#5d6b66', accent: '#b03a2e',
    props: ['train', 'clock', 'lamp', 'crate', 'hat', 'flag', 'bird', 'key'] },
  { name: 'The Little Bakery', back: 'bakery', sky: ['#f3d9ae', '#fff3dd'], ground: '#a9713f', accent: '#8c4a2f',
    props: ['bread', 'cup', 'teapot', 'apple', 'bottle', 'clock', 'cat', 'flower'] },
  { name: 'Walled Garden', back: 'garden', sky: ['#9fd8ef', '#eaffea'], ground: '#4e9a51', accent: '#e2543e',
    props: ['tree', 'flower', 'mushroom', 'bird', 'butterfly', 'house', 'apple', 'kite'] },
  { name: 'The Long Library', back: 'library', sky: ['#5a3d2b', '#8a6242'], ground: '#4a3222', accent: '#d9a441',
    props: ['book', 'lamp', 'clock', 'key', 'cup', 'globe', 'cat', 'bottle'] },
  { name: 'Lighthouse Point', back: 'lighthouse', sky: ['#35507a', '#f2b880'], ground: '#3d6b7a', accent: '#e2543e',
    props: ['lighthouse', 'boat', 'bird', 'shell', 'fish', 'flag', 'lamp', 'crate'] },
  { name: 'Festival Square', back: 'festival', sky: ['#7a4a9e', '#f28bb4'], ground: '#6b4a7a', accent: '#ffd76a',
    props: ['balloon', 'flag', 'umbrella', 'kite', 'hat', 'flower', 'cat', 'lamp'] },
  { name: 'The Clockmaker', back: 'workshop', sky: ['#4a4038', '#7a6a58'], ground: '#3d332a', accent: '#d9a441',
    props: ['clock', 'gear', 'key', 'lamp', 'bottle', 'book', 'teapot', 'globe'] },
  { name: 'Aquarium Hall', back: 'aquarium', sky: ['#0d3a5c', '#1a7a9e'], ground: '#0a2e4a', accent: '#ffb454',
    props: ['fish', 'shell', 'star', 'boat', 'bottle', 'mushroom', 'bird', 'globe'] },
  { name: 'Rooftops, 6 a.m.', back: 'rooftops', sky: ['#f2a65a', '#fde3b8'], ground: '#7a4a52', accent: '#35507a',
    props: ['house', 'cat', 'bird', 'kite', 'lamp', 'tree', 'flag', 'balloon'] },
];

const PALETTE = ['#e2543e', '#f2a65a', '#ffd76a', '#4e9a51', '#2a9d8f', '#3a7bd5',
  '#7a4a9e', '#e86aa8', '#f4f1de', '#8c4a2f', '#35507a', '#c9403d'];
// Props whose silhouette reads differently mirrored; flip lies only use these.
const ASYMMETRIC = new Set(['boat', 'flag', 'bird', 'teapot', 'train', 'kite',
  'telescope', 'lighthouse', 'cat', 'key', 'house', 'butterfly', 'fish']);

let nextObjId = 1;

function makeProp(rng, kind, x, y) {
  return {
    id: nextObjId++, kind, x, y,
    s: rng.range(0.82, 1.22),
    color: rng.pick(PALETTE),
    color2: rng.pick(PALETTE),
    pattern: rng.int(0, 3),
    flip: rng.chance(0.5) ? -1 : 1,
    pips: rng.int(1, 4),
    hidden: false, extra: false,
  };
}

function castProps(rng, scene) {
  // A jittered 7x5 lattice keeps props readable and spread over the canvas.
  const slots = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      slots.push({ x: 52 + col * 76 + rng.range(-16, 16), y: 74 + row * 92 + rng.range(-18, 18) });
    }
  }
  const chosen = rng.shuffle(slots).slice(0, 30);
  // Deal kinds round-robin from a shuffled pool so every prop type shows up.
  const kinds = [];
  while (kinds.length < chosen.length) kinds.push(...rng.shuffle(scene.props));
  return chosen.map((slot, i) => makeProp(rng, kinds[i], slot.x, slot.y));
}

function makeDecor(rng) {
  const decor = { clouds: [], stars: [], speckles: [], skyline: [], bunting: [] };
  for (let i = 0; i < 7; i++) decor.clouds.push({ x: rng.range(0, SCENE_W), y: rng.range(24, 150), s: rng.range(0.6, 1.5) });
  for (let i = 0; i < 70; i++) decor.stars.push({ x: rng.range(0, SCENE_W), y: rng.range(0, 300), r: rng.range(0.8, 2.4) });
  for (let i = 0; i < 260; i++) decor.speckles.push({ x: rng.range(0, SCENE_W), y: rng.range(0, SCENE_H), r: rng.range(0.6, 1.8) });
  let x = -10;
  while (x < SCENE_W + 20) {
    const w = rng.range(44, 92);
    decor.skyline.push({ x, w, h: rng.range(60, 190), roof: rng.int(0, 2) });
    x += w + rng.range(2, 14);
  }
  for (let i = 0; i < 26; i++) decor.bunting.push(PALETTE[rng.int(0, PALETTE.length - 1)]);
  return decor;
}

const clone = (o) => ({ ...o });

// Plant one lie of `type` in level.forgery. Returns the diff record, or null if
// no suitable prop is free. `used` holds prop ids already carrying a lie.
export function plantLie(level, rng, type, used) {
  const { scene, forgery } = level;
  if (type === 'appear') {
    // A brand-new prop where the original has empty canvas.
    for (let tries = 0; tries < 40; tries++) {
      const x = rng.range(56, SCENE_W - 56);
      const y = rng.range(70, SCENE_H - 56);
      if (forgery.some((p) => !p.hidden && Math.hypot(p.x - x, p.y - y) < 74)) continue;
      const prop = makeProp(rng, rng.pick(scene.props), x, y);
      prop.extra = true;
      forgery.push(prop);
      return { id: prop.id, objId: prop.id, type, x, y, r: 40, found: false, extra: true };
    }
    return null;
  }
  const free = forgery.filter((p) => !used.has(p.id) && !p.extra
    && (type !== 'flip' || ASYMMETRIC.has(p.kind))
    && (type !== 'shift' || (p.x > 90 && p.x < SCENE_W - 90)));
  if (!free.length) return null;
  const target = rng.pick(free);
  const before = clone(target);
  if (type === 'recolor') {
    let c = rng.pick(PALETTE);
    if (c === target.color) c = PALETTE[(PALETTE.indexOf(c) + 5) % PALETTE.length];
    target.color = c;
  } else if (type === 'vanish') target.hidden = true;
  else if (type === 'shift') target.x += target.x < SCENE_W / 2 ? 46 : -46;
  else if (type === 'scale') target.s *= target.s > 1 ? 0.58 : 1.5;
  else if (type === 'flip') target.flip *= -1;
  else if (type === 'pattern') target.pattern = (target.pattern + rng.int(1, 3)) % 4;
  else if (type === 'count') target.pips = target.pips >= 4 ? 1 : target.pips + rng.int(1, 2);
  const at = type === 'shift' ? { x: (before.x + target.x) / 2, y: target.y } : { x: target.x, y: target.y };
  return { id: target.id, objId: target.id, type, x: at.x, y: at.y, r: 44, found: false, before };
}

// Undo a lie exactly (the restorer painting it back to match the original).
export function unplantLie(level, diff) {
  if (diff.extra) {
    const i = level.forgery.findIndex((p) => p.id === diff.objId);
    if (i >= 0) level.forgery.splice(i, 1);
    return;
  }
  const i = level.forgery.findIndex((p) => p.id === diff.objId);
  if (i >= 0 && diff.before) level.forgery[i] = clone(diff.before);
}

export function makeLevel(sceneIndex, seed, diffCount) {
  const scene = SCENES[sceneIndex % SCENES.length];
  const rng = createRandom(seed);
  const original = castProps(rng, scene);
  const level = {
    sceneIndex: sceneIndex % SCENES.length, scene, seed,
    original, forgery: original.map(clone),
    decor: makeDecor(rng), diffs: [],
  };
  const used = new Set();
  const types = [];
  while (types.length < diffCount) types.push(...rng.shuffle(LIE_KINDS));
  for (const type of types.slice(0, diffCount)) {
    const diff = plantLie(level, rng, type, used);
    if (diff) { level.diffs.push(diff); used.add(diff.objId); }
  }
  // Top up if a type found no home, so the promised count is always real.
  let guard = 0;
  while (level.diffs.length < diffCount && guard++ < 60) {
    const diff = plantLie(level, rng, rng.pick(LIE_KINDS), used);
    if (diff) { level.diffs.push(diff); used.add(diff.objId); }
  }
  level.rngState = rng;
  return level;
}

export function diffCountFor(sceneIndex, mode) {
  if (mode === 'blitz') return 5; // quick canvases, chain them fast
  if (mode === 'zen') return 8;
  if (mode === 'daily') return 9;
  if (mode === 'mirror') return 10;
  return Math.min(12, 7 + Math.floor(sceneIndex / 2)); // campaign ramps 7 -> 12
}
