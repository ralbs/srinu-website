/**
 * The exponential-decay "ease toward a target" step every ambient (non-`transitionEngine`) camera
 * in this codebase applies per axis, per frame — Opening, Atlas, and Knowledge Graph each drift
 * and settle this way, contrasted deliberately against the real trapezoidal kinematics
 * `transitionEngine.ts` uses for an actual requested transit (see that file's own doc comment).
 * `smoothing` — typically `Math.min(delta * rate, 1)`, sometimes forced to `1` under reduced
 * motion — is computed by the caller: the settle *rate* per axis, and what reduced motion means
 * for it, both genuinely differ per scene and stay scene-local. Only this one-line lerp step was
 * identical in all three and worth naming.
 */
export function dampToward(current: number, target: number, smoothing: number): number {
  return current + (target - current) * smoothing;
}
