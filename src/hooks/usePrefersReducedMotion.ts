"use client";

import { useMediaQuery } from "./useMediaQuery";

/**
 * Plain matchMedia implementation for GSAP-driven components — no reason to pull in Framer
 * Motion (see hooks/useReducedMotion.ts) just for this check. Used by new Project ORBIT
 * components; not-yet-rebuilt pages keep using the Framer-based hook.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
