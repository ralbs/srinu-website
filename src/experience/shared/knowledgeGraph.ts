import type { KnowledgeNode, KnowledgeEdge, RelationshipType } from "@/types/content";

/**
 * Types where the target is the logically/temporally prior idea — the target influenced the
 * source (e.g. "AI depends-on Mathematics" means Mathematics influenced AI). The remaining types
 * ("evolved-into", "supports", "questions", "contrasts-with") run the other way: the source is
 * the one acting on the target (e.g. "Astronomy evolved-into X" means Astronomy is prior and
 * shaped X; "A questions B" means A is acting on B, not the reverse).
 */
export const TARGET_IS_PRIOR: ReadonlySet<RelationshipType> = new Set([
  "inspired-by",
  "derived-from",
  "depends-on",
  "extends",
]);

/** Which end of this edge is the earlier/foundational idea. */
export function priorNodeId(edge: KnowledgeEdge): string {
  return TARGET_IS_PRIOR.has(edge.type) ? edge.target : edge.source;
}

/** Which end of this edge is the later idea that built on / was shaped by the prior one. */
export function laterNodeId(edge: KnowledgeEdge): string {
  return TARGET_IS_PRIOR.has(edge.type) ? edge.source : edge.target;
}

export interface InfluenceLink {
  node: KnowledgeNode;
  type: RelationshipType;
}

export interface NodeInfluence {
  /** What shaped this node. */
  influencedBy: InfluenceLink[];
  /** What this node shaped. */
  influences: InfluenceLink[];
}

/**
 * Answers two of the four questions every node in this graph should be able to answer — see
 * types/content.ts's doc comment on KnowledgeNode. Deliberately a query over typed edges, not a
 * stored field: storing "what this influenced" on the node itself would let it drift out of sync
 * with the edges that are the actual source of truth. Direction is read from each
 * RelationshipType (see TARGET_IS_PRIOR above), not assumed uniform across all eight types.
 */
export function nodeInfluence(
  nodeId: string,
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): NodeInfluence {
  const byId = new Map(nodes.map((n) => [n._id, n]));
  const influencedBy: InfluenceLink[] = [];
  const influences: InfluenceLink[] = [];

  edges.forEach((edge) => {
    const prior = priorNodeId(edge);
    const later = laterNodeId(edge);
    if (later === nodeId) {
      const other = byId.get(prior);
      if (other) influencedBy.push({ node: other, type: edge.type });
    } else if (prior === nodeId) {
      const other = byId.get(later);
      if (other) influences.push({ node: other, type: edge.type });
    }
  });

  return { influencedBy, influences };
}

/**
 * How many steps of "built upon" reasoning a node is removed from a foundational idea (one with
 * nothing prior to it in this graph). Foundational nodes are depth 0. Computed via relaxation
 * (repeatedly propagating prior-depth + 1 to later nodes) rather than a strict topological sort,
 * so it stays well-defined even if the small hand-authored edge set ever contains a cycle —
 * it converges to the longest path in the acyclic case and simply stops relaxing otherwise,
 * rather than infinite-looping.
 */
export function computeReasoningDepth(
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): Record<string, number> {
  const ids = nodes.map((n) => n._id);
  const idSet = new Set(ids);
  const relevant = edges.filter((e) => idSet.has(e.source) && idSet.has(e.target));

  const depth: Record<string, number> = {};
  ids.forEach((id) => {
    depth[id] = 0;
  });

  for (let pass = 0; pass < ids.length; pass += 1) {
    let changed = false;
    relevant.forEach((edge) => {
      const prior = priorNodeId(edge);
      const later = laterNodeId(edge);
      if (depth[prior] + 1 > depth[later]) {
        depth[later] = depth[prior] + 1;
        changed = true;
      }
    });
    if (!changed) break;
  }

  return depth;
}
