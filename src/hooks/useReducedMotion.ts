"use client";

import { useMediaQuery } from "./useMediaQuery";

/**
 * Hydration-safe reduced-motion check, shared by every not-yet-rebuilt page's motion primitives
 * (Reveal, StaggerGroup, PageTransition, SmoothScrollProvider).
 *
 * Previously wrapped framer-motion's own `useReducedMotion` hook, which reads matchMedia
 * synchronously on the client's first render — when the OS/browser already has reduced motion
 * set, that first client render's value differs from the server's (no `window` during SSR),
 * producing a real hydration mismatch (caught via Playwright's `reducedMotion: "reduce"` context
 * during a visual QA pass, not a false alarm). `useMediaQuery` is built on
 * `useSyncExternalStore`, which React guarantees uses `getServerSnapshot` for the first client
 * render too — so hydration always matches, and the real value applies only after mount.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
