# Content Guide

Writing rules for every page and content type. Pairs with [`BRAND.md`](./BRAND.md) (voice) and
[`CASE_STUDIES.md`](./CASE_STUDIES.md) (the Works template specifically).

## Non-negotiable rule

**No fabricated facts about Srinu's actual work, projects, or history.** Philosophy, opinions,
and framing derived from what he's already stated (the original brief) are fair game to draft in
full. Specific claims about AQMS Intelligence Platform, TED Media Engineering, Engineering Design
work, or Leadership experience are not to be invented. Where real material hasn't been supplied
yet, the page ships with an honest structural/empty state instead of placeholder prose — see
`CASE_STUDIES.md` for what that looks like. When in doubt, leave it out and flag it rather than
guess.

## Sentence-level mechanics

- No hype adjectives: "revolutionary," "cutting-edge," "passionate," "world-class," "innovative"
  used as a self-description. Let the work/thinking imply the adjective; don't state it.
- No rhetorical-question openers ("Ever wonder how...?", "What if I told you...?").
- No em-dash-stacked marketing cadence or LinkedIn-influencer rhythm (short punchy line — em dash
  — short punchy line — em dash — call to action).
- Vary sentence length deliberately: short sentences land conclusions, longer sentences carry the
  reasoning that earned them. Avoid a wall of same-length medium sentences.
- First person throughout ("I," not "Srinu R believes"), except metadata/labels which are neutral.
- Contractions are fine — the voice is considered, not stiff.
- End sections on a real thought, not a summary restatement of the heading.

## Per-page brief

### Home
Shortest page on the site. The opening statement ("I don't build technology. I build
understanding.") gets its own breathing room — it is not a tagline crammed next to a hero image,
it is the page's argument in miniature. Hero identity block (name, Founder — Radioactive Labs,
Founder — Fractal Leaves & Co.) is typographic, not a design flourish. No buttons on this page.

### Thinking
Replaces "About Me." Written in essay form, not bullet points. Covers: why first principles
matter, why systems thinking matters, how curiosity drives the work, how engineering is the
bridge between scientific understanding and real-world impact. Do not restate a resume in prose
form — this page is about method, not history. First-draft status: this page can be written now
from the brief's stated philosophy; refine wording once more of Srinu's own material/voice exists.

### Works
Editorial case studies, not a portfolio grid. Each entry uses the Problem / Thinking / Approach /
Lessons / Future structure (`CASE_STUDIES.md`). No resume bullets, no "Technologies used" badge
row. Until real material exists for a given project, that project's page shows a clearly-labeled
"in progress" state rather than invented achievements.

### Journal
A living research notebook, not a blog dressed up. Five content types: Research Notes, Articles,
Reading List, Ideas, Technical Essays. Entries should read like notebook pages — dated, specific,
comfortable with unfinished thoughts — not polished marketing posts. Empty state (before real
entries exist) should read as "notebook not yet started here," not an apologetic placeholder.

### Vision
Founder-manifesto register — the most opinionated page on the site. Topics: future of AI,
scientific computing, environmental intelligence, explainable systems, interdisciplinary
engineering, the relationship between humans and intelligent systems. Confident claims are fine
here specifically because it's explicitly framed as a point of view, not a factual record. Still
no fabricated accomplishments — opinions and stances, not invented case evidence.

### Collaborate
Shortest functional page after Home. Invites conversation ("I'm interested in hearing about...")
rather than soliciting job applications ("Let's work together!" energy is off-brand). One clear
way to get in touch. No contact form theatrics (multi-field forms, "budget range" dropdowns) —
those read as agency-website patterns, not personal-site patterns.

## Metadata & labels

Dates: `MMM YYYY` in mono caption style (e.g. `MAR 2025`), never relative ("2 weeks ago"). Journal
categories and case-study section labels (`PROBLEM`, `THINKING`, `APPROACH`, `LESSONS`, `FUTURE`)
are always mono, uppercase, letter-spaced — this is the one place monospace is allowed to be more
than a single word.

## SEO / metadata copy

Every route needs a real `<title>` and `description` — see the per-route `metadata` export
pattern already used in `src/app/layout.tsx`. Titles follow `Page Name — Srinu R` except Home,
which is just `Srinu R`. Descriptions are one sentence, written in the site's voice, not keyword
stuffing.
