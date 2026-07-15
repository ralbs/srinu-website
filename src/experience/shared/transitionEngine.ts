import * as THREE from "three";

/**
 * The shared Transition Engine — one physically-modeled camera transit, requested by any
 * experience (Opening, Atlas, Knowledge Graph, future Research pages), performed identically by
 * this engine. Not a page transition, not a canned camera animation: every request is simulated
 * as a real orbital transfer with six phases, each with distinct, physically-motivated motion
 * characteristics — see docs/MOTION.md's Transition Engine section for the full brief this
 * implements.
 *
 * The core departure from every other camera-move in this codebase (Atlas/Opening/Knowledge
 * Graph all use `position += (target - position) * smoothing`, an exponential-decay ease): this
 * engine does not ease toward a target. It computes a trapezoidal velocity profile — constant
 * acceleration, a constant cruise velocity if the distance allows it, constant deceleration —
 * from the real distance being covered, the same closed-form kinematics used for trapezoidal
 * motion planning in robotics. Position is evaluated directly from that profile's distance-
 * covered function, not approached asymptotically. A short transit never reaches cruise velocity
 * at all (a triangular profile) — an honest, physical consequence of real kinematics, not a
 * special case to work around.
 *
 * Duration itself is adaptive, sub-linear in distance, and capped — see `computeAdaptiveProfile`.
 * A fixed cruise velocity (this engine's original Phase 3 shape) makes the cruise segment grow
 * *linearly* with distance once a transfer is long enough to reach it, which is fine for short
 * demo distances but reads as genuinely slow, uncomfortably unbounded travel for a real
 * experience's longer jumps (found adopting this into the Orbital Atlas). Duration is instead the
 * primary quantity — targeted directly as a sub-linear (√distance) function of distance, capped
 * at a hard maximum — and the cruise velocity needed to hit that target exactly is solved for per
 * transfer, still under real, continuous, momentum-like kinematics throughout.
 */

export type TransitionPhase =
  | "observation"
  | "transfer-burn"
  | "coast"
  | "approach"
  | "capture"
  | "docked";

export const TRANSITION_PHASE_LABEL: Record<TransitionPhase, string> = {
  observation: "Observation",
  "transfer-burn": "Transfer Burn",
  coast: "Coast",
  approach: "Approach",
  capture: "Capture",
  docked: "Docked",
};

/**
 * Discrete lifecycle moments, distinct from the continuous `position`/`velocity`/`phase` fields
 * a scene reads every frame. The engine owns motion; other systems (HUD, telemetry, procedural
 * illustrations, future experiences) subscribe to these rather than each re-deriving "did the
 * phase just change" by polling and diffing — that's exactly the transition-specific logic this
 * is meant to keep out of every consumer. `transitionStart` fires once per `requestTransition`
 * call; the rest fire once each, the first time their phase is entered during that transition.
 * A transition that never reaches cruise velocity (a triangular profile — see
 * `computeTrapezoidalProfile`) never fires `coast`, honestly, because that phase never happens.
 */
export type TransitionEventType =
  | "transitionStart"
  | "burnComplete"
  | "coast"
  | "approach"
  | "capture"
  | "docked";

export type TransitionEventListener = (state: TransitionState) => void;

/** World units/second² — the standard thrust ceiling nearly every transfer uses; not tuned per
 *  experience or per request. Only a distance long enough that even a zero-cruise burn/decel at
 *  this ceiling would exceed `MAX_DURATION` gets a per-transfer boost above it (Case 3 in
 *  `computeAdaptiveProfile`) — the one deliberate exception to "one shared physical character". */
const MAX_ACCELERATION = 2.2;

/**
 * Target duration = clamp(DURATION_SCALE * √distance, MIN_DURATION, MAX_DURATION) — sub-linear
 * (per the brief: "favor a sub-linear scaling model... rather than linear distance scaling"), so
 * a transfer several times farther than another takes only a little longer, not proportionally
 * longer. `DURATION_SCALE` is calibrated so the standalone demo's own farthest waypoint (Gamma,
 * ~9.9 units) lands within ~1% of its original, already-reviewed ~4.4s duration — this model
 * changes the *shape* of how duration grows with distance, not the felt pace of transfers that
 * were already reviewed and approved.
 */
const DURATION_SCALE = 1.4;
const MIN_DURATION = 0.4;
const MAX_DURATION = 4.6;

/** The last fraction of the deceleration segment is "Capture" (final alignment) rather than
 *  "Approach" (bulk deceleration) — a phase-naming convention layered on the real kinematics,
 *  not itself a physical quantity. */
const CAPTURE_FRACTION_OF_DECEL = 0.3;

export interface TransitionRequest {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

/**
 * Plain mutable object, not React state — read and advanced every frame inside useFrame, same
 * pattern as every other experience's state object in this codebase. `position`/`lookAt`/`fov`
 * are the live camera values a scene should apply directly; nothing else needs to interpret the
 * phase math.
 */
export interface TransitionState {
  phase: TransitionPhase;
  elapsed: number;
  duration: number;
  tBurn: number;
  tCoast: number;
  tDecel: number;
  distance: number;
  peakVelocity: number;
  /** Current speed, world units/second — exposed for HUD/telemetry display, not used internally. */
  velocity: number;

  startPosition: THREE.Vector3;
  startLookAt: THREE.Vector3;
  startFov: number;
  targetPosition: THREE.Vector3;
  targetLookAt: THREE.Vector3;
  targetFov: number;

  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;

  /** One `Set` per event type — plain data, not an event-target polyfill, so subscribing never
   *  needs a DOM or Node EventEmitter dependency. */
  listeners: Record<TransitionEventType, Set<TransitionEventListener>>;
}

function createListenerRegistry(): Record<TransitionEventType, Set<TransitionEventListener>> {
  return {
    transitionStart: new Set(),
    burnComplete: new Set(),
    coast: new Set(),
    approach: new Set(),
    capture: new Set(),
    docked: new Set(),
  };
}

/**
 * Subscribes to a lifecycle event, returning an unsubscribe function — the same shape as a React
 * `useEffect` cleanup, so a consumer typically does `useEffect(() => onTransitionEvent(state,
 * "docked", handler), [state])` and never has to manage a listener set by hand.
 */
export function onTransitionEvent(
  state: TransitionState,
  type: TransitionEventType,
  listener: TransitionEventListener,
): () => void {
  state.listeners[type].add(listener);
  return () => {
    state.listeners[type].delete(listener);
  };
}

function emit(state: TransitionState, type: TransitionEventType): void {
  state.listeners[type].forEach((listener) => listener(state));
}

export function createTransitionState(
  initialPosition: THREE.Vector3,
  initialLookAt: THREE.Vector3,
  initialFov: number,
): TransitionState {
  return {
    phase: "observation",
    elapsed: 0,
    duration: 0,
    tBurn: 0,
    tCoast: 0,
    tDecel: 0,
    distance: 0,
    peakVelocity: 0,
    velocity: 0,
    startPosition: initialPosition.clone(),
    startLookAt: initialLookAt.clone(),
    startFov: initialFov,
    targetPosition: initialPosition.clone(),
    targetLookAt: initialLookAt.clone(),
    targetFov: initialFov,
    position: initialPosition.clone(),
    lookAt: initialLookAt.clone(),
    fov: initialFov,
    listeners: createListenerRegistry(),
  };
}

interface TrapezoidalProfile {
  tBurn: number;
  tCoast: number;
  tDecel: number;
  duration: number;
  peakVelocity: number;
}

/** Pure triangular profile at a given acceleration: distance too short (or too fast a target) to
 *  ever reach a cruise plateau — accelerate for exactly half the profile, decelerate the other
 *  half. Peak velocity from v² = a·d (closed-form, not iterative). */
function triangularProfile(distance: number, accel: number): TrapezoidalProfile {
  const peakVelocity = Math.sqrt(accel * distance);
  const tBurn = peakVelocity / accel;
  return { tBurn, tCoast: 0, tDecel: tBurn, duration: tBurn * 2, peakVelocity };
}

/**
 * Solves for the profile that covers `distance` in the adaptive target duration, rather than
 * deriving duration as a byproduct of a fixed cruise velocity (see the module-level doc comment
 * for why). Three cases, continuous at every boundary — verified by direct computation, not
 * assumed:
 *
 * 1. **Extreme distance** — even a zero-cruise triangular burn at `MAX_ACCELERATION` would take
 *    longer than `MAX_DURATION`. The fixed acceleration ceiling itself would blow the cap, so
 *    this transfer alone gets exactly the acceleration needed to land a triangular profile at
 *    `MAX_DURATION` — "cap the maximum duration" as a hard guarantee, not a best effort, without
 *    changing how any shorter transfer feels (this is the only case where `MAX_ACCELERATION` is
 *    ever exceeded, and only by however much this specific distance requires).
 * 2. **Target unreachable without exceeding the standard ceiling** — the sub-linear target is
 *    shorter than the natural (fastest-possible, zero-cruise) triangular duration at
 *    `MAX_ACCELERATION`. Physically can't go faster without a harder burn, so the natural,
 *    shorter duration wins — this is the common case for short and medium distances, and is
 *    exactly this engine's original Phase 3 behavior in that range: "very short transfers should
 *    remain quick" was already true here, unchanged.
 * 3. **Target reachable at the standard ceiling** — solve `v² - (a·T)·v + a·D = 0` for the cruise
 *    velocity that lands exactly on the sub-linear target `T`, giving a real accelerate/cruise/
 *    decelerate trapezoid: sub-linearly longer for a longer distance, with a genuine coast
 *    segment — "preserving the feeling of travelling through a larger system" instead of a
 *    rushed blip, capped well before `MAX_DURATION` for anything in this engine's realistic
 *    distance range.
 */
function computeAdaptiveProfile(distance: number): TrapezoidalProfile {
  const target = THREE.MathUtils.clamp(DURATION_SCALE * Math.sqrt(distance), MIN_DURATION, MAX_DURATION);
  const naturalDuration = 2 * Math.sqrt(distance / MAX_ACCELERATION);

  if (naturalDuration > MAX_DURATION) {
    const accel = (4 * distance) / (MAX_DURATION * MAX_DURATION);
    return triangularProfile(distance, accel);
  }

  if (target <= naturalDuration) {
    return triangularProfile(distance, MAX_ACCELERATION);
  }

  const a = MAX_ACCELERATION;
  const discriminant = a * a * target * target - 4 * a * distance;
  const peakVelocity = (a * target - Math.sqrt(Math.max(discriminant, 0))) / 2;
  const tBurn = peakVelocity / a;
  const tCoast = target - 2 * tBurn;
  return { tBurn, tCoast, tDecel: tBurn, duration: target, peakVelocity };
}

/** Distance covered along the path at time `t` into the profile — the position-evaluation half
 *  of the same kinematics `computeTrapezoidalProfile` derived, not a separate approximation. */
function distanceCoveredAt(t: number, state: TransitionState): number {
  const { tBurn, tCoast, peakVelocity } = state;
  if (tBurn <= 0) return state.distance;

  const accel = peakVelocity / tBurn;
  const distAtBurnEnd = 0.5 * peakVelocity * tBurn;

  if (t <= tBurn) {
    return 0.5 * accel * t * t;
  }
  if (t <= tBurn + tCoast) {
    return distAtBurnEnd + peakVelocity * (t - tBurn);
  }
  const distAtCoastEnd = distAtBurnEnd + peakVelocity * tCoast;
  const tIntoDecel = Math.min(t - tBurn - tCoast, state.tDecel);
  const decelAccel = state.tDecel > 0 ? peakVelocity / state.tDecel : 0;
  return distAtCoastEnd + peakVelocity * tIntoDecel - 0.5 * decelAccel * tIntoDecel * tIntoDecel;
}

/** Instantaneous speed at time `t` — a linear ramp up, a flat cruise, a linear ramp down. This is
 *  what "governed by momentum" means concretely: velocity is continuous (no jumps) and its rate
 *  of change is constant within each segment, exactly like real accelerating/decelerating mass. */
function velocityAt(t: number, state: TransitionState): number {
  const { tBurn, tCoast, tDecel, peakVelocity } = state;
  if (tBurn <= 0) return 0;
  if (t <= tBurn) return (peakVelocity / tBurn) * t;
  if (t <= tBurn + tCoast) return peakVelocity;
  const tIntoDecel = Math.min(t - tBurn - tCoast, tDecel);
  if (tDecel <= 0) return 0;
  return peakVelocity * (1 - tIntoDecel / tDecel);
}

function phaseAt(t: number, state: TransitionState): TransitionPhase {
  const { tBurn, tCoast, tDecel, duration } = state;
  if (t >= duration) return "docked";
  if (t <= tBurn) return "transfer-burn";
  if (t <= tBurn + tCoast) return "coast";
  const decelStart = tBurn + tCoast;
  const captureStart = decelStart + tDecel * (1 - CAPTURE_FRACTION_OF_DECEL);
  return t < captureStart ? "approach" : "capture";
}

/**
 * Begins a new transition from the engine's current live position toward `request` — call this
 * once, on the interaction that asked for it (a click, a keyboard activation), never from inside
 * a frame loop. If the destination equals the current position, the engine settles directly into
 * "docked" without a zero-length transfer.
 */
export function requestTransition(state: TransitionState, request: TransitionRequest): void {
  state.startPosition.copy(state.position);
  state.startLookAt.copy(state.lookAt);
  state.startFov = state.fov;
  state.targetPosition.copy(request.position);
  state.targetLookAt.copy(request.lookAt);
  state.targetFov = request.fov;

  const distance = state.startPosition.distanceTo(state.targetPosition);
  state.distance = distance;
  state.elapsed = 0;

  emit(state, "transitionStart");

  if (distance < 0.001) {
    state.phase = "docked";
    state.duration = 0;
    state.tBurn = 0;
    state.tCoast = 0;
    state.tDecel = 0;
    state.peakVelocity = 0;
    state.velocity = 0;
    emit(state, "docked");
    return;
  }

  const profile = computeAdaptiveProfile(distance);
  state.tBurn = profile.tBurn;
  state.tCoast = profile.tCoast;
  state.tDecel = profile.tDecel;
  state.duration = profile.duration;
  state.peakVelocity = profile.peakVelocity;
  state.phase = "transfer-burn";
}

/** Fires the events implied by moving from `from` to `to` — `burnComplete` when leaving the burn
 *  segment (regardless of which phase follows), then the entry event for whichever phase was just
 *  reached. If a slow frame skips a phase entirely (e.g. straight from transfer-burn to capture),
 *  only the phase actually landed on fires — an honest simplification: what a consumer sees is the
 *  phase that's real *now*, not a replay of ones that were true for zero observed frames. */
function emitPhaseTransition(state: TransitionState, from: TransitionPhase, to: TransitionPhase): void {
  if (from === to) return;
  if (from === "transfer-burn") emit(state, "burnComplete");
  if (to === "coast" || to === "approach" || to === "capture" || to === "docked") {
    emit(state, to);
  }
}

/**
 * Advances the simulation by `deltaSeconds` — call every frame. Allocation-free: every field
 * written here is mutated in place on `state`'s existing Vector3 instances, never replaced (the
 * per-frame `Vector3` allocation the Atlas's Phase 1 review caught, and the Knowledge Graph's
 * Phase 2 review caught in a different form, is exactly the class of bug this is written to
 * avoid from the start). Under reduced motion, a transition resolves on the first step instead of
 * simulating — the destination is reached, just without the physical motion in between.
 */
export function stepTransition(state: TransitionState, deltaSeconds: number, reduced = false): void {
  if (state.phase === "observation" || state.phase === "docked") return;

  if (reduced) {
    // Reduced motion skips straight to the destination — a visitor who asked for this never
    // experiences transfer-burn/coast/approach/capture, so only "docked" fires, honestly.
    state.position.copy(state.targetPosition);
    state.lookAt.copy(state.targetLookAt);
    state.fov = state.targetFov;
    state.velocity = 0;
    state.phase = "docked";
    state.elapsed = state.duration;
    emit(state, "docked");
    return;
  }

  const previousPhase = state.phase;
  state.elapsed += deltaSeconds;
  const t = Math.min(state.elapsed, state.duration);
  const s = state.distance > 0 ? THREE.MathUtils.clamp(distanceCoveredAt(t, state) / state.distance, 0, 1) : 1;

  state.position.lerpVectors(state.startPosition, state.targetPosition, s);
  state.lookAt.lerpVectors(state.startLookAt, state.targetLookAt, s);
  state.fov = THREE.MathUtils.lerp(state.startFov, state.targetFov, s);
  state.velocity = velocityAt(t, state);
  state.phase = phaseAt(t, state);

  emitPhaseTransition(state, previousPhase, state.phase);
}

/** Releases the engine back to "observation" without a transition — for a scene that wants to
 *  resume its own ambient idle behavior after docking (the engine only owns motion during an
 *  active transit; "observation" is the signal that it's safe to apply ambient drift again). */
export function releaseToObservation(state: TransitionState): void {
  state.phase = "observation";
  state.velocity = 0;
}
