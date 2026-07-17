# Content Guide — Project ORBIT

Writing rules for every orbit. Pairs with [`BRAND.md`](./BRAND.md) (voice, philosophy) and
[`CASE_STUDIES.md`](./CASE_STUDIES.md) (the Research/mission template specifically).

## Non-negotiable rule (unchanged)

**No fabricated facts about Srinu's actual work, projects, or history.** Philosophy, opinions,
and framing derived from what he's already stated are fair game to draft in full. Specific claims
about AQMS Intelligence Platform, TED Media Engineering, Engineering Design, Leadership, or any
autobiographical detail (what telescope, what year, what school) are not to be invented. Where
real material hasn't been supplied yet, the page ships with an honest structural/empty state
instead of placeholder prose.

## Voice register

Shifted from "editorial magazine" to **technical documentation that still sounds like a person.**
Precise, declarative, comfortable using coordinates/measurements as a rhetorical device — but
never cold or robotic. A mission-log entry written by someone who still finds the mission
genuinely interesting, not a spec sheet. Full sentence-level mechanics carry over from the
previous version of this guide unchanged:

- No hype adjectives ("revolutionary," "cutting-edge," "passionate," "world-class").
- No rhetorical-question openers.
- No em-dash-stacked marketing cadence.
- Vary sentence length deliberately — short lands conclusions, longer carries reasoning.
- First person throughout, except metadata/labels which stay neutral and mono-styled.
- End sections on a real thought, not a restated heading.

## The orbit map

| Orbit | Name | Was | Status |
|---|---|---|---|
| Zero | Identity | Home | Rebuilt |
| One | Curiosity | — (new) | Built — real first-draft thematic prose, `src/app/curiosity/` |
| Two | Thinking | Thinking | Register-passed, migrated onto the shared `EssayLayout` |
| Three | Research | Works | Rebuilt as orbital-station rows, `src/app/research/` |
| Four | Knowledge | Journal | Rebuilt — hosts the real Knowledge Graph, `src/app/knowledge/` |
| Five | Vision | Vision | Register-passed, migrated onto the shared `EssayLayout` |
| — | Collaborate | Collaborate | Reskinned — persistent utility link, not a numbered orbit |

### Orbit Zero — Identity
Minimal, elegant, calm. Name, roles, one signature gravity interaction — no heavy graphics beyond
that one moment. This is not the place for philosophy or biography; those are Curiosity's and
Vision's jobs respectively. Keep it the shortest orbit on the site.

### Orbit One — Curiosity
Replaces the old idea of an "About" page more directly than Thinking did. The brief: how
curiosity led from astronomy to engineering to systems thinking. **Stay at the thematic level —
why curiosity behaves like a method, why that particular chain of disciplines makes sense as one
continuous interest — rather than specific autobiographical claims** (what telescope, what year,
what class) that haven't been supplied. Same treatment Thinking and Vision got originally: real
first-draft prose grounded in stated philosophy, not fabricated personal history.

### Orbit Two — Thinking
Same brief as before: first principles, systems thinking, curiosity as method, engineering as the
bridge. The existing copy in `src/content/data/thinking.ts` turned out to already read as
declarative, register-matched prose on inspection — rebuilt onto the new shell without a content
rewrite.

### Orbit Three — Research
Replaces Works. Same five-part structure as before (Problem/Thinking/Approach/Lessons/Future),
now framed as mission dossiers rather than case studies — see `CASE_STUDIES.md` for the updated
template. Same four known entries (AQMS Intelligence Platform, TED Media Engineering, Engineering
Design, Leadership), same honest-empty-state rule until real material exists.

### Orbit Four — Knowledge
This was the biggest content-model change in the pivot, and it's built: `/knowledge` replaces
Journal's "notebook" framing entirely with the real Knowledge Graph — every interest, project,
book, paper, principle, and research area as a node, connected by influence (the typed-edge model
was designed in the Experience Layer's own Phase 2, see `docs/EXPERIENCE_ARCHITECTURE.md`). The
five old Journal sub-types (Research Notes, Articles, Reading List, Ideas, Technical Essays) are
**node types** in this graph rather than a flat list — a node still carries the same prose content
those types had, but its role on this orbit is also to declare what it's connected to. Still
pending: Reading List items, Research entries, and Thinking's principles becoming real, authored
nodes themselves — the page shows an honest empty "Notes" state below the graph until then, not a
populated list with nothing real behind it.

### Orbit Five — Vision
Same brief as before: founder-manifesto register, most opinionated page on the site. Existing
copy was usable as-is, register-passed alongside Thinking when rebuilt.

### Collaborate
Deliberately **not** numbered as an orbit — it's the persistent way to open a channel, available
from anywhere, not a stop on the tour. In Mission Control language it can read as something like
"open a channel" without overdoing the metaphor; the underlying job is unchanged: invite
conversation, not applications, one clear contact method, no form theatrics.

## Metadata & labels

Dates and coordinates render in `mono-data` (tabular figures, not uppercase). Category/status
labels (`ORBIT 02 · THINKING`, `IN PROGRESS`, `DOCKED`) render in `mono-label` (uppercase,
tracked) — this is now the single mechanism for all technical annotation across the site, not
just Research entries.

## SEO / metadata copy

Unchanged mechanically: every route needs a real `<title>` and `description`. Titles follow
`Orbit Name — Srinu R` except Identity, which is just `Srinu R`. Descriptions are one sentence in
the site's voice.
