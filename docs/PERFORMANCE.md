# Performance — Experience Layer

Measured, not estimated, per Srinu's explicit instruction. Methodology, raw numbers, and honest
limitations — nothing here is inferred from "the scene looks cheap." Covers the Signature
Opening (Phase 0), the Orbital Atlas (Phase 1), the Knowledge Graph (Phase 2), the Transition
Engine (Phase 3), and the Scientific Visualization Engine (Phase 5).

## Scientific Visualization Engine (Phase 5)

Canvas2D, not WebGL — ten families sharing one rAF-driven renderer
(`src/experience/visualization/core/VisualizationCanvas.tsx`). Profiled with all ten families
visible and all five animated ones (orbital trajectory, wave propagation, flow field, parametric
curve, construction diagram) running concurrently on the demo page — the realistic worst case,
not a cherry-picked single family in isolation.

| | avg | p95 | max |
|---|---|---|---|
| Desktop, real GPU | 16.61ms (60.2fps) | 18.30ms | 20.00ms |
| 4× CPU throttle | 29.93ms (33.4fps) | 55.70ms | 98.40ms |

Locked 60fps on desktop. Under 4× CPU throttle (a capable device temporarily constrained, not a
genuine low-end device — which would also drop to the `low` quality tier's ~2.3× coarser grid
sampling via `useVizQuality()`, and likely fare better than this number) frame time degrades to
~33fps average with no multi-second stalls — graceful degradation, the same bar the earlier
phases' own perf fixes were held to, not a lower one for being 2D.

`wavePropagation` is almost certainly the single most expensive family — a per-cell `fillRect`
heatmap over an ~85×85 grid, recomputed every frame from two point-source amplitude evaluations
per cell. Not optimized (a single `putImageData` call would likely be meaningfully cheaper) because
the aggregate numbers above already clear this project's performance bar without it — flagged here
as the honest place to look first if a future pass needs more headroom, not fixed pre-emptively
for a problem the measurements don't show yet.

### Two real geometry bugs, found by looking at a screenshot

`orbitalTrajectory`'s perihelion marker was computed by shifting an already focus-relative
position (`orbitalPosition()`'s own `x = a·(cos E − e)` convention) by the focus offset a second
time — a plausible-looking formula that was simply wrong. At the family's default eccentricity
(0.55) this put the perihelion marker close enough to the focus that the "FOCUS" and "PERIHELION"
text labels rendered on top of each other, illegible. The same screenshot caught a second bug at
its own edge: the frame scale was sized to fit the semi-major axis (`a * 1.15`) but aphelion sits
at `a(1+e)` from the focus, exceeding that past a low eccentricity — the "APHELION" label rendered
clipped against the canvas edge. Both fixed at the source (the geometry formulas in
`orbitalTrajectory.ts`), not by nudging label positions to paper over incorrect underlying
geometry. Neither was caught by re-deriving the math on paper before writing the code — both were
caught by actually rendering the default parameters and looking at the result, consistent with
this project's standing methodology across every prior phase.

## A correction to earlier profiling: the "layout quirk" was a real bug

Prior sessions' profiling notes (Phase 1/2) described occasional squeezed/offset layouts in
headless Playwright as a "test-environment quirk" and worked around it with a manual
`window.dispatchEvent(new Event("resize"))` nudge before each test. That characterization was
**wrong**, discovered while building this phase's own prototype: the standalone preview pages
(`atlas-prototype`, `knowledge-graph-prototype`, `transition-engine-prototype`) wrapped their
full-bleed content in a `<div className="h-[100svh]">` nested inside the site's normal flex-column
layout, below a sticky header. `h-[100svh]` sizes to the *full* viewport regardless of how much
space the flex layout actually allocated to that div once the header (and an intermediate
`PageTransition` wrapper with no explicit height) are accounted for — so the div's own bottom
edge silently overflowed past the visible viewport by the header's height. Confirmed by direct
DOM measurement, not inferred: a bottom-anchored HUD element's `getBoundingClientRect()` reported
`top: 912px` in a 900px-tall viewport.

This is a real bug that affects real users' browsers identically to headless Playwright — the
"needs a resize nudge" framing in earlier work was masking, not just working around, a genuine
issue. Fixed by making all three prototype pages `fixed inset-0` instead — full-bleed content
that doesn't depend on flexbox/percentage-height inheritance through an uncontrolled ancestor
chain. Confirmed fixed: all three routes now report a correctly-sized `1440×900` canvas on first
load, with zero workaround needed.

## Transition Engine (Phase 3)

The most significant finding of this phase wasn't in the Transition Engine's own kinematics code
(which was allocation-free and correct from the first profiling pass — every lesson from Phase 1
and 2 was applied proactively). It was a genuine, confirmed limitation of `React.memo` across a
React Three Fiber `<Canvas>` boundary.

### The bug: `React.memo` did not prevent re-renders here

Desktop performance was badly wrong from the very first profile — ~28–38fps and 77–90% CPU busy
for a scene with four small spheres, when idle-only (no transition ever requested) held a locked
60fps at ~11% CPU on the identical scene. That gap — fine at rest, badly wrong the moment a
transition was requested — was the real clue, and ruled out the simulation math itself (which
runs identically whether idle or in transit) as the cause.

Root-caused with a custom `React.memo` comparator, not guessed:

```ts
const TransitionEngineScene = memo(Component, function areEqual(prev, next) {
  // ...compare every prop, log which one differs...
});
```

The comparator correctly reported **zero prop differences** on every check — every prop passed
to the memoized Scene component really was referentially stable (a ref object, a `useCallback`,
a primitive) — and React re-invoked the component's render function anyway, dozens of times per
second, for the full duration of any active transition. This is a genuine limitation of relying
on `React.memo` to stop a re-render from propagating into a React Three Fiber `<Canvas>` subtree
in this React 19 / R3F v9 configuration, confirmed by direct instrumentation, not assumed from
a support thread.

The actual fix was architectural, not another memoization attempt: `TransitionEngineExperience`
no longer holds the telemetry-polling state that was driving the re-renders. It renders the
Canvas (`CanvasHost`) and the polling-driven HUD/index (`TelemetryDisplay`) as **siblings**, both
children of a parent that itself never re-renders at telemetry rate. With no re-rendering
ancestor for the Canvas subtree to inherit from, the re-renders stopped entirely — confirmed by
counting actual render invocations before and after (dozens per second → zero during a
transition), not inferred from the frame-time improvement alone.

A secondary, smaller finding in the same pass: telemetry was originally pushed from inside
`useFrame` via a callback prop threaded out of the Canvas. Even fully memoized, that design meant
*something* inside the Canvas tree called back into React ~12 times a second, sustained, for the
whole transition — categorically different from the Atlas/Knowledge Graph's rare, discrete
interaction-driven re-renders, which is why this class of bug didn't surface until a system with
*sustained* per-frame-driven UI updates was built. Replaced with a plain `setInterval` reading the
shared state ref directly, entirely outside any React Three Fiber render path.

| | Desktop (real GPU, no throttle) | Mobile-emulated (4× CPU throttle, mobile UA) |
|---|---|---|
| Frame time avg | **16.66ms (60.0fps)** | 28.38ms (~35.2fps) |
| Frame time p95 | 22.20ms | 63.90ms |
| Frame time max | 27.20ms | 1620.20ms |
| CPU busy | ~15.3% | ~84.0% |

Desktop is now genuinely locked to 60fps with real headroom (27.2ms worst frame, ~15% CPU busy)
— exactly what a scene this geometrically simple should achieve, and confirms the fix is
complete on desktop, not just improved. Measured with the real workload the review demonstrates:
cycling through all four waypoints (a range of distances, exercising both the trapezoidal and
triangular velocity profiles) and back home.

**Honestly still open**: mobile-throttled improved dramatically (from an unusable ~10–13fps with
multi-second stalls to ~35fps average) but still shows one real spike per transition. Isolated to
a single short transition, the worst frames land in the first ~300ms — consistent with a
one-time cold-start cost (first click dispatch, first telemetry poll tick, first paint of the
newly-visible phase text, all under 4× throttle at once) rather than a sustained per-frame
problem. Not chased further this pass; flagged rather than hidden.

### A correctness bug found in the same debugging pass, not performance-related

Returning to "home" completes as a real transition like any other, so it correctly ends in the
`docked` phase (not `observation` — that phase means "nothing has been requested yet", not
"currently at rest"). The HUD's status line didn't have a case for "docked, but not at a named
waypoint" and fell through to a misleading "In transit" label even once fully arrived. Fixed by
giving `docked`-at-home its own label ("Docked · Home") rather than changing the engine's phase
semantics to paper over a display bug.

## Adaptive transition duration — verified, not just derived

Replacing the fixed-cruise-velocity model with a duration-first, sub-linear (√distance), capped
one (`computeAdaptiveProfile` in `transitionEngine.ts` — full math in
`src/experience/transition-engine/README.md`) is a correctness-sensitive change: it has to keep
landing exactly on the destination at `t = duration`, keep velocity continuous across all three
of its cases (natural triangular / solved trapezoidal / boosted-triangular at the cap), and keep
firing lifecycle events in the right order. Verified by direct computation (240Hz stepping, not
assumed) across five distances plus the zero-distance case:

| distance | duration | shape | arrival error | events |
|---|---|---|---|---|
| 0.1 | 0.443s | triangular | 1.4e-17 | transitionStart, burnComplete, coast, approach, capture, docked |
| 1.5 | 1.715s | trapezoidal (small coast) | 0 | same, in order |
| 9.9 (demo's Gamma) | 4.405s | trapezoidal | 0 | same, in order |
| 14 | 4.600s (capped) | triangular (boosted accel) | 0 | burnComplete, approach, capture, docked — no coast |
| 40 (beyond realistic range) | 4.600s (capped) | triangular (boosted accel) | 0 | same as 14 |
| 0 | 0s | instant | 0 | transitionStart, docked |

No velocity discontinuities detected at any sampled step across any case. The 9.9-unit case lands
within 0.3% of the original, already-reviewed ~4.42s Gamma duration (4.405s) — confirming the new
model doesn't change the feel of transfers that were already right, only bounds the ones that
weren't. The 14-unit case (Atlas's approximate real worst case at the time of the Phase 3
adoption review) drops from the previously-measured ~5.5s to the 4.6s cap.

End-to-end (Playwright driving the real running pages, not just the direct-computation check
above): both the standalone demo (clicking Gamma) and Atlas (an observation → approach transfer)
show the new Range/ETA telemetry counting down monotonically to zero, the destination preview
persisting throughout, and both disappearing correctly once settled — zero console errors in
either.

## Orbital Atlas adopts the Transition Engine (Phase 3 proving ground)

Per the Phase 3 refinement brief — "Adopt the engine into the Atlas first. Treat the Atlas as the
proving ground. Verify behavior, performance, and interaction there" — before touching the
Opening or Knowledge Graph. `AtlasScene.tsx`'s bespoke exponential-decay camera easing for
approach/capture/docked/return-to-observation was replaced with real `requestTransition`/
`stepTransition` calls into the same shared engine profiled above, restructured with the same
sibling-not-ancestor split (`CanvasHost`/`AtlasTelemetry` under a stateless `AtlasPrototype`) that
fixed the Transition Engine's own re-render bug, on the theory that reintroducing state into an
ancestor of the Canvas would reintroduce the same class of bug. It didn't: production-build
frame-time sampling during an active observation → approach transfer (the longest, most demanding
case — six live-orbiting bodies, per-frame distance-scaled hitboxes, the engine stepping every
frame) measured:

| | avg | p95 | max |
|---|---|---|---|
| frame time | 16.62ms | 17.70ms | 21.20ms |
| fps | 60.2 | — | — |

Matches the standalone demo's own locked-60fps result — no regression from adding a second real
consumer.

Verification was end-to-end (Playwright driving the actual running `/atlas-prototype` page, not
inspection), and it surfaced two real, previously-untested bugs — not in the Transition Engine
itself, but in how Atlas's own rest-tier vocabulary and click geometry interact with it:

1. **HUD label collision.** Atlas's rest tiers are named `approach`/`capture`/`docked` — the same
   English words as three of the engine's own six phase names, both describing the same real
   maneuver stage at different scales. Shown bare, a visitor mid-transit sees "Approach" and can't
   tell it apart from having arrived. This verification pass's own test script hit it first: it
   read a live in-transit "Approach" as settled, clicked again, and the click was (correctly)
   swallowed by the engine's own `midTransit` guard — a real, reproducible false read, not a test
   artifact. Fixed with an arrow prefix (`→ Approach` in transit, `Approach` once settled) in
   `AtlasPrototype.tsx`'s `AtlasTelemetry`.
2. **A genuine dead end at "docked."** The invisible click hitbox was a fixed-radius sphere (0.32
   world units) sized for observation's ~10–17 unit camera distance. At docked range (camera
   ~0.56 units from the body), that same sphere subtends more than the entire 30° FOV — the
   hitbox covers the whole visible frame, so "click empty space to return to observation" had no
   empty space left to click anywhere in the viewport. Pre-existing (the camera-target distances
   in `cameraRig.ts` are unchanged by this adoption; only how the camera reaches them changed),
   but only actually surfaced by testing the full docked → return-to-observation path with real
   pixel-precise clicks, which no earlier phase's verification had done. Fixed by scaling the
   hitbox every frame to a roughly constant *angular* size (proportional to live camera distance,
   clamped) instead of a fixed world-space one — see `AtlasScene.tsx`'s `HITBOX_*` constants.

Both were confirmed fixed by re-running the same end-to-end script: a full
observation → approach → capture → docked → observation cycle now completes with unambiguous HUD
labels at every step and a reachable "return to observation" click at every tier, zero console
errors throughout.

One open, honestly-disclosed observation rather than a bug: the engine's fixed velocity/
acceleration constants (tuned against the standalone demo's own waypoint distances, up to ~9.9
units) produce noticeably long single-tier transfers for Atlas's largest jump — observation's far
framing to a body's approach point can be a 14+ unit distance, measured at roughly 4.5–5.5 seconds
end to end, longer than the previous bespoke ease's roughly constant ~1.5–2s convergence
regardless of distance. This is consistent with, not worse than, the already-reviewed standalone
demo's own farthest waypoint (Gamma, ~9.9 units, ~4.4s) — the underlying kinematics are unchanged,
Atlas's own distances just happen to reach farther. Left as-is rather than silently tuning the
shared engine's constants (which would also change the Opening/Knowledge Graph/Research feel) or
adding a per-caller override (more API surface than currently justified) — a call worth revisiting
with the user if the felt pace doesn't hold up once this replaces real navigation.

## Knowledge Graph (Phase 2)

Two real, root-caused performance bugs were found and fixed during this phase's own profiling —
neither was guessed; both were confirmed via a CDP `Tracing` capture of the actual bottleneck
before being fixed.

**Bug 1 — graph traversal running every frame.** The first implementation recomputed which nodes
to visually emphasize (`reasoningChain`/`directNeighbors`/`searchMatches`, each doing typed-edge
graph traversal with real allocations) *inside* `useFrame`, 60 times a second, regardless of
whether hover/focus/search had actually changed. This is the same class of bug the Orbital Atlas's
Phase 1 review caught (per-frame allocation), at larger scale here (graph traversal, not a few
`Vector3`s). Fixed by moving the computation to the interaction handlers in `GraphExperience.tsx`
(`recomputeEmphasis`, called once per hover/focus/search change) and caching the result on
`GraphState.emphasizedNodeIds`, which `useFrame` now only reads.

**Bug 2 — unmemoized Canvas-tree re-renders.** Fixing bug 1 barely moved the numbers (mobile-
throttled stayed near a ~1.2s worst-case stall), which was the signal something else was
dominant. A CDP trace during a search interaction showed the time was going into
`FireAnimationFrame`/`PageAnimator::serviceScriptedAnimations` (the render loop itself, made
expensive) plus a 354ms `EventDispatch` for a single `input` event — pointing at React
reconciliation, not graph math. Root cause: `GraphScene` (mounted inside the R3F `<Canvas>`) and
`GraphIndex` were not memoized, so *any* state change in `GraphExperience` — hovering a node,
focusing one, or typing a single character into search — re-rendered them, even though every one
of their actual props (`state` is a stable ref; `nodes`/`edges`/`quality`/callbacks are stable)
never changes after mount. React Three Fiber then had to reconcile freshly-recreated inline
event-handler props for all 9 nodes' meshes on the main thread, competing with the render loop for
frame budget, on every keystroke. Fixed by wrapping both in `React.memo`.

| | Desktop (real GPU, no throttle) | Mobile-emulated (4× CPU throttle, mobile UA) |
|---|---|---|
| Frame time avg | 17.7–17.8ms (~56fps) | 30.2–33.4ms (~30–33fps) |
| Frame time p95 | 23.6–24.2ms | 46.3–63.9ms |
| Frame time max | 137.6–144.8ms | 981.7–1078.3ms |
| CPU busy | ~19–20% of window | ~83–85% of window |

Measured with a real, sustained interaction sequence (keyboard-focus a hub node, Enter to focus
it — triggering its full multi-hop reasoning chain and a camera move — fill the search input,
Escape), not idle time; idle-only throttled-mobile holds ~60fps with no stall, confirming the cost
is interaction-driven, not baseline render cost. Before these two fixes, the same sequence
produced a 2431ms worst-case frame (found via `page.tracing` isolation of the search step alone)
and ~25fps average — after, worst-case is under 1.1s and average is ~30–33fps, a real, confirmed,
roughly 2×–4× improvement, verified by re-running the same CDP methodology, not by re-running the
fix and assuming it worked.

**Honestly still open, not fully closed**: the remaining ~1s worst-case spike under throttle
wasn't isolated to a further specific line of code — a second CDP trace after both fixes still
showed meaningful `V8.ParseFunction`/`V8.CompileCode`/`EventDispatch` time around text-input
handling, which reads as either genuine synthetic-event/JIT cost under 4× throttle or a remaining
inefficiency not yet found. Tested against both `next dev` and a production `next start` build to
rule out dev-mode overhead as the explanation — the difference was marginal (~33ms vs ~30ms
worst-case bucket), so that's not it. A debounced search input (recomputing emphasis after typing
pauses, not on every keystroke) is the next thing to try if this needs to go further, but wasn't
implemented this pass — flagging it rather than either quietly leaving the regression or
overstating that it's fully resolved.

## Orbital Atlas (Phase 1) — same methodology as below

### Revision 2 — the mobile stall, root-caused and fixed

The Phase 1 review flagged a real blocker: throttled-mobile held only ~36.7fps with a measured
1049.9ms (~1 second) stall, markedly worse than the Opening's ~58fps under the identical test.
Root cause, found (not guessed) by reading the per-frame code path rather than re-profiling
blindly: `cameraRig.computeCameraTarget` allocated a fresh `{ position: new THREE.Vector3(...),
lookAt: new THREE.Vector3(...), ... }` object — with several more `Vector3` allocations inside
each branch — on **every call, every frame**. `orbitalPosition` (shared with the Opening)
similarly returned a new `[x, y, z]` array literal per body per frame. Under 4× CPU throttling,
that per-frame garbage accumulates fast enough to trigger a stop-the-world GC pause — which is
exactly what a ~1-second single-frame stall looks like.

Two fixes, both real code changes, not tuning:
1. `computeCameraTarget` now mutates a caller-owned `CameraTarget` object in place
   (`cameraRig.ts`) — zero allocation per call. `orbitalPosition` gained an optional output-array
   parameter (`orbital-mechanics.ts`) that `AtlasScene` now uses, backward-compatible so the
   Opening's calling code didn't need to change.
2. Per-frame `material.color.set("#hex")` (re-parsing a hex string for every body, every frame)
   was replaced with pre-parsed `THREE.Color` instances copied only when the target color
   actually changes.

A second, independent bug was found and fixed in the same pass: the camera was chasing a
**continuously-orbiting** target during approach/capture/docked, so exponential-decay smoothing
settled into a permanent pursuit lag and never satisfied an arrival check. Fixed by holding a
selected body's position once approached (matching orbital velocity for the rendezvous, per the
new orbital-states model below) — this is a correctness fix, not a performance one, but it was
found while instrumenting the same per-frame loop.

| | Desktop (real GPU, no throttle) | Mobile-emulated (4× CPU throttle, mobile UA) |
|---|---|---|
| Frame time avg | 17.2–17.6ms (~57–58fps) | 18.3–23.4ms (~43–55fps, 3 runs) |
| Frame time p95 | 23.0–24.1ms | 24.2–24.9ms (near vsync-locked in 2 of 3 runs) |
| Frame time max | 108–142ms | 253.6–558.0ms (down from 1049.9ms) |
| CPU busy | ~12–19% of window | ~49–60% of window (down from ~86%) |

Three repeated mobile-throttled runs are reported (not one cherry-picked run) because there's
real run-to-run variance in a shared/virtualized profiling environment — honest range, not a
single best number. **This is a significant, measured improvement**: average fps roughly matches
the Opening's own ~58fps baseline in the best runs and stays within range in the others; CPU busy
(~49–60%) now sits close to the Opening's ~51%; the worst-case stall dropped by roughly half to
three-quarters (1049.9ms → 254–558ms). It does not fully match the Opening's cleanest runs in
every trial, and the remaining single-spike-per-run is in the same range the Opening's own
profiling already treated as an accepted GC-pause characteristic of this methodology (see below),
not a newly-introduced problem.

**Still open, not blocking**: no direct GPU timer-query instrumentation (same gap as the Opening,
noted below), and the remaining ~250–560ms occasional spike hasn't been isolated to a specific
frame/transition the way the original 1049ms stall was root-caused — it's within the range this
methodology already treats as an acceptable single-sample GC artifact, but worth another look if
Phase 2's Knowledge Graph (more nodes, more edges) makes it worse rather than staying flat.

## Signature Opening Experience (Phase 0)

## Methodology

Playwright + Chrome DevTools Protocol against the actual dev build (`src/experience/opening`),
running the full ~19s scripted sequence plus 5s of idle/ambient motion (24s total per run):

- **Frame time**: a `requestAnimationFrame` hook recording the delta between consecutive frames
  for the whole window, first 5 frames dropped as warmup. Average, min, p95, and max reported.
- **CPU**: CDP `Performance.getMetrics()` sampled before/after, delta computed for
  `TaskDuration` (total main-thread busy time), `ScriptDuration`, `LayoutDuration`,
  `RecalcStyleDuration`.
- **Memory**: both `performance.memory.usedJSHeapSize` (page-context) and CDP's
  `JSHeapUsedSize`, before/after.
- **GPU**: no direct GPU timer-query instrumentation was added to the scene (would require
  wiring the `EXT_disjoint_timer_query` WebGL extension into the render loop — not done this
  pass). GPU cost is inferred from frame time headroom instead: at a locked 60fps with 8ms+ of
  slack per frame (see results), GPU is very unlikely to be the bottleneck for a scene this
  geometrically simple, but this is inference, not a direct measurement — flagged as a gap below.

## ⚠️ Methodology correction made mid-profiling

The first profiling pass showed **31fps average on desktop** — worse than the "mobile" runs.
Investigating why (rather than reporting a confusing number) found that Playwright's default
headless Chromium launch uses **SwiftShader**, a software (CPU-based) WebGL renderer, not real
GPU acceleration:

```
unmaskedRenderer: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device ...), SwiftShader driver)"
```

Relaunching with `--use-gl=angle --use-angle=d3d11 --ignore-gpu-blocklist
--enable-gpu-rasterization` confirmed real GPU access:

```
unmaskedRenderer: "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics ... Direct3D11 ..., D3D11)"
```

All numbers below are from the **real-GPU** runs. This is worth remembering for any future
profiling on this project — a naive headless Playwright launch will silently measure software
rendering and produce numbers that look like a real problem when the actual scene is fine.

## Results

| | Desktop (real GPU) | Mobile-emulated (4× CPU throttle) | Low-end-emulated (6× CPU throttle) |
|---|---|---|---|
| Viewport | 1440×900 | 390×844, mobile UA | 390×844, mobile UA |
| Frame time avg | **16.67ms (60.0fps)** | 17.14ms (58.3fps) | 17.73ms (56.4fps) |
| Frame time p95 | 16.70ms | 16.70ms | 16.80ms |
| Frame time max | 16.80ms | 250ms (one spike) | 400ms (one spike) |
| CPU busy / 24s window | 1.16s (~5%) | 12.14s (~51%) | 14.86s (~62%) |
| Script duration | 0.68s | 8.99s | 10.13s |
| JS heap (before→after) | 26.0→26.0MB | 18.2→18.2MB | 17.1→17.1MB |

**Desktop with real GPU acceleration holds a locked 60fps** with enormous headroom (~5% CPU
busy, frame time flat at 16.67ms — i.e. it's genuinely vsync-limited, not struggling). This
confirms the "cheap by construction" claim from the Phase 0 review with an actual measurement
instead of an inference.

**Mobile-emulated (throttled + mobile UA) still holds ~56–58fps average**, with p95 frame time
still essentially vsync-locked (16.7–16.8ms) — the occasional single-frame spike (250–400ms,
once per run) is almost certainly a GC pause or scene-setup hitch, not sustained jank. CPU busy
time climbs to 51–62% under throttling, meaning real headroom shrinks substantially even though
the frame rate holds — this is the honest reason adaptive quality (§ below) matters, even though
these particular runs didn't visibly drop below ~56fps.

## Two honest limitations of this methodology

1. **GPU cost is inferred, not directly measured.** No timer-query instrumentation exists in the
   scene. Frame-time headroom at a locked 60fps is a reasonable proxy, not a real GPU-ms number.
   Worth adding real GPU timer queries if a future system (Knowledge Graph, with real force-
   directed physics) turns out to be less obviously cheap than this one.
2. **The "low" quality tier was not actually exercised.** `useDeviceQualityTier` reads
   `navigator.hardwareConcurrency` / `navigator.deviceMemory`, both of which reflect the **real
   host machine's hardware**, not something a user-agent override can spoof. Testing from this
   (capable, 8-core/16GB) machine with a mobile user-agent still reports 8 cores / 16GB to the
   page, so the detector correctly falls into the "medium" tier, never "low" — meaning the
   `orbitSegments: 32` / hover-perturbation-disabled code path in `QUALITY_PRESETS.low` is
   implemented but **unverified by this profiling pass**. A genuinely low-spec physical device
   (or Chrome's device-memory override via CDP, if that turns out to be spoofable — not
   confirmed) would be needed to actually exercise it.

## What this means for Phase 1+

The Signature Opening's cost profile (9 nodes, 14 edges, no custom shaders) is small enough that
performance was never really in question once real GPU rendering was confirmed. The Orbital
Atlas and Knowledge Graph will likely have more nodes/edges and more complex interaction (zoom
levels, search, force-directed layout) — this methodology (real-GPU-flagged Playwright + CDP
metrics + rAF frame timing) should be reused for those rather than re-derived, and the "low
quality tier is unverified" gap should be closed with either a real low-spec device or a
confirmed CDP hardware-override method before shipping anything performance-sensitive to it.
