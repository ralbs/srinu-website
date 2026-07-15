import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, drawAxes, drawTicks, drawDot } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface GravityFieldParams {
  /** Relative mass — scales the potential well's depth, GM in Φ = -GM/r. */
  mass: number;
}

interface GravityFieldGeometry {
  mass: number;
  frameScale: number;
}

const WORLD_SCALE = 4;
const SOFTENING = 0.25; // avoids the r=0 singularity, same regularization technique real N-body simulations use

/** Φ(r) = -GM / sqrt(r² + ε²) — a real gravitational potential (Newton's law, not a decorative
 *  radial gradient), softened near the origin. Isopotential contours (level curves of Φ) are
 *  exact circles here because the field is radially symmetric — that symmetry *is* the thing this
 *  diagram demonstrates, unlike `contourMap`'s deliberately irregular scalar field. */
function potentialAt(mass: number, x: number, y: number): number {
  const r = Math.sqrt(x * x + y * y + SOFTENING * SOFTENING);
  return -mass / r;
}

export const gravityFieldFamily: VisualizationFamily<GravityFieldParams, GravityFieldGeometry> = {
  id: "gravity-field",
  label: "Gravity Field",
  description:
    "A gravitational potential well around a single mass, Phi equals minus GM over r, shown as shaded isopotential rings that grow denser toward the source and a radial gradient showing the well's depth.",
  defaultParams: { mass: 3 },
  animated: false,
  generate: (params) => ({ mass: params.mass, frameScale: WORLD_SCALE }),
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.frameScale);

    // Shaded well: sample potential on a coarse pixel grid, map to opacity — deeper (more
    // negative) potential reads darker/warmer, same visual grammar a real potential-well figure
    // in a textbook uses.
    const step = 4;
    for (let py = 0; py < size.height; py += step) {
      for (let px = 0; px < size.width; px += step) {
        const worldX = (px - frame.originX) / frame.scale;
        const worldY = -(py - frame.originY) / frame.scale;
        const phi = potentialAt(geometry.mass, worldX, worldY);
        const t = Math.min(1, Math.max(0, -phi / 4));
        ctx.fillStyle = VIZ_COLORS.bronze;
        ctx.globalAlpha = t * 0.55;
        ctx.fillRect(px, py, step, step);
      }
    }
    ctx.globalAlpha = 1;

    drawAxes(ctx, size, frame);
    drawTicks(ctx, size, frame);

    // Isopotential rings at fixed Phi levels — real circles, computed from r = -GM/Phi.
    const levels = [0.4, 0.8, 1.4, 2.2, 3.2];
    ctx.save();
    ctx.strokeStyle = VIZ_COLORS.slateBright;
    levels.forEach((phiLevel, i) => {
      const r = geometry.mass / phiLevel;
      if (r * frame.scale < 4 || r > WORLD_SCALE * 1.4) return;
      ctx.globalAlpha = 0.3 + (i / levels.length) * 0.3;
      ctx.beginPath();
      ctx.arc(frame.originX, frame.originY, r * frame.scale, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    ctx.restore();

    drawDot(ctx, frame.originX, frame.originY, 4 + geometry.mass * 0.6, VIZ_COLORS.bronzeBright);
  },
};
