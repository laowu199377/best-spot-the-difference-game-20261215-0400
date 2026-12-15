// Seeded PRNG (mulberry32) so every painting, daily seed and screenshot is reproducible.
export function createRandom(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    chance: (p) => next() < p,
    // n distinct items, seeded — wing guest casts use this so each of the 64
    // paintings recasts the same way on every load.
    sample(arr, n) {
      const pool = arr.slice();
      const out = [];
      while (out.length < Math.min(n, pool.length)) {
        out.push(pool.splice(Math.floor(next() * pool.length), 1)[0]);
      }
      return out;
    },
    // A child stream for one-off jobs (a repaint, a hint) without disturbing this one.
    fork: (salt = 0) => createRandom(
      (Math.floor(next() * 4294967296) ^ Math.imul(salt + 1, 2654435761) ^ (salt << 13)) >>> 0),
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
