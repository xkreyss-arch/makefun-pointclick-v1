// Seeded RNG (mulberry32) so the painted grain, dust and fireflies are
// identical on every run with the same seed. Nothing in the game ever
// calls Math.random, which keeps screenshots byte-deterministic.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed list of values drawn once from `rng`, used for static texture. */
export function drawList(rng, count, make) {
  const out = [];
  for (let i = 0; i < count; i += 1) out.push(make(rng, i));
  return out;
}
