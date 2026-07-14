export type ZoomLevel = "farOrbit" | "systemOverview" | "orbit" | "docking" | "destination";

export const ZOOM_LEVELS: ZoomLevel[] = [
  "farOrbit",
  "systemOverview",
  "orbit",
  "docking",
  "destination",
];

export const ZOOM_LEVEL_LABEL: Record<ZoomLevel, string> = {
  farOrbit: "Far Orbit",
  systemOverview: "System Overview",
  orbit: "Orbit",
  docking: "Docking",
  destination: "Destination",
};

/**
 * Plain mutable object, not React state — same pattern as the opening experience's OpeningState.
 * Tweened by GSAP, read every frame inside useFrame.
 */
export interface AtlasState {
  zoomLevel: ZoomLevel;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  /** 0–1 transfer progress, used only to drive the HUD's "in transit" indicator. */
  transferProgress: number;
  timeScale: number;
  elapsedOrbitalTime: number;
}

export function createAtlasState(): AtlasState {
  return {
    zoomLevel: "farOrbit",
    selectedBodyId: null,
    hoveredBodyId: null,
    transferProgress: 1,
    timeScale: 1,
    elapsedOrbitalTime: 0,
  };
}
