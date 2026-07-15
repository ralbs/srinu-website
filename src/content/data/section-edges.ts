import type { KnowledgeEdge } from "@/types/content";

/**
 * Typed relationships between the Atlas's six sections — not generic adjacency. Read each as a
 * sentence (see types/content.ts's RelationshipType doc): "Thinking is inspired by Curiosity."
 * "Research is derived from Thinking." This is a structural/IA claim (how the site's own sections
 * relate), not a claim about Srinu's personal life, so it doesn't run into the no-fabrication
 * rule the way invented facts about his projects would — and it's exactly the "idea evolves into
 * research evolves into product" progression the Knowledge Graph brief describes, expressed at
 * the site-section scale rather than the domain scale.
 *
 * `strength` (0–1) feeds the Atlas's graph-derived angular placement in atlasData.ts — strongly
 * related sections settle at nearby orbital phases rather than a fixed enumeration order.
 */
export const sectionEdges: KnowledgeEdge[] = [
  { source: "thinking", target: "curiosity", type: "inspired-by", strength: 0.9 },
  { source: "vision", target: "thinking", type: "extends", strength: 0.7 },
  { source: "research", target: "thinking", type: "derived-from", strength: 0.65 },
  { source: "knowledge", target: "research", type: "derived-from", strength: 0.6 },
  { source: "collaborate", target: "vision", type: "depends-on", strength: 0.55 },
  { source: "collaborate", target: "knowledge", type: "depends-on", strength: 0.5 },
  { source: "research", target: "curiosity", type: "inspired-by", strength: 0.45 },
];
