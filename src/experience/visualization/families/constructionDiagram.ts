import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawPath, drawDot, drawConstructionLine } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface ConstructionDiagramParams {
  /** Distance from center to each focus. */
  focalDistance: number;
  /** String length — must exceed 2 * focalDistance for a real ellipse to exist; enforced in
   *  `generate`, not left to produce nonsense geometry if a caller passes an invalid pair. */
  stringLength: number;
}

interface ConstructionDiagramGeometry {
  focus1: [number, number];
  focus2: [number, number];
  ellipsePath: Array<[number, number]>;
  tracerPoint: [number, number];
  semiMajor: number;
  semiMinor: number;
}

const TRACE_PERIOD = 10;

/**
 * The classical two-foci (string-and-pins) construction of an ellipse: a string of fixed length L
 * is looped around two pins at the foci; a pencil held taut against the string traces a curve
 * where, by construction, |PF1| + |PF2| = L for every point P — the actual defining property of
 * an ellipse, not an approximation of one. This is the real gardener's-ellipse method, still used
 * to lay out real elliptical flower beds and drafting curves. Ties back to `orbitalTrajectory`:
 * the same two-foci definition is why a Keplerian orbit's focus (not its center) is where the
 * orbited body actually sits.
 */
export const constructionDiagramFamily: VisualizationFamily<ConstructionDiagramParams, ConstructionDiagramGeometry> = {
  id: "construction-diagram",
  label: "Construction Diagram",
  description:
    "The two-foci string construction of an ellipse — a taut string of fixed length looped around two fixed pins, traced by a point where the sum of distances to both foci stays exactly constant, animated as the real construction sequence.",
  defaultParams: { focalDistance: 1.4, stringLength: 5 },
  animated: true,
  generate: (params, t, quality) => {
    const c = params.focalDistance;
    const L = Math.max(params.stringLength, 2 * c + 0.5);
    const a = L / 2;
    const b = Math.sqrt(Math.max(a * a - c * c, 0.01));

    const ellipsePath: Array<[number, number]> = [];
    for (let i = 0; i <= quality.curveSegments; i += 1) {
      const angle = (i / quality.curveSegments) * Math.PI * 2;
      ellipsePath.push([a * Math.cos(angle), b * Math.sin(angle)]);
    }

    const u = (t % TRACE_PERIOD) / TRACE_PERIOD;
    const tracerAngle = u * Math.PI * 2;
    const tracerPoint: [number, number] = [a * Math.cos(tracerAngle), b * Math.sin(tracerAngle)];

    return { focus1: [-c, 0], focus2: [c, 0], ellipsePath, tracerPoint, semiMajor: a, semiMinor: b };
  },
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.semiMajor * 1.25);
    drawAxes(ctx, size, frame);

    const path = geometry.ellipsePath.map(([x, y]) => toCanvas(frame, x, y));
    drawPath(ctx, path, VIZ_COLORS.border, 1, true);

    const [f1x, f1y] = toCanvas(frame, geometry.focus1[0], geometry.focus1[1]);
    const [f2x, f2y] = toCanvas(frame, geometry.focus2[0], geometry.focus2[1]);
    const [tx, ty] = toCanvas(frame, geometry.tracerPoint[0], geometry.tracerPoint[1]);

    // The taut string itself — two segments meeting at the tracer, the construction's namesake.
    drawConstructionLine(ctx, f1x, f1y, tx, ty, VIZ_COLORS.slateBright, 0.7);
    drawConstructionLine(ctx, f2x, f2y, tx, ty, VIZ_COLORS.slateBright, 0.7);

    drawDot(ctx, f1x, f1y, 3, VIZ_COLORS.bronzeBright);
    drawDot(ctx, f2x, f2y, 3, VIZ_COLORS.bronzeBright);
    drawDot(ctx, tx, ty, 4, VIZ_COLORS.text);

    ctx.save();
    ctx.font = "10px var(--font-mono), monospace";
    ctx.fillStyle = VIZ_COLORS.textMuted;
    ctx.textAlign = "center";
    ctx.fillText("F₁", f1x, f1y - 10);
    ctx.fillText("F₂", f2x, f2y - 10);
    ctx.restore();
  },
};
