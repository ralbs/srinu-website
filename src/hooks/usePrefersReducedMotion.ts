"use client";

import { useMediaQuery } from "./useMediaQuery";

/**
 * Plain matchMedia implementation for GSAP-driven components — no reason to pull in Framer
 * Motion just for this check. Used by new Project ORBIT components; not-yet-rebuilt pages import
 * `useReducedMotion` (hooks/useReducedMotion.ts) instead, which now just re-exports this — one
 * implementation, two names, so neither call site had to change when the two were unified.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
