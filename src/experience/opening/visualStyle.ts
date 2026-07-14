/**
 * Deliberately dimmer/duller than every cluster color, so the neutral→cluster-color transition
 * (see docs/MOTION.md's "earned labels" progression) is visible regardless of which cluster a
 * node belongs to — a node never "transitions" into a color identical to where it started.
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
