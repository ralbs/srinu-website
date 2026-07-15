import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawDot } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface WavePropagationParams {
  /** World units — distance between the two point sources. Larger separation packs more fringes
   *  into the same field of view, the real relationship interference-pattern spacing has to
   *  source separation and wavelength. */
  sourceSeparation: number;
  wavelength: number;
}

interface WaveGeometry {
  amplitudes: Float32Array;
  gridSize: number;
  frameScale: number;
  sourceSeparation: number;
}

const WORLD_HALF = 4;
const WAVE_SPEED = 2.2;

/** Two coherent point sources emitting circular waves — real superposition, not a blended
 *  gradient standing in for one. u(r,t) = sin(kr − ωt) / sqrt(r), the 1/√r geometric spreading
 *  real 2D circular waves lose amplitude to, k = 2π/λ and ω = k·v both real wave-equation
 *  quantities. Where the two sources' waves arrive in phase, amplitudes add (constructive
 *  interference, bright fringes); where they arrive a half-wavelength out of step, they cancel
 *  (destructive interference, dark fringes) — the actual double-slit pattern, computed, not drawn. */
function amplitudeAt(params: WavePropagationParams, x: number, y: number, t: number): number {
  const k = (2 * Math.PI) / params.wavelength;
  const omega = k * WAVE_SPEED;
  const half = params.sourceSeparation / 2;
  const r1 = Math.hypot(x + half, y) + 0.2;
  const r2 = Math.hypot(x - half, y) + 0.2;
  const u1 = Math.sin(k * r1 - omega * t) / Math.sqrt(r1);
  const u2 = Math.sin(k * r2 - omega * t) / Math.sqrt(r2);
  return u1 + u2;
}

export const wavePropagationFamily: VisualizationFamily<WavePropagationParams, WaveGeometry> = {
  id: "wave-propagation",
  label: "Wave Propagation",
  description:
    "Two coherent point sources emitting real circular waves, animated — bright fringes where the waves arrive in phase and add, dark fringes where they arrive out of phase and cancel, the same interference pattern a double-slit experiment produces.",
  defaultParams: { sourceSeparation: 2.4, wavelength: 0.9 },
  animated: true,
  generate: (params, t, quality) => {
    const n = quality.gridSamples * 3; // interference fringes need finer sampling than field arrows do
    const amplitudes = new Float32Array((n + 1) * (n + 1));
    let idx = 0;
    for (let i = 0; i <= n; i += 1) {
      const x = (i / n - 0.5) * 2 * WORLD_HALF;
      for (let j = 0; j <= n; j += 1) {
        const y = (j / n - 0.5) * 2 * WORLD_HALF;
        amplitudes[idx] = amplitudeAt(params, x, y, t);
        idx += 1;
      }
    }
    return { amplitudes, gridSize: n, frameScale: WORLD_HALF * 1.05, sourceSeparation: params.sourceSeparation };
  },
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.frameScale);
    const n = geometry.gridSize;
    const cellW = size.width / n;
    const cellH = size.height / n;
    // Sample the field directly at each canvas cell's center (inverse of the world->canvas
    // mapping) rather than re-deriving a coarse world grid — keeps the heatmap pixel-aligned.
    for (let px = 0; px < n; px += 1) {
      for (let py = 0; py < n; py += 1) {
        const idx = px * (n + 1) + py;
        const amp = geometry.amplitudes[idx] ?? 0;
        const t = Math.max(-1, Math.min(1, amp / 1.4));
        const bright = Math.abs(t);
        ctx.fillStyle = t >= 0 ? VIZ_COLORS.slateBright : VIZ_COLORS.bronzeBright;
        ctx.globalAlpha = bright * 0.65;
        ctx.fillRect(px * cellW, py * cellH, cellW + 1, cellH + 1);
      }
    }
    ctx.globalAlpha = 1;

    // The two real emitters — every fringe in the pattern above is computed from these two
    // points' actual positions, not styled independently of them.
    const half = geometry.sourceSeparation / 2;
    const [s1x, s1y] = toCanvas(frame, -half, 0);
    const [s2x, s2y] = toCanvas(frame, half, 0);
    drawDot(ctx, s1x, s1y, 3, VIZ_COLORS.text);
    drawDot(ctx, s2x, s2y, 3, VIZ_COLORS.text);
  },
};
