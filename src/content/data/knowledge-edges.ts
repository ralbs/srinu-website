import type { KnowledgeEdge } from "@/types/content";

/**
 * Typed relationships between the domain nodes — see types/content.ts's RelationshipType doc for
 * how to read `{ source, target, type }` as a sentence. Each type is a specific, considered claim
 * about how these fields of knowledge relate (general epistemic structure — e.g. "physics depends
 * on mathematics" — not an autobiographical claim about Srinu's personal history, which isn't
 * supplied material and won't be invented). Grounded in Thinking/Vision where they say something
 * relevant (see comments per edge); general disciplinary structure otherwise.
 *
 * `weight` on each node in knowledge-nodes.ts is this graph's degree, kept in sync by hand for
 * now (small enough to do so honestly) rather than computed at build time.
 */
export const knowledgeEdges: KnowledgeEdge[] = [
  // Foundations: mathematics is the load-bearing layer; physics depends on it; astronomy applies
  // physics to celestial systems. A chain, not a closed triangle — each step is a real,
  // defensible dependency, not decoration.
  { source: "physics", target: "mathematics", type: "depends-on", strength: 0.8 },
  { source: "astronomy", target: "physics", type: "depends-on", strength: 0.75 },

  // Computational: grounded in Vision's "Interdisciplinary engineering" — "AI, embedded systems,
  // computational modeling ... keep turning out to be the same practice wearing different
  // vocabulary" — and "Scientific computing as infrastructure."
  { source: "artificial-intelligence", target: "scientific-computing", type: "depends-on", strength: 0.7 },
  { source: "embedded-systems", target: "artificial-intelligence", type: "extends", strength: 0.6 },
  { source: "embedded-systems", target: "scientific-computing", type: "depends-on", strength: 0.55 },

  // Applied: grounded in Vision's "Environmental intelligence" (sensing/modeling as a decision
  // instrument, "not a dashboard") and Thinking's "Engineering as the bridge."
  { source: "environmental-intelligence", target: "systems-engineering", type: "depends-on", strength: 0.7 },
  { source: "product-design", target: "systems-engineering", type: "extends", strength: 0.55 },
  { source: "product-design", target: "environmental-intelligence", type: "supports", strength: 0.5 },

  // Cross-cluster: real interdisciplinary ties, not arbitrary bridges.
  { source: "scientific-computing", target: "physics", type: "supports", strength: 0.5 },
  { source: "artificial-intelligence", target: "mathematics", type: "depends-on", strength: 0.6 },
  { source: "environmental-intelligence", target: "astronomy", type: "inspired-by", strength: 0.35 },
  { source: "embedded-systems", target: "systems-engineering", type: "extends", strength: 0.55 },
  { source: "environmental-intelligence", target: "artificial-intelligence", type: "depends-on", strength: 0.55 },
];
