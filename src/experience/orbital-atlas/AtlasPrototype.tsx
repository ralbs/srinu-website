"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { useDeviceQualityTier, QUALITY_PRESETS } from "@/experience/shared/useDeviceQualityTier";
import { AtlasScene } from "./AtlasScene";
import { AtlasHUD } from "./AtlasHUD";
import { createAtlasState, type OrbitalState, type RestState } from "./atlasState";

const ALTITUDE_SENSITIVITY = 0.0016;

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
  const [orbitalState, setOrbitalState] = useState<OrbitalState>("observation");
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null);
  const [hoveredBodyId, setHoveredBodyId] = useState<string | null>(null);

  const beginTransfer = useCallback((target: RestState) => {
    const s = stateRef.current;
    s.transferTarget = target;
    s.orbitalState = "transfer";
    setOrbitalState("transfer");
  }, []);

  const handleSelectBody = useCallback(
    (id: string) => {
      const s = stateRef.current;
      if (s.orbitalState === "transfer") return; // mid-maneuver — don't interrupt
      if (s.selectedBodyId !== id) {
        s.selectedBodyId = id;
        setSelectedBodyId(id);
        beginTransfer("approach");
        return;
      }
      // Same body clicked again — move closer.
      if (s.orbitalState === "approach") beginTransfer("capture");
      else if (s.orbitalState === "capture") beginTransfer("docked");
      // Already "docked": a real integration would navigate here.
    },
    [beginTransfer],
  );

  const handleHoverBody = useCallback((id: string | null) => {
    setHoveredBodyId(id);
  }, []);

  const handleMissedClick = useCallback(() => {
    const s = stateRef.current;
    if (s.orbitalState === "transfer") return;
    s.selectedBodyId = null;
    setSelectedBodyId(null);
    beginTransfer("observation");
  }, [beginTransfer]);

  const handleTransferArrived = useCallback(() => {
    const s = stateRef.current;
    if (s.orbitalState !== "transfer") return;
    s.orbitalState = s.transferTarget;
    setOrbitalState(s.transferTarget);
  }, []);

  const handleWheel = useCallback((event: React.WheelEvent) => {
    const s = stateRef.current;
    if (s.orbitalState !== "observation") return; // altitude only means something while observing
    const next = s.observationAltitude + event.deltaY * ALTITUDE_SENSITIVITY;
    s.observationAltitude = Math.min(1, Math.max(0, next));
  }, []);

  const cameraInit = useMemo(() => ({ position: [0, 2.4, 15.5] as [number, number, number], fov: 52 }), []);

  return (
    <div className="relative h-full w-full" onWheel={handleWheel}>
      <div className="absolute inset-0">
        {hasWebGL ? (
          <Canvas
            camera={cameraInit}
            dpr={quality.dpr}
            gl={{ alpha: true, antialias: quality.antialias }}
            onPointerMissed={handleMissedClick}
          >
            <AtlasScene
              state={stateRef.current}
              quality={quality}
              reduced={reduced}
              onSelectBody={handleSelectBody}
              onHoverBody={handleHoverBody}
              onTransferArrived={handleTransferArrived}
            />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="mono-label text-text-muted">WebGL required for this prototype</p>
          </div>
        )}
      </div>
      <AtlasHUD orbitalState={orbitalState} selectedBodyId={selectedBodyId} hoveredBodyId={hoveredBodyId} />
    </div>
  );
}
