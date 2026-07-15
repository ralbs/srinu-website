import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

/**
 * Deterministic angular relaxation: phases start evenly spaced around a circle, then each edge
 * pulls its two endpoints' phases toward each other (shortest circular direction, weighted by
 * `strength`) over a fixed number of iterations. No randomness — the same graph always produces
 * the same layout, and adding or re-weighting an edge is what changes it, not a hand-set number
 * per node. Used by the Orbital Atlas (section adjacency) and the Knowledge Graph (reasoning
 * graph) so both derive angular placement from real graph structure rather than enumeration order.
 */
export function relaxAngularPositions(
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
  options: { iterations?: number; learningRate?: number } = {},
): Record<string, number> {
  const { iterations = 300, learningRate = 0.015 } = options;
  const ids = nodes.map((n) => n._id);
  const idSet = new Set(ids);
  const phase: Record<string, number> = {};
  ids.forEach((id, i) => {
    phase[id] = (i / ids.length) * Math.PI * 2;
  });

  const adjacency = edges.filter((e) => idSet.has(e.source) && idSet.has(e.target));

  for (let iter = 0; iter < iterations; iter += 1) {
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
      delta[edge.source] += diff * strength * learningRate;
      delta[edge.target] -= diff * strength * learningRate;
    });
    ids.forEach((id) => {
      let next = (phase[id] + delta[id]) % (Math.PI * 2);
      if (next < 0) next += Math.PI * 2;
      phase[id] = next;
    });
  }

  return phase;
}
