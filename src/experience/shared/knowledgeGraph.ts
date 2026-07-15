import type { KnowledgeNode, KnowledgeEdge, RelationshipType } from "@/types/content";

/**
 * Types where the target is the logically/temporally prior idea — the target influenced the
 * source (e.g. "AI depends-on Mathematics" means Mathematics influenced AI). The remaining types
 * ("evolved-into", "supports", "questions", "contrasts-with") run the other way: the source is
 * the one acting on the target (e.g. "Astronomy evolved-into X" means Astronomy is prior and
 * shaped X; "A questions B" means A is acting on B, not the reverse).
 */
const TARGET_IS_PRIOR: ReadonlySet<RelationshipType> = new Set([
  "inspired-by",
  "derived-from",
  "depends-on",
  "extends",
]);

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
    const targetIsPrior = TARGET_IS_PRIOR.has(edge.type);

    if (edge.source === nodeId) {
      const other = byId.get(edge.target);
      if (!other) return;
      (targetIsPrior ? influencedBy : influences).push({ node: other, type: edge.type });
    } else if (edge.target === nodeId) {
      const other = byId.get(edge.source);
      if (!other) return;
      (targetIsPrior ? influences : influencedBy).push({ node: other, type: edge.type });
    }
  });

  return { influencedBy, influences };
}
