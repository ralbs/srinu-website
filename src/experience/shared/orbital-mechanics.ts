/**
 * Shared Keplerian orbital mechanics — real elliptical motion (not a decorative circular loop),
 * reused across the Signature Opening Experience, the Orbital Atlas, and the Knowledge Graph.
 * All three "live systems" should feel physically consistent with each other.
 */

export interface OrbitalElements {
  /** semi-major axis — roughly "how big the orbit is" */
  semiMajorAxis: number;
  /** 0 = circle, closer to 1 = increasingly elongated ellipse */
  eccentricity: number;
  /** tilt of the orbital plane, radians */
  inclination: number;
  /** initial mean anomaly — where on the orbit it starts, radians */
  phase: number;
  /** seconds for one full orbit at 1x speed */
  period: number;
}

/**
 * Solve Kepler's equation M = E - e·sin(E) for the eccentric anomaly E via Newton–Raphson.
 * 5 iterations is comfortably enough precision for e < 0.6 at animation scale.
 */
function eccentricAnomaly(meanAnomaly: number, eccentricity: number): number {
  let E = meanAnomaly;
  for (let i = 0; i < 5; i += 1) {
    E -= (E - eccentricity * Math.sin(E) - meanAnomaly) / (1 - eccentricity * Math.cos(E));
  }
  return E;
}

/**
 * Position at time `t` (seconds), focus at the origin. Speed varies with radius per Kepler's
 * second law — faster at periapsis, slower at apoapsis — which is what makes this read as real
 * orbital motion rather than a uniform circular loop.
 */
/**
 * `out`, if given, is written into and returned instead of allocating a new tuple — for callers
 * (like the Orbital Atlas) that call this every frame for several bodies and want to avoid
 * per-frame GC pressure. Omit it for the simple allocate-and-return form (used by the Signature
 * Opening, which calls this far less often).
 */
export function orbitalPosition(
  elements: OrbitalElements,
  t: number,
  out?: [number, number, number],
): [number, number, number] {
  const { semiMajorAxis: a, eccentricity: e, inclination, phase, period } = elements;
  const b = a * Math.sqrt(1 - e * e);
  const meanAnomaly = phase + (t / period) * Math.PI * 2;
  const E = eccentricAnomaly(meanAnomaly, e);

  const x = a * (Math.cos(E) - e);
  const zFlat = b * Math.sin(E);

  const y = zFlat * Math.sin(inclination);
  const z = zFlat * Math.cos(inclination);

  if (out) {
    out[0] = x;
    out[1] = y;
    out[2] = z;
    return out;
  }
  return [x, y, z];
}

/** Sample a full orbit as a closed polyline, for drawing the path itself. */
export function orbitalPath(
  elements: OrbitalElements,
  segments = 96,
): [number, number, number][] {
  const points: [number, number, number][] = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = (i / segments) * elements.period;
    points.push(orbitalPosition({ ...elements, phase: elements.phase }, t));
  }
  return points;
}
