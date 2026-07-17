# Roadmap

Phased plan for srinu-website. Update the status markers as phases complete — this file should
always reflect current reality, not the original plan.

## Pivot notice

The site pivoted from an editorial-journal visual direction to **Project ORBIT** — an orbital-
mechanics hybrid combining Mission Control (navigation language), Gravity Field (one signature
philosophical hero moment), and Constellation Graph (the Knowledge Engine). See `docs/BRAND.md`
for the full direction. **Architecture is unaffected**: Feature-Sliced folders, the content layer,
the async adapter pattern all carry forward unchanged.

## Priority order notice (current)

**Page implementation is complete.** The Experience Layer — six signature interaction systems
(Signature Opening, Orbital Atlas, Knowledge Graph, Transition Engine, Mission Control Language,
Scientific Visualization Engine) — is feature-complete, consolidated, frozen, and reviewed
(APPROVED FOR SITE INTEGRATION; see "The Experience Layer — FROZEN" below), and every real site
page now connects to it rather than treating any system as a standalone prototype — see "Page
Implementation" below. Remaining work is Sanity migration and production hardening, not further
Experience Layer integration.

## Phase A — Foundations ✅ complete (architecture only — visual system superseded)

- [x] Scaffold: Next.js 16, TypeScript strict, Tailwind v4, App Router, ESLint flat config.
- [x] Content layer: `src/types/content.ts`, `src/content/data/*`, `src/content/index.ts` adapters.
- [x] Feature-Sliced folder structure (`components/ui`, `components/layout`, `components/motion`,
      `experience/*` (see below), `features/*`, `content/`, `types/`, `lib/`, `hooks/`).
- [x] Original editorial-journal visual system, pages, and docs — superseded, kept in git history,
      not deleted from the working tree until each page is rebuilt.

## Phase B — Project ORBIT pivot ✅ complete

- [x] Three creative explorations produced and reviewed (Mission Control / Gravity Field /
      Constellation Graph) before any production UI was touched.
- [x] Hybrid direction chosen and roles assigned by Srinu.
- [x] `docs/BRAND.md`, `DESIGN_SYSTEM.md`, `MOTION.md`, `CONTENT_GUIDE.md`, `CASE_STUDIES.md`
      rewritten for the hybrid direction.
- [x] New dependencies installed: `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`,
      `@gsap/react`. Geist added to the local type system alongside General Sans/IBM Plex Mono.
- [x] Design tokens rebuilt in `globals.css` (graphite/silver/warm-white/bronze/slate, Geist type
      scale, mission-doc utilities) — legacy token names repointed rather than renamed, so
      not-yet-rebuilt pages inherit the new palette/fonts automatically.
- [x] Header/Nav/Footer rebuilt in Mission Control navigation language (coordinate-indexed nav).
- [x] GSAP-based motion primitives for new components — Framer Motion stays in place for
      not-yet-rebuilt pages.
- [x] Home page (Orbit Zero — Identity) rebuilt around the Signature Opening Experience (see
      Experience Layer below) — no visual elements reused from the editorial version.
- [x] Build/lint/visual verification at every commit (Playwright-driven, not just build+lint) —
      caught and fixed real bugs: a hydration mismatch under reduced motion, a broken Lenis↔
      ScrollTrigger scroll-fade sync, an R3F v9 JSX tag-registry issue (`threeLine`), and the
      global `JSX.IntrinsicElements` pollution from `@react-three/fiber` breaking the polymorphic
      `as` prop pattern.

**Not yet rebuilt:** Curiosity (Orbit One, new), Thinking (Orbit Two register pass), Research
(Orbit Three), Knowledge (Orbit Four), Vision (Orbit Five register pass), Collaborate. These pages
currently render in the old editorial visual system but inherit the new Header/Footer/tokens —
expected mid-migration state, not a bug. Blocked on the Experience Layer review below.

## The Experience Layer — FROZEN

**All six systems are feature-complete and frozen as of the engineering-consolidation pass
following Phase 5's approval.** No further redesign, new visual language, or new interface
primitives — only bug fixes. This covers the Signature Opening, the Orbital Atlas, the Knowledge
Graph, the Transition Engine, the Mission Control Language, and the Scientific Visualization
Engine. An internal architecture audit consolidated duplicated logic across all six (color tokens,
camera-easing math, screen projection, a duplicate reduced-motion hook — see the "Consolidate
duplicated Experience Layer logic" commit) with zero visual, interaction, motion, or typography
change, and `docs/EXPERIENCE_ARCHITECTURE.md` now documents the whole layer's structural
boundaries as the engineering reference for every future contribution. Page implementation (see
"Page Implementation" below) is the only work that continues past this point, and it *consumes*
this layer rather than extending it.

Six signature interaction systems, each prototyped independently before integration, per Srinu's
explicit process. Full technical detail in `docs/MOTION.md`'s "Experience Layer" section and
`docs/EXPERIENCE_ARCHITECTURE.md`'s engineering reference.

- [x] **Phase 0 — Signature Opening Experience.** `src/experience/opening/`. Nine domains of
      thought becoming perceptible on real Keplerian orbits, connecting into clusters, camera
      settling back — ~19s, skippable, with reduced-motion and no-WebGL fallbacks. This **is**
      Orbit Zero's hero now, superseding the simpler `GravityField` component (moved to
      `src/experience/gravity/`, unused but kept — a candidate for reuse elsewhere).
  - [x] Design review presented and approved with fixes: discovery framing (not creation),
        earned-label progression (Motion → Pattern → Relationships → Meaning → Labels), shared
        knowledge-graph data model (`types/content.ts`'s `KnowledgeNode`/`KnowledgeEdge`, also
        the model Phase 2 will use), observer-style camera (drift + inertia, not a presentation
        camera), adaptive quality tiering (not binary mobile on/off), the Experience Registry
        restructure (`src/experience/`, this file's own section below), a documented keyboard-
        accessibility architecture plan (implementation still deferred to before Phase 2, as
        explicitly permitted), and real profiling — see `docs/PERFORMANCE.md` (60fps desktop with
        real GPU acceleration confirmed; headless Chromium's default software-rendering trap and
        the unverified "low" quality tier are both documented there, not glossed over).
- [x] **Phase 1 — Orbital Atlas.** Site navigation as orbital bodies rather than links. Prototyped
      standalone at `/atlas-prototype` (`src/experience/orbital-atlas/`). Revised after design
      review, per explicit feedback: orbital states (Observation/Transfer/Approach/Capture/
      Docked) rather than camera zoom levels; Identity modeled as a reference frame (coordinate
      origin) rather than a central body; the six section bodies unified with the shared
      knowledge-graph data model (real `KnowledgeNode`/`KnowledgeEdge`, angular phase graph-
      derived, radius/eccentricity from an honestly-labeled authored input) so the Atlas and the
      future Knowledge Graph read one graph at different scales. The flagged mobile-performance
      blocker (~37fps, 1049.9ms stall) was root-caused (per-frame allocation in the camera-target
      and orbital-position code) and fixed — re-profiled at ~43–55fps across three throttled-
      mobile runs with worst-case stall down to 254–558ms (see `docs/PERFORMANCE.md`). Awaiting a
      follow-up review before replacing real navigation. Still open: keyboard accessibility not
      yet extended to the Atlas's 6 bodies.
- [x] **Phase 2 — Knowledge Graph.** Data model prerequisite: `KnowledgeEdge` carries a required
      `type: RelationshipType` (inspired-by/derived-from/depends-on/extends/supports/questions/
      contrasts-with/evolved-into) instead of a generic `bridge` boolean, and an optional
      `rationale` (extensibility precedent — new fields are additive, no core-model changes);
      every `KnowledgeNode` answers "what is this" (`summary`) and "why does it exist"
      (`significance`); "what it influenced"/"what influenced it" computed via typed-edge
      traversal, not stored. Prototyped standalone at `/knowledge-graph-prototype`
      (`src/experience/knowledge-graph/`) — currently the 9 domain nodes/13 relationships (books/
      papers/projects/people/principles await real material). Layout derived from the reasoning
      graph itself (reasoning-depth rings + graph-relaxed angle, not force-directed); hover/focus/
      search interaction with real, verified keyboard accessibility (not deferred, unlike the
      Opening's Phase 0 scaffold). Two real performance bugs found via CDP tracing and fixed
      (per-frame graph traversal; unmemoized Canvas-tree re-renders) — throttled-mobile improved
      from ~25fps/2.4s-stall to ~30-33fps/~1s-stall; the remaining gap is disclosed, not fully
      closed (see `docs/PERFORMANCE.md`). Follow-up requirement complete: every domain node's
      `cluster` is now a real Atlas section id, traceable to its own `significance` text rather
      than assigned arbitrarily (see `knowledge-nodes.ts`) — the Atlas's docked state links to
      `/knowledge-graph-prototype?cluster=<sectionId>` (`AtlasHUD.tsx`), and that page seeds its
      emphasis from exactly the domain nodes sharing that cluster value. One field drives both
      experiences; nothing is manually mapped between them.
- [x] **Phase 3 — Transition Engine (Docking Transition).** Reframed per explicit brief: not a
      page transition or camera animation but one shared, reusable engine
      (`src/experience/shared/transitionEngine.ts`) every experience requests a transition from,
      rather than each implementing its own camera-easing code. Six real phases (observation →
      transfer-burn → coast → approach → capture → docked) driven by a real trapezoidal velocity
      profile — closed-form kinematics, not an eased lerp — verified monotonic/exact by direct
      computation before any rendering code existed. Prototyped standalone at
      `/transition-engine-prototype` across four waypoints at varying distances (exercising both
      trapezoidal and triangular profiles), with real keyboard accessibility. A genuine
      `React.memo`-across-`<Canvas>` limitation was found and fixed during this phase's own
      profiling (confirmed with a custom memo comparator, not guessed) — desktop now holds a
      locked 60fps (was ~28-38fps); mobile-throttled improved from an unusable ~10fps with
      multi-second stalls to ~35fps with one smaller, disclosed spike remaining. Full account in
      `docs/PERFORMANCE.md`, including a real, previously-mischaracterized layout bug (not a
      "test quirk") found and fixed across all three prototype routes in the same pass.
      Extended with six lifecycle events (`transitionStart`/`burnComplete`/`coast`/`approach`/
      `capture`/`docked` via `onTransitionEvent`) so consumers subscribe instead of polling/
      diffing phase themselves, verified by direct computation for trapezoidal, triangular,
      reduced-motion, and zero-distance cases. Adopted into the Orbital Atlas as the proving
      ground per the refinement brief — replacing Atlas's own bespoke camera-easing with real
      `requestTransition` calls, restructured with the same sibling-not-ancestor split that fixed
      the memo bug above — confirmed at a matching locked 60.2fps in production, and surfaced two
      real, previously-untested bugs in Atlas's own interaction layer (a HUD label collision
      between the engine's phase names and Atlas's rest-tier names; a click-hitbox dead end at
      "docked" range), both found and fixed during this adoption. Full account in
      `docs/PERFORMANCE.md`'s "Orbital Atlas adopts the Transition Engine" section. Approved for
      the platform; refined once more with adaptive duration — replaced the fixed-cruise-velocity
      model (whose coast segment grew linearly, unbounded, once a transfer was long enough to
      reach it) with a duration-first model targeted directly as a sub-linear (√distance) function
      of distance, clamped to a hard maximum, solving for the cruise velocity that hits the target
      exactly. Short/medium transfers are byte-for-byte unchanged in feel (nothing globally
      shortened); the Atlas's ~18-unit worst case drops from ~5.5s to a 4.6s cap; the demo's own
      Gamma waypoint (~9.9 units) lands within 0.3% of its original, already-approved ~4.4s.
      Verified by direct computation across five distances plus zero-distance (exact arrival,
      continuous velocity, correct event order in every case). Coast is now informative rather
      than idle time too: both `TransitionEngineHUD` and Atlas's `AtlasHUD` show a live
      destination preview, distance-remaining ("Range"), and time-remaining ("ETA") readout for
      the whole active maneuver, derived from the engine's existing public state. Full account in
      `docs/PERFORMANCE.md`'s "Adaptive transition duration" section and
      `src/experience/transition-engine/README.md`. Not yet wired into the Opening or Knowledge
      Graph — those remain next, per the brief's own ordering.
- [x] **Phase 4 — Mission Control Language.** Renamed mid-brief from "Mission Control HUD": not a
      HUD component kit, the complete visual language of the site. Ten reusable primitives
      (`CoordinateLabel`, `SectionIdentifier`, `StatusLine`, `MissionBadge`, `TrajectoryIndicator`,
      `DistanceReadout`, `TelemetryGroup`, `ReferenceGrid`, `NodeInspector`,
      `RelationshipInspector`) in `src/components/mission-control/`, formalizing the vocabulary
      the Atlas/Knowledge Graph/Transition Engine HUDs had already converged on independently —
      nothing new invented, built entirely from the existing token system. Demonstrated across
      all four Experience Layer systems (Opening, Atlas, Knowledge Graph, Transition Engine) plus
      the primary nav, which now shares `SectionIdentifier` with the Opening's hero label instead
      of an independent implementation. Corner-bracket framing — spec'd in `DESIGN_SYSTEM.md`
      since Phase 0 but never actually built (the site's `orbit-frame` utility only ever drew a
      full border) — finally implemented via `NodeInspector`'s internal `CornerFrame`. Real
      three-tier responsive behavior (desktop full / tablet reduced / mobile essential-state-only,
      keyboard-accessible index lists going `sr-only` rather than `hidden` below `md` so they stay
      reachable to mobile screen readers) verified via actual screenshots at 1400/820/390px,
      zero console errors and zero horizontal overflow at every route. Found and fixed two real,
      previously-unnoticed layout bugs by looking at real screenshots rather than trusting the
      code: HUD status text rendering behind the site's sticky header on all three `fixed inset-0`
      prototype routes, and the waypoint/node index lists then colliding with the taller status
      block that fix produced. Full account in the Phase 4 design review artifact and
      `docs/MOTION.md`'s Mission Control Language section. **Refined once more ("consistent" →
      "iconic") and FROZEN** per explicit instruction — no additional visual language in future
      phases, Phase 5 onward consumes this language rather than extending it. Refinement covered:
      spatial attachment (detail panels now track the node/body/marker they describe via live 3D→
      2D projection instead of a fixed corner, shared clamping in
      `src/experience/shared/spatialAttachment.ts`); a canonical `ORBIT-NN` mission taxonomy
      (`src/experience/shared/missionTaxonomy.ts`, matching `section-nodes.ts`'s six sections
      exactly, deliberately not imposed on the live nav's own numbering until each section is
      actually rebuilt); a typography-hierarchy fix (`NodeInspector`'s title promoted from
      `mono-label` to real editorial type, mono reserved for genuine coordinate/telemetry
      annotation); an information-density pass (the Transition Engine's velocity telemetry no
      longer renders at all outside an active transfer — "silence as a design tool"); and one
      signature detail (a restrained dashed trajectory-construction line in the Atlas). Found and
      fixed one more real bug in the same pass: the spatial panels' viewport clamp used a height
      *estimate* independent of the panel's actual `max-h-[60%]` CSS, which undershot for long
      content and let the panel overrun the viewport, fixed by tying the clamp to the same
      percentage the CSS uses. Full account in `docs/MOTION.md`'s refinement-pass section.
- [x] **Phase 5 — Scientific Visualization Engine.** Renamed mid-brief from "Procedural
      Illustration System": not a hand-authored illustration library, a reusable visualization
      system that expresses scientific ideas through computation. Ten families, each generating
      real geometry from real parameters (never a hand-authored SVG shape or randomized
      decoration) through one shared engine (`src/experience/visualization/core/`) — orbital
      trajectories (reusing `orbital-mechanics.ts` directly), vector fields and flow fields
      (raw arrows vs. Runge-Kutta-integrated streamlines through the same field function), a real
      gravitational potential, topological surfaces with named critical points, marching-squares
      contour extraction, two-source wave interference, Lissajous parametric curves, the two-foci
      string construction of an ellipse, and the conic-section family from one continuous
      eccentricity parameter. Prototyped standalone at `/visualization-engine-prototype`, all ten
      demonstrated in isolation with real interactive controls (sliders, choice groups — eleven
      real `<input type="range">` elements, three `role="radiogroup"` button groups, all
      keyboard-operable). Found and fixed two real geometry bugs in the orbital-trajectory family
      by looking at the rendered output, not by re-deriving the math on paper and trusting it — a
      focus-offset double-shift that collapsed the perihelion/focus labels together, and a frame-
      scale that didn't account for aphelion's true distance, clipping its label at the edge.
      Measured (not assumed) performance: locked 60fps desktop with all five animated families
      running concurrently, ~33fps with no multi-second stalls under 4× CPU throttle. Accessible
      by construction: every canvas `role="img"` with a real >150-character description, reduced
      motion confirmed to stop the animation loop entirely via pixel-identical sampling, every
      control a real focusable/labeled HTML element. Built entirely from the frozen Mission
      Control Language's existing primitives (`CornerFrame`, `CoordinateLabel`, `MissionBadge`) —
      no new interface primitives introduced, per explicit instruction; `CornerFrame` promoted
      from `NodeInspector`-internal to a public export for this third consumer. Full account in
      `src/experience/visualization/README.md`.
- [x] **Complete Experience Layer review** — Signature Opening, Orbital Atlas, Knowledge Graph,
      Transition Engine, Mission Control Language, and the Scientific Visualization Engine
      together. Concluded APPROVED FOR SITE INTEGRATION; page implementation below consumes the
      six systems as documented in `docs/EXPERIENCE_ARCHITECTURE.md`.

**Scope note on R3F usage:** the earlier "exactly two R3F scenes" budget (documented during
Phase B) is superseded by this explicit five-system brief — Atlas, Knowledge Graph, and Docking
Transition may all touch R3F. Performance scoping gets revisited per system as each is built, not
pre-decided in the abstract.

## Page Implementation ✅ complete (Sanity migration + production hardening remain)

Renumbered from the earlier phase sequence to avoid colliding with the Experience Layer's own
Phase 0–5 above. Every real site page now connects to the Experience Layer per
`docs/EXPERIENCE_ARCHITECTURE.md` rather than treating any of its six systems as a standalone
prototype — see the "engineering consolidation pass" entry above for how the systems themselves
were hardened first, and the full account of what changed on each page in each phase's own commit.

- [x] **Page Phase 1 — Curiosity (Orbit One) + Thinking/Vision register pass.** Curiosity built
      new (`src/app/curiosity/`, real first-draft thematic prose — no invented telescopes, years,
      or schools, per `CONTENT_GUIDE.md`'s brief). Thinking and Vision migrated onto a new shared
      `src/features/shared/EssayLayout.tsx` (real section rail, `SectionIdentifier` eyebrow with
      the correct `ORBIT-NN` code) instead of each independently rendering the same flat centered-
      prose column — this is the fix for the "reads like a blog, no depth" gap the Experience
      Layer's own systems were built to close but hadn't yet been wired into any real page. Each
      gained one real Scientific Visualization Engine diagram illustrating a specific claim
      already in its own prose (a rotational vector field for Thinking's "Systems, not parts," a
      Runge-Kutta flow field for Vision's "Scientific computing as infrastructure") — chosen for
      what they actually demonstrate, never decoration. Existing copy needed only the planned
      register pass, not a rewrite — already declarative on inspection.
- [x] **Page Phase 2 — Research (Orbit Three).** Works → Research: the "orbital stations" row
      index `docs/CASE_STUDIES.md` specified (a `CornerFrame`-wrapped row per mission with a real
      `Station · NN` coordinate and a `MissionBadge`, not a tile grid), and the dossier template
      gained mission-log section tags (OBJECTIVE/INVESTIGATION/SYSTEM ARCHITECTURE/LESSONS/NEXT
      MISSION) over the unchanged five-part structure. Still blocked on Srinu supplying real
      source material for AQMS Intelligence Platform, TED Media Engineering, Engineering Design,
      Leadership — every dossier still renders the honest "this section is being written" empty
      state, no fabrication.
- [x] **Page Phase 3 — Knowledge (Orbit Four).** Journal's "notebook" framing is fully replaced:
      `/knowledge` hosts the real Knowledge Graph (promoted out of `-prototype`, same in-flow
      `relative h-[100svh]` pattern `OpeningExperience` already proved on Home) as the page's
      primary content, using the 9 domain nodes already authored as legitimate first-draft content.
      A compact honest-empty-state "Notes" section sits below for the still-unwritten research
      notes/reading list/technical essays `CONTENT_GUIDE.md` describes becoming future graph nodes.
- [x] **Orbital Atlas connected for real.** Not originally its own page phase, but part of
      "connect everything": `/atlas` (promoted out of `-prototype`) is reachable via an "Explore
      the Atlas" affordance on Home once the Signature Opening settles — an optional, richer way
      to browse the six sections, not a replacement for the primary text nav (`BRAND.md`: "if a
      visitor notices the nav before the content, it's overbuilt"). A docked body now really
      navigates via `next/navigation`'s router using `atlasData.ts`'s `HREF` map, closing a gap a
      Phase 3 code comment had flagged ("a real integration would navigate here").
- [x] **Page Phase 4 — Collaborate reskin.** Content unchanged; wrapped in the same `CornerFrame`
      Research/Knowledge use, with `docs/CONTENT_GUIDE.md`'s "open a channel" framing read as a
      real `CoordinateLabel` eyebrow rather than a plain heading.
- [ ] **Sanity CMS migration** — unchanged in substance from the original plan: Srinu creates a
      project/dataset, schemas mirror `src/types/content.ts`, `src/content/index.ts` adapters get
      swapped internally, no component changes required.
- [ ] **Production Hardening**
  - Full metadata/OG image coverage per route, sitemap.xml, robots.txt.
  - Accessibility audit against `docs/DESIGN_SYSTEM.md`'s baseline.
  - Lighthouse targets: Performance 95+, Accessibility 100, Best Practices 100, SEO 100 on every
    route.
  - Deploy to Vercel, connect custom domain.

## Explicitly out of scope / rejected

- Skills page, certifications page, percentage-bar skill meters.
- Standalone timeline page.
- Stock photography anywhere.
- Literal space/sci-fi imagery (planets, astronauts, rockets, starfields, HUD-glow) — see
  `BRAND.md`'s "what this is not."
- A persistent full-screen 3D effect running for the whole session (the Signature Opening settles
  and stops; it doesn't loop as ambient wallpaper).
