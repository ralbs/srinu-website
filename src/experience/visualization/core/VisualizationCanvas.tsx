"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { VIZ_COLORS } from "./theme";
import { useVizQuality } from "./quality";
import type { VisualizationFamily, VisualizationSize } from "./types";

export interface VisualizationCanvasProps<P, G> {
  family: VisualizationFamily<P, G>;
  /** Object identity, not just value, drives regeneration — pass a `useState`/`useMemo`-stable
   *  reference (the same discipline `cameraInit`-style props already follow elsewhere in this
   *  codebase), not a fresh inline object literal, or every unrelated parent re-render forces an
   *  unnecessary resize+redraw. */
  params: P;
  className?: string;
  /** Overrides `family.description` for this specific instance — for a demo page showing the
   *  same family multiple times with different parameters, where each instance means something
   *  slightly different (e.g. two orbital-trajectory canvases at different eccentricities). */
  ariaLabel?: string;
}

/**
 * The one rendering loop every visualization family shares — no per-family duplicate canvas
 * setup, resize handling, or animation loop. DPR-aware sizing via `ResizeObserver` (not a fixed
 * canvas size — this needs to work inside a demo grid and, later, inline in a page layout).
 * Reduced motion stops the continuous animation loop entirely (a single, still-informative frame)
 * but keeps hover inspection live — an explicit pointer response isn't the continuous, ambient
 * motion `prefers-reduced-motion` exists to suppress, the same distinction the rest of this
 * codebase's motion primitives already draw.
 */
export function VisualizationCanvas<P, G>({ family, params, className, ariaLabel }: VisualizationCanvasProps<P, G>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const quality = useVizQuality();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const size: VisualizationSize = { width: 0, height: 0 };
    const hoverPoint = { current: null as { x: number; y: number } | null };
    let geometry: G | null = null;
    let raf = 0;
    const start = performance.now();
    const runsLoop = family.animated && !reduced;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, quality.dpr);
      canvas!.width = Math.max(1, Math.round(rect.width * dpr));
      canvas!.height = Math.max(1, Math.round(rect.height * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      size.width = rect.width;
      size.height = rect.height;
      draw();
    }

    function draw() {
      ctx!.clearRect(0, 0, size.width, size.height);
      if (geometry) family.draw(ctx!, geometry, size, { hoverPoint: hoverPoint.current });
    }

    function tick(now: number) {
      geometry = family.generate(params, (now - start) / 1000, quality);
      draw();
      if (runsLoop) raf = requestAnimationFrame(tick);
    }

    geometry = family.generate(params, 0, quality);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    if (runsLoop) raf = requestAnimationFrame(tick);

    function handlePointerMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      hoverPoint.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!runsLoop) draw();
    }
    function handlePointerLeave() {
      hoverPoint.current = null;
      if (!runsLoop) draw();
    }
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [family, params, quality, reduced]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role="img"
      aria-label={ariaLabel ?? family.description}
      style={{ width: "100%", height: "100%", display: "block", background: VIZ_COLORS.graphite }}
    />
  );
}
