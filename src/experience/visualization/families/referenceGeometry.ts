import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawTicks, drawPath, drawDot } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface ReferenceGeometryParams {
  /** 0 = circle, 0 < e < 1 = ellipse, e = 1 = parabola, e > 1 = hyperbola — the single parameter
   *  that determines every conic section's shape, continuously. The same quantity
   *  `orbitalTrajectory` animates a body's motion along; this family is the reference sheet that
   *  parameter is drawn from. */
  eccentricity: number;
}

interface ReferenceGeometryGeometry {
  points: Array<[number, number]>;
  conicName: string;
  eccentricity: number;
  focus: [number, number];
}

const SEMI_LATUS_RECTUM = 1.6;

/**
 * The focus-directrix polar form of a conic, r(θ) = l / (1 + e·cos θ) — one equation generating
 * all four conic types by varying a single parameter, not four separately-authored shapes. The
 * distinguishing constant `l` (the semi-latus rectum — the radius at θ = 90°) stays fixed so only
 * `e` changes the family across the demo, exactly the parameter `orbitalTrajectory` uses for the
 * same reason: e < 1 is a bound elliptical orbit, e = 1 is an escape-velocity parabolic
 * trajectory, e > 1 is an unbound hyperbolic flyby.
 */
function conicPoints(e: number, segments: number): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  const thetaLimit = e > 1 ? Math.acos(-1 / e) - 0.05 : Math.PI;
  for (let i = 0; i <= segments; i += 1) {
    const theta = -thetaLimit + (i / segments) * 2 * thetaLimit;
    const denom = 1 + e * Math.cos(theta);
    if (denom <= 0.02) continue;
    const r = SEMI_LATUS_RECTUM / denom;
    if (r > 12) continue;
    points.push([r * Math.cos(theta), r * Math.sin(theta)]);
  }
  return points;
}

function conicName(e: number): string {
  if (e < 0.02) return "CIRCLE";
  if (e < 0.98) return "ELLIPSE";
  if (e < 1.02) return "PARABOLA";
  return "HYPERBOLA";
}

export const referenceGeometryFamily: VisualizationFamily<ReferenceGeometryParams, ReferenceGeometryGeometry> = {
  id: "reference-geometry",
  label: "Reference Geometry",
  description:
    "The conic-section family, circle through ellipse, parabola, and hyperbola, generated continuously from one focus-directrix polar equation by varying its eccentricity — the same parameter that governs whether an orbit is bound or escapes.",
  defaultParams: { eccentricity: 0.6 },
  animated: false,
  generate: (params, _t, quality) => ({
    points: conicPoints(params.eccentricity, quality.curveSegments),
    conicName: conicName(params.eccentricity),
    eccentricity: params.eccentricity,
    focus: [0, 0],
  }),
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, 4.5);
    drawAxes(ctx, size, frame);
    drawTicks(ctx, size, frame);

    const path = geometry.points.map(([x, y]) => toCanvas(frame, x, y));
    drawPath(ctx, path, VIZ_COLORS.slateBright, 1.75, geometry.conicName === "CIRCLE" || geometry.conicName === "ELLIPSE");

    const [fx, fy] = toCanvas(frame, geometry.focus[0], geometry.focus[1]);
    drawDot(ctx, fx, fy, 3, VIZ_COLORS.bronzeBright);

    ctx.save();
    ctx.font = "11px var(--font-mono), monospace";
    ctx.fillStyle = VIZ_COLORS.bronzeBright;
    ctx.textAlign = "left";
    ctx.fillText(geometry.conicName, 12, 20);
    ctx.font = "10px var(--font-mono), monospace";
    ctx.fillStyle = VIZ_COLORS.textMuted;
    ctx.fillText(`e = ${geometry.eccentricity.toFixed(2)}`, 12, 34);
    ctx.restore();
  },
};
