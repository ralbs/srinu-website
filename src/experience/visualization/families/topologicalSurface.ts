import { VIZ_COLORS } from "../core/theme";
import type { VisualizationFamily, VisualizationSize } from "../core/types";

export type SurfaceType = "saddle" | "gaussianBump" | "monkeySaddle";

export interface TopologicalSurfaceParams {
  surfaceType: SurfaceType;
}

interface SurfaceGeometry {
  /** Rows of [canvasX, canvasY, height] for wireframe mesh lines, precomputed at generate-time
   *  from the projection so `draw` stays a pure "connect these points" step. */
  rows: Array<Array<[number, number, number]>>;
  cols: Array<Array<[number, number, number]>>;
  originHeight: number;
}

/** Real surface functions with real, named critical points — not arbitrary bump shapes. `saddle`
 *  (z = x² − y²) has a genuine saddle point at the origin: a minimum along one axis, a maximum
 *  along the perpendicular one, the textbook example of an indefinite critical point.
 *  `gaussianBump` (a real 2D Gaussian) has one true maximum. `monkeySaddle` (z = x³ − 3xy²) has a
 *  single *degenerate* critical point where three valleys and three ridges meet — named for
 *  needing a third leg-hole a regular saddle doesn't, the standard example that a critical point's
 *  Hessian can vanish even when the point is neither a max, min, nor ordinary saddle. */
function heightAt(type: SurfaceType, x: number, y: number): number {
  if (type === "saddle") return (x * x - y * y) * 0.35;
  if (type === "gaussianBump") return 2.2 * Math.exp(-(x * x + y * y) / 2.2);
  return (x * x * x - 3 * x * y * y) * 0.09; // monkeySaddle
}

const WORLD_HALF = 2.6;
const GRID = 22;

function project(size: VisualizationSize, x: number, y: number, z: number): [number, number] {
  const scale = Math.min(size.width, size.height) * 0.16;
  const originX = size.width / 2;
  const originY = size.height * 0.56;
  const obliqueAngle = Math.PI / 6;
  const px = originX + (x - y) * Math.cos(obliqueAngle) * scale;
  const py = originY + (x + y) * Math.sin(obliqueAngle) * scale - z * scale;
  return [px, py];
}

export const topologicalSurfaceFamily: VisualizationFamily<TopologicalSurfaceParams, SurfaceGeometry> = {
  id: "topological-surface",
  label: "Topological Surface",
  description:
    "A real height field z equals f of x, y rendered in oblique projection as a wireframe mesh, its shading following elevation — showing the surface's actual critical points, not a decorative bump.",
  defaultParams: { surfaceType: "saddle" },
  animated: false,
  generate: (params, _t, quality) => {
    const n = Math.min(GRID, Math.max(10, Math.round(quality.gridSamples * 0.8)));
    const rows: Array<Array<[number, number, number]>> = [];
    const cols: Array<Array<[number, number, number]>> = [];
    const raw: number[][] = [];
    for (let i = 0; i <= n; i += 1) {
      const row: number[] = [];
      for (let j = 0; j <= n; j += 1) {
        const x = (i / n - 0.5) * 2 * WORLD_HALF;
        const y = (j / n - 0.5) * 2 * WORLD_HALF;
        row.push(heightAt(params.surfaceType, x, y));
      }
      raw.push(row);
    }
    for (let i = 0; i <= n; i += 1) {
      const row: Array<[number, number, number]> = [];
      for (let j = 0; j <= n; j += 1) {
        const x = (i / n - 0.5) * 2 * WORLD_HALF;
        const y = (j / n - 0.5) * 2 * WORLD_HALF;
        row.push([x, y, raw[i][j]]);
      }
      rows.push(row);
    }
    for (let j = 0; j <= n; j += 1) {
      const col: Array<[number, number, number]> = [];
      for (let i = 0; i <= n; i += 1) {
        col.push(rows[i][j]);
      }
      cols.push(col);
    }
    return { rows, cols, originHeight: heightAt(params.surfaceType, 0, 0) };
  },
  draw: (ctx, geometry, size) => {
    const drawMeshLines = (lines: Array<Array<[number, number, number]>>) => {
      lines.forEach((line) => {
        ctx.beginPath();
        line.forEach(([x, y, z], i) => {
          const [px, py] = project(size, x, y, z);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        const midZ = line[Math.floor(line.length / 2)][2];
        const t = Math.max(0, Math.min(1, (midZ + 2) / 4));
        ctx.strokeStyle = t > 0.6 ? VIZ_COLORS.bronzeBright : t > 0.4 ? VIZ_COLORS.slateBright : VIZ_COLORS.slate;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    };
    drawMeshLines(geometry.rows);
    drawMeshLines(geometry.cols);
    ctx.globalAlpha = 1;

    // Origin marker — every one of this family's functions has its interesting critical point
    // exactly at the origin, by construction.
    const [ox, oy] = project(size, 0, 0, geometry.originHeight);
    ctx.save();
    ctx.strokeStyle = VIZ_COLORS.bronzeBright;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },
};
