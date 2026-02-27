/**
 * Seedable PRNG wrapper using seedrandom.
 *
 * Provides a drop-in replacement for Math.random() that can be
 * seeded for reproducible simulation runs.
 */

import seedrandom from "seedrandom";

export interface PRNG {
  /** Returns a random float in [0, 1) — same contract as Math.random(). */
  rng: () => number;
  /** The seed that was used (auto-generated if not provided). */
  seed: string;
}

/** Generate a unique seed string that works in both Node.js and the browser. */
function generateSeed(): string {
  // Use crypto.randomUUID() when available (Node 19+, modern browsers)
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback: timestamp + Math.random is sufficient for a PRNG seed
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Create a seeded pseudo-random number generator.
 *
 * @param seed - Optional seed string. If omitted, a unique seed is generated.
 * @returns Object with `rng` function and the actual `seed` used.
 */
export function createPRNG(seed?: string): PRNG {
  const actualSeed = seed ?? generateSeed();
  const rng = seedrandom(actualSeed);
  return { rng, seed: actualSeed };
}
