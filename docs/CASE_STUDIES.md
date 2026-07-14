# Mission Dossier Template — Research (Orbit Three)

Every entry on the Research orbit follows the same five-part structure, now framed as a mission
dossier rather than a case study — the content and rigor are unchanged from the original system,
only the presentation language shifts to match Project ORBIT. Consistency here is what makes the
orbit read as one body of work rather than disconnected posts.

Not built this pass (see `ROADMAP.md`) — this document is updated now, ahead of that
implementation, per the docs-first process.

## Framing: mission stations, docking

On the Research index, entries render as **orbital stations** — a row per mission, not a tile
grid. Selecting one performs a docking transition (see `MOTION.md`) into the dossier; leaving
undocks back to the index. This is presentation only — it doesn't change what's asked of the
writing below.

## The five sections (unchanged)

1. **Problem** — What was actually broken, unclear, or missing? Written concretely: who
   encountered it, what the cost of not solving it was, why it wasn't already solved.
2. **Thinking** — How was the problem framed before any building started? What assumptions got
   questioned, what alternative framings were considered and rejected. This is the section that
   most directly proves systems thinking — it should be the longest or second-longest.
3. **Approach** — What was actually built/done, and why that shape specifically. Technical detail
   stays in service of explaining a decision, never a badge row of tool names.
4. **Lessons** — What would be done differently, what surprised the author, what turned out to be
   wrong. Confidently naming a mistake is more credible than a false victory lap.
5. **Future** — Where this work is headed, or what it opened up. Ties back to the long-term-vision
   pillar rather than ending on a trophy.

In mission-log framing these can carry mono `mono-label` tags (`OBJECTIVE`, `INVESTIGATION`,
`SYSTEM ARCHITECTURE`, `LESSONS`, `NEXT MISSION`) rather than the plain section names above, if
that reads better in the actual layout — the five-part *content* structure is what's fixed, not
the exact label wording.

## Content model

Defined in `src/types/content.ts` as `Project` — structurally unchanged. Each section is its own
prose field so the future Sanity schema gives editors independent control per block. A project
can be marked `status: "in-progress"`.

**Extension for the Knowledge Engine (Orbit Four):** each Research entry becomes a node in the
constellation graph once that orbit is built, connected to the disciplines/principles/reading
that informed it. This means `Project` will eventually need a `relatedNodeIds` field or
equivalent — do not add this speculatively; design it as part of the Orbit Four content-model
work in `CONTENT_GUIDE.md`, not bolted on here first.

## Honest empty state (current phase — rule unchanged)

The four known Research entries — **AQMS Intelligence Platform**, **TED Media Engineering**,
**Engineering Design**, **Leadership** — are structurally wired to the content layer but content-
empty until Srinu supplies real source material. Per `CONTENT_GUIDE.md`, nothing about these is
invented in the meantime.

Each section without content yet renders a clearly-labeled pending state — mono `mono-label`
`STATUS: IN PROGRESS` plus a short line (no longer italic serif, since the type system has no
serif now — render it in `text-muted` body type) reading *"This section is being written."*
instead of body copy. Signals active construction by a real person; never lorem ipsum, never a
hidden/broken-looking page.

## Writing checklist (unchanged, for when real material arrives)

- [ ] Problem is specific enough that a stranger understands the stakes in two sentences.
- [ ] Thinking shows at least one rejected alternative, not just the path taken.
- [ ] Approach explains *why*, not just *what* — no unexplained tool/tech name-drops.
- [ ] Lessons contains at least one real admission, not just "and it worked great."
- [ ] Future connects to the site's broader narrative, not a generic "stay tuned."
- [ ] No sentence could be lifted verbatim into a resume bullet without sounding out of place.
