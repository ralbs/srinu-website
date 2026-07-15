"use client";

import { TRANSITION_PHASE_LABEL, type TransitionPhase } from "@/experience/shared/transitionEngine";
import { waypoints } from "./destinations";

export interface TransitionEngineHUDProps {
  phase: TransitionPhase;
  velocity: number;
  peakVelocity: number;
  dockedId: string | null;
  /** The requested destination, populated for the whole transit — not just once arrived — so a
   *  coast phase reads as "heading to Gamma" rather than a bare, contextless phase label. */
  destinationId: string | null;
  distanceRemaining: number;
  timeRemaining: number;
}

const VELOCITY_BAR_WIDTH = 160;
const IN_TRANSIT_PHASES: TransitionPhase[] = ["transfer-burn", "coast", "approach", "capture"];

/**
 * Mission-planning telemetry — a live velocity readout is the point here (this prototype exists
 * to demonstrate momentum-governed motion, not just to look right), but real numbers, not a
 * decorative gauge: world units/second, sampled from the engine's own state.
 *
 * A coast phase can legitimately run a couple of seconds on a longer transfer — long enough that
 * a bare phase label leaves a visitor simply waiting on it. Range/ETA below turn that wait into
 * something readable: how far there is left and how long it'll take, not just that motion is
 * happening. Per the brief: "the transition should feel informative rather than merely animated."
 */
export function TransitionEngineHUD({
  phase,
  velocity,
  peakVelocity,
  dockedId,
  destinationId,
  distanceRemaining,
  timeRemaining,
}: TransitionEngineHUDProps) {
  const docked = dockedId ? waypoints.find((w) => w.id === dockedId) : null;
  const destination = destinationId ? waypoints.find((w) => w.id === destinationId) : null;
  const inTransit = IN_TRANSIT_PHASES.includes(phase);
  const velocityFraction = peakVelocity > 0 ? Math.min(velocity / peakVelocity, 1) : 0;

  return (
    <div className="pointer-events-none absolute inset-0 p-6">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="mono-label text-bronze-bright">{TRANSITION_PHASE_LABEL[phase]}</span>
          <span className="mono-label text-text-muted">
            {docked
              ? `Docked · ${docked.label}`
              : phase === "observation"
                ? "No transfer requested"
                : phase === "docked"
                  ? "Docked · Home"
                  : `→ ${destination ? destination.label : "Home"}`}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="mono-label text-text-muted">Click a waypoint &middot; request transfer</span>
          <span className="mono-label text-text-muted">Click empty space &middot; return to observation</span>
        </div>
      </div>

      <div className="absolute bottom-6 left-16 flex flex-col gap-1">
        {inTransit && (
          <>
            <span className="mono-label text-text-muted">Range &middot; {distanceRemaining.toFixed(2)} u</span>
            <span className="mono-label text-text-muted">ETA &middot; {timeRemaining.toFixed(1)}s</span>
          </>
        )}
        <span className="mono-label text-text-muted">Velocity &middot; {velocity.toFixed(2)} u/s</span>
        <div className="border border-border-strong" style={{ width: VELOCITY_BAR_WIDTH, height: 4 }}>
          {/* transform: scaleX() is GPU-compositable — animating `width` instead forces a
              synchronous layout reflow on every update, real cost at a 12Hz telemetry rate. */}
          <div
            className="h-full w-full origin-left bg-slate-bright transition-transform duration-100"
            style={{ transform: `scaleX(${velocityFraction})` }}
          />
        </div>
      </div>

      <div className="absolute bottom-6 right-6">
        <span className="mono-label text-text-muted">Prototype &middot; not integrated</span>
      </div>
    </div>
  );
}
