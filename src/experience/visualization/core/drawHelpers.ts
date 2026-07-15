import { VIZ_COLORS } from "./theme";
import type { VisualizationSize } from "./types";

/**
 * Shared canvas primitives every family draws through — the actual mechanism behind "don't
 * duplicate rendering logic": an axis, a tick mark, and an arrowhead are drawn identically
 * everywhere they appear, not reimplemented per family with slightly different stroke widths.
 */

export interface Frame2D {
  /** World-unit half-extent mapped to the canvas's shorter side — e.g. `4` means the visible
   *  world spans roughly [-4, 4] on that axis, centered. */
  scale: number;
  originX: number;
  originY: number;
}

/** A centered world→canvas frame that fits `scale` world-units to the canvas's shorter side,
 *  with a small margin so drawn content doesn't touch the edge. */
export function centeredFrame(size: VisualizationSize, scale: number): Frame2D {
  const margin = 0.92;
  const pxPerUnit = (Math.min(size.width, size.height) * margin) / (2 * scale);
  return { scale: pxPerUnit, originX: size.width / 2, originY: size.height / 2 };
}

export function toCanvas(frame: Frame2D, x: number, y: number): [number, number] {
  return [frame.originX + x * frame.scale, frame.originY - y * frame.scale];
}

export function drawAxes(ctx: CanvasRenderingContext2D, size: VisualizationSize, frame: Frame2D): void {
  ctx.save();
  ctx.strokeStyle = VIZ_COLORS.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, frame.originY);
  ctx.lineTo(size.width, frame.originY);
  ctx.moveTo(frame.originX, 0);
  ctx.lineTo(frame.originX, size.height);
  ctx.stroke();
  ctx.restore();
}

/** Small tick marks at every integer world-unit along both axes — real scale reference, the
 *  "measurement marks" the Mission Control Language brief already established as a signature
 *  device, extended here to the visualization engine's own diagrams. */
export function drawTicks(ctx: CanvasRenderingContext2D, size: VisualizationSize, frame: Frame2D, step = 1): void {
  ctx.save();
  ctx.strokeStyle = VIZ_COLORS.borderStrong;
  ctx.lineWidth = 1;
  const maxUnits = Math.ceil(Math.max(size.width, size.height) / frame.scale / 2) + 1;
  ctx.beginPath();
  for (let u = -maxUnits; u <= maxUnits; u += step) {
    if (u === 0) continue;
    const [xPx] = toCanvas(frame, u, 0);
    ctx.moveTo(xPx, frame.originY - 4);
    ctx.lineTo(xPx, frame.originY + 4);
    const [, yPx] = toCanvas(frame, 0, u);
    ctx.moveTo(frame.originX - 4, yPx);
    ctx.lineTo(frame.originX + 4, yPx);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A line with an arrowhead at the end — vector fields, flow-field streamlines, construction
 *  diagrams all point at something; this is the one place that shape gets drawn. */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  headSize = 5,
): void {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headSize * Math.cos(angle - Math.PI / 6), y2 - headSize * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headSize * Math.cos(angle + Math.PI / 6), y2 - headSize * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A dashed reference/construction line — echoes the Atlas's own trajectory-construction-line
 *  signature detail (Phase 4 refinement), reused here rather than reinvented. */
export function drawConstructionLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string = VIZ_COLORS.slate,
  opacity = 0.5,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = opacity;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawPath(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  color: string,
  lineWidth = 1.5,
  closed = false,
): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  if (closed) ctx.closePath();
  ctx.stroke();
  ctx.restore();
}
