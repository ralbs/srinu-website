import { orbitalPosition, orbitalPath, type OrbitalElements } from "@/experience/shared/orbital-mechanics";
import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawTicks, drawPath, drawDot, drawConstructionLine } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface OrbitalTrajectoryParams {
  eccentricity: number;
  /** World units — also fixes the frame's zoom, so a larger orbit doesn't run off-canvas. */
  semiMajorAxis: number;
  /** Orbital periods per second of real time — how fast the body completes one revolution. */
  playbackSpeed: number;
}

interface OrbitalTrajectoryGeometry {
  pathPoints: Array<[number, number]>;
  focus: [number, number];
  center: [number, number];
  perihelion: [number, number];
  aphelion: [number, number];
  bodyPosition: [number, number];
  frameScale: number;
}

const PERIOD = 6; // seconds per orbit at playbackSpeed = 1 — an arbitrary but fixed animation rate

function elementsFor(params: OrbitalTrajectoryParams): OrbitalElements {
  return {
    semiMajorAxis: params.semiMajorAxis,
    eccentricity: params.eccentricity,
    inclination: 0, // flat in the drawing plane — this is a 2D diagram, not a 3D scene
    phase: 0,
    period: PERIOD / Math.max(params.playbackSpeed, 0.05),
  };
}

/**
 * The same real Keplerian mechanics (`src/experience/shared/orbital-mechanics.ts`) the Signature
 * Opening, Orbital Atlas, and Knowledge Graph all already move by — reused here, not
 * reimplemented, so "what an orbit actually looks like" means the same thing in this reference
 * diagram as it does in the live experiences elsewhere on the site. Real elliptical motion:
 * position from Kepler's equation, not a parameterized ellipse walked at constant angular speed —
 * the body visibly moves faster near perihelion, slower near aphelion, per Kepler's second law.
 */
export const orbitalTrajectoryFamily: VisualizationFamily<OrbitalTrajectoryParams, OrbitalTrajectoryGeometry> = {
  id: "orbital-trajectory",
  label: "Orbital Trajectory",
  description:
    "An elliptical orbit traced by real Keplerian mechanics — the body's speed varies with distance from the focus, faster at perihelion and slower at aphelion, exactly as Kepler's second law describes.",
  defaultParams: { eccentricity: 0.55, semiMajorAxis: 3, playbackSpeed: 1 },
  animated: true,
  generate: (params, t, quality) => {
    const elements = elementsFor(params);
    const a = params.semiMajorAxis;
    const e = params.eccentricity;
    const c = a * e; // focus offset from center
    const path3d = orbitalPath(elements, quality.curveSegments);
    const body3d = orbitalPosition(elements, t);
    return {
      pathPoints: path3d.map(([x, , z]) => [x, z] as [number, number]),
      focus: [0, 0],
      center: [-c, 0],
      // orbitalPosition's own x = a·(cos E − e) is already focus-relative (E=0 → perihelion,
      // E=π → aphelion) — these must match that convention directly, not be shifted by `c` a
      // second time. The earlier version did exactly that, which put the perihelion marker only
      // a fraction of a unit from the focus at moderate eccentricity instead of the correct
      // a(1−e), and the two text labels rendered on top of each other as a result — found by
      // actually looking at a screenshot, not derived on paper first.
      perihelion: [a * (1 - e), 0],
      aphelion: [-a * (1 + e), 0],
      bodyPosition: [body3d[0], body3d[2]],
      // Must fit aphelion's real distance from the focus, a(1+e) — not just `a` — or the
      // aphelion marker and its label clip off the canvas at anything past a low eccentricity.
      // The same screenshot that caught the perihelion label overlap above caught this too, at
      // its own edge: "APHELION" rendering as a clipped "PHELION" against the left edge.
      frameScale: a * (1 + e) * 1.1,
    };
  },
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.frameScale);
    drawAxes(ctx, size, frame);
    drawTicks(ctx, size, frame);

    const path = geometry.pathPoints.map(([x, y]) => toCanvas(frame, x, y));
    drawPath(ctx, path, VIZ_COLORS.silver, 1.5, true);

    const [fx, fy] = toCanvas(frame, geometry.focus[0], geometry.focus[1]);
    const [bx, by] = toCanvas(frame, geometry.bodyPosition[0], geometry.bodyPosition[1]);
    drawConstructionLine(ctx, fx, fy, bx, by, VIZ_COLORS.slate, 0.5);

    drawDot(ctx, fx, fy, 3, VIZ_COLORS.bronzeBright);
    const [px, py] = toCanvas(frame, geometry.perihelion[0], geometry.perihelion[1]);
    const [ax, ay] = toCanvas(frame, geometry.aphelion[0], geometry.aphelion[1]);
    drawDot(ctx, px, py, 2.5, VIZ_COLORS.textMuted);
    drawDot(ctx, ax, ay, 2.5, VIZ_COLORS.textMuted);
    drawDot(ctx, bx, by, 4, VIZ_COLORS.slateBright);

    // Perihelion and the focus both sit on the world y=0 axis, so their canvas y-coordinates are
    // identical — at a narrow canvas (small world-to-pixel scale) their x-coordinates can land
    // close enough that same-row labels collide regardless of how correct the underlying geometry
    // is. Found on an actual mobile-width screenshot, not assumed fine because desktop looked
    // right: "FOCUS" goes *below* its dot, every other label above, so the two closest-together
    // labels are never on the same text row no matter how tight the horizontal space gets.
    ctx.save();
    ctx.font = "10px var(--font-mono), monospace";
    ctx.fillStyle = VIZ_COLORS.textMuted;
    ctx.textAlign = "center";
    ctx.fillText("PERIHELION", px, py - 10);
    ctx.fillText("APHELION", ax, ay + 16);
    ctx.fillStyle = VIZ_COLORS.bronzeBright;
    ctx.fillText("FOCUS", fx, fy + 16);
    ctx.restore();
  },
};
