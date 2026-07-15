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
  {
    source: "thinking",
    target: "curiosity",
    type: "inspired-by",
    strength: 0.9,
    rationale: "Thinking's own intro: curiosity as a discipline, not a trait — the reasoning on that page exists because a question got followed past the point of necessity.",
  },
  {
    source: "vision",
    target: "thinking",
    type: "extends",
    strength: 0.7,
    rationale: "Vision takes Thinking's first-principles habit and points it forward — arguing for what should get built next rather than explaining what already governs the work.",
  },
  {
    source: "research",
    target: "thinking",
    type: "derived-from",
    strength: 0.65,
    rationale: "Case studies are where the reasoning in Thinking gets tested against a specific, real problem's constraints.",
  },
  {
    source: "knowledge",
    target: "research",
    type: "derived-from",
    strength: 0.6,
    rationale: "The journal accumulates what research leaves behind — notes and essays that exist because a project produced them.",
  },
  {
    source: "collaborate",
    target: "vision",
    type: "depends-on",
    strength: 0.55,
    rationale: "An invitation to collaborate is only worth extending once there's a stated position on where the work is going.",
  },
  {
    source: "collaborate",
    target: "knowledge",
    type: "depends-on",
    strength: 0.5,
    rationale: "Collaboration draws on accumulated notes and lessons, not just a stated direction — the record makes the invitation credible.",
  },
  {
    source: "research",
    target: "curiosity",
    type: "inspired-by",
    strength: 0.45,
    rationale: "Not every project route through a fully-formed thesis first — Thinking notes that most detours go nowhere, but the ones that don't are often where research actually starts.",
  },
];
