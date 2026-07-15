import type { KnowledgeEdge } from "@/types/content";

/**
 * Typed relationships between the domain nodes — see types/content.ts's RelationshipType doc for
 * how to read `{ source, target, type }` as a sentence. Each type is a specific, considered claim
 * about how these fields of knowledge relate (general epistemic structure — e.g. "physics depends
 * on mathematics" — not an autobiographical claim about Srinu's personal history, which isn't
 * supplied material and won't be invented). `rationale` is grounded in Thinking/Vision where they
 * say something relevant, or general disciplinary structure otherwise — see types/content.ts's
 * note on why this field is optional and additive, not required.
 *
 * `weight` on each node in knowledge-nodes.ts is this graph's degree, kept in sync by hand for
 * now (small enough to do so honestly) rather than computed at build time.
 */
export const knowledgeEdges: KnowledgeEdge[] = [
  // Foundations: mathematics is the load-bearing layer; physics depends on it; astronomy applies
  // physics to celestial systems. A chain, not a closed triangle — each step is a real,
  // defensible dependency, not decoration.
  {
    source: "physics",
    target: "mathematics",
    type: "depends-on",
    strength: 0.8,
    rationale: "Physical law is expressed in mathematical formalism — physics doesn't have a separate language for precision.",
  },
  {
    source: "astronomy",
    target: "physics",
    type: "depends-on",
    strength: 0.75,
    rationale: "Celestial mechanics is an application of physical law (gravity, motion, radiation) at a scale where you can only observe, not intervene.",
  },

  // Computational: grounded in Vision's "Interdisciplinary engineering" — "AI, embedded systems,
  // computational modeling ... keep turning out to be the same practice wearing different
  // vocabulary" — and "Scientific computing as infrastructure."
  {
    source: "artificial-intelligence",
    target: "scientific-computing",
    type: "depends-on",
    strength: 0.7,
    rationale: "Vision treats scientific computing as infrastructure, not a specialty — AI's reproducibility and numerical care depend on that same discipline.",
  },
  {
    source: "embedded-systems",
    target: "artificial-intelligence",
    type: "extends",
    strength: 0.6,
    rationale: "Embedded systems carries AI's judgments into resource-constrained, physically deployed contexts — extending its reach, not just applying it.",
  },
  {
    source: "embedded-systems",
    target: "scientific-computing",
    type: "depends-on",
    strength: 0.55,
    rationale: "Real-time, resource-constrained systems still need numerically honest computation underneath — the constraints don't waive the rigor.",
  },

  // Applied: grounded in Vision's "Environmental intelligence" (sensing/modeling as a decision
  // instrument, "not a dashboard") and Thinking's "Engineering as the bridge."
  {
    source: "environmental-intelligence",
    target: "systems-engineering",
    type: "depends-on",
    strength: 0.7,
    rationale: "Per Thinking's \"engineering as the bridge\": understanding on its own changes nothing until it crosses into something that survives real conditions.",
  },
  {
    source: "product-design",
    target: "systems-engineering",
    type: "extends",
    strength: 0.55,
    rationale: "Design extends engineering rigor toward the human interface — making a working system also a usable one.",
  },
  {
    source: "product-design",
    target: "environmental-intelligence",
    type: "supports",
    strength: 0.5,
    rationale: "Vision is explicit that environmental data should read as \"a decision-making instrument, not a dashboard\" — that legibility is a design problem.",
  },

  // Cross-cluster: real interdisciplinary ties, not arbitrary bridges.
  {
    source: "scientific-computing",
    target: "physics",
    type: "supports",
    strength: 0.5,
    rationale: "Vision: computation \"lets you run an experiment a thousand times before you commit real resources to the first one\" — it de-risks physical experimentation.",
  },
  {
    source: "artificial-intelligence",
    target: "mathematics",
    type: "depends-on",
    strength: 0.6,
    rationale: "Statistics, linear algebra, and optimization aren't AI's toolkit by convention — they're what makes a judgment more than a plausible guess.",
  },
  {
    source: "environmental-intelligence",
    target: "astronomy",
    type: "inspired-by",
    strength: 0.35,
    rationale: "The instinct to instrument and model a system too large to intervene in directly carries over from watching the sky to watching the planet.",
  },
  {
    source: "embedded-systems",
    target: "systems-engineering",
    type: "extends",
    strength: 0.55,
    rationale: "A device that works on the bench and a device that keeps working in the field are different problems — the second is systems engineering's problem.",
  },
  {
    source: "environmental-intelligence",
    target: "artificial-intelligence",
    type: "depends-on",
    strength: 0.55,
    rationale: "Modeling and inference over environmental data is the AI Vision actually argues for: narrow, specific, reliable in conditions where being wrong costs something real.",
  },
];
