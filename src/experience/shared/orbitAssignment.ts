import { mulberry32, seedFromString } from "@/components/art/prng";
import type { OrbitalElements } from "./orbital-mechanics";
import type { KnowledgeNode } from "@/types/content";

const SEMI_MAJOR_RANGE: [number, number] = [1.3, 2.85];
const ECCENTRICITY_RANGE: [number, number] = [0.05, 0.3];
const INCLINATION_RANGE: [number, number] = [-0.3, 0.3];
const PERIOD_RANGE: [number, number] = [20, 40];

function lerpRange(rand: number, [min, max]: [number, number]): number {
  return min + rand * (max - min);
}

/**
 * Derives an orbit shape from a node's identity, not a hand-tuned per-node table — see
 * types/content.ts's note on why layout isn't part of the knowledge-graph model itself. Same
 * node id always produces the same orbit (deterministic), and the visualization scales to
 * however many nodes it's given rather than needing manual authoring per node.
 *
 * `index`/`total` spread initial phase evenly around the orbit so nodes don't start bunched
 * together; a small seeded jitter keeps that spread from looking mechanically uniform.
 */
export function assignOrbitalElements(
  node: KnowledgeNode,
  index: number,
  total: number,
): OrbitalElements {
  const rand = mulberry32(seedFromString(node._id));

  const basePhase = (index / Math.max(total, 1)) * Math.PI * 2;
  const phaseJitter = (rand() - 0.5) * 0.6;

  return {
    semiMajorAxis: lerpRange(rand(), SEMI_MAJOR_RANGE),
    eccentricity: lerpRange(rand(), ECCENTRICITY_RANGE),
    inclination: lerpRange(rand(), INCLINATION_RANGE),
    phase: basePhase + phaseJitter,
    period: lerpRange(rand(), PERIOD_RANGE),
  };
}
