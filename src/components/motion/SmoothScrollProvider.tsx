"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { lenisConfig } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Inertia only — never changes where the user ends up, never hijacks native scroll physics.
 * Disabled entirely under prefers-reduced-motion rather than a softened version of itself.
 *
 * Driven by GSAP's ticker (rather than a raw requestAnimationFrame loop) and wired to
 * ScrollTrigger.update on every Lenis scroll event — without this, ScrollTrigger tracks the
 * native scroll position while Lenis smooths/virtualizes it, and the two desync. Every
 * scroll-linked GSAP animation in the app (OrbitReveal, GravityField's scroll-fade) depends on
 * this being correct, not just polish.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis(lenisConfig);
    lenis.on("scroll", ScrollTrigger.update);

    function tick(time: number) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);

  return <>{children}</>;
}
