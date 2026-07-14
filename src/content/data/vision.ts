import type { VisionContent } from "@/types/content";

/**
 * First-draft manifesto copy, written from Srinu's stated vision topics. Flagged for revision
 * once more of his own material/voice is available — see docs/CONTENT_GUIDE.md and ROADMAP.md
 * Phase 1. Opinions and stances only — no invented case evidence or fabricated accomplishments.
 */
export const visionContent: VisionContent = {
  intro: [
    "This page is a point of view, not a record. It's where I put the positions I'm willing to be wrong about publicly, because I'd rather argue with the world than agree with it quietly.",
  ],
  sections: [
    {
      heading: "The future of AI is narrower than the marketing",
      body: [
        "Most of the public conversation about artificial intelligence treats it as a single, accelerating force. I think that framing hides more than it reveals. The systems worth building aren't the ones that promise to do everything — they're the ones that get one hard, specific class of judgment right, reliably, in conditions where getting it wrong has a real cost.",
        "I'm less interested in how large a model can get and more interested in how honestly it can represent the limits of what it knows. That's a harder problem than capability, and I think it's the one that actually determines whether these systems earn a place in serious work.",
      ],
    },
    {
      heading: "Scientific computing as infrastructure, not a specialty",
      body: [
        "Computation has quietly become the primary instrument of modern science — the thing the telescope or the microscope used to be. Treated well, it lets you run an experiment a thousand times before you commit real resources to the first one. Treated as an afterthought, it becomes a black box that produces numbers nobody fully trusts.",
        "I think the discipline of scientific computing — reproducibility, numerical care, honest uncertainty — deserves the same seriousness we give the lab work it supports, not the seriousness we usually give software.",
      ],
    },
    {
      heading: "Environmental intelligence",
      body: [
        "Environmental systems are some of the most consequential systems we have and some of the worst instrumented. I think there's a specific, underexplored opportunity in building sensing and modeling infrastructure that treats environmental data with the same rigor as financial or industrial data — not as a dashboard, but as a decision-making instrument.",
      ],
    },
    {
      heading: "Explainable systems aren't a feature — they're a precondition",
      body: [
        "A system that can't explain itself can't be corrected, only replaced. I don't think explainability is a nice-to-have layer added after a model works; I think it's a design constraint that has to be present from the first decision, because it changes what you're even allowed to build.",
        "The systems I want to build are the ones where being wrong is visible, traceable, and survivable — not the ones that are impressive until the moment they fail silently.",
      ],
    },
    {
      heading: "Interdisciplinary engineering",
      body: [
        "The most useful work I've done has never respected the boundary between disciplines cleanly. AI, embedded systems, computational modeling, and design keep turning out to be the same practice wearing different vocabulary. I think the next decade of meaningful engineering will be won by people willing to be fluent across those boundaries, not deep in exactly one of them.",
      ],
    },
    {
      heading: "What we owe the systems we build",
      body: [
        "The relationship between people and intelligent systems isn't going to resolve into either total trust or total suspicion, and I think we should stop expecting it to. The honest version of that relationship looks more like working with a capable, occasionally wrong colleague — one you verify, not one you either worship or dismiss.",
        "I'd rather spend my time building the tools that make that verification possible than the tools that ask you to skip it.",
      ],
    },
  ],
};
