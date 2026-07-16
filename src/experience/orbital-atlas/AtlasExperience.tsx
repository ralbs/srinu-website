"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { useDeviceQualityTier, QUALITY_PRESETS, type QualitySettings } from "@/experience/shared/useDeviceQualityTier";
import {
  createTransitionState,
  requestTransition,
  onTransitionEvent,
  TRANSITION_PHASE_LABEL,
  type TransitionState,
  type TransitionPhase,
} from "@/experience/shared/transitionEngine";
import { AtlasScene } from "./AtlasScene";
import { AtlasHUD } from "./AtlasHUD";
import { createAtlasState, ATLAS_REST_LABEL, type AtlasRestState, type AtlasState } from "./atlasState";
import { computeCameraTarget, createCameraTarget } from "./cameraRig";
import { sectionBodies } from "./atlasData";

const ALTITUDE_SENSITIVITY = 0.0016;
const POLL_INTERVAL_MS = 83; // ~12Hz — same cadence as the Transition Engine prototype's own HUD

function useAtlasTelemetryPolling(atlasState: AtlasState, transitionState: TransitionState) {
  const [restState, setRestState] = useState<AtlasRestState>(atlasState.restState);
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(atlasState.selectedBodyId);
  const [hoveredBodyId, setHoveredBodyId] = useState<string | null>(atlasState.hoveredBodyId);
  const [phase, setPhase] = useState<TransitionPhase>(transitionState.phase);
  // Derived straight from the engine's own public state (position/targetPosition/duration/
  // elapsed) — same pattern as the standalone Transition Engine prototype's own telemetry.
  // A longer coast phase (adaptive duration can now give one real cruise seconds) should read as
  // "this far left, this much longer" rather than a bare phase label with nothing to watch.
  const [distanceRemaining, setDistanceRemaining] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  // AtlasScene projects the selected body's (or, mid-return-to-observation, the origin's) live
  // screen position every frame — see AtlasState.screenPosition — so the detail panel can attach
  // itself to the actual destination instead of a fixed HUD corner (Phase 4 refinement brief).
  const [screenPosition, setScreenPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRestState(atlasState.restState);
      setSelectedBodyId(atlasState.selectedBodyId);
      setHoveredBodyId(atlasState.hoveredBodyId);
      setPhase(transitionState.phase);
      setDistanceRemaining(transitionState.position.distanceTo(transitionState.targetPosition));
      setTimeRemaining(Math.max(transitionState.duration - transitionState.elapsed, 0));
      setScreenPosition(atlasState.screenPosition ? { ...atlasState.screenPosition } : null);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [atlasState, transitionState]);

  return { restState, selectedBodyId, hoveredBodyId, phase, distanceRemaining, timeRemaining, screenPosition };
}

/**
 * The "Explore related ideas" link should appear once docked with a body, not merely once the
 * engine reports "docked" — the engine's docked phase is generic (it also ends a return-to-
 * observation maneuver). Subscribing to the engine's own lifecycle events, rather than polling
 * and comparing restState/phase together every tick, is the concrete case this Atlas adoption
 * was meant to prove out: "HUD... should subscribe to those events rather than embedding
 * transition-specific logic" (Phase 3 refinement brief).
 */
function useExploreLinkVisibility(atlasState: AtlasState, transitionState: TransitionState) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const offDocked = onTransitionEvent(transitionState, "docked", () => {
      setVisible(atlasState.restState === "docked");
    });
    const offStart = onTransitionEvent(transitionState, "transitionStart", () => setVisible(false));
    return () => {
      offDocked();
      offStart();
    };
  }, [atlasState, transitionState]);
  return visible;
}

interface CanvasHostProps {
  hasWebGL: boolean;
  cameraInit: { position: [number, number, number]; fov: number };
  dpr: [number, number];
  glConfig: { alpha: boolean; antialias: boolean };
  quality: QualitySettings;
  atlasState: AtlasState;
  transitionState: TransitionState;
  positions: React.RefObject<Record<string, THREE.Vector3>>;
  reduced: boolean;
  onSelectBody: (id: string) => void;
  onPointerMissed: () => void;
  onWheel: (event: React.WheelEvent) => void;
}

/**
 * Rendered as a *sibling* of the telemetry HUD, never its ancestor — see AtlasTelemetry below and
 * src/experience/transition-engine/TransitionEngineExperience.tsx, where this exact split was
 * needed to stop a confirmed React 19 / R3F v9 issue: `React.memo` alone does not reliably stop a
 * re-render from propagating into a Canvas subtree when an *ancestor* re-renders, even with zero
 * prop changes. AtlasExperience below holds no state of its own for the same reason.
 */
const CanvasHost = memo(function CanvasHost({
  hasWebGL,
  cameraInit,
  dpr,
  glConfig,
  quality,
  atlasState,
  transitionState,
  positions,
  reduced,
  onSelectBody,
  onPointerMissed,
  onWheel,
}: CanvasHostProps) {
  return (
    <div className="absolute inset-0" onWheel={onWheel}>
      {hasWebGL ? (
        <Canvas camera={cameraInit} dpr={dpr} gl={glConfig} onPointerMissed={onPointerMissed}>
          <AtlasScene
            state={atlasState}
            transitionState={transitionState}
            positions={positions}
            quality={quality}
            reduced={reduced}
            onSelectBody={onSelectBody}
          />
        </Canvas>
      ) : (
        <div className="flex h-full items-center justify-center">
          <p className="mono-label text-text-muted">WebGL required for this prototype</p>
        </div>
      )}
    </div>
  );
});

interface AtlasTelemetryProps {
  atlasState: AtlasState;
  transitionState: TransitionState;
}

/** Owns the polling subscription and the event subscriptions itself — a sibling of CanvasHost,
 *  never its ancestor, so neither a ~12Hz poll tick nor a lifecycle event has anywhere to cascade
 *  into the Canvas tree. */
function AtlasTelemetry({ atlasState, transitionState }: AtlasTelemetryProps) {
  const { restState, selectedBodyId, hoveredBodyId, phase, distanceRemaining, timeRemaining, screenPosition } =
    useAtlasTelemetryPolling(atlasState, transitionState);
  const showExploreLink = useExploreLinkVisibility(atlasState, transitionState);

  // Three of the engine's six phase names ("Approach", "Capture", "Docked") are, deliberately,
  // the same words as three of Atlas's own rest-tier names — both describe the same real
  // maneuver stage, just at different scales (the engine's final ~30% of deceleration vs. the
  // tier a visitor settles at). Shown bare, that collision reads as a bug: a visitor mid-transfer
  // sees "Approach" and reasonably assumes arrival, the same false read this integration's own
  // verification pass hit first. `AtlasHUD` renders this through `TrajectoryIndicator`, which
  // marks "still under way toward" vs. "settled at" — this only resolves which label is real.
  const inTransit = phase !== "observation" && phase !== "docked";
  const label = inTransit ? TRANSITION_PHASE_LABEL[phase] : ATLAS_REST_LABEL[restState];

  return (
    <AtlasHUD
      label={label}
      selectedBodyId={selectedBodyId}
      hoveredBodyId={hoveredBodyId}
      showExploreLink={showExploreLink}
      inTransit={inTransit}
      distanceRemaining={distanceRemaining}
      timeRemaining={timeRemaining}
      screenPosition={screenPosition}
    />
  );
}

/**
 * The real Orbital Atlas (`app/atlas/page.tsx`) — prototyped independently, measured, reviewed,
 * and approved before integration; see docs/MOTION.md's Orbital Atlas section. As of Phase 3's
 * adoption, this is the shared Transition Engine's proving ground: every discrete rest-tier
 * maneuver (approach/capture/docked/return-to-observation) is a real `requestTransition` call,
 * replacing the bespoke exponential-decay easing this used through Phase 1/2.
 */
export function AtlasExperience() {
  const router = useRouter();
  const reduced = usePrefersReducedMotion();
  const hasWebGL = useHasWebGL();
  const qualityTier = useDeviceQualityTier();
  const quality = QUALITY_PRESETS[qualityTier];

  const atlasStateRef = useRef(createAtlasState());
  const transitionStateRef = useRef<TransitionState | null>(null);
  if (!transitionStateRef.current) {
    const initial = createCameraTarget();
    transitionStateRef.current = createTransitionState(initial.position, initial.lookAt, initial.fov);
  }

  const positionsRef = useRef<Record<string, THREE.Vector3>>({});
  sectionBodies.forEach((body) => {
    if (!positionsRef.current[body.id]) positionsRef.current[body.id] = new THREE.Vector3();
  });

  const requestScratch = useRef(createCameraTarget());

  const requestAtlasTransition = useCallback((target: AtlasRestState) => {
    const s = atlasStateRef.current;
    s.restState = target;
    const selectedPos = s.selectedBodyId ? (positionsRef.current[s.selectedBodyId] ?? null) : null;
    computeCameraTarget(requestScratch.current, target, s.observationAltitude, selectedPos);
    requestTransition(transitionStateRef.current!, {
      position: requestScratch.current.position,
      lookAt: requestScratch.current.lookAt,
      fov: requestScratch.current.fov,
    });
  }, []);

  const handleSelectBody = useCallback(
    (id: string) => {
      const s = atlasStateRef.current;
      const ts = transitionStateRef.current!;
      const midTransit = ts.phase !== "observation" && ts.phase !== "docked";
      if (midTransit) return; // mid-maneuver — don't interrupt
      if (s.selectedBodyId !== id) {
        s.selectedBodyId = id;
        requestAtlasTransition("approach");
        return;
      }
      // Same body clicked again — move closer, then navigate once docked. A body with no real
      // page yet (href: null) has nothing further to do at "docked" — it just stays there.
      if (s.restState === "approach") requestAtlasTransition("capture");
      else if (s.restState === "capture") requestAtlasTransition("docked");
      else if (s.restState === "docked") {
        const href = sectionBodies.find((body) => body.id === id)?.href;
        if (href) router.push(href);
      }
    },
    [requestAtlasTransition, router],
  );

  const handleMissedClick = useCallback(() => {
    const s = atlasStateRef.current;
    const ts = transitionStateRef.current!;
    const midTransit = ts.phase !== "observation" && ts.phase !== "docked";
    if (midTransit) return;
    s.selectedBodyId = null;
    requestAtlasTransition("observation");
  }, [requestAtlasTransition]);

  const handleWheel = useCallback((event: React.WheelEvent) => {
    const s = atlasStateRef.current;
    const ts = transitionStateRef.current!;
    // Altitude only means something once fully settled in observation — not mid-return-transfer.
    if (s.restState !== "observation" || ts.phase !== "observation") return;
    const next = s.observationAltitude + event.deltaY * ALTITUDE_SENSITIVITY;
    s.observationAltitude = Math.min(1, Math.max(0, next));
  }, []);

  const cameraInit = useMemo(() => ({ position: [0, 2.4, 15.5] as [number, number, number], fov: 52 }), []);
  const glConfig = useMemo(() => ({ alpha: true, antialias: quality.antialias }), [quality.antialias]);

  return (
    <div className="relative h-full w-full">
      <CanvasHost
        hasWebGL={hasWebGL}
        cameraInit={cameraInit}
        dpr={quality.dpr}
        glConfig={glConfig}
        quality={quality}
        atlasState={atlasStateRef.current}
        transitionState={transitionStateRef.current}
        positions={positionsRef}
        reduced={reduced}
        onSelectBody={handleSelectBody}
        onPointerMissed={handleMissedClick}
        onWheel={handleWheel}
      />
      <AtlasTelemetry atlasState={atlasStateRef.current} transitionState={transitionStateRef.current} />
    </div>
  );
}
