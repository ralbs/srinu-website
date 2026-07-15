import type { RelationshipType } from "@/types/content";

/**
 * Deliberately dimmer/duller than every cluster color, so a neutral→cluster-color transition
 * (see the Opening's "earned labels" progression, docs/MOTION.md) is visible regardless of which
 * cluster a node belongs to — a node never "transitions" into a color identical to where it
 * started.
 */
export const NEUTRAL_NODE_COLOR = "#9096a3";

const CLUSTER_COLORS: Record<string, string> = {
  foundations: "#b7bec9",
  computational: "#d9a06a",
  applied: "#8fb4cc",
};

export function clusterColor(cluster: string): string {
  return CLUSTER_COLORS[cluster] ?? NEUTRAL_NODE_COLOR;
}

/**
 * How prominently a connection line reads, driven by what kind of relationship it actually is —
 * not a generic same-cluster/cross-cluster flag. Structural/lineage relationships (a node built
 * directly on another) read strongest; associative ties read softer; explicit tension
 * (questions/contrasts-with) reads faintest, present but deliberately not load-bearing. Shared
 * between the Signature Opening and the Knowledge Graph so a relationship type means the same
 * thing visually everywhere it appears.
 */
const RELATIONSHIP_OPACITY: Record<RelationshipType, number> = {
  "depends-on": 0.5,
  "derived-from": 0.5,
  extends: 0.5,
  "evolved-into": 0.5,
  "inspired-by": 0.4,
  supports: 0.4,
  questions: 0.3,
  "contrasts-with": 0.3,
};

export function relationshipOpacity(type: RelationshipType): number {
  return RELATIONSHIP_OPACITY[type];
}
