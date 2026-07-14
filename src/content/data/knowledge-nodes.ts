import type { KnowledgeNode } from "@/types/content";

/**
 * The nine domain-level nodes — currently the only populated subset of the shared knowledge
 * graph (kind: "domain"). Books/papers/projects/people/principles get added here as real
 * material arrives (see docs/CONTENT_GUIDE.md's no-fabrication rule — none of those exist yet).
 * `weight` is derived from edge degree in knowledge-edges.ts, not assigned arbitrarily.
 */
export const knowledgeNodes: KnowledgeNode[] = [
  { _id: "astronomy", slug: "astronomy", label: "Astronomy", kind: "domain", cluster: "foundations", weight: 3 },
  { _id: "physics", slug: "physics", label: "Physics", kind: "domain", cluster: "foundations", weight: 3 },
  { _id: "mathematics", slug: "mathematics", label: "Mathematics", kind: "domain", cluster: "foundations", weight: 3 },
  { _id: "scientific-computing", slug: "scientific-computing", label: "Scientific Computing", kind: "domain", cluster: "computational", weight: 3 },
  { _id: "artificial-intelligence", slug: "artificial-intelligence", label: "Artificial Intelligence", kind: "domain", cluster: "computational", weight: 4 },
  { _id: "embedded-systems", slug: "embedded-systems", label: "Embedded Systems", kind: "domain", cluster: "computational", weight: 3 },
  { _id: "environmental-intelligence", slug: "environmental-intelligence", label: "Environmental Intelligence", kind: "domain", cluster: "applied", weight: 4 },
  { _id: "systems-engineering", slug: "systems-engineering", label: "Systems Engineering", kind: "domain", cluster: "applied", weight: 3 },
  { _id: "product-design", slug: "product-design", label: "Product Design", kind: "domain", cluster: "applied", weight: 2 },
];
