# Motion — Project ORBIT

Every movement should feel governed by orbital physics: momentum, gravity, orbital insertion,
escape velocity, transfer orbit. No arbitrary easing. This supersedes the previous "editorial
publication" motion system entirely.

**The test for every animation**: can you say what idea or relationship it's explaining? If not,
cut it. Effects for their own sake are explicitly off-brand — see `BRAND.md`.

## Library decision

**GSAP is the primary motion engine** for everything that isn't one of the two R3F signature
scenes (see `DESIGN_SYSTEM.md`'s 3D scoping section) — timeline control and physics-flavored
easing are what the orbital-transition language actually needs, and the brief names GSAP
explicitly for "everything else."

Framer Motion remains installed and in use on pages not yet rebuilt for this direction (Thinking,
Vision, Works, Journal, Collaborate — see `ROADMAP.md`). As each of those gets rebuilt, its motion
moves to GSAP too; don't add new Framer Motion usage to new components. `useReducedMotion` for
new GSAP-driven components is a plain `matchMedia` hook (see `src/hooks/`), not the Framer one —
no reason to pull Framer in just for that check.

Lenis (smooth scroll) is unaffected by this — it's orthogonal to which animation library drives
individual components.

## Tokens

```ts
// src/lib/motion.ts
export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  transfer: 1.6, // orbital-transfer-length transitions (docking, section handoff)
};

export const easing = {
  // orbital insertion — fast approach, hard deceleration into place (mimics burn-then-coast)
  insertion: "power3.out",
  // escape velocity — slow build, releases fast (mimics burn-then-away)
  escape: "power2.in",
  // transfer orbit — smooth accel/decel symmetric arc, for anything moving between two fixed points
  transfer: "power1.inOut",
  // gravity settle — slight overshoot-then-settle, used ONLY by the GravityField hero's intro
  settle: "back.out(1.4)",
};
```

Never hand-write a duration or easing string inline — import from here. If a moment needs an
easing curve not listed, add it here first with a one-line comment on which physical event it's
standing in for.

## The Experience Layer (Phase 0–5)

Superseding the earlier "exactly two R3F scenes" budget — the brief now calls for a richer set
of signature systems, built and verified independently before integration, with a design review
after all five. Status tracked in `ROADMAP.md`.

**Experience Registry**: all of it lives under `src/experience/` — `shared/` (orbital math,
device-quality tiering — cross-system utilities), `gravity/`, `opening/`, `orbital-atlas/`,
`knowledge-graph/`, `docking/`, `hud/`, `illustrations/` (the last five are stub folders with a
`README.md` each until their phase starts). This layer must stay independent of page
implementation — it may depend on `src/content`, `src/lib`, `src/hooks`, `src/types`, and other
`src/components/*` primitives, but never on `src/app/*` or `src/features/*`; pages consume the
experience layer, never the reverse. Real, measured performance data lives in
`docs/PERFORMANCE.md` — reuse that methodology for future systems rather than re-deriving it.

### Signature Opening Experience (Orbit Zero) — built, revised after Phase 0 review
`src/experience/opening/` (moved from `src/components/three/opening` — see the Experience
Registry note below). An empty graphite screen, a name, then nine domains of thought becoming
perceptible one by one on real Keplerian orbits (`src/experience/shared/orbital-mechanics.ts` —
elliptical motion, focus at the origin, non-uniform angular speed per Kepler's second law, not a
decorative circular loop), connecting into clusters, before the camera settles back. ~19s end to
end.

**Discovery, not creation.** The Phase 0 review asked for a philosophical correction: the visitor
should feel like they're becoming aware of an already-existing system, not watching one get
built. Concretely:
- Every orbital path is present at a low baseline opacity (0.05) from t=0, before any node is
  visible — the structure was already there; "arrival" brightens a node's path, it doesn't draw
  it from nothing.
- Node reveal is a quiet fade (`power2.out`, no overshoot) rather than the earlier "pop into
  existence" (`back.out` overshoot read as something being created).

**Labels are earned, not presented** — Motion → Pattern → Relationships → Meaning → Labels:
- Nodes start in a neutral, undifferentiated color (`visualStyle.ts`'s `NEUTRAL_NODE_COLOR`) and
  only take on their cluster identity as connections resolve (`colorProgress` tweens 0→1 starting
  when edges begin appearing) — color is the visual encoding of "which group," so it arrives with
  the relationships, not before them.
- Clicking a node always docks/emphasizes it, but the text label itself is withheld
  (`state.labelsEarned`) until late in the sequence (~t=17s) — even an early click doesn't jump
  the queue.

**Camera is an observer, not a presenter.** Continuous small multi-frequency sine drift plus
exponential-smoothing (lagged, not instant) approach to its pullback target — it's never
perfectly still and never snaps, so it reads as watching a living system rather than a scripted
camera move. Reduced motion holds it perfectly still instead (no autonomous motion for those
users).

**One shared knowledge graph, not a bespoke node list.** Nodes/edges now come from
`src/types/content.ts`'s `KnowledgeNode`/`KnowledgeEdge` via `getKnowledgeNodes("domain")` /
`getKnowledgeEdges()` — the same model the Knowledge Graph (Phase 2) will use in full. Orbital
placement (semi-major axis, eccentricity, inclination, phase, period) is deliberately NOT part of
that model — a book doesn't have an eccentricity — so `orbitAssignment.ts` derives a
deterministic, seeded layout from each node's id instead. The visualization now scales to
however many nodes are in the subset; adding a 10th domain needs no hand-tuning.

**Adaptive quality, not binary on/off** — `useDeviceQualityTier` (real `hardwareConcurrency` /
`deviceMemory` / mobile-UA heuristic, not a viewport guess) scales DPR cap, orbit-path segment
count, and whether hover perturbation runs at all. See `docs/PERFORMANCE.md` for a real,
measured limitation of this: the "low" tier's code path is implemented but unverified from this
development machine, since those two navigator APIs reflect real host hardware and can't be
spoofed via user-agent override.

- One master GSAP timeline (`openingTimeline.ts`) drives both DOM opacity (name/epigraph/roles)
  and a plain mutable `OpeningState` object read every frame inside the R3F scene — see
  `openingState.ts`. Orbital motion runs at a fast "preview" time-scale early on, easing down to
  real speed by the time the sequence completes, so arcs are visibly readable within seconds
  rather than needing each node's full 20–40s real period.
- Hover applies a small, radius-limited, distance-decayed pull on nearby nodes toward the
  hovered one ("gravitational influence") — capped strength, never dramatic, and skipped on the
  "low" quality tier.
- Click focuses a node (scale + label once earned — see above; GSAP-free interaction, instant per
  the current no-destination-page reality, see `CONTENT_GUIDE.md`); clicking empty space or
  another node undocks it. This will route to a real destination once Phase 1 (Orbital Atlas)
  defines the node→page mapping.
- **Skip control**: always present during the sequence, jumps the timeline to `progress(1)`
  instantly. Never required to reach content — Header/Footer nav is separate DOM, always
  interactive throughout.
- Reduced motion: orbital time and camera drift are frozen (each node rests at its designed
  `phase` angle — a deliberately composed static arrangement, not an arbitrary freeze-frame),
  hover perturbation is skipped, colors and labels are immediately at their earned end-state
  (reduced-motion visitors aren't made to wait for information sighted visitors eventually get
  for free), and the whole DOM/3D state jumps straight to `applySettledState()`. Click-to-focus
  still works — it's user-initiated, not autonomous motion.
- No-WebGL: `useHasWebGL` (real context-probe, not a viewport guess) swaps the Canvas for
  `StaticFallback.tsx` — pure SVG, same data, same math, same settled composition.
- This **is** the Hero moment for Orbit Zero, superseding the simpler `GravityField` component
  (moved to `src/experience/gravity/`, still unused — a candidate for reuse elsewhere, e.g. a
  smaller moment on Vision).

### Keyboard accessibility architecture — planned now, required before Phase 2

Not implemented yet (explicitly not required before Phase 1), but the plan is decided so it
isn't improvised later:

1. **Lift focus/hover state out of `OpeningScene`** into `OpeningExperience` (the parent), so it
   can be driven by something other than pointer events — currently `focusNode`/hover live
   privately inside the scene component.
2. **A real, visually-hidden semantic list** (`<ul>` of real `<button>` elements, one per node,
   `label` = accessible name) rendered alongside the Canvas in normal document/tab order — not
   `display:none` (which removes it from the accessibility tree and tab order entirely).
3. **Bidirectional sync**: focusing a list button sets the same `hoveredNodeId`/`focusedNodeId`
   the 3D scene already reads, so keyboard users get the same gravitational-influence visual
   feedback and docking behavior mouse users do — not a degraded, text-only alternative.
4. **Respect the earned-labels gating** — the list's items should become truly interactive
   (focusable, not just present) at the same point labels are visually earned, or immediately
   under reduced motion, consistent with the rule above that reduced-motion visitors aren't kept
   waiting.
5. **Test plan**: full keyboard-only pass (Tab through all nodes, verify visual sync each time),
   a screen-reader spot check (VoiceOver or NVDA) confirming each node announces its label and
   docked/undocked state changes.

### Orbital Atlas (Phase 1 — navigation) — prototyped, revised after design review
Standalone preview at `/atlas-prototype` (`src/experience/orbital-atlas/`), not linked from real
navigation. Six bodies — Curiosity, Thinking, Research, Knowledge, Vision, Collaborate — replace
the idea of a link list with one continuous system the visitor travels through. Revised from the
first Phase 1 review per explicit feedback: orbital states rather than zoom levels, Identity as a
reference frame rather than a central body, the Atlas data model unified with the shared
knowledge graph, and a real, measured fix for a mobile performance blocker.

- **Orbital states, not zoom levels.** The visitor changes state — `observation` →
  `approach` / `capture` / `docked` (`atlasState.ts`'s `AtlasRestState`) — not camera zoom.
  `observation` carries a continuous scroll-driven altitude rather than a discrete "system
  overview" stop; state changes only on a real action.
- **The maneuver between rest states is the shared Transition Engine (Phase 3 adoption).** As of
  Phase 3's refinement brief ("Adopt the engine into the Atlas first. Treat the Atlas as the
  proving ground."), Atlas no longer tracks its own "transfer" state or eases the camera with the
  bespoke exponential-decay code Phase 1 shipped. Every rest-tier maneuver (approach → capture →
  docked, and the return to observation) is a real `requestTransition` call into
  `src/experience/shared/transitionEngine.ts` — the same trapezoidal-kinematics engine, same six
  phases, same lifecycle events, that Phase 3's standalone demo proved out. `AtlasScene.tsx` only
  steps it and applies the result; `cameraRig.ts`'s `computeCameraTarget` now does one job
  (compute a destination), not two (destination *and* resolving an in-progress "transfer"). One
  concrete win this bought for free: arrival used to be detected by a manual epsilon-distance
  check against the camera (`onTransferArrived`, since removed) — the engine already knows when
  it's arrived (`phase === "docked"`), so that check and its callback are gone entirely.
  Continuous, scroll-driven altitude control stays outside the engine on purpose: a scroll gesture
  has no fixed start/end distance for a trapezoidal profile to aim at, so it remains the original
  bespoke ease, gated to only run while the engine itself is idle (`releaseToObservation` hands
  control back to it once a return-to-observation transfer settles).
  - **A genuine label-collision bug, found end-to-end testing this adoption, not by inspection.**
    Three of the engine's six phase names (`Approach`, `Capture`, `Docked`) are, deliberately, the
    same English words as three of Atlas's own rest-tier names — both describe the same real
    maneuver stage at different scales (the engine's final ~30% of deceleration vs. the tier a
    visitor settles at). Shown bare, the HUD couldn't distinguish "still decelerating toward the
    destination" from "arrived and holding" — the verification pass's own test script hit this
    first, reading a live "Approach" as arrival and clicking again mid-transit, which the engine
    correctly rejected (`midTransit` guard) but the script (and a real visitor) had no way to
    predict. Fixed with an arrow prefix — `→ Approach` while in transit, plain `Approach` once
    settled — cheap, not decorative, and it's what actually made the rest of verification
    possible to read.
  - **A real interaction dead end, also found in the same pass, also fixed.** The bodies' invisible
    click hitbox was a fixed world-space sphere (radius 0.32) sized for comfortable clicking at
    observation's ~10–17 unit camera distance. At `docked` range (camera ~0.56 units from the
    body — see `cameraRig.ts`'s docked offset), that same sphere subtends more than the entire
    30° FOV: the hitbox covers the whole frame, so "click empty space to return to observation"
    had no empty space left to click — a visitor who fully docked with a body had no way back
    without reloading. Not caused by the Transition Engine (the camera-target distances are
    unchanged; only how the camera gets there changed) but only actually surfaced by testing the
    full docked → return-to-observation path end to end. Fixed by scaling the hitbox every frame
    to hold a roughly constant *angular* size instead of a fixed world-space one — proportional
    to live camera distance, clamped to a sane min/max (`AtlasScene.tsx`'s `HITBOX_*` constants).
  - **Lifecycle events, adopted for real, not just demonstrated.** The "Explore related ideas"
    link (which routes into the Knowledge Graph at the docked section's cluster — see the
    Phase 2/Atlas unification notes below) used to depend on polling `orbitalState === "docked"`.
    It now subscribes directly to the engine's `docked` and `transitionStart` events
    (`useExploreLinkVisibility` in `AtlasPrototype.tsx`), checking `atlasState.restState` inside
    the `docked` handler so a return-to-observation's own transient `docked` phase (immediately
    released back to `observation`) doesn't false-trigger it. This is the concrete second
    consumer the Phase 3 refinement brief asked for: "HUD... should subscribe to those events
    rather than embedding transition-specific logic."
  - **Performance held**: production-build frame-time sampling during an active
    observation → approach transfer (six live-orbiting bodies, distance-scaled hitboxes, the
    engine stepping every frame) measured 16.62ms average / 60.2fps, 17.70ms p95, 21.20ms worst
    frame — matching the standalone Transition Engine demo's own locked-60fps result, confirming
    the sibling-not-ancestor architecture (`CanvasHost`/`AtlasTelemetry` as siblings under a
    stateless `AtlasPrototype`, mirroring `TransitionEngineExperience.tsx`) carried over without
    reintroducing the React-Three-Fiber re-render bug Phase 3 found and fixed.
- **Identity is a reference frame, not a body.** It's the coordinate origin the system is
  understood from — not a `KnowledgeNode`, has no mass, isn't rendered as a central sun. A
  restrained reference marker (a dim ring) sits at the origin instead. The six bodies orbit the
  reference frame, not a gravitational center within it.
- **One graph, not a bespoke type.** The six bodies are real `KnowledgeNode`s (`kind: "section"`)
  and their adjacency is a real `KnowledgeEdge[]`, fetched through the same
  `getKnowledgeNodes`/`getKnowledgeEdges` adapters the Signature Opening and the future Knowledge
  Graph use. Each section's `cluster` is what Phase 2's finer-grained nodes will nest under —
  Atlas and Knowledge Graph read one graph at different scales, not two disconnected systems.
  Angular phase is derived from the section-adjacency graph (a small deterministic relaxation);
  radius/eccentricity come from an honestly-labeled authored `referenceStrength` input, since the
  adjacency graph has no member representing Identity to derive "closeness" from. Orbital period
  is still derived from radius via Kepler's third law.
- **Mission-planning HUD**, not a dashboard: current orbital state, selected body's reference
  affinity and orbital radius, plain interaction hints. No gauges, no chrome.
- **Performance blocker, fixed and re-measured.** The first review's ~37fps/1049.9ms-stall
  throttled-mobile result was root-caused (per-frame `Vector3`/array allocation in the camera-
  target and orbital-position code, plausibly triggering a GC pause under throttle — not
  guessed, found by reading the per-frame path) and fixed by making both allocation-free.
  Re-profiled: mobile-throttled average fps roughly doubled in the best runs, worst-case stall
  dropped from 1049.9ms to 254–558ms across three repeated runs. Full numbers in
  `docs/PERFORMANCE.md`. A related correctness bug (camera perpetually chasing an orbiting
  selected body, never satisfying arrival) was found and fixed in the same pass.
- **Keyboard accessibility**: still not yet extended to the Atlas's 6 bodies. The architecture
  planned for the Signature Opening (above) remains the intended pattern to reuse here.

### Knowledge Graph (Phase 2 / Orbit Four) — prototyped, not integrated
Standalone preview at `/knowledge-graph-prototype` (`src/experience/knowledge-graph/`). Currently
the 9 domain nodes and their 13 typed relationships — books/papers/projects/people/principles get
added once real material exists, per the no-fabrication rule.

- **Layout is derived, not force-directed.** Radius comes from `computeReasoningDepth` — steps of
  "built upon" reasoning from a foundational idea (nothing prior to it in this graph);
  foundational ideas sit at the center, what was built from them radiates outward. Angle comes
  from the same deterministic relaxation the Orbital Atlas uses for section adjacency
  (`src/experience/shared/graphRelaxation.ts`), extracted to shared code so both systems derive
  placement from real graph structure through one algorithm.
- **Idle state**: near-static — nodes hold their depth/angle position, only a small per-node
  breathing scale (skipped under reduced motion or the "low" quality tier) for liveliness without
  motion that would fight clicking. No continuous revolution — this is a map to study, not a
  system to travel through, a deliberate difference from the Atlas/Opening's orbital motion.
- **Hover**: highlights direct neighbors, dims the rest; HUD shows summary/significance.
- **Focus** (click/Enter): highlights the full multi-hop reasoning chain (ancestors +
  descendants, not just direct neighbors); camera eases into a subtle bias toward the node, not
  an "arrival" — a hub node's chain can span the whole graph, so the highlighted chain (not tight
  framing) does the work of showing what's connected.
- **Search**: real text input, filters/highlights matching nodes.
- **Keyboard accessibility is real, not deferred** (unlike the Opening's Phase 0 plan-only
  scaffold) — a genuine tabbable button per node (`GraphIndex`), verified via an actual Tab-order
  test: hover-sync and focus-activation both work identically to mouse interaction.
- **Reduced motion**: breathing and camera drift disabled; hover/focus dimming and camera framing
  changes still apply instantly (state changes stay visible, only continuous motion is cut).
- **One universe with the Atlas, not two visualizations.** Every domain node's `cluster` is a
  real Atlas section id, traceable to its own `significance` text rather than assigned
  arbitrarily (Physics/Systems Engineering cite Thinking; Scientific Computing/AI/Environmental
  Intelligence cite Vision; Astronomy reads as a curiosity-led detour; Embedded Systems/Product
  Design read as Research). Docking with a section in the Atlas links to
  `?cluster=<sectionId>` here, which seeds the graph's emphasis with exactly the nodes sharing
  that cluster — one field driving both experiences, no manual visual mapping between them.

### Transition Engine / Docking Transition (Phase 3) — adopted by the Orbital Atlas
Standalone preview at `/transition-engine-prototype`
(`src/experience/shared/transitionEngine.ts` + `src/experience/transition-engine/`). Not a page
transition, not a canned camera animation — a shared, reusable engine every experience is meant
to *request* a transition from, not implement its own version of. Full detail (including the
adaptive-duration math and the informative-coast telemetry) in
`src/experience/transition-engine/README.md`; summarized here:

- **Six real phases**: `observation → transfer-burn → coast → approach → capture → docked`.
  Position is evaluated from a real trapezoidal velocity profile — closed-form kinematics
  (`v² = 2·a·d`, `d = ½·a·t²`), not an eased exponential-decay lerp like every other camera-move
  in this codebase (Atlas/Opening/Knowledge Graph). Verified monotonic and exact by direct
  computation before any rendering code was written.
- **Duration is adaptive, sub-linear, and capped**, not a byproduct of a fixed cruise velocity.
  Targeted directly as `clamp(DURATION_SCALE·√distance, MIN_DURATION, MAX_DURATION)`, with the
  cruise velocity needed to hit that target solved for per transfer — short distances stay exactly
  as quick as the engine's original Phase 3 shape (nothing globally shortened), longer distances
  still get a genuine coast phase ("travelling through a larger system"), and the very longest are
  hard-capped rather than left to grow linearly and unbounded. Added once the Atlas's real
  distances (up to ~18 units) exposed the old fixed-cruise model's unbounded long tail (~5.5s).
- **Short transfers never reach cruise velocity** (a triangular profile) — an honest consequence
  of real distance, not a special case. Coast genuinely has zero acceleration, not an easing curve
  that reads as "smooth."
- **Position and look-at interpolate in lockstep**, along the same physically-derived fraction —
  no independent rotation logic, no banking, no arc. "Capture" (camera aligns with destination)
  falls out of the same interpolation reaching its endpoint, not a separate rotation-settle step.
- **Coast is informative, not idle time.** A live destination preview, distance-remaining
  ("Range"), and time-remaining ("ETA") readout — derived from the engine's own public state, no
  new API — replace what used to be a bare phase label during a transfer that can now run a
  couple of real seconds. Shown in both `TransitionEngineHUD` and Atlas's `AtlasHUD`.
- **Six lifecycle events** (`transitionStart`/`burnComplete`/`coast`/`approach`/`capture`/`docked`
  via `onTransitionEvent`) so consumers subscribe instead of polling and diffing phase themselves.
- **Reduced motion**: a requested transition resolves on the first step instead of simulating —
  arrives at the destination, without the physical motion in between.
- **Keyboard accessibility is real**, same precedent as the Knowledge Graph: a genuine tabbable
  button per waypoint.
- **A genuine `React.memo`-across-`<Canvas>` limitation was found and fixed during this phase's
  own profiling** — not guessed, confirmed with a custom memo comparator. Full account in
  `docs/PERFORMANCE.md`; the practical takeaway for any future experience built on this engine:
  keep whatever holds frequently-updating telemetry/UI state as a *sibling* of the Canvas, never
  its ancestor — the same split the Atlas adoption reused successfully.

Adopted by the Orbital Atlas (see above) as the proving ground; not yet wired into the Opening or
Knowledge Graph, which still carry their own bespoke camera-easing code.

### Mission Control Language (Phase 4) — FROZEN, all future work consumes it
Approved and refined once more ("consistent" → "iconic") before being frozen per explicit
instruction: no additional visual language gets introduced in future phases. Phase 5 (Procedural
Illustration) and anything after consumes this language rather than extending it.
Renamed mid-brief from "Mission Control HUD" — not a HUD component kit, the complete visual
language of the site. Ten reusable primitives in `src/components/mission-control/`
(`CoordinateLabel`, `SectionIdentifier`, `StatusLine`, `MissionBadge`, `TrajectoryIndicator`,
`DistanceReadout`, `TelemetryGroup`, `ReferenceGrid`, `NodeInspector`, `RelationshipInspector`),
built entirely from the existing token system (`docs/DESIGN_SYSTEM.md`) — nothing invented, the
vocabulary the Atlas/Knowledge Graph/Transition Engine HUDs had already converged on independently
(the `mono-label` + middle-dot pattern, the bronze-primary/muted-secondary corner readout, the
"Prototype · not integrated" badge) was formalized into one shared library.

- **Reference**: NASA mission planning, ESA flight dynamics, JPL documentation, scientific
  plotting — explicitly not sci-fi, not cyberpunk, not a dashboard. "If an element has no
  informational purpose, remove it."
- **Corner-bracket framing, finally implemented.** `docs/DESIGN_SYSTEM.md` specified this as the
  card replacement from the start ("four short border segments at each corner... blueprint/
  engineering-drawing convention") but the site's `orbit-frame` CSS utility only ever drew a full
  border. `NodeInspector`'s internal `CornerFrame` is the first component to actually build it.
- **Demonstrated across all four Experience Layer systems** plus the primary nav: Opening's "Orbit
  00 · Identity" and `DesktopNav`'s "00 Identity" nav item both now render through the same
  `SectionIdentifier`, not two independent implementations of the same idea.
- **Accessible by construction, not audited after.** `role="status"`/`aria-live="polite"` on
  primary status lines (state transitions only, never per-frame); decorative arrows/dots
  `aria-hidden` with visually-hidden text qualifiers carrying the same distinction in words;
  live-updating telemetry (Range/ETA, ~12Hz) deliberately *not* `aria-live` — announcing a new
  number ten-odd times a second would be hostile, not informative; keyboard/screen-reader index
  lists go `sr-only` on mobile rather than `hidden` — confirmed still present as real, focusable
  `<button>`s in the DOM, genuinely 1×1px/clipped rather than merely `display:none`.
- **Three real responsive tiers, not one layout scaled down.** Desktop-mouse-specific interaction
  hints ("Hover · explore", "Click a waypoint · request transfer") hidden below `lg` — they
  describe affordances a touch visitor doesn't have anyway. The keyboard-accessible index lists
  stay visually reduced-but-present from `md`, then go `sr-only` below it. Verified via real
  screenshots at 1400/820/390px, zero horizontal overflow, zero console errors, at every route.
- **Two real, previously-unnoticed layout bugs found and fixed** by actually looking at
  screenshots of the real running app rather than trusting the code: HUD status text rendering
  partially behind the site's sticky 53px header on all three `fixed inset-0` prototype routes
  (fixed with `pt-20` in place of the site's usual `p-6`); the waypoint/node index lists then
  colliding with the now-taller status block that fix produced (fixed by moving them from
  `top-24` to `top-36`). Full account in the Phase 4 design review artifact.

#### Refinement pass — "consistent" to "iconic", then frozen
Six areas, per the refinement brief; "refine, do not redesign."

- **Spatial information.** Detail panels now emerge from the geometry they describe instead of
  living in a fixed corner: the Knowledge Graph's `NodeInspector` tracks the active node's live
  3D→2D projected screen position; the Atlas's destination panel tracks the selected body (or the
  origin reference frame while returning to observation); the Transition Engine's Range/ETA/
  velocity telemetry tracks the current destination marker. Shared clamping logic
  (`src/experience/shared/spatialAttachment.ts`) keeps every panel's anchor fully inside the
  viewport. Global state with no single spatial referent (the top-left phase/status line,
  interaction hints, the corner badge) deliberately stays fixed — per the brief, "use fixed HUD
  positions only when spatial positioning would reduce clarity." Position tracking polls at the
  same ~12Hz cadence as the rest of this codebase's telemetry, deliberately projecting the node's
  *base* layout position rather than its per-frame breathing offset — sampling a ~60Hz sine wave
  at 12Hz produces aliased jitter, not a smooth follow (found by reasoning through the math before
  writing the code, not by observing it look wrong first).
- **Mission taxonomy.** One canonical `ORBIT-NN` identifier per section
  (`src/experience/shared/missionTaxonomy.ts`) — Identity/Curiosity/Thinking/Research/Knowledge/
  Vision/Collaborate, matching `section-nodes.ts`'s existing six sections exactly, nothing
  invented. Used wherever a section is referenced: the Opening's hero label, the Knowledge Graph's
  per-node "which section" eyebrow, the Atlas's destination panel. Deliberately **not** applied to
  the live primary nav's own numbering: `content/data/navigation.ts` numbers only pages that are
  actually built and rebuilt for Project ORBIT, and imposing the full canonical numbering (with
  gaps for Curiosity/Research/Knowledge, which don't have live pages yet) on real, shipped
  navigation would misrepresent what's actually there — the same reasoning that file's own
  comment already gives for not renaming "Works"/"Journal" yet. The nav adopts the taxonomy's
  numbers and labels page by page, as each section is actually rebuilt, per `ROADMAP.md`'s phased
  plan, not retroactively.
- **Typography hierarchy.** `NodeInspector`'s `title` (a node's real name — actual content) moved
  from `mono-label` to `font-display`; the mono treatment is now reserved for its new `eyebrow`
  slot (a genuine `ORBIT-NN` coordinate reference) and the smaller relationship/meta text around
  it. Per the brief: "avoid allowing technical labels to visually compete with primary content."
- **Information density.** The Transition Engine's Velocity/bar/`ReferenceGrid` block no longer
  renders at all outside an active transfer — at rest, velocity is always exactly zero and there's
  no range/ETA yet, so a bare "0.00 u/s" communicated nothing. "Silence should remain a design
  tool": the block's *absence* at rest is itself part of the language now, not an oversight.
- **Signature details.** One restrained trajectory construction line in the Atlas — a thin dashed
  line from the reference frame to whichever body is hovered/selected, fading in/out rather than
  snapping, echoing engineering-drawing construction/reference lines. States a real relationship
  the HUD's own text already describes (this is the body under consideration); never competes with
  the orbital paths themselves. The `ORBIT-NN` codes surfacing throughout (see mission taxonomy
  above) double as the brief's other named example, "coordinate references."
- **A real bug found and fixed in the same pass**: the spatially-attached panels' viewport-clamp
  used a fixed height *estimate* for positioning math, independent of the panel's actual CSS
  `max-h-[60%]` constraint — for a node with a long summary, the estimate undershot the real
  rendered height, so the panel's `top` wasn't pushed up enough and it overran the viewport
  bottom, colliding with the corner badge. Found by looking at a screenshot with real (long)
  content, not synthetic short test strings. Fixed by tying the clamp to the same percentage the
  panel's own CSS uses (`clampToViewport`'s `maxHeightFraction` option) instead of a second,
  independently-guessed number that could drift out of sync with it.

### Scientific Visualization Engine (Phase 5) — built, all ten families demonstrated
Renamed mid-brief from "Procedural Illustration System" — not a hand-authored illustration
library, a reusable visualization system expressing scientific ideas through computation. Full
architecture and per-family detail in `src/experience/visualization/README.md`; summarized here:

- **Ten families, one shared engine.** Each is a `generate(params, t, quality) -> geometry` /
  `draw(ctx, geometry, size, interaction) -> void` pair plugged into one shared canvas renderer
  (`VisualizationCanvas`) — DPR-aware sizing, a single rAF loop skipped entirely under reduced
  motion, hover-driven redraw decoupled from that loop. `generate` never touches a rendering
  context; `draw` never computes geometry — the actual mechanism behind "generate visualizations
  from parameters," not just a description of intent.
- **Real math, not decoration.** Orbital trajectories reuse `orbital-mechanics.ts`'s real
  Keplerian mechanics directly (the same code the Opening/Atlas/Knowledge Graph move by). Vector
  fields and flow fields sample/integrate a real field function (rotation, inverse-square source,
  dipole). Gravity field is a real Φ = −GM/√(r²+ε²) potential. Contour map uses real
  marching-squares isoline extraction. Wave propagation is real two-source interference. The
  parametric-curve and construction-diagram families animate as real construction sequences (a
  Lissajous curve traced by its generating parameter; the two-foci string construction of an
  ellipse). Reference geometry generates the full conic-section family — circle through
  ellipse, parabola, hyperbola — from one continuous eccentricity parameter, the same quantity
  orbital trajectory animates a body's motion along.
- **Two real geometry bugs found by looking at a screenshot**, not assumed correct on paper: the
  orbital-trajectory family's perihelion marker was shifted by the focus offset twice, collapsing
  the "FOCUS"/"PERIHELION" labels into an unreadable overlap at moderate eccentricity; its frame
  scale didn't account for aphelion's true distance from the focus, clipping that label at the
  canvas edge. Both fixed at the source (the geometry formulas), not by moving the labels.
- **Performance measured, not assumed**: locked 60fps desktop with all ten families visible and
  all five animated ones running concurrently (the realistic worst case, not a cherry-picked
  single family); ~33fps with no multi-second stalls under 4× CPU throttle. Full numbers in
  `src/experience/visualization/README.md`.
- **Accessible by construction**: every canvas `role="img"` with a real >150-character
  description; reduced motion confirmed (not assumed) to stop the animation loop entirely via
  pixel-identical sampling 600ms apart; every parameter control a real, natively-focusable,
  natively-labeled HTML element (range inputs, radiogroup button sets) — never a canvas-drawn
  control standing in for one.
- **No new interface primitives** — built entirely from the frozen Mission Control Language
  (`CornerFrame`, `CoordinateLabel`, `MissionBadge`), per explicit instruction. `CornerFrame` was
  promoted from `NodeInspector`-internal to a public `mission-control` export for this third
  consumer — reused, not reinvented, the same discipline that rule exists to enforce.

Prototyped standalone at `/visualization-engine-prototype`; not yet integrated into any real page
— awaiting this system's own design review, then the complete Experience Layer review covering
all six systems together, before any of them is wired into real site navigation.

## 2D / GSAP motion patterns

### Reveal (scroll-triggered entrance)
Opacity `0 → 1` plus `translateY: 12px → 0`, `duration.base`, `easing.insertion`, triggered once
via GSAP ScrollTrigger at ~20% into view. Groups stagger at 70ms intervals, capped around 6
elements before falling back to a single group reveal.

### Orbit-to-orbit section transition
Not a slide, not a fade-through-black. Sections cross-fade (`duration.base`) while a thin
`silver` orbital-path line (already present as background texture) very subtly shifts opacity to
suggest continuity — the visitor is moving along one continuous path, not jumping between
disconnected pages.

### Docking transition (Orbit Three — not built this pass)
Entering a Research entry: content scales from 96% → 100% and opacity 0 → 1 over
`duration.transfer` with `easing.insertion` ("docking" — decelerating into place). Leaving
reverses with `easing.escape` ("undocking" — accelerating away). This is a GSAP timeline on CSS
transforms, not a 3D camera flight — see `DESIGN_SYSTEM.md`'s scoping note on why.

### Hover / interactive state
Color and opacity only, `duration.fast`. Text links get an underline draw (`width: 0 → 100%`) —
the one transform-adjacent affordance that's standard enough not to read as decoration.

## Forbidden outright

- Bounce/elastic easing anywhere except `easing.settle`, and only for the GravityField's one-time
  intro.
- A full-screen 3D effect running for the entire session — the brief is explicit that this is the
  mistake to avoid.
- Parallax scroll gimmicks unrelated to the orbital metaphor.
- Scroll-jacking — Lenis provides inertia, never changes where the user ends up.
- Any animation whose sole purpose is decoration rather than explaining an idea or relationship.

## Accessibility

- `prefers-reduced-motion` is checked per signature moment individually (see above), not as one
  global on/off switch — each has its own correct static fallback, not just "no animation."
- No motion is ever the sole carrier of information — orbit position, active state, and
  relationships in the knowledge graph are always also expressed in text/color, never motion alone.
- GSAP ScrollTrigger instances are killed/recreated correctly on route change (App Router
  navigation) — a stale ScrollTrigger pinned to an unmounted element is the most common source of
  broken scroll behavior with this stack; treat it as a build-blocking bug, not a polish item.
