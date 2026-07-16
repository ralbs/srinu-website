import type * as THREE from "three";

/**
 * The NDC→pixel projection every screen-attached HUD panel needs to find its anchor point: project
 * a world position through the active camera, then convert to CSS pixels, or `null` if the point
 * has rotated behind the camera (projected z outside [-1, 1]). Was copy-pasted identically in
 * `AtlasScene.tsx`, `GraphScene.tsx`, and `TransitionEngineScene.tsx` before being extracted here
 * — same math in all three, only *what* world position gets written into `worldPosition` before
 * calling this differed per scene, so that part stays the caller's job. Mutates `worldPosition` in
 * place (via `.project()`) the same way each call site's own scratch vector already did, to stay
 * allocation-free inside a `useFrame` loop.
 */
export function projectToScreen(
  camera: THREE.Camera,
  size: { width: number; height: number },
  worldPosition: THREE.Vector3,
): { x: number; y: number } | null {
  worldPosition.project(camera);
  if (worldPosition.z < -1 || worldPosition.z > 1) return null;
  return {
    x: ((worldPosition.x + 1) / 2) * size.width,
    y: ((1 - worldPosition.y) / 2) * size.height,
  };
}

/**
 * Shared by every experience whose HUD attaches a detail panel to a live screen-projected point
 * (Knowledge Graph's `NodeInspector`, Atlas's destination panel, the Transition Engine's
 * telemetry) instead of a fixed corner — see the Phase 4 refinement brief's "spatial information"
 * requirement. Keeps the panel's anchor point fully inside the viewport (minus a margin for its
 * own footprint) so it never renders partly off-screen near an edge node, body, or marker.
 */
export interface ClampToViewportOptions {
  panelWidth?: number;
  /** A fixed estimate of the panel's rendered height — fine for a panel whose content is a known,
   *  short shape (a handful of telemetry lines). For a panel whose content is real, variable-
   *  length prose (a node's summary), pass `maxHeightFraction` instead: an estimate that happens
   *  to undershoot real content height reproduces exactly the bug this function exists to avoid
   *  — the panel's own `top` gets clamped too loosely and it still overruns the viewport bottom,
   *  found by actually looking at a screenshot with a long summary, not assumed away. */
  panelHeight?: number;
  /** When set, the clamp reserves `window.innerHeight * maxHeightFraction` instead of
   *  `panelHeight` — pass the same fraction the panel's own `max-h-[NN%]` CSS uses, so the clamp
   *  is always at least as conservative as the real worst-case rendered height, not a separate,
   *  independently-guessed number that can drift out of sync with it. */
  maxHeightFraction?: number;
}

export function clampToViewport(
  x: number,
  y: number,
  options: ClampToViewportOptions = {},
): { left: number; top: number } {
  const { panelWidth = 400, panelHeight = 260, maxHeightFraction } = options;
  const margin = 16;
  const offset = 20;
  const viewportHeight = typeof window === "undefined" ? undefined : window.innerHeight;
  const effectiveHeight = maxHeightFraction && viewportHeight ? viewportHeight * maxHeightFraction : panelHeight;
  const maxLeft = typeof window === "undefined" ? x : Math.max(margin, window.innerWidth - panelWidth - margin);
  const maxTop = typeof window === "undefined" ? y : Math.max(margin, window.innerHeight - effectiveHeight - margin);
  return {
    left: Math.min(Math.max(x + offset, margin), maxLeft),
    top: Math.min(Math.max(y + offset, margin), maxTop),
  };
}
