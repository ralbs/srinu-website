"use client";

import { TRANSITION_PHASE_LABEL, type TransitionPhase } from "@/experience/shared/transitionEngine";
import { clampToViewport } from "@/experience/shared/spatialAttachment";
import {
  StatusLine,
  CoordinateLabel,
  TrajectoryIndicator,
  DistanceReadout,
  TelemetryGroup,
  ReferenceGrid,
  MissionBadge,
} from "@/components/mission-control";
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
  /** The current destination marker's (or, idle, the origin's) live projected screen position —
   *  see TransitionEngineExperience's screenPositionRef. `null` positions the telemetry block at
   *  a fixed fallback instead of floating in the void. */
  screenPosition: { x: number; y: number } | null;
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
 *
 * `pt-20` (not the site's usual `p-6`): this route's canvas wrapper is `fixed inset-0` (see
 * transition-engine-prototype/page.tsx), spanning the full viewport including the space the
 * sticky 53px-tall site header occupies — see AtlasHUD.tsx for the full account of this.
 */
export function TransitionEngineHUD({
  phase,
  velocity,
  peakVelocity,
  dockedId,
  destinationId,
  distanceRemaining,
  timeRemaining,
  screenPosition,
}: TransitionEngineHUDProps) {
  const docked = dockedId ? waypoints.find((w) => w.id === dockedId) : null;
  const destination = destinationId ? waypoints.find((w) => w.id === destinationId) : null;
  const inTransit = IN_TRANSIT_PHASES.includes(phase);
  const velocityFraction = peakVelocity > 0 ? Math.min(velocity / peakVelocity, 1) : 0;

  return (
    <div className="pointer-events-none absolute inset-0 px-6 pb-6 pt-20">
      <div className="flex items-start justify-between">
        <StatusLine
          primary={TRANSITION_PHASE_LABEL[phase]}
          secondary={
            docked ? (
              <CoordinateLabel label="Docked" value={docked.label} />
            ) : phase === "observation" ? (
              <CoordinateLabel label="No transfer requested" />
            ) : phase === "docked" ? (
              <CoordinateLabel label="Docked" value="Home" />
            ) : (
              <TrajectoryIndicator label={destination ? destination.label : "Home"} inTransit />
            )
          }
        />
        {/* Desktop-mouse-specific instructions — hidden below lg (not md, where the waypoint
            index reappears): tablet gets reduced detail (state + index, no hint prose), only
            desktop gets the full language. */}
        <TelemetryGroup align="end" className="hidden lg:flex">
          <CoordinateLabel label="Click a waypoint" value="request transfer" />
          <CoordinateLabel label="Click empty space" value="return to observation" />
        </TelemetryGroup>
      </div>

      {/* Silence as a design tool (Phase 4 refinement brief): at rest, velocity is always exactly
          zero and range/ETA don't exist yet — a bare "0.00 u/s" readout communicates nothing, so
          this entire block simply isn't there until a transfer is actually under way. Spatially
          attached to the destination marker (or the origin while idle-but-in-transit, i.e.
          heading home) rather than a fixed corner, so the telemetry reads as belonging to the
          trajectory it describes. */}
      {inTransit && (
        <TelemetryGroup
          className="pointer-events-none absolute transition-all duration-150 ease-out"
          style={
            screenPosition
              ? clampToViewport(screenPosition.x, screenPosition.y, { panelWidth: 220, panelHeight: 190 })
              : { left: 64, top: 480 }
          }
        >
          <DistanceReadout label="Range" value={distanceRemaining} unit="u" />
          <DistanceReadout label="ETA" value={timeRemaining} unit="s" precision={1} />
          <DistanceReadout label="Velocity" value={velocity} unit="u/s" />
          <div className="border border-border-strong" style={{ width: VELOCITY_BAR_WIDTH, height: 4 }}>
            {/* transform: scaleX() is GPU-compositable — animating `width` instead forces a
                synchronous layout reflow on every update, real cost at a 12Hz telemetry rate. */}
            <div
              className="h-full w-full origin-left bg-slate-bright transition-transform duration-100"
              style={{ transform: `scaleX(${velocityFraction})` }}
            />
          </div>
          <ReferenceGrid ticks={5} width={VELOCITY_BAR_WIDTH} />
        </TelemetryGroup>
      )}

      {/* Hidden below sm: at narrow widths this can collide with the Range/ETA/velocity block,
          which is the more essential of the two — a meta/reviewer note yields first. */}
      <div className="absolute bottom-6 right-6 hidden sm:block">
        <MissionBadge>Prototype &middot; not integrated</MissionBadge>
      </div>
    </div>
  );
}
