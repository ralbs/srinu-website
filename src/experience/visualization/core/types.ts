import type { VizQualitySettings } from "./quality";

export interface VisualizationSize {
  width: number;
  height: number;
}

export interface VisualizationInteraction {
  /** CSS-pixel pointer position within the canvas, or `null` when not hovered — for families
   *  whose `draw` step highlights/annotates a specific sample (a vector field's local magnitude,
   *  a contour's elevation at a point). Progressive enhancement over the required `description`
   *  text, the same relationship the R3F experiences already have between hover highlighting and
   *  the real semantic content underneath it (docs/DESIGN_SYSTEM.md's accessibility baseline) —
   *  not the only way to understand what a visualization shows. */
  hoverPoint: { x: number; y: number } | null;
}

/**
 * One reusable visualization family: `generate` is a pure function turning parameters (and, for
 * animated families, elapsed time) into plain geometric data — never touches a rendering context.
 * `draw` is a pure function turning that geometry into canvas calls. Splitting them is what makes
 * "generate visualizations from parameters" a real architectural property rather than a slogan:
 * `generate` alone is what a future non-canvas consumer (an export, a different renderer) would
 * need, and it's independently testable without a DOM.
 */
export interface VisualizationFamily<P, G> {
  id: string;
  label: string;
  /** One real sentence describing what this specific visualization shows — the accessible
   *  `aria-label` AND the "what does this explain" anchor every family must have. Per the brief:
   *  "every illustration must explain something." */
  description: string;
  defaultParams: P;
  /** False when `generate`'s output depends only on `params`, not on elapsed time — the host
   *  recomputes once per param change instead of every frame, rather than running an idle
   *  animation loop a static diagram has no use for. */
  animated: boolean;
  generate: (params: P, t: number, quality: VizQualitySettings) => G;
  draw: (
    ctx: CanvasRenderingContext2D,
    geometry: G,
    size: VisualizationSize,
    interaction: VisualizationInteraction,
  ) => void;
}
