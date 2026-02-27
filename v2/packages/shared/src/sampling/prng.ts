/**
 * Seedable PRNG wrapper using a simple mulberry32 algorithm.
 *
 * Provides a drop-in replacement for Math.random() that can be
 * seeded for reproducible simulation runs.
 */

export interface PRNG {
  /** Returns a random float in [0, 1) — same contract as Math.random(). */
  rng: () => number;
  /** The seed that was used (auto-generated if not provided). */
  seed: string;
}

/** Generate a unique seed string. */
function generateSeed(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Hash a string to a 32-bit integer for use as a numeric seed. */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    hash = ((hash << 5) - hash + ch) | 0;
  }
  return hash >>> 0;
}

/** Mulberry32 — fast, high-quality 32-bit PRNG. */
function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Create a seeded pseudo-random number generator.
 *
 * @param seed - Optional seed string. If omitted, a unique seed is generated.
 * @returns Object with `rng` function and the actual `seed` used.
 */
export function createPRNG(seed?: string): PRNG {
  const actualSeed = seed ?? generateSeed();
  const rng = mulberry32(hashString(actualSeed));
  return { rng, seed: actualSeed };
}
