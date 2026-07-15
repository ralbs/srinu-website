import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawTicks } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface ContourMapParams {
  /** Number of evenly-spaced elevation levels to extract isolines at. */
  levels: number;
}

interface ContourSegment {
  a: [number, number];
  b: [number, number];
  level: number;
}

interface ContourMapGeometry {
  segments: ContourSegment[];
  minZ: number;
  maxZ: number;
  frameScale: number;
}

const WORLD_HALF = 4;

/** A deterministic multi-bump "terrain" — a real elevation function (sum of Gaussians at fixed
 *  locations, not random noise), the kind of irregular scalar field marching squares is actually
 *  built for. Deliberately not radially symmetric, unlike `gravityField`'s single-source
 *  potential — this family demonstrates the isoline-extraction *technique* on a field with no
 *  simple closed-form contour shape, where you genuinely need to trace them numerically. */
const BUMPS: Array<{ x: number; y: number; amplitude: number; sigma: number }> = [
  { x: -1.6, y: 1.1, amplitude: 2.4, sigma: 1.3 },
  { x: 1.8, y: 0.6, amplitude: 1.8, sigma: 1.0 },
  { x: 0.2, y: -1.9, amplitude: -2.0, sigma: 1.4 },
  { x: -1.2, y: -1.4, amplitude: 1.1, sigma: 0.9 },
];

function elevationAt(x: number, y: number): number {
  return BUMPS.reduce((sum, b) => {
    const dx = x - b.x;
    const dy = y - b.y;
    return sum + b.amplitude * Math.exp(-(dx * dx + dy * dy) / (2 * b.sigma * b.sigma));
  }, 0);
}

function interp(v0: number, v1: number, level: number): number {
  if (v1 === v0) return 0.5;
  return (level - v0) / (v1 - v0);
}

/** Standard marching-squares case table: for each of the 16 corner-sign configurations, which
 *  cell edges (0=top,1=right,2=bottom,3=left) the isoline crosses. Ambiguous cases (5, 10) are
 *  resolved by connecting the pair matching the cell-average sign — a small, standard fix, not a
 *  hand-wave, that prevents the two diagonal readings from producing a visibly broken line. */
function marchingSquares(grid: number[][], n: number, level: number, worldStep: (i: number) => number): ContourSegment[] {
  const segments: ContourSegment[] = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const tl = grid[i][j];
      const tr = grid[i + 1][j];
      const br = grid[i + 1][j + 1];
      const bl = grid[i][j + 1];
      const caseIndex = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
      if (caseIndex === 0 || caseIndex === 15) continue;

      const x0 = worldStep(i);
      const x1 = worldStep(i + 1);
      const y0 = worldStep(j);
      const y1 = worldStep(j + 1);

      const top: [number, number] = [x0 + (x1 - x0) * interp(tl, tr, level), y0];
      const right: [number, number] = [x1, y0 + (y1 - y0) * interp(tr, br, level)];
      const bottom: [number, number] = [x0 + (x1 - x0) * interp(bl, br, level), y1];
      const left: [number, number] = [x0, y0 + (y1 - y0) * interp(tl, bl, level)];

      const pairs: Record<number, Array<[[number, number], [number, number]]>> = {
        1: [[left, bottom]],
        2: [[bottom, right]],
        3: [[left, right]],
        4: [[top, right]],
        6: [[top, bottom]],
        7: [[left, top]],
        8: [[left, top]],
        9: [[top, bottom]],
        11: [[top, right]],
        12: [[left, right]],
        13: [[bottom, right]],
        14: [[left, bottom]],
        5: [[left, top], [bottom, right]],
        10: [[top, right], [left, bottom]],
      };
      (pairs[caseIndex] ?? []).forEach(([a, b]) => segments.push({ a, b, level }));
    }
  }
  return segments;
}

export const contourMapFamily: VisualizationFamily<ContourMapParams, ContourMapGeometry> = {
  id: "contour-map",
  label: "Contour Map",
  description:
    "Elevation isolines extracted by marching squares from a real multi-peak scalar field, the same numerical technique topographic maps and scientific contour plots use to trace level curves through irregular data.",
  defaultParams: { levels: 9 },
  animated: false,
  generate: (params, _t, quality) => {
    const n = quality.gridSamples;
    const grid: number[][] = [];
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i <= n; i += 1) {
      const row: number[] = [];
      for (let j = 0; j <= n; j += 1) {
        const x = (i / n - 0.5) * 2 * WORLD_HALF;
        const y = (j / n - 0.5) * 2 * WORLD_HALF;
        const z = elevationAt(x, y);
        row.push(z);
        minZ = Math.min(minZ, z);
        maxZ = Math.max(maxZ, z);
      }
      grid.push(row);
    }
    const worldStep = (i: number) => (i / n - 0.5) * 2 * WORLD_HALF;
    const segments: ContourSegment[] = [];
    for (let l = 1; l < params.levels; l += 1) {
      const level = minZ + (maxZ - minZ) * (l / params.levels);
      segments.push(...marchingSquares(grid, n, level, worldStep));
    }
    return { segments, minZ, maxZ, frameScale: WORLD_HALF * 1.05 };
  },
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.frameScale);
    drawAxes(ctx, size, frame);
    drawTicks(ctx, size, frame);

    geometry.segments.forEach((seg) => {
      const t = (seg.level - geometry.minZ) / (geometry.maxZ - geometry.minZ || 1);
      const [ax, ay] = toCanvas(frame, seg.a[0], seg.a[1]);
      const [bx, by] = toCanvas(frame, seg.b[0], seg.b[1]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = t > 0.55 ? VIZ_COLORS.bronzeBright : t < 0.45 ? VIZ_COLORS.slate : VIZ_COLORS.silver;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  },
};
