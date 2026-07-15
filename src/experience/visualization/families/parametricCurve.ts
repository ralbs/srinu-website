import { VIZ_COLORS } from "../core/theme";
import { centeredFrame, toCanvas, drawAxes, drawPath, drawDot, drawConstructionLine } from "../core/drawHelpers";
import type { VisualizationFamily } from "../core/types";

export interface ParametricCurveParams {
  /** Integer frequency ratio a:b — the Lissajous figure's actual shape is determined entirely by
   *  this ratio and the phase below. */
  freqX: number;
  freqY: number;
  phase: number;
}

interface ParametricCurveGeometry {
  fullPath: Array<[number, number]>;
  tracedPath: Array<[number, number]>;
  tracerPosition: [number, number];
  frameScale: number;
}

const AMPLITUDE = 3;
const TRACE_PERIOD = 8; // seconds for the tracer to complete one full pass

function pointAt(params: ParametricCurveParams, u: number): [number, number] {
  const angle = u * Math.PI * 2;
  return [
    AMPLITUDE * Math.sin(params.freqX * angle + params.phase),
    AMPLITUDE * Math.sin(params.freqY * angle),
  ];
}

/**
 * A Lissajous curve — x(u) = A·sin(a·u + δ), y(u) = A·sin(b·u) — real parametric equations, the
 * same family an oscilloscope traces from two perpendicular sinusoidal signals. The construction
 * sequence (a tracer point sweeping the parameter u from 0 to 1, drawing the curve as it goes,
 * looping) is the interaction itself: watching *how* the curve is generated, not just its final
 * static shape, is what a parametric equation actually describes.
 */
export const parametricCurveFamily: VisualizationFamily<ParametricCurveParams, ParametricCurveGeometry> = {
  id: "parametric-curve",
  label: "Parametric Curve",
  description:
    "A Lissajous figure traced by a point moving according to two perpendicular sine waves at a fixed frequency ratio, animated as a real construction sequence showing how the curve is generated, not just its finished shape.",
  defaultParams: { freqX: 3, freqY: 2, phase: Math.PI / 2 },
  animated: true,
  generate: (params, t, quality) => {
    const fullPath: Array<[number, number]> = [];
    for (let i = 0; i <= quality.curveSegments; i += 1) {
      fullPath.push(pointAt(params, i / quality.curveSegments));
    }
    const u = (t % TRACE_PERIOD) / TRACE_PERIOD;
    const tracedCount = Math.max(2, Math.floor(u * quality.curveSegments));
    const tracedPath = fullPath.slice(0, tracedCount);
    return { fullPath, tracedPath, tracerPosition: pointAt(params, u), frameScale: AMPLITUDE * 1.2 };
  },
  draw: (ctx, geometry, size) => {
    const frame = centeredFrame(size, geometry.frameScale);
    drawAxes(ctx, size, frame);

    const fullCanvas = geometry.fullPath.map(([x, y]) => toCanvas(frame, x, y));
    drawPath(ctx, fullCanvas, VIZ_COLORS.border, 1, false);

    const tracedCanvas = geometry.tracedPath.map(([x, y]) => toCanvas(frame, x, y));
    drawPath(ctx, tracedCanvas, VIZ_COLORS.slateBright, 1.75, false);

    const [tx, ty] = toCanvas(frame, geometry.tracerPosition[0], geometry.tracerPosition[1]);
    drawConstructionLine(ctx, frame.originX, ty, tx, ty, VIZ_COLORS.slate, 0.35);
    drawConstructionLine(ctx, tx, frame.originY, tx, ty, VIZ_COLORS.slate, 0.35);
    drawDot(ctx, tx, ty, 3.5, VIZ_COLORS.bronzeBright);
  },
};
