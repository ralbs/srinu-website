# Transition Engine — Experience Layer Phase 3

**Adopted, not yet everywhere.** Standalone preview at `/transition-engine-prototype` (not linked
from any nav) remains the demo of the engine on its own. The Orbital Atlas
(`src/experience/orbital-atlas/`) is the first real consumer — every rest-tier maneuver there is
a genuine `requestTransition` call, per the brief: "Adopt the engine into the Atlas first. Treat
the Atlas as the proving ground." Not yet consumed by the Opening or Knowledge Graph.

## What this is, precisely

Not a page transition, not a camera animation, not a route change. Every other camera-move in
this codebase (Atlas/Opening/Knowledge Graph) uses an exponential-decay ease:
`position += (target - position) * smoothing` — a common, cheap technique, but not physically a
velocity/acceleration curve (it has no real inertia; "velocity" is just proportional to the
remaining distance). The Transition Engine (`src/experience/shared/transitionEngine.ts`) instead
computes a real **trapezoidal velocity profile** — constant maximum acceleration, a constant
cruise speed if the distance allows it, constant maximum deceleration — from the actual distance
of each request, using closed-form kinematics (`v² = 2·a·d`, `d = ½·a·t²`), the same math used for
trapezoidal motion planning in robotics. Position is evaluated directly from that profile's
distance-covered function at each timestep, never approached asymptotically.

Verified by direct computation before writing any rendering code: for a range of distances (8,
2, 0.1 world units), the profile is monotonic, symmetric, and lands exactly on the target
distance at `t = duration` — not approximately, to six decimal places.

## Six phases, one engine

`observation → transfer-burn → coast → approach → capture → docked`

- **Observation**: idle. The engine holds position; the calling experience is free to apply its
  own ambient drift on top (`releaseToObservation()` signals this).
- **Transfer Burn**: the acceleration segment of the trapezoidal profile — velocity ramps
  linearly from 0.
- **Coast**: the cruise segment, constant velocity, zero acceleration — literally
  "smooth, quiet travel" because acceleration is zero here, not because it's been eased to look
  that way. Short transfers never reach cruise velocity at all (a triangular profile) — an honest
  consequence of real distance, not a special case.
- **Approach**: the first ~70% of the deceleration segment.
- **Capture**: the final ~30% — by construction, position and look-at both reach the destination
  exactly as this phase ends, so "the camera aligns naturally with destination" falls out of the
  same interpolation as the rest of the transit, not a separate rotation-settle mechanism bolted
  onto the end.
- **Docked**: velocity is exactly zero, motion fully settled, holds until the next request.

## Adaptive duration — sub-linear, capped, not a fixed cruise speed

The engine's original shape (fixed `MAX_ACCELERATION`, fixed `MAX_VELOCITY`) let duration fall out
as a byproduct: fine for this prototype's own waypoints (up to ~9.9 units), but once the Atlas
adopted the engine, its longest real jump (~14–18 units, observation's far framing to a distant
body) took 5–5.5 seconds — the cruise segment grows *linearly* with distance once a transfer is
long enough to reach it, unbounded. Per the refinement brief: "favor a sub-linear scaling model...
rather than linear distance scaling," and "cap the maximum duration to avoid unnecessary waiting."

`computeAdaptiveProfile` inverts the derivation: duration is now the primary quantity, targeted
directly as `clamp(DURATION_SCALE · √distance, MIN_DURATION, MAX_DURATION)`, and the cruise
velocity needed to hit that target exactly is solved for (`v² - (a·T)·v + a·D = 0`, closed-form)
rather than assumed fixed. Three cases, continuous at every boundary (verified by direct
computation, not assumed continuous):

1. **Short/medium distances** — the sub-linear target is shorter than what's physically possible
   without exceeding the standard acceleration ceiling. The natural, faster triangular duration
   wins instead — this is exactly the engine's original Phase 3 behavior in this range, unchanged:
   "do not globally shorten transition durations" holds because nothing here changed.
2. **Longer distances** — the target is reachable at the standard ceiling with real cruise time to
   spare: a genuine accelerate/cruise/decelerate trapezoid, sub-linearly longer for a longer
   distance, preserving "the feeling of travelling through a larger system" via an actual coast
   phase rather than a rushed blip.
3. **Extreme distances** — even a zero-cruise burn/decel at the standard ceiling would exceed
   `MAX_DURATION`. This one transfer alone gets exactly the acceleration needed to land a
   triangular profile at the cap — a hard guarantee, not a best effort, and the only case where
   `MAX_ACCELERATION` is ever exceeded, only by however much that specific distance requires.

`DURATION_SCALE` is calibrated so the demo's own farthest waypoint (Gamma, ~9.9 units) lands
within ~1% of its original, already-reviewed ~4.4s duration — verified directly: 4.405s computed
vs. 4.42s originally measured. The Atlas's ~18-unit worst case (Collaborate, from far observation)
now caps at `MAX_DURATION` (4.6s) instead of running past 5.5s. Verified across five distances
(0.1, 1.5, 9.9, 14, 40 world units) plus the zero-distance case: exact arrival (`<1e-16` error) at
every distance, no velocity discontinuities, and all six lifecycle events fire in the correct
order for both the triangular and real-cruise cases.

## Camera discipline

Position and look-at interpolate along the *same* physically-derived fraction of the profile, in
lockstep — no independent rotation logic, no banking, no arc. Per the brief ("avoid cinematic
tricks... avoid dramatic swoops... avoid unnecessary rotations"), the path between two points is a
straight line; what makes it not feel like a generic tween is that the *speed along that line* is
real kinematics, not a canned easing curve.

## Reusability — the actual API

```ts
const state = createTransitionState(initialPosition, initialLookAt, initialFov);
// every frame:
stepTransition(state, deltaSeconds, reducedMotion);
camera.position.copy(state.position);
camera.lookAt(state.lookAt);
// on request:
requestTransition(state, { position, lookAt, fov });
```

One shared module, framework-agnostic aside from `THREE.Vector3`. Any experience calls
`requestTransition` on its own `TransitionState` and steps it in its own `useFrame` — this
prototype is the first consumer, not a special case; the Atlas, Knowledge Graph, and future
Research pages are meant to replace their own bespoke camera-easing code with exactly this same
call, once this design is approved.

## Lifecycle events — the engine owns motion, other systems subscribe

`stepTransition`/`requestTransition` are the only functions that read or write motion state.
Everything that wants to *react* to a transition — HUD phase labels, telemetry, a procedural
illustration that should pulse on capture, a future experience that wants to know when a docking
completes — subscribes to a discrete event instead of re-deriving "did the phase just change" by
polling `state.phase` and diffing it themselves:

```ts
const unsubscribe = onTransitionEvent(state, "docked", (state) => {
  // react to arrival — state is the live TransitionState, read-only by convention
});
// later, e.g. in a useEffect cleanup:
unsubscribe();
```

Six event types, one per lifecycle moment: `transitionStart`, `burnComplete`, `coast`,
`approach`, `capture`, `docked`. `transitionStart` fires once per `requestTransition` call; each
of the rest fires once, the first time its phase is entered during that transition —
`emitPhaseTransition` in the engine module is a five-line diff against the previous phase, not a
parallel state machine. A triangular profile (see above) never fires `coast`, because it never
happens — verified directly: a 30-unit transfer fires `transitionStart, burnComplete, coast,
approach, capture, docked`; a 0.5-unit transfer fires `transitionStart, burnComplete, approach,
capture, docked`, with `coast` correctly absent. Reduced motion fires only `transitionStart,
docked` — every intermediate phase is skipped along with the motion itself, honestly, since a
reduced-motion visitor never experiences them. A zero-distance request (destination equals
current position) fires `transitionStart, docked` synchronously, without a frame of transit.

## Informative coast — telemetry, not idling

A longer transfer can now run a couple of real seconds of coast (see adaptive duration above) —
long enough that a bare phase label leaves a visitor simply waiting on an animation. Per the
brief: "use the available time to communicate context rather than leaving the visitor idle...
the transition should feel informative rather than merely animated." Both `TransitionEngineHUD`
(the standalone demo) and Atlas's `AtlasHUD` now show, for the whole active maneuver (not gated
to coast specifically — velocity is just most worth watching where it's constant):

- **Destination preview** — which waypoint/body was requested, shown from the moment
  `requestTransition` is called, not just once `docked` fires.
- **Range** — `state.position.distanceTo(state.targetPosition)`, live distance remaining.
- **ETA** — `state.duration - state.elapsed`, live time remaining.

None of this needed new engine API: `position`, `targetPosition`, `duration`, and `elapsed` were
already public fields on `TransitionState`, polled the same ~12Hz way the phase/velocity readout
already was. Verified end to end (Playwright driving the real running pages): Range/ETA count
down monotonically to zero, the destination label persists throughout, and both disappear
correctly once settled — confirmed in both the standalone demo (Gamma) and Atlas (an
observation → approach transfer).

## Performance — a real React/R3F limitation found and fixed, not just tuning

Every allocation lesson from the Atlas's Phase 1 review and the Knowledge Graph's Phase 2 review
was applied *before* profiling this time: `stepTransition` mutates existing `Vector3` instances
in place, colors are pre-parsed, GPU-compositable `transform` is used instead of layout-thrashing
`width` transitions. None of that was the actual problem. Desktop still profiled at ~28–38fps for
four small spheres — badly wrong for a scene this simple, and a real clue once idle-only (no
transition ever requested) profiled at a locked 60fps on the identical scene: something about an
*active* transition specifically, not the scene's baseline cost.

Root-caused with a custom `React.memo` comparator: it correctly reported **zero prop
differences** on every check, and React re-rendered the memoized Scene component anyway, dozens
of times a second, for the full duration of any transition — confirmed, not guessed, that `memo`
alone does not reliably stop a re-render from propagating into a React Three Fiber `<Canvas>`
subtree in this React 19 / R3F v9 setup. The fix was structural: `TransitionEngineExperience`
holds no state of its own now. It renders the Canvas (`CanvasHost`) and the polling-driven
telemetry (`TelemetryDisplay`) as *siblings*, both children of a parent that never re-renders at
telemetry rate — with no re-rendering ancestor for the Canvas subtree to inherit from, the
re-renders stopped completely (confirmed by counting actual render invocations: dozens/second →
zero during a transition).

Result: desktop now holds a genuinely locked 60fps (16.66ms avg, 27.2ms worst frame, ~15% CPU) —
real headroom, not just an improved average. Mobile-throttled improved from an unusable ~10–13fps
with multi-second stalls to ~35fps average; one smaller spike remains, isolated to the first
~300ms of a transition (consistent with one-time cold-start cost under throttle, not a sustained
problem) and disclosed rather than chased further this pass. Full numbers and the debugging
account in `docs/PERFORMANCE.md`.
