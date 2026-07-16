"use client";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Hydration-safe reduced-motion check, shared by every not-yet-rebuilt page's motion primitives
 * (Reveal, StaggerGroup, PageTransition, SmoothScrollProvider).
 *
 * Previously wrapped framer-motion's own `useReducedMotion` hook, which reads matchMedia
 * synchronously on the client's first render — when the OS/browser already has reduced motion
 * set, that first client render's value differs from the server's (no `window` during SSR),
 * producing a real hydration mismatch (caught via Playwright's `reducedMotion: "reduce"` context
 * during a visual QA pass, not a false alarm). Now identical in implementation to
 * `usePrefersReducedMotion` (both reduce to the same `useMediaQuery` call, which is itself
 * hydration-safe via `useSyncExternalStore`) — kept as a separate export only so the ~4 not-yet-
 * rebuilt pages that already import this name don't need to change, not because the check itself
 * differs for Project ORBIT's own components.
 */
export function useReducedMotion(): boolean {
  return usePrefersReducedMotion();
}
