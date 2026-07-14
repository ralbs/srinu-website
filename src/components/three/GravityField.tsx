"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { GravityFieldScene } from "./GravityFieldScene";

/**
 * The Hero gravity interaction — Project ORBIT's first signature R3F moment. See
 * docs/MOTION.md: plays once, settles, then fades to zero as the visitor scrolls from Orbit
 * Zero into Orbit One, driven by scroll position rather than a fixed timer.
 *
 * WebGL is not mounted at all below the desktop breakpoint — a persistent 3D canvas is a real
 * battery/perf cost on mobile that a static gradient conveys almost as well, per
 * docs/DESIGN_SYSTEM.md's scoping notes.
 */
export function GravityField() {
  const reduced = usePrefersReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          if (containerRef.current) {
            containerRef.current.style.opacity = String(1 - self.progress);
          }
        },
      });
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      {isDesktop ? (
        <Canvas
          camera={{ position: [0, 1.6, 4.4], fov: 42 }}
          dpr={[1, 1.75]}
          gl={{ alpha: true, antialias: true }}
        >
          <GravityFieldScene reduced={reduced} />
        </Canvas>
      ) : (
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse at 50% 45%, var(--bronze-dim) 0%, transparent 55%)",
          }}
        />
      )}
    </div>
  );
}
