# Case Study Template — Works

Every entry on the Works page follows the same five-part structure. This is the only structural
template on the site that repeats identically across entries — consistency here is what makes the
page read as a body of work rather than disconnected posts.

## The five sections

1. **Problem** — What was actually broken, unclear, or missing? Written concretely: who
   encountered it, what the cost of not solving it was, why it wasn't already solved. Not "there
   was a need for X" — the specific situation that made X necessary.
2. **Thinking** — How was the problem framed before any building started? What assumptions got
   questioned, what alternative framings were considered and rejected, what first-principles
   reasoning shaped the approach. This section is the one that most directly proves systems
   thinking — it should be the longest or second-longest section.
3. **Approach** — What was actually built/done, and why that shape specifically. Technical detail
   is welcome here but stays in service of explaining a decision, never listed as a badge row
   ("Built with: React, Python, ..."). If a technology choice mattered, say why it mattered.
4. **Lessons** — What would be done differently, what surprised the author, what turned out to be
   wrong. This section only works if it's honest — a case study with no real lesson reads as a
   sales page. Confidently naming a mistake is more credible than a false victory lap.
5. **Future** — Where this work is headed, or what it opened up, even if the original project is
   closed. Ties the piece back to the long-term-vision identity pillar rather than ending on a
   trophy.

## Content model

Defined in `src/types/content.ts` as `Project`. Each section is its own rich-text/prose field so
the Sanity schema (Phase 5) can give editors independent control over each block. A project can
be marked `status: "in-progress"` — see below.

## Honest empty state (current phase)

The four known Works entries — **AQMS Intelligence Platform**, **TED Media Engineering**,
**Engineering Design**, **Leadership** — exist as routes now with the full template wired to the
content layer, but their prose fields are intentionally empty until Srinu supplies real source
material (resume, notes, past write-ups). Per `CONTENT_GUIDE.md`, nothing about these is to be
invented in the meantime.

The Works index and each case-study route render a clearly-labeled **"Case study in progress"**
state for any project without content yet: the five section headers are visible (so the structure
reads as intentional, not broken), each with a short italic line — *"This section is being
written."* — instead of body copy. This is a design decision, not a bug: it signals the page is
under active construction by a real person, which is on-brand for a research-journal identity,
rather than hiding the page or filling it with lorem ipsum.

## Writing checklist (for when real material arrives)

- [ ] Problem is specific enough that a stranger understands the stakes in two sentences.
- [ ] Thinking shows at least one rejected alternative, not just the path taken.
- [ ] Approach explains *why*, not just *what* — no unexplained tool/tech name-drops.
- [ ] Lessons contains at least one real admission, not just "and it worked great."
- [ ] Future connects to the site's broader narrative (systems thinking, long-term vision), not a
      generic "stay tuned."
- [ ] No sentence could be lifted verbatim into a resume bullet without sounding out of place.
