import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawPath, drawDot } from "../core/drawHelpers";
import { fieldAt, type VectorFieldType } from "./vectorField";
import type { VisualizationFamily } from "../core/types";

export interface FlowFieldParams {
  fieldType: VectorFieldType;
}

interface Streamline {
  points: Array<[number, number]>;
  /** 0–1 position along the line for the animated particle riding it. */
  particlePhase: number;
}

interface FlowFieldGeometry {
  streamlines: Streamline[];
  frameScale: number;
}

const WORLD_SCALE = 4;
const STEP = 0.06;
const MAX_STEPS = 140;

/** A streamline is the actual path a massless particle dropped into the field would follow —
 *  found by numerically integrating dP/dt = F(P) forward (and, for a closed sense of the field
 *  like `rotation`, backward too) from a seed point using RK4, the standard integrator for this
 *  exact problem. This is what distinguishes a *flow field* from a *vector field*: the vector
 *  field family shows the field's value at sample points; this integrates through it. */
function integrateStreamline(type: VectorFieldType, seedX: number, seedY: number, steps: number): Array<[number, number]> {
  const points: Array<[number, number]> = [[seedX, seedY]];
  let x = seedX;
  let y = seedY;
  for (let i = 0; i < steps; i += 1) {
    const k1 = fieldAt(type, x, y);
    const k2 = fieldAt(type, x + (k1[0] * STEP) / 2, y + (k1[1] * STEP) / 2);
    const k3 = fieldAt(type, x + (k2[0] * STEP) / 2, y + (k2[1] * STEP) / 2);
    const k4 = fieldAt(type, x + k3[0] * STEP, y + k3[1] * STEP);
    const dx = ((k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6) * STEP;
    const dy = ((k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6) * STEP;
    const speed = Math.hypot(dx, dy);
    if (!Number.isFinite(speed) || speed < 1e-5) break;
    x += dx;
    y += dy;
    if (Math.abs(x) > WORLD_SCALE * 1.3 || Math.abs(y) > WORLD_SCALE * 1.3) break;
    points.push([x, y]);
  }
  return points;
}

function seedPoints(n: number): Array<[number, number]> {
  const seeds: Array<[number, number]> = [];
  const ring = Math.max(6, Math.floor(n / 2));
  for (let i = 0; i < ring; i += 1) {
    const a = (i / ring) * Math.PI * 2;
    seeds.push([Math.cos(a) * 0.6, Math.sin(a) * 0.6]);
    seeds.push([Math.cos(a) * 2.4, Math.sin(a) * 2.4]);
  }
  return seeds;
}

export const flowFieldFamily: VisualizationFamily<FlowFieldParams, FlowFieldGeometry> = {
  id: "flow-field",
  label: "Flow Field",
  description:
    "Streamlines integrated through a vector field via fourth-order Runge-Kutta from seed points arranged in two rings, showing the actual paths a particle carried by the field would trace, with a marker animating along each line.",
  defaultParams: { fieldType: "rotation" },
  animated: true,
  generate: (params, t, quality) => {
    const seeds = seedPoints(quality.particleCount);
    const steps = Math.round(MAX_STEPS * (quality.gridSamples / 28));
    const streamlines: Streamline[] = seeds.map((seed, i) => {
      const points = integrateStreamline(params.fieldType, seed[0], seed[1], steps);
      const speed = 0.15 + (i % 3) * 0.05;
      const phase = ((t * speed) % 1 + 1) % 1;
      return { points, particlePhase: phase };
    });
    return { streamlines, frameScale: WORLD_SCALE * 1.05 };
  },
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.frameScale);
    drawAxes(ctx, size, frame);

    geometry.streamlines.forEach((line) => {
      if (line.points.length < 2) return;
      const canvasPoints = line.points.map(([x, y]) => toCanvas(frame, x, y));
      drawPath(ctx, canvasPoints, VIZ_COLORS.slate, 1, false);

      const idx = Math.min(canvasPoints.length - 1, Math.floor(line.particlePhase * (canvasPoints.length - 1)));
      const [px, py] = canvasPoints[idx];
      drawDot(ctx, px, py, 2.5, VIZ_COLORS.bronzeBright);
    });
  },
};
