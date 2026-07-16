import type { CuriosityContent } from "@/types/content";

/**
 * First-draft essay copy, written from Srinu's stated philosophy — see docs/CONTENT_GUIDE.md's
 * Orbit One brief. Deliberately thematic, not autobiographical: no invented telescopes, years, or
 * schools, only the reasoning for why astronomy, engineering, and systems thinking read as one
 * continuous interest rather than three separate skills. Flagged for revision once more of
 * Srinu's own material/voice becomes available, same as Thinking and Vision.
 */
export const curiosityContent: CuriosityContent = {
  intro: [
    "This isn't the page where I list what I've done. That's what Research is for. This one is about why I keep doing it — the shape curiosity takes once it stops being a personality trait and starts being a method.",
    "The short version: astronomy taught me to be patient with things I can't touch, engineering taught me to build things that hold up anyway, and systems thinking is what happens when you refuse to separate the two.",
  ],
  sections: [
    {
      heading: "Starting with what you can't reach",
      body: [
        "Astronomy is a strange first subject to fall for, because almost nothing about it is available to you directly. You don't get to touch the thing you're curious about. You get light that left it a long time ago, filtered through instruments and assumptions, and you have to reconstruct a system you'll never visit from evidence that's already indirect by the time it reaches you.",
        "I think that's a good place to start, not a limitation to work around. It forces a kind of intellectual honesty early: you learn to hold a model loosely, to distinguish what the data actually shows from what you want it to show, and to be comfortable saying a question is still open. Most other fields let you cheat this lesson for a while. Astronomy doesn't.",
      ],
    },
    {
      heading: "Wanting the model to hold weight",
      body: [
        "At some point, understanding a system from a distance stops being enough. You want to know whether the model actually holds — not in principle, but under load, in a version of the system you can build and break yourself. That's the point where curiosity about how things work turns into wanting to make something that works.",
        "That's the move from astronomy to engineering, and it isn't really a change of subject. It's the same question — does this hold together, and why — asked about something you now have your hands on. Engineering is where a model has to survive contact with reality instead of just describing it. That transition, for me, was never a career pivot. It was the same curiosity finding a place to press against something solid.",
      ],
    },
    {
      heading: "Systems thinking is what's left over",
      body: [
        "Once you've spent enough time moving between a system you can only observe and a system you can actually build, you stop believing in clean boundaries between disciplines. A star's behavior, a circuit's failure mode, and an organization's blind spot all turn out to be the same kind of problem wearing different clothes: a set of parts whose relationships matter more than any part on its own.",
        "Systems thinking isn't a separate interest I picked up alongside astronomy and engineering. It's what's left when you notice that both of them were always asking the same question — where does this system's behavior actually come from — and stop pretending the answer changes by field.",
      ],
    },
    {
      heading: "One interest, not three",
      body: [
        "I don't experience this as a list of things I'm curious about. It's one continuous interest that happened to move through astronomy, then engineering, then whatever systems happened to be in front of me, because each stage was really just the same question finding a new place to be asked. Everything else on this site — how I think, what I've built, what I believe is coming — is downstream of that one thread, not a separate set of credentials sitting next to it.",
      ],
    },
  ],
};
