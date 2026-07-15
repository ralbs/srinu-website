"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { useDeviceQualityTier, QUALITY_PRESETS } from "@/experience/shared/useDeviceQualityTier";
import {
  createTransitionState,
  requestTransition,
  type TransitionState,
  type TransitionPhase,
} from "@/experience/shared/transitionEngine";
import { TransitionEngineScene } from "./TransitionEngineScene";
import { TransitionEngineHUD } from "./TransitionEngineHUD";
import { TransitionEngineIndex } from "./TransitionEngineIndex";
import { StaticFallback } from "./StaticFallback";
import { homeTarget, type Waypoint } from "./destinations";

const POLL_INTERVAL_MS = 83; // ~12Hz — enough for a readable live velocity readout

function useTelemetryPolling(
  state: TransitionState,
  dockedIdRef: React.RefObject<string | null>,
  screenPositionRef: React.RefObject<{ x: number; y: number } | null>,
) {
  const [phase, setPhase] = useState<TransitionPhase>("observation");
  const [velocity, setVelocity] = useState(0);
  const [peakVelocity, setPeakVelocity] = useState(0);
  const [dockedId, setDockedId] = useState<string | null>(null);
  // Requested destination, visible for the whole transit (not just once docked) — a coast phase
  // with nothing to show but a spinning phase label leaves a visitor waiting on an animation
  // rather than informed by one. `distanceRemaining`/`timeRemaining` are computed straight from
  // the engine's own public state (position/targetPosition/duration/elapsed), not a separate
  // engine API — any consumer can derive the same telemetry this way.
  const [destinationId, setDestinationId] = useState<string | null>(null);
  const [distanceRemaining, setDistanceRemaining] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  // The current destination waypoint's live projected screen position (written by
  // TransitionEngineScene's useFrame) — lets the telemetry panel attach itself to the actual
  // trajectory's endpoint instead of a fixed HUD corner (Phase 4 refinement brief).
  const [screenPosition, setScreenPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase(state.phase);
      setVelocity(state.velocity);
      setPeakVelocity(state.peakVelocity);
      setDockedId(state.phase === "docked" ? dockedIdRef.current : null);
      setDestinationId(state.phase === "observation" ? null : dockedIdRef.current);
      setDistanceRemaining(state.position.distanceTo(state.targetPosition));
      setTimeRemaining(Math.max(state.duration - state.elapsed, 0));
      setScreenPosition(screenPositionRef.current ? { ...screenPositionRef.current } : null);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [state, dockedIdRef, screenPositionRef]);

  return { phase, velocity, peakVelocity, dockedId, destinationId, distanceRemaining, timeRemaining, screenPosition };
}

interface CanvasHostProps {
  hasWebGL: boolean;
  cameraInit: { position: [number, number, number]; fov: number };
  dpr: [number, number];
  glConfig: { alpha: boolean; antialias: boolean };
  state: TransitionState;
  dockedIdRef: React.RefObject<string | null>;
  screenPositionRef: React.RefObject<{ x: number; y: number } | null>;
  reduced: boolean;
  onSelectWaypoint: (waypoint: Waypoint) => void;
  onPointerMissed: () => void;
}

/**
 * The Canvas lives in its own memoized component, rendered as a *sibling* of the telemetry
 * display, not a descendant of whatever holds the polling state — see TelemetryDisplay below.
 * `React.memo` alone was not enough to stop this subtree from re-rendering when an *ancestor*
 * re-rendered: confirmed by instrumenting a custom `areEqual` comparator during Phase 3's own
 * profiling — it correctly reported "no prop changed" while React re-invoked the component anyway,
 * a genuine limitation of relying on memo across a React Three Fiber `<Canvas>` boundary in this
 * React 19 / R3F v9 setup, not a guess. The fix that actually worked: give the polling state's
 * `setInterval` updates nowhere to cascade *from* — this component's parent
 * (TransitionEngineExperience) never holds that state, so there is no re-rendering ancestor for
 * this subtree to inherit from in the first place.
 */
const CanvasHost = memo(function CanvasHost({
  hasWebGL,
  cameraInit,
  dpr,
  glConfig,
  state,
  dockedIdRef,
  screenPositionRef,
  reduced,
  onSelectWaypoint,
  onPointerMissed,
}: CanvasHostProps) {
  return (
    <div className="absolute inset-0">
      {hasWebGL ? (
        <Canvas camera={cameraInit} dpr={dpr} gl={glConfig} onPointerMissed={onPointerMissed}>
          <TransitionEngineScene
            state={state}
            dockedIdRef={dockedIdRef}
            screenPositionRef={screenPositionRef}
            reduced={reduced}
            onSelectWaypoint={onSelectWaypoint}
          />
        </Canvas>
      ) : (
        <StaticFallback />
      )}
    </div>
  );
});

interface TelemetryDisplayProps {
  state: TransitionState;
  dockedIdRef: React.RefObject<string | null>;
  screenPositionRef: React.RefObject<{ x: number; y: number } | null>;
  onSelectWaypoint: (waypoint: Waypoint) => void;
}

/** Owns the polling subscription itself — a sibling of CanvasHost, never its ancestor, so a
 *  ~12Hz telemetry update here has nothing to cascade into the Canvas tree. */
function TelemetryDisplay({ state, dockedIdRef, screenPositionRef, onSelectWaypoint }: TelemetryDisplayProps) {
  const { phase, velocity, peakVelocity, dockedId, destinationId, distanceRemaining, timeRemaining, screenPosition } =
    useTelemetryPolling(state, dockedIdRef, screenPositionRef);
  return (
    <>
      <TransitionEngineHUD
        phase={phase}
        velocity={velocity}
        peakVelocity={peakVelocity}
        dockedId={dockedId}
        destinationId={destinationId}
        distanceRemaining={distanceRemaining}
        timeRemaining={timeRemaining}
        screenPosition={screenPosition}
      />
      <TransitionEngineIndex dockedId={dockedId} onSelectWaypoint={onSelectWaypoint} />
    </>
  );
}

/**
 * Standalone prototype — deliberately NOT wired into the Opening/Atlas/Knowledge Graph yet. See
 * src/experience/transition-engine/README.md: prototype independently, demonstrate between
 * multiple destinations, profile, present a design review before any experience actually
 * requests a transition from this engine for real.
 */
export function TransitionEngineExperience() {
  const reduced = usePrefersReducedMotion();
  const hasWebGL = useHasWebGL();
  const qualityTier = useDeviceQualityTier();
  const quality = QUALITY_PRESETS[qualityTier];

  const home = useMemo(() => homeTarget(), []);
  const stateRef = useRef<TransitionState | null>(null);
  if (!stateRef.current) {
    stateRef.current = createTransitionState(home.position, home.lookAt, home.fov);
  }
  const dockedIdRef = useRef<string | null>(null);
  const screenPositionRef = useRef<{ x: number; y: number } | null>(null);

  const handleSelectWaypoint = useCallback((waypoint: Waypoint) => {
    dockedIdRef.current = waypoint.id;
    requestTransition(stateRef.current!, {
      position: waypoint.dockedPosition,
      lookAt: waypoint.markerPosition,
      fov: waypoint.dockedFov,
    });
  }, []);

  const handleReturnHome = useCallback(() => {
    dockedIdRef.current = null;
    requestTransition(stateRef.current!, home);
  }, [home]);

  const cameraInit = useMemo(
    () => ({ position: home.position.toArray() as [number, number, number], fov: home.fov }),
    [home],
  );
  const glConfig = useMemo(() => ({ alpha: true, antialias: quality.antialias }), [quality.antialias]);

  return (
    <div className="relative h-full w-full">
      <CanvasHost
        hasWebGL={hasWebGL}
        cameraInit={cameraInit}
        dpr={quality.dpr}
        glConfig={glConfig}
        state={stateRef.current}
        dockedIdRef={dockedIdRef}
        screenPositionRef={screenPositionRef}
        reduced={reduced}
        onSelectWaypoint={handleSelectWaypoint}
        onPointerMissed={handleReturnHome}
      />
      <TelemetryDisplay
        state={stateRef.current}
        dockedIdRef={dockedIdRef}
        screenPositionRef={screenPositionRef}
        onSelectWaypoint={handleSelectWaypoint}
      />
    </div>
  );
}
