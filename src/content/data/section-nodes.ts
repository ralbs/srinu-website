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
 * `summary`/`significance` describe the site section itself — restating known site IA (see
 * CLAUDE.md's page descriptions), not fabricated content.
 */
export const sectionNodes: KnowledgeNode[] = [
  {
    _id: "curiosity",
    slug: "curiosity",
    label: "Curiosity",
    kind: "section",
    cluster: "curiosity",
    weight: 2.2,
    summary: "The entry point — open-ended questions and detours that haven't resolved into a project yet.",
    significance: "The upstream source everything else in the Atlas traces back to, per Thinking's account of curiosity as a discipline, not a trait — most of what gets built starts here.",
  },
  {
    _id: "thinking",
    slug: "thinking",
    label: "Thinking",
    kind: "section",
    cluster: "thinking",
    weight: 2.6,
    summary: "The reasoning underneath the work — first principles, systems thinking, engineering as the bridge between understanding and something that works.",
    significance: "Where a curiosity-led question gets tested against first principles before it's allowed to become research or a stated position.",
  },
  {
    _id: "research",
    slug: "research",
    label: "Research",
    kind: "section",
    cluster: "research",
    weight: 3.1,
    summary: "Case studies of real projects — problem, thinking, approach, lessons, and what's next, once real material exists for each.",
    significance: "Where reasoning gets tested against a specific, real problem — the place thinking has to survive contact with actual constraints.",
  },
  {
    _id: "knowledge",
    slug: "knowledge",
    label: "Knowledge",
    kind: "section",
    cluster: "knowledge",
    weight: 3.4,
    summary: "The journal — research notes, articles, ideas, and technical essays that accumulate alongside the research itself.",
    significance: "What research leaves behind once it's been done — the record that lets a later question start further along than the last one did.",
  },
  {
    _id: "vision",
    slug: "vision",
    label: "Vision",
    kind: "section",
    cluster: "vision",
    weight: 2.4,
    summary: "Stated positions on where the work is going — AI, scientific computing, environmental intelligence, explainable systems — opinions, not a record.",
    significance: "Where thinking is pointed forward instead of backward — the argument for what should get built next, and why.",
  },
  {
    _id: "collaborate",
    slug: "collaborate",
    label: "Collaborate",
    kind: "section",
    cluster: "collaborate",
    weight: 1.6,
    summary: "An invitation to conversation, not an employment page.",
    significance: "The point where the system opens outward — everything upstream (curiosity, thinking, research, knowledge, vision) exists to be worth collaborating on.",
  },
];
