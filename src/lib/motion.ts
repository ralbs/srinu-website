/**
 * Motion tokens. Values must match docs/MOTION.md exactly — never hand-write a duration or
 * easing curve inline in a component; import from here.
 *
 * `duration`/`easing` (Framer Motion cubic-bezier format) stay in place for pages not yet
 * rebuilt for Project ORBIT (Thinking, Vision, Works, Journal, Collaborate — see ROADMAP.md),
 * which still use the Framer-based primitives in src/components/motion. New GSAP-driven
 * components use `gsapEasing` below instead — see MOTION.md's library decision.
 */

export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  /** orbital-transfer-length transitions — docking, section handoff */
  transfer: 1.6,
  /** @deprecated legacy Framer alias, kept for not-yet-rebuilt pages */
  slower: 0.9,
} as const;

export const easing = {
  /** @deprecated legacy Framer alias — use gsapEasing.insertion for new components */
  out: [0.22, 1, 0.36, 1] satisfies [number, number, number, number],
  /** @deprecated legacy Framer alias — use gsapEasing.transfer for new components */
  inOut: [0.65, 0, 0.35, 1] satisfies [number, number, number, number],
} as const;

/** GSAP ease strings — the primary motion vocabulary for Project ORBIT. See MOTION.md. */
export const gsapEasing = {
  /** orbital insertion — fast approach, hard deceleration into place */
  insertion: "power3.out",
  /** escape velocity — slow build, releases fast */
  escape: "power2.in",
  /** transfer orbit — smooth symmetric arc between two fixed points */
  transfer: "power1.inOut",
  /** gravity settle — slight overshoot-then-settle; GravityField's one-time intro ONLY */
  settle: "back.out(1.4)",
} as const;

export const lenisConfig = {
  lerp: 0.1,
  duration: 1.2,
  wheelMultiplier: 1,
  smoothWheel: true,
  syncTouch: false,
} as const;
