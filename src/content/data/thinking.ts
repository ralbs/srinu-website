import type { ThinkingContent } from "@/types/content";

/**
 * First-draft essay copy, written from Srinu's stated philosophy. Flagged for revision once more
 * of his own material/voice is available — see docs/CONTENT_GUIDE.md and ROADMAP.md Phase 1.
 */
export const thinkingContent: ThinkingContent = {
  intro: [
    "I get asked what I do more often than I get asked how I think about what I do. The second question is the more useful one, and it's the one this page tries to answer.",
    "Most of what follows isn't specific to any one project. It's the reasoning that sits underneath all of them — the questions I return to before I decide what's worth building.",
  ],
  sections: [
    {
      heading: "Starting from what's actually true",
      body: [
        "First principles thinking gets treated as a slogan more often than it gets practiced. In practice it's slower and less flattering than the name suggests: it means setting aside the version of a problem that's already been packaged for you — the existing tool, the accepted best practice, the way it's 'always done' — and asking what's actually true underneath it.",
        "Most inherited solutions are answers to a slightly different question than the one in front of you. The gap is usually small enough to ignore and large enough to matter. I'd rather find that gap early, by rebuilding the reasoning from the ground up, than discover it late, after I've already committed to someone else's assumptions.",
      ],
    },
    {
      heading: "Systems, not parts",
      body: [
        "A system is easy to define and hard to actually see: it's whatever set of parts changes behavior when you separate them from each other. Most interesting problems are like this — the failure mode isn't in any single component, it's in the relationship between components that nobody was looking at.",
        "I try to hold the whole shape of a problem before I optimize any piece of it. That means resisting the pull toward the part that's easiest to improve, and spending real time on the connections — where information, energy, or trust actually moves between the parts of whatever I'm working on.",
      ],
    },
    {
      heading: "Curiosity as a method, not a trait",
      body: [
        "Curiosity is usually described as a personality trait — you either have it or you don't. I think of it more as a discipline: a decision to keep asking 'why does this work' after the point where it would be easier to just use the thing.",
        "Almost everything I've built started as a detour from something else — a question that didn't need answering to finish the task at hand, that I answered anyway. Most of those detours go nowhere. The few that don't are usually where the actual work comes from.",
      ],
    },
    {
      heading: "Engineering as the bridge",
      body: [
        "Scientific understanding on its own doesn't change anything for anyone. It has to cross into something that works, that people can rely on, that survives contact with the real conditions it was designed for. That crossing is engineering, and I think of it as a discipline in its own right — not a lesser, applied version of science, but the practice of making understanding load-bearing.",
        "This is the part of the work I find hardest to talk about without sounding abstract, so I'll put it plainly: I'm interested in problems where the science is genuinely uncertain and the engineering has to hold anyway. That combination is where I think the most useful work happens, and it's the thread that connects almost everything on this site.",
      ],
    },
  ],
};
