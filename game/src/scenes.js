// The sixty-four paintings and the lie engine. Sixteen locales hang in four
// wings (acts): the first hanging, then After Rain, By Lamplight and The
// Forger's Cut. Each wing repaints the locale in its own palette, swaps part
// of the prop cast (eight extra prop kinds join from wing two on), and raises
// the lie count, so all 64 campaign levels are distinct, selectable, starred
// paintings — 16 locales x 4 wings, generated below and counted by SCENES.
// Every scene is generated from a seed: a backdrop, a cast of vector props
// placed where they belong (birds up top, fish in the water), and 7-14
// differences of eight kinds planted in the forgery. The restorer can
// un-plant a lie and plant a fresh one elsewhere.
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

// kind pools per locale; every prop is drawn by paint.js from primitives.
const BASE_SCENES = [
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
  { name: 'The Night Tram', back: 'station', sky: ['#2e2a5e', '#c96f4a'], ground: '#33304a', accent: '#ffd76a',
    props: ['train', 'lamp', 'clock', 'flag', 'hat', 'crate', 'key', 'bird'] },
  { name: 'Winter Fair', back: 'festival', sky: ['#1d2a52', '#7a9cc6'], ground: '#42506e', accent: '#e2543e',
    props: ['balloon', 'tree', 'house', 'lamp', 'star', 'moon', 'cat', 'flag'] },
  { name: 'The Tea Room', back: 'bakery', sky: ['#bfe3d2', '#f7f3df'], ground: '#6e8a72', accent: '#2a7a6e',
    props: ['teapot', 'cup', 'book', 'flower', 'hat', 'umbrella', 'cat', 'clock'] },
  { name: 'Sunset Vineyard', back: 'garden', sky: ['#e86a4a', '#fde0b8'], ground: '#5e6e34', accent: '#8c3b5e',
    props: ['tree', 'apple', 'barrel', 'crate', 'house', 'bird', 'flower', 'cat'] },
];

// The four wings. `tint` is mixed into sky/ground/accent, `swaps` is how many
// of the eight cast slots are recast from `guestProps` (rotated per locale so
// neighbouring paintings do not all gain the same guests), and `lieBonus`
// lifts the whole wing's lie count. Wing one is the untouched first hanging,
// so saved stars for levels 0-15 still point at the same paintings.
export const WINGS = [
  { name: 'Wing I', title: 'The First Hanging', suffix: '', tint: null, mix: 0, swaps: 0, lieBonus: 0,
    guestProps: [] },
  { name: 'Wing II', title: 'After Rain', suffix: ', After Rain', tint: '#3a6b8c', mix: 0.34, swaps: 2, lieBonus: 1,
    guestProps: ['anchor', 'camera', 'pumpkin', 'gem', 'umbrella', 'shell', 'mushroom', 'butterfly'] },
  { name: 'Wing III', title: 'By Lamplight', suffix: ', By Lamplight', tint: '#2a1c3e', mix: 0.42, swaps: 3, lieBonus: 2,
    guestProps: ['lamp', 'star', 'moon', 'crown', 'guitar', 'snowman', 'key', 'candle'] },
  { name: 'Wing IV', title: "The Forger's Cut", suffix: ", The Forger's Cut", tint: '#6e1423', mix: 0.3, swaps: 4, lieBonus: 3,
    guestProps: ['rocket', 'crown', 'gem', 'camera', 'guitar', 'anchor', 'snowman', 'pumpkin'] },
];
export const LOCALES_PER_WING = BASE_SCENES.length; // 16

function mixHex(hex, tint, amount) {
  if (!tint || !amount) return hex;
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(tint.slice(1), 16);
  const ch = (shift) => Math.round(((a >> shift) & 255) * (1 - amount) + ((b >> shift) & 255) * amount);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

// Recast `swaps` slots of a locale's prop pool with wing guests. Guests are
// taken from a per-locale rotation and never duplicate a prop already cast,
// so every painting still fields eight distinct kinds.
function wingProps(base, wing, localeIndex) {
  const props = base.props.slice();
  // Slot 0 is the locale's signature prop (the harbor's boat, the lighthouse
  // itself) and is never recast; other slots rotate per locale.
  const slots = [2, 4, 6, 1, 3, 5, 7].map((s) => (s + localeIndex) % 8).filter((s) => s !== 0);
  const rng = createRandom(0x464f5247 + wing.swaps * 131 + localeIndex * 17); // 'FORG'
  const guests = rng.sample(wing.guestProps.filter((g) => !props.includes(g)), wing.swaps);
  guests.forEach((guest, i) => { props[slots[i]] = guest; });
  return props;
}

// The full campaign: wing-major order, level index = wing * 16 + locale.
export const SCENES = WINGS.flatMap((wing, wingIndex) => BASE_SCENES.map((base, localeIndex) => ({
  name: base.name + wing.suffix,
  shortName: base.name,
  wing: wingIndex,
  locale: localeIndex,
  back: base.back,
  sky: base.sky.map((c) => mixHex(c, wing.tint, wing.mix)),
  ground: mixHex(base.ground, wing.tint, wing.mix * 0.8),
  accent: mixHex(base.accent, wing.tint, wing.mix * 0.55),
  props: wingProps(base, wing, localeIndex),
})));
export const LEVEL_COUNT = SCENES.length; // 64 = 16 locales x 4 wings
export const STAR_TOTAL = LEVEL_COUNT * 3; // 192
// Total lies across the whole campaign, summed from the same ramp the levels
// use (diffCountFor is hoisted below): 147 + 163 + 179 + 194 = 683.
export const TOTAL_LIES = SCENES.reduce((sum, _s, i) => sum + diffCountFor(i, 'campaign'), 0);
// Distinct vector prop kinds actually cast across the 64 paintings: 42.
export const PROP_KIND_COUNT = new Set(SCENES.flatMap((s) => s.props)).size;

// "49/64 · Harbor at Dusk, The Forger's Cut" — the catalogue line shown in
// the HUD and announced to screen readers, so the count is always in frame.
export function paintingLabel(sceneIndex) {
  return `${sceneIndex + 1}/${LEVEL_COUNT} · ${SCENES[sceneIndex].name}`;
}

// Where each prop belongs, as [topRow, bottomRow, idealRow] on the 5-row lattice
// (row 0 = sky, row 4 = foreground). Birds, kites and moons live up top; fish,
// boats and shells sit in the water; trees, houses and trains stand mid-to-low;
// crates, cats and flowers hug the ground; indoor smalls keep to the shelves.
const PROP_ZONE = {
  bird: [0, 1, 0.4], kite: [0, 1, 0.3], balloon: [0, 1, 0.3], moon: [0, 1, 0.2],
  star: [0, 1, 0.4], butterfly: [0, 2, 0.8], flag: [0, 2, 0.8],
  fish: [3, 4, 3.8], boat: [3, 4, 3.4], shell: [3, 4, 4],
  tree: [2, 4, 3.2], house: [2, 4, 3.4], lighthouse: [2, 4, 3.2], train: [3, 4, 4],
  crate: [2, 4, 3.6], barrel: [2, 4, 3.6], cat: [2, 4, 3.4], mushroom: [3, 4, 4],
  flower: [2, 4, 3.7], apple: [2, 4, 3.5], bread: [2, 4, 3.5],
  book: [1, 3, 2], cup: [1, 3, 2], teapot: [1, 3, 2], bottle: [1, 3, 2],
  gear: [1, 3, 2], key: [1, 3, 2], globe: [1, 3, 2], hat: [1, 3, 2],
  umbrella: [1, 3, 2], lamp: [1, 3, 2], clock: [1, 3, 2], telescope: [1, 3, 1.8],
  // wing guests (wings II-IV): anchors and pumpkins sit low, rockets fly,
  // cameras, guitars, crowns, gems and candles keep to the shelves.
  anchor: [3, 4, 3.8], pumpkin: [3, 4, 4], snowman: [2, 4, 3.4], rocket: [0, 1, 0.4],
  camera: [1, 3, 2], guitar: [1, 3, 2.2], crown: [1, 3, 1.8], gem: [1, 3, 2], candle: [1, 3, 2],
};
const ROW_Y = (row) => 74 + row * 92;

const PALETTE = ['#e2543e', '#f2a65a', '#ffd76a', '#4e9a51', '#2a9d8f', '#3a7bd5',
  '#7a4a9e', '#e86aa8', '#f4f1de', '#8c4a2f', '#35507a', '#c9403d'];
// Props whose silhouette reads differently mirrored; flip lies only use these.
const ASYMMETRIC = new Set(['boat', 'flag', 'bird', 'teapot', 'train', 'kite',
  'telescope', 'lighthouse', 'cat', 'key', 'house', 'butterfly', 'fish',
  'camera', 'guitar', 'rocket', 'candle']);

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
      slots.push({ row, x: 52 + col * 76 + rng.range(-16, 16), y: ROW_Y(row) + rng.range(-18, 18) });
    }
  }
  // Deal kinds round-robin from a shuffled pool so every prop type shows up.
  const kinds = [];
  while (kinds.length < 30) kinds.push(...rng.shuffle(scene.props));
  kinds.length = 30;
  // Minimum-cost zone assignment (Hungarian algorithm): every prop pays for
  // drifting from its ideal row, and leaving its band costs ten times more, so
  // fish land in the water and birds in the sky even when the ground rows are
  // crowded. A pinch of noise keeps same-zone props from lining up identically
  // every seed. Distinct slots mean 30 props, every kind present, no stacking.
  const zoneOf = (kind) => PROP_ZONE[kind] || [0, 4, 2];
  const cost = kinds.map((kind) => {
    const [lo, hi, ideal] = zoneOf(kind);
    return slots.map((slot) => {
      const outside = slot.row < lo ? lo - slot.row : slot.row > hi ? slot.row - hi : 0;
      return outside * 10 + Math.abs(slot.row - ideal) + rng.next() * 0.2;
    });
  });
  return assignMinCost(cost).map((slotIndex, i) => {
    const slot = slots[slotIndex];
    return makeProp(rng, kinds[i], slot.x, slot.y);
  });
}

// Hungarian assignment for a rectangular cost matrix (rows <= columns):
// returns, per row, the column it is matched to, minimising the total cost.
function assignMinCost(cost) {
  const n = cost.length;
  const m = cost[0].length;
  const u = new Array(n + 1).fill(0);
  const v = new Array(m + 1).fill(0);
  const p = new Array(m + 1).fill(0); // p[j] = row matched to column j
  const way = new Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(m + 1).fill(Infinity);
    const used = new Array(m + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0);
  }
  const match = new Array(n);
  for (let j = 1; j <= m; j++) if (p[j]) match[p[j] - 1] = j - 1;
  return match;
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
    // A brand-new prop where the original has empty canvas — dropped in its own
    // row band, so a painted-in fish still lands in the water, not the sky.
    // Only the last few tries give up on the band and take any clear spot.
    const pool = rng.shuffle(scene.props);
    for (let tries = 0; tries < 60; tries++) {
      const kind = pool[tries % pool.length];
      const [lo, hi] = PROP_ZONE[kind] || [0, 4];
      const x = rng.range(56, SCENE_W - 56);
      const y = tries < 45
        ? rng.range(Math.max(56, ROW_Y(lo) - 34), Math.min(SCENE_H - 56, ROW_Y(hi) + 34))
        : rng.range(70, SCENE_H - 56);
      if (forgery.some((p) => !p.hidden && Math.hypot(p.x - x, p.y - y) < 74)) continue;
      const prop = makeProp(rng, kind, x, y);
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
  // Campaign: 64 paintings ramp 7 -> 14 lies. Within a wing the count climbs
  // every three locales; each later wing starts a step higher (its lieBonus),
  // so Wing IV opens at 10 and the final paintings hide 14.
  const wing = Math.floor(sceneIndex / LOCALES_PER_WING);
  const locale = sceneIndex % LOCALES_PER_WING;
  return Math.min(14, 7 + WINGS[wing].lieBonus + Math.floor(locale / 3));
}
