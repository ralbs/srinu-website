/**
 * Orbital states, not camera zoom levels — per the Phase 1 review: "The visitor should feel like
 * they are changing orbital state rather than zooming a camera." Four are rest states the
 * visitor settles into; "transfer" is the maneuver between any two of them, and is itself a real,
 * HUD-visible state (a transfer orbit is what carries a spacecraft between two orbits) rather
 * than an invisible camera tween — that's what makes the motion itself legible as a mission
 * event instead of a dolly move.
 */
export type OrbitalState = "observation" | "transfer" | "approach" | "capture" | "docked";

export const ORBITAL_STATE_LABEL: Record<OrbitalState, string> = {
  observation: "Observation",
  transfer: "Transfer",
  approach: "Approach",
  capture: "Capture",
  docked: "Docked",
};

/** The rest states transfer can resolve into — "transfer" never appears as a target itself. */
export type RestState = Exclude<OrbitalState, "transfer">;

/**
 * Plain mutable object, not React state — same pattern as the Signature Opening's OpeningState.
 * Tweened by GSAP/useFrame, read every frame, only mirrored into React state where the HUD needs
 * to re-render.
 */
export interface AtlasState {
  orbitalState: OrbitalState;
  /** What state a "transfer" is headed toward. Meaningless outside orbitalState === "transfer". */
  transferTarget: RestState;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  /** 0 (far) – 1 (near). Continuous, scroll-driven camera distance while in "observation" — this
   *  replaces the old discrete "system overview" stop; altitude is a parameter of the
   *  observation state, not a state of its own. */
  observationAltitude: number;
  timeScale: number;
  elapsedOrbitalTime: number;
}

export function createAtlasState(): AtlasState {
  return {
    orbitalState: "observation",
    transferTarget: "observation",
    selectedBodyId: null,
    hoveredBodyId: null,
    observationAltitude: 0,
    timeScale: 1,
    elapsedOrbitalTime: 0,
  };
}
