"use client";

import { useReducedMotion as useFramerReducedMotion } from "framer-motion";

/**
 * Thin wrapper around framer-motion's implementation so every consumer imports from one place —
 * if the motion library ever changes, only this file needs to change.
 */
export function useReducedMotion(): boolean {
  return useFramerReducedMotion() ?? false;
}
