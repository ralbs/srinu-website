"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { duration, gsapEasing } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface OrbitRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * GSAP ScrollTrigger equivalent of the legacy Framer `Reveal` — opacity 0→1 + translateY 12px→0,
 * triggered once at ~20% into view, `easing.insertion`. See docs/MOTION.md. Uses `useGSAP` for
 * automatic ScrollTrigger cleanup on unmount/route change, per the warning in that doc about
 * stale triggers being the most common source of broken scroll behavior with this stack.
 */
export function OrbitReveal({ children, className, delay = 0 }: OrbitRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (!ref.current || reduced) return;

      gsap.set(ref.current, { opacity: 0, y: 12 });
      gsap.to(ref.current, {
        opacity: 1,
        y: 0,
        duration: duration.base,
        delay,
        ease: gsapEasing.insertion,
        scrollTrigger: {
          trigger: ref.current,
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: ref, dependencies: [reduced, delay] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
