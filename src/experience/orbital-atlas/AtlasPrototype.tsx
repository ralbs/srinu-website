"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { useDeviceQualityTier, QUALITY_PRESETS } from "@/experience/shared/useDeviceQualityTier";
import { AtlasScene } from "./AtlasScene";
import { AtlasHUD } from "./AtlasHUD";
import { createAtlasState, type ZoomLevel } from "./atlasState";

/**
 * Standalone prototype — deliberately NOT wired into the real site navigation yet. See
 * docs/MOTION.md's Orbital Atlas section: prototype independently, measure performance, present
 * a design review before replacing the current nav.
 */
export function AtlasPrototype() {
  const reduced = usePrefersReducedMotion();
  const hasWebGL = useHasWebGL();
  const qualityTier = useDeviceQualityTier();
  const quality = QUALITY_PRESETS[qualityTier];

  const stateRef = useRef(createAtlasState());
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>("farOrbit");
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null);
  const [hoveredBodyId, setHoveredBodyId] = useState<string | null>(null);

  const setLevel = useCallback((level: ZoomLevel) => {
    stateRef.current.zoomLevel = level;
    setZoomLevel(level);
  }, []);

  const handleSelectBody = useCallback(
    (id: string) => {
      const s = stateRef.current;
      if (s.selectedBodyId !== id) {
        s.selectedBodyId = id;
        setSelectedBodyId(id);
        setLevel("orbit");
        return;
      }
      // Same body clicked again — move closer.
      if (s.zoomLevel === "orbit") setLevel("docking");
      else if (s.zoomLevel === "docking") setLevel("destination");
      // Already at "destination": a real integration would navigate here.
    },
    [setLevel],
  );

  const handleHoverBody = useCallback((id: string | null) => {
    setHoveredBodyId(id);
  }, []);

  const handleMissedClick = useCallback(() => {
    stateRef.current.selectedBodyId = null;
    setSelectedBodyId(null);
    setLevel("systemOverview");
  }, [setLevel]);

  const handleWheel = useCallback(
    (event: React.WheelEvent) => {
      if (stateRef.current.selectedBodyId) return; // wheel only adjusts the two ambient levels
      if (event.deltaY > 0 && stateRef.current.zoomLevel === "farOrbit") {
        setLevel("systemOverview");
      } else if (event.deltaY < 0 && stateRef.current.zoomLevel === "systemOverview") {
        setLevel("farOrbit");
      }
    },
    [setLevel],
  );

  const cameraInit = useMemo(() => ({ position: [0, 2.4, 15.5] as [number, number, number], fov: 52 }), []);

  return (
    <div className="relative h-full w-full" onWheel={handleWheel}>
      <div className="absolute inset-0">
        {hasWebGL ? (
          <Canvas camera={cameraInit} dpr={quality.dpr} gl={{ alpha: true, antialias: quality.antialias }}>
            <AtlasScene
              state={stateRef.current}
              quality={quality}
              reduced={reduced}
              onSelectBody={handleSelectBody}
              onHoverBody={handleHoverBody}
              onMissedClick={handleMissedClick}
            />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="mono-label text-text-muted">WebGL required for this prototype</p>
          </div>
        )}
      </div>
      <AtlasHUD zoomLevel={zoomLevel} selectedBodyId={selectedBodyId} hoveredBodyId={hoveredBodyId} />
    </div>
  );
}
