/**
 * The Atlas's seven orbital bodies — see docs/MOTION.md's Orbital Atlas section. Unlike the
 * Signature Opening's KnowledgeNode subset (domains of thought), these correspond to actual site
 * destinations, so they're modeled separately from the shared knowledge graph rather than
 * shoehorned into it — a body here is a place, not an idea.
 *
 * Physics note: `period` is NOT a free parameter. It's derived from `radiusAU` and
 * `CENTRAL_MASS` via Kepler's third law (see keplerPeriod below) — "do not fake movement,
 * movement should emerge from these properties" was explicit in the brief. `eccentricity` is
 * derived from `relationshipStrength` (a stronger tie to Identity reads as a more stable, more
 * circular orbit) rather than hand-tuned per body, for the same reason.
 */

export interface OrbitalBodyDef {
  id: string;
  label: string;
  /** Null where the destination page doesn't exist yet (Curiosity, Knowledge) — prototype only. */
  href: string | null;
  /** Relative content "weight" — not gravitational mass in the N-body sense, a visual/physics input. */
  mass: number;
  /** Semi-major axis, abstract units. Sections closer to Identity orbit closer in. */
  radiusAU: number;
  /** Radians — tilt of the orbital plane, for visual separation. */
  inclination: number;
  /** 0–1. How strongly this body relates back to Identity (the center). Drives eccentricity. */
  relationshipStrength: number;
}

/** "Identity" is the gravitational center every other body orbits — see docs/BRAND.md. */
export const CENTRAL_MASS = 14;

export const orbitalBodies: OrbitalBodyDef[] = [
  { id: "identity", label: "Identity", href: "/", mass: 0, radiusAU: 0, inclination: 0, relationshipStrength: 1 },
  { id: "curiosity", label: "Curiosity", href: null, mass: 2.2, radiusAU: 1.15, inclination: 0.12, relationshipStrength: 0.9 },
  { id: "thinking", label: "Thinking", href: "/thinking", mass: 2.6, radiusAU: 1.5, inclination: -0.18, relationshipStrength: 0.85 },
  { id: "research", label: "Research", href: "/works", mass: 3.1, radiusAU: 2.1, inclination: 0.25, relationshipStrength: 0.6 },
  { id: "knowledge", label: "Knowledge", href: null, mass: 3.4, radiusAU: 2.5, inclination: -0.3, relationshipStrength: 0.55 },
  { id: "vision", label: "Vision", href: "/vision", mass: 2.4, radiusAU: 2.85, inclination: 0.15, relationshipStrength: 0.65 },
  { id: "collaborate", label: "Collaborate", href: "/collaborate", mass: 1.6, radiusAU: 3.2, inclination: -0.08, relationshipStrength: 0.7 },
];

/** Kepler's third law: T = 2pi * sqrt(a^3 / (G*M)) — G folded to 1 in this abstract unit system. */
export function keplerPeriod(radiusAU: number, centralMass: number): number {
  if (radiusAU <= 0) return 0;
  const PERIOD_SCALE = 9; // calibrates the abstract unit system into a visually legible second range
  return PERIOD_SCALE * Math.sqrt(radiusAU ** 3 / centralMass);
}

/** Stronger relationship to the center reads as a more stable, more circular orbit. */
export function eccentricityFromRelationship(relationshipStrength: number): number {
  const MIN_ECC = 0.04;
  const MAX_ECC = 0.32;
  return MAX_ECC - relationshipStrength * (MAX_ECC - MIN_ECC);
}

export interface OrbitalElements {
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  phase: number;
  period: number;
}

/**
 * Converts a body's definition into the orbital-mechanics module's element shape — radius,
 * eccentricity (from relationship), and period (from Kepler's third law) all trace back to
 * `atlasData`, nothing here is independently hand-tuned.
 */
export function bodyToOrbitalElements(body: OrbitalBodyDef, index: number): OrbitalElements {
  return {
    semiMajorAxis: body.radiusAU,
    eccentricity: eccentricityFromRelationship(body.relationshipStrength),
    inclination: body.inclination,
    phase: (index / Math.max(orbitalBodies.length - 1, 1)) * Math.PI * 2,
    period: keplerPeriod(body.radiusAU, CENTRAL_MASS),
  };
}
