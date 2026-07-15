import { useDeviceQualityTier, type QualityTier } from "@/experience/shared/useDeviceQualityTier";

/**
 * Reuses the same device-capability heuristic every R3F experience already scales against
 * (`useDeviceQualityTier` — real cores/memory/mobile-UA detection, not a viewport-width guess),
 * but maps it to what a Canvas2D visualization actually spends its budget on: sample density
 * (field grids, contour resolution, streamline count) and device-pixel-ratio, not `orbitSegments`/
 * `antialias`/WebGL-specific settings those presets carry. "Prefer procedural generation over
 * heavy assets... maintain the project's performance goals" — a `low`-tier device gets a visibly
 * coarser grid, not a disabled visualization.
 */
export interface VizQualitySettings {
  /** Canvas backing-store scale — capped lower than the R3F presets since 2D fills are
   *  comparatively cheap per-pixel but field/contour *sampling* cost scales with resolution too. */
  dpr: number;
  /** Grid samples per axis for field-based families (vector/gravity/topology/contour/flow). */
  gridSamples: number;
  /** Streamlines/particles for flow-field and construction-sequence animation. */
  particleCount: number;
  /** Segments for parametric-curve/orbit path sampling. */
  curveSegments: number;
}

export const VIZ_QUALITY_PRESETS: Record<QualityTier, VizQualitySettings> = {
  high: { dpr: 1.75, gridSamples: 28, particleCount: 48, curveSegments: 240 },
  medium: { dpr: 1.5, gridSamples: 20, particleCount: 32, curveSegments: 160 },
  low: { dpr: 1, gridSamples: 12, particleCount: 16, curveSegments: 80 },
};

export function useVizQuality(): VizQualitySettings {
  const tier = useDeviceQualityTier();
  return VIZ_QUALITY_PRESETS[tier];
}
