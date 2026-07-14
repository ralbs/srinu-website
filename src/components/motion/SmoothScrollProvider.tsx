"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { lenisConfig } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Inertia only — never changes where the user ends up, never hijacks native scroll physics.
 * Disabled entirely under prefers-reduced-motion rather than a softened version of itself.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis(lenisConfig);
    let rafId: number;

    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduced]);

  return <>{children}</>;
}
