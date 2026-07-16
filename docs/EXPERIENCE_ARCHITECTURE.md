# Experience Layer — Engineering Architecture

The engineering reference for `src/experience/` and `src/components/mission-control/`. Written
after the Experience Layer reached feature-complete and was **frozen** (see `ROADMAP.md`) —
this documents what was built, not a plan for what to build. If you're extending or fixing one of
these six systems, start here before reading component source.

Companion docs: `docs/MOTION.md` (motion tokens, per-system choreography), `docs/PERFORMANCE.md`
(measured numbers, every bug found and how), `docs/DESIGN_SYSTEM.md` (visual tokens, component
inventory). This document is the *structural* map — boundaries, ownership, data flow — those are
the *behavioral* and *visual* specs.

## Subsystem boundaries and ownership

Six systems, each independently prototyped and reviewed before integration, each with a single
folder that owns its rendering and interaction logic:

| System | Owns | Folder |
|---|---|---|
| Signature Opening | Orbit Zero's hero — nine domain nodes on real orbits, discovery framing | `src/experience/opening/` |
| Orbital Atlas | Site navigation as orbital bodies, rest tiers, docking | `src/experience/orbital-atlas/` |
| Knowledge Graph | The reasoning graph — influence-depth rings, typed edges, search | `src/experience/knowledge-graph/` |
| Transition Engine | The one shared camera-transit simulation every experience requests from | `src/experience/shared/transitionEngine.ts` |
| Mission Control Language | The visual/textual vocabulary every HUD renders through | `src/components/mission-control/` |
| Scientific Visualization Engine | The reusable Canvas2D scientific-diagram library | `src/experience/visualization/` |

A seventh folder, `src/experience/shared/`, holds no UI of its own — it's the dependency every
above system imports from (see below) and is the **only** place cross-system logic may live. If
two systems need the same behavior, it goes in `shared/`; it never gets copy-pasted between
system folders. A related but *not frozen* folder, `src/experience/gravity/`, holds the pre-Phase-0
`GravityField` component — superseded by the Signature Opening as Orbit Zero's hero, kept unused
as a candidate for reuse elsewhere, not part of the six-system boundary above.

Each system folder follows the same internal shape: a `*State.ts` (plain mutable object, not React
state — see Animation Lifecycle below), a `*Scene.tsx` (the R3F or Canvas2D renderer), a
`*HUD.tsx`/`*Index.tsx` (the DOM overlay, built from Mission Control primitives), a
`*Experience.tsx`/`*Prototype.tsx` (the stateless composition root), and a `StaticFallback.tsx`
(server-renderable SVG for no-WebGL/no-JS, R3F systems only).

## Dependencies

```
src/experience/shared/           (zero dependencies on any system folder)
  ├─ orbital-mechanics.ts        Keplerian position/path — the one Kepler-equation solver
  ├─ orbitAssignment.ts          deterministic orbit-shape-from-node-id (uses orbital-mechanics types)
  ├─ knowledgeGraph.ts           typed-edge direction + influence-depth traversal
  ├─ graphRelaxation.ts          deterministic angular layout relaxation
  ├─ graphVisualStyle.ts         cluster color + relationship-opacity lookups (uses colorTokens)
  ├─ colorTokens.ts              the canonical Mission Control hex palette, JS-space
  ├─ damping.ts                  the shared ambient-camera lerp step
  ├─ spatialAttachment.ts        screen projection + viewport clamping for HUD panels
  ├─ missionTaxonomy.ts          canonical ORBIT-NN section identifiers
  ├─ transitionEngine.ts         the real-kinematics camera-transit simulation
  └─ useDeviceQualityTier.ts     device-capability heuristic → quality presets

src/components/mission-control/  (depends only on src/lib/utils, no experience-system imports)
  └─ ten primitives (see below) — every system's HUD imports from here, never the reverse

src/experience/{opening,orbital-atlas,knowledge-graph,transition-engine}/
  → import from shared/ and mission-control/
  → never import from each other's folders directly

src/experience/visualization/
  → imports colorTokens.ts and useDeviceQualityTier.ts from shared/
  → imports CornerFrame/CoordinateLabel/MissionBadge from mission-control/
  → imports orbital-mechanics.ts directly (the orbitalTrajectory family reuses real Kepler motion)
  → otherwise fully self-contained (its own core/ engine, its own families/)
```

The dependency rule that matters most: **system folders never import each other.** Atlas doesn't
import Knowledge Graph code and vice versa, even though both render orbiting bodies and both used
to have their own bespoke camera easing. Anything two or more systems need in common is proven out
in one system first, then extracted to `shared/` — that's how `transitionEngine.ts`,
`colorTokens.ts`, `damping.ts`, and `spatialAttachment.ts` all came to exist (see "Extension
points" below for the process).

## Shared APIs

The APIs every system is expected to consume rather than reimplement:

- **`orbitalPosition(elements, t, out?)` / `orbitalPath(elements, segments)`** — real Keplerian
  motion (Newton–Raphson eccentric-anomaly solve). The `out` param avoids per-frame allocation for
  callers stepping many bodies (Atlas); simple callers (Opening) omit it.
- **`requestTransition(state, request)` / `stepTransition(state, delta, reduced)` /
  `onTransitionEvent(state, type, listener)`** — the Transition Engine. Any experience that needs
  a camera to travel somewhere calls this instead of writing its own easing. See Transition
  Lifecycle below.
- **`nodeInfluence(id, nodes, edges)` / `computeReasoningDepth(nodes, edges)`** — the typed-edge
  traversal every "what influenced this / what did this influence" query goes through, computed
  from edges rather than stored on nodes (see Knowledge Graph Architecture below).
- **`relaxAngularPositions(nodes, edges, options)`** — deterministic layout, shared by the Atlas
  (section adjacency) and the Knowledge Graph (reasoning graph).
- **`COLOR_TOKENS`** — the Mission Control palette as plain hex strings, for every context that
  can't read a CSS custom property (R3F materials, Canvas2D, server-rendered SVG). `VIZ_COLORS`
  (visualization engine) is a direct alias of this, not a second palette.
- **`dampToward(current, target, smoothing)`** — the one-line exponential-decay lerp every ambient
  (non-transition-engine) camera applies per axis, per frame. Per-scene settle rates and reduced-
  motion handling stay local to each scene; only the arithmetic is shared.
- **`projectToScreen(camera, size, worldPosition)`** — world-to-CSS-pixel projection with the
  behind-camera check, for a HUD panel that attaches to a live 3D point.
- **`clampToViewport(x, y, options)`** — keeps a screen-attached panel's anchor inside the
  viewport; `maxHeightFraction` ties the clamp to the panel's own `max-h-[NN%]` CSS so the two
  can't drift apart (see the bug this fixed in `ROADMAP.md`'s Phase 4 refinement entry).
- **`MISSION_SECTIONS` / `missionSectionFor(id)`** — the canonical `ORBIT-NN` identifier for every
  section, referenced by the Opening's hero label, the Atlas's bodies, and the Knowledge Graph's
  clusters.
- **`useDeviceQualityTier()` / `QUALITY_PRESETS`** — real cores/memory/mobile-UA detection, not a
  viewport-width guess. The visualization engine's `useVizQuality()`/`VIZ_QUALITY_PRESETS` map the
  *same* tier to Canvas2D-relevant settings (grid samples, particle count) rather than
  reimplementing detection.
- **The ten Mission Control primitives** — `CoordinateLabel`, `SectionIdentifier`, `StatusLine`,
  `MissionBadge`, `TrajectoryIndicator`, `DistanceReadout`, `TelemetryGroup`, `ReferenceGrid`,
  `NodeInspector`, `RelationshipInspector`, plus `CornerFrame` (promoted from `NodeInspector`-
  internal once the Scientific Visualization Engine became a third consumer). `DistanceReadout`
  itself composes `CoordinateLabel` rather than re-laying out the same "label · value" pattern.
  **Frozen** — do not add an eleventh without a genuine cross-system need already proven out in
  one system first (see Extension points).

## Extension points

Where new work is expected to attach, and where it isn't:

- **New visualization families** (Scientific Visualization Engine): implement
  `VisualizationFamily<P, G>` (`generate`/`draw`) in `src/experience/visualization/families/`,
  add to the barrel export. This is the one system explicitly designed to grow — "ten families"
  was a starting inventory, not a ceiling.
- **New sections in the mission taxonomy**: add to `MISSION_SECTIONS` in `missionTaxonomy.ts` —
  the array is the single source every consumer reads, deliberately not duplicated per system.
- **New shared math/utility**: prove it out inside one system first, then extract to
  `src/experience/shared/` only once a second real consumer needs the identical behavior — see
  "Consolidate only when identical behavior exists" in the engineering-consolidation pass that
  produced `colorTokens.ts`/`damping.ts`/`projectToScreen`. Don't pre-extract for a hypothetical
  second consumer.
- **What's explicitly closed**: the Mission Control Language is frozen — no twelfth primitive, no
  new visual vocabulary (colors/typography/motion character) — until a future phase explicitly
  reopens it. The Transition Engine's kinematics model (adaptive/sub-linear/capped duration) is
  likewise settled; a new experience requesting a transition should tune its *waypoint distances*,
  never fork the engine's math. New pages (Curiosity, Research, Knowledge, Collaborate reskin —
  see `ROADMAP.md`'s Page Implementation section) are expected to *consume* all six systems, not
  extend them.

## Rendering pipeline

Every R3F system (Opening, Atlas, Knowledge Graph, Transition Engine) follows the same three-
layer split, arrived at after a confirmed React 19 / R3F v9 limitation (see Animation Lifecycle):

```
*Experience.tsx / *Prototype.tsx   (stateless composition root — owns nothing that changes often)
   ├─ CanvasHost                   (memoized; the R3F <Canvas>, receives only stable refs/callbacks)
   │    └─ *Scene.tsx              (useFrame loop: mutates state ref, reads camera/pointer)
   └─ HUD/Telemetry/Index          (sibling of CanvasHost, never its ancestor; polls state via setInterval)
```

`CanvasHost` and the HUD/telemetry component are **siblings**, both children of the stateless root
— this is load-bearing, not a style preference (see the `React.memo`-across-`<Canvas>` finding
below). Screen-space HUD attachment (`NodeInspector` following a node, a destination panel
following a marker) is written into a state ref inside the `Scene`'s `useFrame` via
`projectToScreen`, then read by the HUD at a fixed ~12Hz poll (`setInterval`, not `requestAnimationFrame`)
from outside the Canvas tree — deliberately decoupled rates: 12Hz is enough for a panel to track
smoothly without paying render-loop-rate React updates.

The Scientific Visualization Engine's pipeline is simpler because it's Canvas2D, not R3F: one
shared `VisualizationCanvas` component owns a single `ResizeObserver`-driven, DPR-aware canvas and
one `requestAnimationFrame` loop (skipped entirely when `family.animated` is false or reduced
motion is active), calling `family.generate(params, t, quality)` then `family.draw(ctx, geometry,
size, interaction)` each frame. `generate` never touches a rendering context and `draw` never
computes geometry — the split is enforced by the `VisualizationFamily<P, G>` type itself, not by
convention.

## Animation lifecycle

Two distinct patterns, used for two distinct kinds of motion:

**Continuous per-frame simulation (ambient drift, orbits, the Transition Engine).** State lives in
a plain mutable object (`OpeningState`, `AtlasState`, `GraphState`, `TransitionState`), created
once and mutated in place inside `useFrame` — never React state, because a value that changes 60
times a second has no business round-tripping through React's reconciler. Ambient cameras
(Opening/Atlas/Knowledge Graph at rest) apply `dampToward` per axis with a scene-local settle rate;
the Transition Engine instead evaluates a closed-form kinematics profile directly from elapsed
time (see Transition Lifecycle) — the two are deliberately different because one is "settle
toward wherever the target currently is" and the other is "arrive exactly on time," and conflating
them was never attempted.

**Discrete choreography (the Opening's ~19s reveal sequence).** A single GSAP timeline
(`buildOpeningTimeline`) drives both DOM opacity (name/epigraph/roles, outside the Canvas) and the
mutable `OpeningState` fields read every frame inside the Scene — one timeline, so both halves
stay in sync by construction rather than by manually matching durations in two places. Easing
comes from `gsapEasing` in `src/lib/motion.ts`, never a hand-written ease string, so a duration/
easing change is a one-file edit.

**The `React.memo`-across-`<Canvas>` limitation** (found during the Transition Engine's Phase 3
profiling, see `docs/PERFORMANCE.md`): a `<Canvas>` subtree re-rendered dozens of times per second
even when every prop passed to a memoized Scene component was confirmed referentially stable by a
custom comparator. The fix was architectural (siblings, not `React.memo`) and is now the standard
shape for all four R3F experiences — see Rendering Pipeline above. Treat this as settled: don't
reach for `React.memo` on a Canvas child to solve a re-render problem; restructure so nothing
above the Canvas re-renders at simulation rate instead.

## Knowledge graph architecture

One data model (`KnowledgeNode`/`KnowledgeEdge`, `src/types/content.ts`), rendered at two scales by
two different systems — not one component parameterized two ways, because the Atlas (section
scale, six bodies) and the Knowledge Graph (domain scale, nine nodes/thirteen relationships) have
different enough interaction and layout needs that a shared component would have been the more
complex outcome, not the simpler one.

- **`KnowledgeNode`** answers two questions directly as fields: `summary` ("what is this?") and
  `significance` ("why does it exist in this system of thought?"). `cluster` is a loose visual
  grouping (a real Atlas section id, once a node is domain-scoped), `weight` is relative
  mass/connectedness.
- **`KnowledgeEdge`** carries a required `type: RelationshipType` (`inspired-by` / `derived-from`
  / `depends-on` / `extends` / `supports` / `questions` / `contrasts-with` / `evolved-into`) —
  never a generic boolean link. Direction is semantic, not always source→target: read an edge as
  "`{source}` `{type}` `{target}`," and use `priorNodeId`/`laterNodeId` (`knowledgeGraph.ts`) to
  find which end is the earlier/foundational idea, since four of the eight types run the direction
  opposite to the other four (see that file's own doc comment for the exact split).
- **"What influenced this" / "what did this influence"** are computed via `nodeInfluence()`, a
  query over typed edges — deliberately not stored on the node itself, so it can't drift out of
  sync with the edges that are the actual source of truth.
- **Reasoning depth** (`computeReasoningDepth`) — how many steps of "built upon" reasoning a node
  is removed from a foundational one — drives the Knowledge Graph's influence-depth-ring layout.
  Computed by relaxation (propagate `prior depth + 1`, repeat until stable), not a strict
  topological sort, so a cycle in the small hand-authored edge set degrades to "stops relaxing"
  rather than infinite-looping.
- **Angular position** (`relaxAngularPositions`) is deterministic — same graph always produces the
  same layout — via edges pulling their two endpoints' phases together over a fixed iteration
  count, weighted by `edge.strength`. Shared by the Atlas (section adjacency) and the Knowledge
  Graph (reasoning graph) so both derive placement from real graph structure, not enumeration
  order.
- **Cross-system link**: every domain node's `cluster` is a real Atlas section id, and the Atlas's
  docked state links to `/knowledge-graph-prototype?cluster=<sectionId>` — one field drives both
  experiences, nothing manually mapped between them.

## Visualization architecture

See `src/experience/visualization/README.md` for the full account; the load-bearing contract is
`VisualizationFamily<P, G>`:

```ts
interface VisualizationFamily<P, G> {
  generate: (params: P, t: number, quality: VizQualitySettings) => G;  // pure, no rendering context
  draw: (ctx, geometry: G, size, interaction: { hoverPoint }) => void; // pure rendering, no math
  animated: boolean; // gates whether the shared rAF loop runs at all for this family
}
```

Ten families currently implement it (orbital trajectories, vector fields, gravity fields,
topological surfaces, contour maps, wave propagation, flow fields, parametric curves, construction
diagrams, reference geometry) — every one computes real geometry from real parameters (Keplerian
mechanics, a real gravitational potential, marching-squares isoline extraction, RK4-integrated
streamlines, the focus-directrix conic equation, etc.), never a hand-authored SVG shape or
randomized decoration. `orbitalTrajectory` is the one family that imports outside its own engine —
it calls `orbital-mechanics.ts` directly, the same Kepler solver the Opening/Atlas/Knowledge Graph
use, so "what an orbit looks like" means one thing across the whole site, in a live 3D scene or a
static 2D reference diagram alike.

Shared engine internals every family draws through rather than reimplementing: `drawHelpers.ts`
(`centeredFrame`, `toCanvas`, `drawAxes`, `drawTicks`, `drawDot`, `drawArrow`,
`drawConstructionLine`, `drawPath`), `theme.ts` (`VIZ_COLORS`, aliasing the shared
`COLOR_TOKENS`), `quality.ts` (`useVizQuality()`, mapping the shared device-tier hook to
grid-sample/particle-count/DPR settings).

## Transition lifecycle

The Transition Engine (`src/experience/shared/transitionEngine.ts`) is the one place a camera
transit is actually computed — real trapezoidal velocity-profile kinematics (constant
acceleration → optional constant cruise → constant deceleration), not an eased eventual-arrival
lerp. Six phases in strict sequence: `observation` → `transfer-burn` → `coast` (skipped for a
short/triangular profile) → `approach` → `capture` → `docked`.

**Duration is the primary quantity**, not a byproduct of a fixed velocity: `computeAdaptiveProfile`
targets `clamp(DURATION_SCALE * √distance, MIN_DURATION, MAX_DURATION)` — sub-linear, so a transfer
several times farther takes only a little longer — then solves for whichever kinematics actually
achieves that target:

1. **Natural triangular** (common case, short/medium distances) — the target duration is
   unreachable without exceeding the standard acceleration ceiling, so the physically-fastest
   zero-cruise profile wins as-is.
2. **Solved trapezoidal** — the target is reachable at the standard ceiling; solve
   `v² - (a·T)·v + a·D = 0` for the cruise velocity that lands exactly on it, producing a real
   coast segment.
3. **Boosted triangular** (extreme distance) — even a zero-cruise burn at the standard ceiling
   would exceed `MAX_DURATION`; this transfer alone gets exactly the acceleration needed to hit
   the cap, the only case where the acceleration ceiling is ever exceeded.

**Lifecycle events** (`transitionStart`, `burnComplete`, `coast`, `approach`, `capture`, `docked`,
via `onTransitionEvent`) let consumers subscribe instead of polling/diffing phase themselves — a
transition that never reaches cruise (triangular) honestly never fires `coast`, because that phase
never happens. **Reduced motion** resolves a transition on its first step (destination reached
immediately) and fires only `docked` — a visitor who asked for this never experiences the
intermediate phases, and the engine doesn't pretend otherwise.

**Ownership model**: the engine owns motion only during an active transit. `releaseToObservation`
hands control back to a scene's own ambient drift once docked; a scene never calls
`requestTransition` from inside its own `useFrame` (only from a discrete interaction — a click, a
keyboard activation).

## Performance budgets

Measured (Playwright + CDP, real-GPU-flagged headless Chromium — see `docs/PERFORMANCE.md` for
full methodology), not estimated. The bar every system has been held to:

| System | Desktop (real GPU) | Mobile-emulated (4× throttle) |
|---|---|---|
| Signature Opening | 60.0fps, ~5% CPU | ~56–58fps, one 250–400ms spike/run |
| Orbital Atlas (idle + transiting) | ~57–60fps | ~43–55fps, 254–558ms worst spike |
| Knowledge Graph (interaction sequence) | ~56fps | ~30–33fps, ~1s worst spike (open) |
| Transition Engine | locked 60.0fps | ~35fps, one spike in first ~300ms (open) |
| Scientific Visualization Engine (all 10 families, 5 animated) | 60.2fps | ~33.4fps, no multi-second stalls |

Rules that produced these numbers, expected to hold for any new work in this layer:

- **Zero per-frame allocation** inside a `useFrame`/`draw` hot path — every `Vector3`/array/object
  a scene needs every frame is created once and mutated in place (`out` params, scratch refs,
  pre-parsed `THREE.Color`s). Two of the three worst historical bugs (Atlas's 1049ms mobile stall,
  the Knowledge Graph's traversal-in-`useFrame` bug) were exactly this class of mistake.
- **No `React.memo` on a Canvas child as a re-render fix** — restructure to siblings instead (see
  Animation Lifecycle).
- **Real GPU, not SwiftShader, in any headless profiling** — a naive headless Chromium launch
  silently measures software rendering and produces numbers that look like a real problem when the
  scene is fine; always launch with `--use-gl=angle --use-angle=d3d11 --ignore-gpu-blocklist
  --enable-gpu-rasterization` and confirm `unmaskedRenderer` before trusting a number.
- **Graceful degradation over disabled features** — a `low` quality tier gets a coarser grid/fewer
  segments/disabled hover-perturbation, never a missing visualization or a hidden system.
- **Honest disclosure of open gaps** — the Knowledge Graph's ~1s worst-case mobile spike and the
  Transition Engine's one-time cold-start spike are both still open, documented as such in
  `docs/PERFORMANCE.md` rather than glossed over. Don't close a perf item in review without either
  a fix or an explicit, reasoned "still open."

## Accessibility guarantees

Every system in this layer commits to the same baseline — a future system that doesn't meet these
isn't done, regardless of how it looks:

- **Every 3D/Canvas2D visual has a real semantic equivalent underneath.** The Knowledge Graph and
  Atlas are real focusable link lists under the visual graph; every Scientific Visualization
  Engine canvas is `role="img"` with a real, substantial (150+ character) `aria-label`, not a
  generic caption.
- **Reduced motion yields identical information, not just less animation.** Verified concretely
  (not assumed): an animated visualization canvas sampled via `toDataURL()` twice, 600ms apart,
  under `prefers-reduced-motion`, confirmed byte-identical. The Opening, Atlas, and Transition
  Engine each resolve to their settled/arrived state immediately rather than looping a
  simplified animation.
- **Every real control is a real HTML element.** Native `<input type="range">` for continuous
  parameters, `role="radiogroup"`/`role="radio"` for choice groups, real `<button>`/`<a>` for
  anything clickable — never a canvas-drawn or `<div onClick>` control standing in for one.
  Confirmed keyboard-operable (arrow keys actually change a slider's value), not just
  keyboard-focusable.
- **Live regions are used deliberately, not by default.** `StatusLine` defaults to
  `role="status"`/`aria-live="polite"` because its primary line only changes at meaningful state
  transitions. `DistanceReadout`'s telemetry is deliberately **not** a live region — it updates at
  ~12Hz during an active transfer, and announcing a new number ten times a second would be
  actively hostile to a screen reader user, not informative. Decide per component which behavior
  applies; don't default to always-live or never-live.
- **Nothing purely decorative is exposed to assistive tech**, and nothing informative is hidden
  from it. `ReferenceGrid`'s tick marks are `aria-hidden` unconditionally because the number they
  calibrate is always real text somewhere else. Arrow glyphs (`TrajectoryIndicator`'s `→`) are
  `aria-hidden` with a `sr-only` text equivalent ("En route to ") carrying the same distinction in
  words.
- **Responsive reduction never removes reachability.** Index lists go `sr-only` (not `hidden`)
  below the tablet breakpoint, so mobile screen-reader users keep the same list a desktop visitor
  sees, even though sighted mobile visitors don't see it rendered.
