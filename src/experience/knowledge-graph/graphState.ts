import { nodeInfluence } from "@/experience/shared/knowledgeGraph";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

/**
 * Plain mutable object, not React state — read every frame inside useFrame, same pattern as the
 * Opening's OpeningState and the Atlas's AtlasState. React state exists in parallel only for what
 * the HUD needs to re-render on.
 */
export interface GraphState {
  hoveredNodeId: string | null;
  focusedNodeId: string | null;
  /** Lowercased search text. Non-empty overrides hover-driven emphasis (but not focus). */
  searchQuery: string;
  /** Which nodes should read at full emphasis right now — recomputed by `recomputeEmphasis`
   *  whenever hover/focus/search actually change (an interaction event), never inside the
   *  per-frame render loop. GraphScene's useFrame only ever reads this Set; it must not call
   *  reasoningChain/directNeighbors/searchMatches itself, or graph traversal (with its own
   *  allocations) runs 60 times a second for no reason — this is exactly the class of bug the
   *  Orbital Atlas's Phase 1 review caught and fixed, at larger scale here since it's O(nodes ×
   *  edges) traversal instead of a few Vector3 allocations. `null` means "nothing is dimmed." */
  emphasizedNodeIds: Set<string> | null;
  /** Per-node current opacity, eased toward a target each frame rather than snapped. */
  nodeOpacity: Record<string, number>;
  /** Per-edge-index current opacity, same easing treatment. */
  edgeOpacity: Record<number, number>;
  driftTime: number;
  /** The active node's (focused, else hovered) live projected screen position, written every
   *  frame by `GraphScene`'s existing useFrame — `null` when nothing is active or the node has
   *  rotated behind the camera. Lets `NodeInspector` feel attached to the node itself rather than
   *  living in a fixed HUD corner (Phase 4 refinement brief's "spatial information" requirement),
   *  without adding a new React re-render source: this is a plain mutated field, read via rAF
   *  polling in a sibling of the Canvas, the same pattern the Transition Engine and Atlas already
   *  use for their own per-frame telemetry. */
  screenPosition: { x: number; y: number } | null;
}

/**
 * `initialCluster`, when given, seeds `emphasizedNodeIds` with that cluster's members — this is
 * how arriving from the Atlas's docked state ("explore this section's ideas") reads as the graph
 * already having emerged into that context, not an empty overview the visitor has to search into.
 * It's a one-time seed, not a sticky mode: the very next hover/focus/search interaction overrides
 * it through the normal `recomputeEmphasis` precedence, and clearing (Escape / empty click)
 * returns to the full graph like any other session, not back to the cluster.
 */
export function createGraphState(
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
  initialCluster?: string | null,
): GraphState {
  const nodeOpacity: Record<string, number> = {};
  nodes.forEach((n) => {
    nodeOpacity[n._id] = 1;
  });
  const edgeOpacity: Record<number, number> = {};
  edges.forEach((_, i) => {
    edgeOpacity[i] = 1;
  });

  const initialEmphasis = initialCluster ? clusterMatches(initialCluster, nodes) : null;

  return {
    hoveredNodeId: null,
    focusedNodeId: null,
    searchQuery: "",
    emphasizedNodeIds: initialEmphasis && initialEmphasis.size > 0 ? initialEmphasis : null,
    nodeOpacity,
    edgeOpacity,
    driftTime: 0,
    screenPosition: null,
  };
}

/**
 * Recomputes `state.emphasizedNodeIds` from the current hover/focus/search state — call this
 * once, on the interaction event that changed one of those three, never from inside useFrame.
 * Precedence: a focused node's full reasoning chain, then active search matches, then a hovered
 * node's direct neighbors, then nothing dimmed.
 */
export function recomputeEmphasis(
  state: GraphState,
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): void {
  if (state.focusedNodeId) {
    state.emphasizedNodeIds = reasoningChain(state.focusedNodeId, nodes, edges);
    return;
  }
  if (state.searchQuery.trim()) {
    const matches = searchMatches(state.searchQuery, nodes);
    state.emphasizedNodeIds = matches.size > 0 ? matches : null;
    return;
  }
  if (state.hoveredNodeId) {
    state.emphasizedNodeIds = directNeighbors(state.hoveredNodeId, nodes, edges);
    return;
  }
  state.emphasizedNodeIds = null;
}

/** Every node reachable by walking the full multi-hop reasoning chain (ancestors + descendants)
 *  from a starting node — what a "focus" should highlight, not just its direct neighbors. */
export function reasoningChain(
  nodeId: string,
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): Set<string> {
  const visited = new Set<string>([nodeId]);
  const queue = [nodeId];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    const { influencedBy, influences } = nodeInfluence(current, nodes, edges);
    [...influencedBy, ...influences].forEach((link) => {
      if (!visited.has(link.node._id)) {
        visited.add(link.node._id);
        queue.push(link.node._id);
      }
    });
  }
  return visited;
}

/** Direct neighbors only (one hop) — what a hover should highlight, lighter-weight than a focus. */
export function directNeighbors(
  nodeId: string,
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): Set<string> {
  const { influencedBy, influences } = nodeInfluence(nodeId, nodes, edges);
  return new Set([nodeId, ...influencedBy.map((l) => l.node._id), ...influences.map((l) => l.node._id)]);
}

/** Nodes whose label matches the (already lowercased) query as a substring. */
export function searchMatches(query: string, nodes: KnowledgeNode[]): Set<string> {
  const q = query.trim().toLowerCase();
  if (!q) return new Set();
  return new Set(nodes.filter((n) => n.label.toLowerCase().includes(q)).map((n) => n._id));
}

/** Nodes belonging to a given Atlas section — the same `cluster` field the Atlas reads, so this
 *  and the Atlas's own body grouping can never drift apart into two mappings of one idea. */
export function clusterMatches(cluster: string, nodes: KnowledgeNode[]): Set<string> {
  return new Set(nodes.filter((n) => n.cluster === cluster).map((n) => n._id));
}
