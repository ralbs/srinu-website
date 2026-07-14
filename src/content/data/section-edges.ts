import type { KnowledgeEdge } from "@/types/content";

/**
 * Topical adjacency between the Atlas's six sections — a real (small, honest) graph, not seven
 * independently hand-picked "closeness" numbers. This is a structural/IA relationship (which
 * pages are conceptually adjacent), not a claim about Srinu's personal life, so it doesn't run
 * into the no-fabrication rule the way invented facts about his projects would.
 *
 * `strength` (0–1) feeds the Atlas's graph-derived angular placement in atlasData.ts — strongly
 * adjacent sections settle at nearby orbital phases rather than a fixed enumeration order.
 */
export const sectionEdges: KnowledgeEdge[] = [
  { from: "curiosity", to: "thinking", bridge: false, strength: 0.9 },
  { from: "thinking", to: "vision", bridge: false, strength: 0.7 },
  { from: "thinking", to: "research", bridge: false, strength: 0.65 },
  { from: "research", to: "knowledge", bridge: false, strength: 0.6 },
  { from: "vision", to: "collaborate", bridge: false, strength: 0.55 },
  { from: "knowledge", to: "collaborate", bridge: false, strength: 0.5 },
  { from: "curiosity", to: "research", bridge: true, strength: 0.45 },
];
