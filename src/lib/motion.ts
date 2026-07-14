/**
 * Motion tokens. Values must match docs/MOTION.md exactly — never hand-write a duration or
 * easing curve inline in a component; import from here.
 */

export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
  slower: 0.9,
} as const;

export const easing = {
  /** Smooth deceleration — the default for reveals and entrances. */
  out: [0.22, 1, 0.36, 1] satisfies [number, number, number, number],
  /** Symmetric ease — page/section transitions. */
  inOut: [0.65, 0, 0.35, 1] satisfies [number, number, number, number],
} as const;

export const lenisConfig = {
  lerp: 0.1,
  duration: 1.2,
  wheelMultiplier: 1,
  smoothWheel: true,
  syncTouch: false,
} as const;
