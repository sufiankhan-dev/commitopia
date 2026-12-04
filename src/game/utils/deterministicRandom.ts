/**
 * Small, deterministic PRNG utilities.
 *
 * Visual variation must never depend on Math.random(): the same contribution
 * data and player must always produce the same city.
 */

/** FNV-1a 32-bit string hash. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32 PRNG. Returns a function producing floats in [0, 1). */
export function createDeterministicRandom(seed: string | number): () => number {
  let state = typeof seed === "string" ? hashString(seed) : seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** Deterministic integer in [min, max] (inclusive). */
export function deterministicInt(seed: string, min: number, max: number): number {
  const random = createDeterministicRandom(seed);
  return min + Math.floor(random() * (max - min + 1));
}

export function pickDeterministic<T>(seed: string, items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error("Cannot pick from an empty list");
  }
  const random = createDeterministicRandom(seed);
  return items[Math.floor(random() * items.length)] as T;
}
