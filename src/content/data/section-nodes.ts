import type { KnowledgeNode } from "@/types/content";

/**
 * The Orbital Atlas's six bodies (kind: "section") — real KnowledgeNodes, not a bespoke type.
 * Each is its own `cluster`, so when the Knowledge Graph (Phase 2) adds finer-grained nodes
 * (domains, books, projects, ...), tagging one with `cluster: "thinking"` is what nests it near
 * the Thinking body — Atlas and Knowledge Graph read the same underlying graph at different
 * scales, per the Phase 1 review's "one system, multiple visualizations" direction.
 *
 * Identity is deliberately NOT a node here. It's the reference frame the system is understood
 * from, not a member of it — see atlasData.ts for how that's modeled spatially (the coordinate
 * origin, not a gravitational center).
 *
 * `weight` is content mass, same authored role it plays for the Opening's domain nodes.
 */
export const sectionNodes: KnowledgeNode[] = [
  { _id: "curiosity", slug: "curiosity", label: "Curiosity", kind: "section", cluster: "curiosity", weight: 2.2 },
  { _id: "thinking", slug: "thinking", label: "Thinking", kind: "section", cluster: "thinking", weight: 2.6 },
  { _id: "research", slug: "research", label: "Research", kind: "section", cluster: "research", weight: 3.1 },
  { _id: "knowledge", slug: "knowledge", label: "Knowledge", kind: "section", cluster: "knowledge", weight: 3.4 },
  { _id: "vision", slug: "vision", label: "Vision", kind: "section", cluster: "vision", weight: 2.4 },
  { _id: "collaborate", slug: "collaborate", label: "Collaborate", kind: "section", cluster: "collaborate", weight: 1.6 },
];
