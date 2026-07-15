import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawTicks, drawArrow } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export type VectorFieldType = "rotation" | "source" | "dipole";

export interface VectorFieldParams {
  fieldType: VectorFieldType;
}

interface FieldSample {
  x: number;
  y: number;
  vx: number;
  vy: number;
  magnitude: number;
}

interface VectorFieldGeometry {
  samples: FieldSample[];
  maxMagnitude: number;
  frameScale: number;
}

const WORLD_SCALE = 4;

/** The field function itself — real vector calculus, not decorative arrows. `rotation` is a
 *  solid-body rotation field F=(-y,x) (what a rotating reference frame's velocity field looks
 *  like); `source` is a real inverse-square field from a point source (softened near the origin
 *  to avoid a divide-by-zero, the same regularization technique `gravityField` uses); `dipole` is
 *  the superposition of two opposite sources, the field shape a bar magnet or two opposite point
 *  charges actually produce. */
/** Exported for `flowField.ts` — streamlines are computed by integrating through the exact same
 *  field function this family draws as raw arrows; one real vector field, two ways of showing it. */
export function fieldAt(type: VectorFieldType, x: number, y: number): [number, number] {
  if (type === "rotation") return [-y, x];

  if (type === "source") {
    const r2 = x * x + y * y + 0.15;
    const r = Math.sqrt(r2);
    return [x / (r2 * r), y / (r2 * r)];
  }

  // dipole: opposite unit sources at (-1, 0) and (1, 0)
  const from = (sx: number, sy: number, sign: number): [number, number] => {
    const dx = x - sx;
    const dy = y - sy;
    const r2 = dx * dx + dy * dy + 0.1;
    const r = Math.sqrt(r2);
    return [(sign * dx) / (r2 * r), (sign * dy) / (r2 * r)];
  };
  const a = from(-1, 0, 1);
  const b = from(1, 0, -1);
  return [a[0] + b[0], a[1] + b[1]];
}

export const vectorFieldFamily: VisualizationFamily<VectorFieldParams, VectorFieldGeometry> = {
  id: "vector-field",
  label: "Vector Field",
  description:
    "A 2D vector field sampled on a grid — rotation, inverse-square source, or dipole — each arrow showing the field's real direction and relative magnitude at that point.",
  defaultParams: { fieldType: "source" },
  animated: false,
  generate: (params, _t, quality) => {
    const samples: FieldSample[] = [];
    let maxMagnitude = 0;
    const n = quality.gridSamples;
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const x = (i / (n - 1) - 0.5) * 2 * WORLD_SCALE;
        const y = (j / (n - 1) - 0.5) * 2 * WORLD_SCALE;
        const [vx, vy] = fieldAt(params.fieldType, x, y);
        const magnitude = Math.hypot(vx, vy);
        maxMagnitude = Math.max(maxMagnitude, magnitude);
        samples.push({ x, y, vx, vy, magnitude });
      }
    }
    return { samples, maxMagnitude: maxMagnitude || 1, frameScale: WORLD_SCALE * 1.05 };
  },
  draw: (ctx, geometry, size, interaction) => {
    const frame = centeredFrame(size, geometry.frameScale);
    drawAxes(ctx, size, frame);
    drawTicks(ctx, size, frame);

    const maxArrowLength = frame.scale * 0.7;
    let nearest: FieldSample | null = null;
    let nearestDist = Infinity;

    geometry.samples.forEach((sample) => {
      const [cx, cy] = toCanvas(frame, sample.x, sample.y);
      if (interaction.hoverPoint) {
        const d = Math.hypot(cx - interaction.hoverPoint.x, cy - interaction.hoverPoint.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = sample;
        }
      }
      const t = sample.magnitude / geometry.maxMagnitude;
      const len = (0.25 + 0.75 * t) * maxArrowLength * 0.4;
      const dirX = sample.vx / (sample.magnitude || 1);
      const dirY = sample.vy / (sample.magnitude || 1);
      const color = t > 0.6 ? VIZ_COLORS.bronzeBright : t > 0.3 ? VIZ_COLORS.slateBright : VIZ_COLORS.slate;
      drawArrow(ctx, cx, cy, cx + dirX * len, cy - dirY * len, color, 3.5);
    });

    if (nearest && nearestDist < 40) {
      const s = nearest as FieldSample;
      const [cx, cy] = toCanvas(frame, s.x, s.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.strokeStyle = VIZ_COLORS.bronzeBright;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = "10px var(--font-mono), monospace";
      ctx.fillStyle = VIZ_COLORS.text;
      ctx.textAlign = "left";
      ctx.fillText(`|F| = ${s.magnitude.toFixed(3)}`, cx + 10, cy - 10);
      ctx.fillStyle = VIZ_COLORS.textMuted;
      ctx.fillText(`(${s.x.toFixed(2)}, ${s.y.toFixed(2)})`, cx + 10, cy + 3);
      ctx.restore();
    }
  },
};
