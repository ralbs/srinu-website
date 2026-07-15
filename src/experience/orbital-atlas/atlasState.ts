/**
 * Rest tiers, not camera zoom levels — per the Phase 1 review: "The visitor should feel like they
 * are changing orbital state rather than zooming a camera." Each is a destination the visitor
 * settles into by clicking progressively closer to a body. The maneuver *between* any two tiers
 * is no longer a state Atlas tracks itself — as of Phase 3's adoption, that's the shared
 * Transition Engine's job (`src/experience/shared/transitionEngine.ts`), which has its own real,
 * HUD-visible phases (transfer-burn/coast/approach/capture/docked) for a maneuver in progress.
 * `AtlasRestState` only ever names *where the visitor is headed or has settled*, never "in
 * transit" — the engine's `TransitionState.phase` is what tells the HUD a maneuver is under way.
 */
export type AtlasRestState = "observation" | "approach" | "capture" | "docked";

export const ATLAS_REST_LABEL: Record<AtlasRestState, string> = {
  observation: "Observation",
  approach: "Approach",
  capture: "Capture",
  docked: "Docked",
};

/**
 * Plain mutable object, not React state — same pattern as the Signature Opening's OpeningState.
 * Tweened by GSAP/useFrame, read every frame, only mirrored into React state where the HUD needs
 * to re-render.
 */
export interface AtlasState {
  /** The tier the visitor is headed toward or has settled at — set synchronously the moment a
   *  transition is requested, not on arrival, so it always names the real destination even while
   *  the Transition Engine is still mid-maneuver getting there. */
  restState: AtlasRestState;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  /** 0 (far) – 1 (near). Continuous, scroll-driven camera distance while in "observation" — this
   *  replaces the old discrete "system overview" stop; altitude is a parameter of the
   *  observation state, not a state of its own. Deliberately NOT routed through the Transition
   *  Engine: a scroll gesture has no fixed start/end distance to compute a trapezoidal profile
   *  from, so it stays a continuous, bespoke ease — see AtlasScene.tsx. */
  observationAltitude: number;
  timeScale: number;
  elapsedOrbitalTime: number;
  /** Live projected screen position of whatever the HUD's detail panel should attach itself to —
   *  the selected body, or the origin reference frame while a transit with no selection (the
   *  return-to-observation maneuver) is under way. Written every frame by `AtlasScene`'s useFrame
   *  (see the projection note there); `null` when there's nothing to attach to or the target has
   *  rotated behind the camera. Phase 4 refinement brief's "spatial information" requirement. */
  screenPosition: { x: number; y: number } | null;
}

export function createAtlasState(): AtlasState {
  return {
    restState: "observation",
    selectedBodyId: null,
    hoveredBodyId: null,
    observationAltitude: 0,
    timeScale: 1,
    elapsedOrbitalTime: 0,
    screenPosition: null,
  };
}
