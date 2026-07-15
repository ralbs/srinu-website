import { computeReasoningDepth } from "@/experience/shared/knowledgeGraph";
import { relaxAngularPositions } from "@/experience/shared/graphRelaxation";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

/**
 * Layout derived from the reasoning graph itself, not a force-directed simulation run for its own
 * sake (see this module's README) — every node's position answers a real question:
 *
 * - **Radius (which ring)** comes from `computeReasoningDepth` — how many steps of "built upon"
 *   reasoning a node is removed from a foundational idea (one with nothing prior to it in this
 *   graph). Foundational ideas sit closest to the center; what was built from them radiates
 *   outward. Verified by hand against the real domain graph: Mathematics/Scientific Computing/
 *   Systems Engineering land at depth 0 (nothing in this graph is prior to them), Environmental
 *   Intelligence lands furthest out (depth 3 — the most synthesized idea, built on the most
 *   prior layers). That's the graph talking, not a tuned number.
 * - **Angle (where on the ring)** comes from `relaxAngularPositions` — the same deterministic
 *   relaxation the Orbital Atlas uses for section adjacency, so strongly-related ideas settle
 *   near each other regardless of which ring they're on.
 *
 * Three.js-agnostic on purpose (plain numbers) — kept testable/inspectable independent of the
 * render layer, same pattern as orbital-mechanics.ts.
 */

export interface GraphNodePosition {
  id: string;
  depth: number;
  angle: number;
  radius: number;
  x: number;
  z: number;
}

const RING_SPACING = 1.35;
const CENTER_OFFSET = 0.7; // depth-0 nodes sit at a small radius, not literally the origin

export function computeGraphLayout(
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): Record<string, GraphNodePosition> {
  const depth = computeReasoningDepth(nodes, edges);
  const angle = relaxAngularPositions(nodes, edges, { iterations: 400, learningRate: 0.02 });

  const positions: Record<string, GraphNodePosition> = {};
  nodes.forEach((node) => {
    const d = depth[node._id] ?? 0;
    const a = angle[node._id] ?? 0;
    const radius = CENTER_OFFSET + d * RING_SPACING;
    positions[node._id] = {
      id: node._id,
      depth: d,
      angle: a,
      radius,
      x: Math.cos(a) * radius,
      z: Math.sin(a) * radius,
    };
  });
  return positions;
}

export function maxDepth(positions: Record<string, GraphNodePosition>): number {
  return Object.values(positions).reduce((max, p) => Math.max(max, p.depth), 0);
}
