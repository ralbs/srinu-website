# Roadmap

Phased plan for srinu-website. Update the status markers as phases complete — this file should
always reflect current reality, not the original plan.

## Pivot notice

The site pivoted from an editorial-journal visual direction to **Project ORBIT** — an orbital-
mechanics hybrid combining Mission Control (navigation language), Gravity Field (one signature
philosophical hero moment), and Constellation Graph (the Knowledge Engine). See `docs/BRAND.md`
for the full direction. **Architecture is unaffected**: Feature-Sliced folders, the content layer,
the async adapter pattern all carry forward unchanged. Visual system, IA, and most page content
are being rebuilt on top of that unchanged foundation.

## Phase 0 — Foundations ✅ complete (architecture only — visual system superseded)

- [x] Scaffold: Next.js 16, TypeScript strict, Tailwind v4, App Router, ESLint flat config.
- [x] Content layer: `src/types/content.ts`, `src/content/data/*`, `src/content/index.ts` adapters.
- [x] Feature-Sliced folder structure (`components/ui`, `components/layout`, `components/motion`,
      `features/*`, `content/`, `types/`, `lib/`, `hooks/`).
- [x] Original editorial-journal visual system, pages, and docs — **superseded by Phase 0.5**, kept
      in git history, not deleted from the working tree until each page is rebuilt (see below).

## Phase 0.5 — Project ORBIT pivot ⏳ in progress

- [x] Three creative explorations produced and reviewed (Mission Control / Gravity Field /
      Constellation Graph) before any production UI was touched.
- [x] Hybrid direction chosen and roles assigned by Srinu.
- [x] `docs/BRAND.md`, `DESIGN_SYSTEM.md`, `MOTION.md`, `CONTENT_GUIDE.md`, `CASE_STUDIES.md`
      rewritten for the hybrid direction.
- [ ] New dependencies installed: `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`.
      Geist added to the local type system alongside General Sans/IBM Plex Mono.
- [ ] Design tokens rebuilt in `globals.css` (graphite/silver/warm-white/bronze/slate, Geist type
      scale, mission-doc utilities).
- [ ] Header/Nav/Footer rebuilt in Mission Control navigation language.
- [ ] GSAP-based motion primitives for new components (orbital easing tokens, reduced-motion
      handling) — Framer Motion stays in place for not-yet-rebuilt pages, see below.
- [ ] GravityField signature R3F moment built for Orbit Zero → One.
- [ ] Home page (Orbit Zero — Identity) rebuilt, no visual elements reused from the editorial
      version.
- [ ] Build/lint/visual verification.

**Deliberate scope correction made during this phase** (documented in `DESIGN_SYSTEM.md`): the
original hybrid brief listed four R3F usages including "orbital navigation." That's built as
lightweight SVG/CSS instead — a persistent 3D canvas on every route is a real performance/battery
cost for something on-screen 100% of the session, and the mission-planning *language* in the nav
delivers the same brand signal without it. Net two real R3F scenes (gravity field, knowledge
graph), not four — keeps the Performance 95+ target realistic.

**Not in this phase, by design:** Curiosity (Orbit One), Thinking (Orbit Two) register pass,
Research (Orbit Three) rebuild + docking transitions, Knowledge Engine (Orbit Four) + constellation
graph, Vision (Orbit Five) register pass, Collaborate reskin. These pages currently still render
in the old editorial visual system with the old Header/Footer/tokens — they will look inconsistent
with the new Home page until their own phase lands. That's an expected mid-migration state, not a
bug.

## Phase 1 — Curiosity (Orbit One) + Thinking/Vision register pass

Build the new Curiosity orbit (content brief in `CONTENT_GUIDE.md` — thematic, not
autobiographical, per the no-fabrication rule). Rebuild Thinking and Vision on the new tokens/
chrome; existing copy is reusable content, needs a voice-register pass (tighter, more
declarative) rather than a rewrite.

## Phase 2 — Research (Orbit Three)

Rebuild Works → Research: mission-station index, docking transition (GSAP, see `MOTION.md`),
updated dossier template (`docs/CASE_STUDIES.md`). Still blocked on Srinu supplying real source
material for AQMS Intelligence Platform, TED Media Engineering, Engineering Design, Leadership —
the structural rebuild can happen before that content arrives, using the same honest-empty-state
pattern as before.

## Phase 3 — Knowledge Engine (Orbit Four)

The biggest remaining design-and-build item. Requires: a content model for graph nodes/edges
(design before implementation, not inline), the Constellation Graph R3F component (reused from
Orbit One's discipline chain if that pattern proves out), a real semantic-list fallback for
accessibility. Blocked on Srinu having Journal/Reading List entries to populate it with, though
the graph infrastructure itself doesn't need to wait.

## Phase 4 — Collaborate reskin + Sanity CMS migration

Collaborate gets the new visual system (low effort — it's deliberately simple). Sanity migration
unchanged in substance from the original plan: Srinu creates a project/dataset, schemas mirror
`src/types/content.ts`, `src/content/index.ts` adapters get swapped internally, no component
changes required.

## Phase 5 — Production Hardening

- Full metadata/OG image coverage per route, sitemap.xml, robots.txt.
- Accessibility audit against `docs/DESIGN_SYSTEM.md`'s baseline.
- Lighthouse targets: Performance 95+, Accessibility 100, Best Practices 100, SEO 100 on every
  route — the two-R3F-scene scope correction in Phase 0.5 exists specifically to keep this
  realistic.
- Deploy to Vercel, connect custom domain.

## Explicitly out of scope / rejected

- Skills page, certifications page, percentage-bar skill meters.
- Standalone timeline page.
- Stock photography anywhere.
- Literal space/sci-fi imagery (planets, astronauts, rockets, starfields, HUD-glow) — see
  `BRAND.md`'s "what this is not."
- A persistent full-screen 3D effect running for the whole session.
- More than two real R3F scenes (see Phase 0.5's scope correction).
