// A small deterministic random source for Gull Rock Light.
// The painted scenes sprinkle grain, stars and rain from this generator so a
// given seed always paints the same sky — that is what makes the screenshots
// in shots.json reproducible renders of the game's own code.

/** mulberry32: a compact seeded PRNG with a decent scatter for artwork noise. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seeded generator with the few samplers the painters reach for. */
export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    /** Float in [min, max). */
    range: (min, max) => min + next() * (max - min),
    /** Integer in [min, max], both ends included. */
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    /** True with probability p. */
    chance: (p) => next() < p,
    /** One element of a non-empty list. */
    pick: (list) => list[Math.floor(next() * list.length)],
  };
}
