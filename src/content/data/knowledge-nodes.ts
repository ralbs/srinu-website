import type { KnowledgeNode } from "@/types/content";

/**
 * The nine domain-level nodes — currently the only populated subset of the shared knowledge
 * graph (kind: "domain"). Books/papers/projects/people/principles get added here as real
 * material arrives (see docs/CONTENT_GUIDE.md's no-fabrication rule — none of those exist yet).
 * `weight` is derived from edge degree in knowledge-edges.ts, not assigned arbitrarily.
 *
 * `summary`/`significance` are first-draft content in the same category as docs/CONTENT_GUIDE.md's
 * Thinking/Vision copy — grounded in what those pages already state (src/content/data/thinking.ts,
 * vision.ts), not fabricated personal history. `significance` answers "why does this exist in
 * this system" as a role/function, not an invented origin story.
 *
 * `cluster` is a real Atlas section id (curiosity/thinking/vision/research/knowledge/collaborate
 * — see section-nodes.ts), not an arbitrary taxonomy label. This is what makes the Atlas and the
 * Knowledge Graph one system at two scales, per the Phase 2 review's follow-up requirement: the
 * Knowledge Graph's cluster grouping for a domain and the Atlas's section it "belongs to" are the
 * same field, read two ways, not two independently-maintained mappings. Each assignment below is
 * traceable to which page's content the node's own `significance` text already cites — Physics
 * and Systems Engineering cite Thinking directly, Scientific Computing/AI/Environmental
 * Intelligence cite Vision directly, Astronomy's significance frames it as a curiosity-led
 * detour, and Embedded Systems/Product Design read as applied, project-facing work (Research).
 */
export const knowledgeNodes: KnowledgeNode[] = [
  {
    _id: "astronomy",
    slug: "astronomy",
    label: "Astronomy",
    kind: "domain",
    cluster: "curiosity",
    weight: 3,
    summary: "The study of celestial systems — orbits, gravity, and processes that unfold over timescales far past human intuition.",
    significance: "One of the questions that didn't need answering to finish anything, answered anyway — the kind of detour Thinking describes as where the actual work tends to come from. A reference point for reasoning about systems at a scale where you can't intervene, only observe and model.",
  },
  {
    _id: "physics",
    slug: "physics",
    label: "Physics",
    kind: "domain",
    cluster: "thinking",
    weight: 3,
    summary: "The formal study of how matter and energy behave — the rules the foundational domains ultimately answer to.",
    significance: "The discipline of asking what's actually true underneath a phenomenon rather than accepting the packaged version of it — first-principles thinking's home field before it becomes a general habit applied elsewhere.",
  },
  {
    _id: "mathematics",
    slug: "mathematics",
    label: "Mathematics",
    kind: "domain",
    cluster: "thinking",
    weight: 3,
    summary: "The formal language for precise reasoning about structure and quantity, independent of what it's eventually applied to.",
    significance: "The load-bearing layer underneath the other foundations — physics needs it to describe nature, scientific computing needs it to be honest about uncertainty, AI needs it to make anything more than a plausible guess.",
  },
  {
    _id: "scientific-computing",
    slug: "scientific-computing",
    label: "Scientific Computing",
    kind: "domain",
    cluster: "vision",
    weight: 3,
    summary: "Computation used as a scientific instrument — reproducible, numerically careful, honest about its own uncertainty.",
    significance: "Treated as infrastructure, not a specialty, per Vision: the thing that lets you run an experiment a thousand times before committing real resources to the first one, if you give it the same rigor as the lab work it supports.",
  },
  {
    _id: "artificial-intelligence",
    slug: "artificial-intelligence",
    label: "Artificial Intelligence",
    kind: "domain",
    cluster: "vision",
    weight: 4,
    summary: "Systems that make judgments from data rather than following an explicit rule for every case.",
    significance: "The domain Vision is most publicly skeptical of at scale: less interested in how large a model can get, more interested in whether it can represent the limits of what it knows — narrow and reliable over broad and impressive.",
  },
  {
    _id: "embedded-systems",
    slug: "embedded-systems",
    label: "Embedded Systems",
    kind: "domain",
    cluster: "research",
    weight: 3,
    summary: "Software and hardware designed to run inside a specific physical device, under real constraints of power, memory, and time.",
    significance: "Where computational ideas meet the resistance of the physical world — a proving ground for whether an idea that works in a notebook still works with a battery and a deadline attached to it.",
  },
  {
    _id: "environmental-intelligence",
    slug: "environmental-intelligence",
    label: "Environmental Intelligence",
    kind: "domain",
    cluster: "vision",
    weight: 4,
    summary: "Sensing and modeling infrastructure for environmental systems, built to the same standard as financial or industrial instrumentation.",
    significance: "Named directly in Vision as a specific, underexplored opportunity — treating environmental data as a decision-making instrument rather than a dashboard, for systems that are consequential and badly instrumented at once.",
  },
  {
    _id: "systems-engineering",
    slug: "systems-engineering",
    label: "Systems Engineering",
    kind: "domain",
    cluster: "thinking",
    weight: 3,
    summary: "The discipline of making something that works reliably across the connections between its parts, not just within any one part.",
    significance: "The practice Thinking calls holding the whole shape of a problem before optimizing any piece of it — where a failure mode usually lives in a relationship nobody was watching, not in a single component.",
  },
  {
    _id: "product-design",
    slug: "product-design",
    label: "Product Design",
    kind: "domain",
    cluster: "research",
    weight: 2,
    summary: "The practice of shaping how a system is actually used — its interface, its legibility, what it asks of the person relying on it.",
    significance: "The discipline that decides whether engineering rigor reaches anyone: the difference between a system that's technically correct and one a person can actually trust, verify, and correct when it's wrong.",
  },
];
