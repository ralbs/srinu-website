import { mulberry32, seedFromString } from "@/components/art/prng";
import { sectionNodes } from "@/content/data/section-nodes";
import { sectionEdges } from "@/content/data/section-edges";
import type { OrbitalElements } from "@/experience/shared/orbital-mechanics";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

/**
 * The Atlas's six bodies, sourced from the shared knowledge graph (sectionNodes/sectionEdges —
 * kind: "section") rather than a bespoke per-module type. Per the Phase 1 review: the graph
 * should determine spatial relationships, and the Atlas should evolve into the Knowledge Graph
 * rather than being a disconnected interaction — both are satisfied by having the Atlas's bodies
 * literally be KnowledgeNodes whose `cluster` is what finer-grained nodes (domains, books,
 * projects, ...) will nest under once Phase 2 populates them.
 *
 * Identity is deliberately absent from this node list. It is the reference frame the Atlas is
 * understood from — the coordinate origin — not a body with mass that things orbit. See
 * AtlasScene.tsx for how that's rendered (a restrained marker, not a central sun).
 *
 * What's graph-derived vs. authored, precisely:
 * - Angular phase (which direction around the ring a body sits) is DERIVED from `sectionEdges`
 *   via computeSectionPhases below — strongly adjacent sections settle at nearby phases, rather
 *   than a fixed enumeration order.
 * - Orbital radius and eccentricity come from `referenceStrength`, an honestly-labeled, directly
 *   -authored editorial input (how directly a section expresses the personal reference frame).
 *   The section-adjacency graph has no member representing Identity, so there is no graph
 *   distance to derive "closeness to the center" from — inventing one would be less honest than
 *   naming this an authored input, which is what it is.
 * - Inclination is derived deterministically from the node id (seeded, not hand-picked per body)
 *   — same technique the Opening's orbitAssignment.ts uses, kept for visual separation only.
 * - Orbital period is derived from radius via Kepler's third law — never independently tuned.
 */

const HREF: Record<string, string | null> = {
  curiosity: null,
  thinking: "/thinking",
  research: "/works",
  knowledge: null,
  vision: "/vision",
  collaborate: "/collaborate",
};

/** 0–1. How directly a section expresses the personal reference frame — see file header for why
 *  this is authored rather than graph-derived. */
const REFERENCE_STRENGTH: Record<string, number> = {
  curiosity: 0.9,
  thinking: 0.85,
  research: 0.6,
  knowledge: 0.55,
  vision: 0.65,
  collaborate: 0.7,
};

export const atlasNodes: KnowledgeNode[] = sectionNodes;
export const atlasEdges: KnowledgeEdge[] = sectionEdges;

/** Normalization constant for Kepler's third law — not "Identity's mass"; Identity has none. */
export const REFERENCE_CONSTANT = 14;

const MIN_RADIUS = 1.05;
const MAX_RADIUS = 3.2;
const MIN_ECC = 0.04;
const MAX_ECC = 0.32;
const MIN_INCLINATION = -0.3;
const MAX_INCLINATION = 0.3;
const PERIOD_SCALE = 9; // calibrates the abstract unit system into a visually legible second range

export function radiusFromReferenceStrength(referenceStrength: number): number {
  return MAX_RADIUS - referenceStrength * (MAX_RADIUS - MIN_RADIUS);
}

export function eccentricityFromReferenceStrength(referenceStrength: number): number {
  return MAX_ECC - referenceStrength * (MAX_ECC - MIN_ECC);
}

/** Kepler's third law: T = k * sqrt(a^3 / M) — k folds in G and the abstract unit calibration. */
export function keplerPeriod(radiusAU: number, referenceConstant: number): number {
  if (radiusAU <= 0) return 0;
  return PERIOD_SCALE * Math.sqrt(radiusAU ** 3 / referenceConstant);
}

function inclinationFor(id: string): number {
  const rand = mulberry32(seedFromString(id));
  return MIN_INCLINATION + rand() * (MAX_INCLINATION - MIN_INCLINATION);
}

/**
 * Angular placement derived from the section-adjacency graph via a small deterministic
 * relaxation: phases start evenly spaced, then each edge pulls its two endpoints' phases toward
 * each other (shortest circular direction, weighted by strength) over a fixed number of
 * iterations. No randomness — the same graph always produces the same layout, and adding or
 * re-weighting an edge is what changes it, not a hand-set number per node.
 */
export function computeSectionPhases(
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): Record<string, number> {
  const ids = nodes.map((n) => n._id);
  const idSet = new Set(ids);
  const phase: Record<string, number> = {};
  ids.forEach((id, i) => {
    phase[id] = (i / ids.length) * Math.PI * 2;
  });

  const adjacency = edges.filter((e) => idSet.has(e.source) && idSet.has(e.target));
  const ITERATIONS = 300;
  const LEARNING_RATE = 0.015;

  for (let iter = 0; iter < ITERATIONS; iter += 1) {
    const delta: Record<string, number> = {};
    ids.forEach((id) => {
      delta[id] = 0;
    });
    adjacency.forEach((edge) => {
      const strength = edge.strength ?? 0.3;
      const diff = Math.atan2(
        Math.sin(phase[edge.target] - phase[edge.source]),
        Math.cos(phase[edge.target] - phase[edge.source]),
      );
      delta[edge.source] += diff * strength * LEARNING_RATE;
      delta[edge.target] -= diff * strength * LEARNING_RATE;
    });
    ids.forEach((id) => {
      let next = (phase[id] + delta[id]) % (Math.PI * 2);
      if (next < 0) next += Math.PI * 2;
      phase[id] = next;
    });
  }

  return phase;
}

const sectionPhases = computeSectionPhases(atlasNodes, atlasEdges);

export interface SectionBody {
  id: string;
  label: string;
  href: string | null;
  weight: number;
  referenceStrength: number;
  radiusAU: number;
  elements: OrbitalElements;
}

export const sectionBodies: SectionBody[] = atlasNodes.map((node) => {
  const referenceStrength = REFERENCE_STRENGTH[node._id] ?? 0.5;
  const radiusAU = radiusFromReferenceStrength(referenceStrength);
  return {
    id: node._id,
    label: node.label,
    href: HREF[node._id] ?? null,
    weight: node.weight,
    referenceStrength,
    radiusAU,
    elements: {
      semiMajorAxis: radiusAU,
      eccentricity: eccentricityFromReferenceStrength(referenceStrength),
      inclination: inclinationFor(node._id),
      phase: sectionPhases[node._id] ?? 0,
      period: keplerPeriod(radiusAU, REFERENCE_CONSTANT),
    },
  };
});
