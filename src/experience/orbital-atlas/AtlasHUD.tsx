"use client";

import Link from "next/link";
import { missionSectionFor } from "@/experience/shared/missionTaxonomy";
import { clampToViewport } from "@/experience/shared/spatialAttachment";
import {
  StatusLine,
  CoordinateLabel,
  TrajectoryIndicator,
  DistanceReadout,
  TelemetryGroup,
  MissionBadge,
} from "@/components/mission-control";
import { sectionBodies } from "./atlasData";

export interface AtlasHUDProps {
  /** The transition phase's label while a maneuver is in progress, otherwise the settled rest
   *  tier's label — resolved by the caller (AtlasPrototype's AtlasTelemetry), since only it polls
   *  both the Atlas state and the Transition Engine's state. Rendered through
   *  `TrajectoryIndicator`, which supplies the in-transit-vs-settled disambiguation. */
  label: string;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  showExploreLink: boolean;
  /** True for the whole active maneuver, not just coast — but coast is where it matters most: a
   *  longer cruise (adaptive duration can now give one real seconds of it) should read as "this
   *  far left, this much longer" rather than a bare phase label with nothing to watch. */
  inTransit: boolean;
  distanceRemaining: number;
  timeRemaining: number;
  /** The selected body's (or, mid-return-to-observation, the origin's) live projected screen
   *  position — see AtlasState.screenPosition. `null` positions the detail panel at a fixed
   *  fallback instead of floating in the void. */
  screenPosition: { x: number; y: number } | null;
}

/**
 * Mission-planning overlay, not a dashboard — coordinate labels and plain-language hints only,
 * no gauges or dense telemetry walls. Built entirely from `src/components/mission-control/`
 * primitives, the same language the Transition Engine and Knowledge Graph HUDs use.
 *
 * `pt-20` (not the site's usual `p-6`): this route's canvas wrapper is `fixed inset-0` (see
 * atlas-prototype/page.tsx), which spans the full viewport including the space the sticky
 * 53px-tall site header occupies — this HUD's top-row content lives in the same coordinate
 * space, so it needs its own clearance or it renders partially behind the header. Found by
 * actually looking at a screenshot, not by inspecting the DOM tree.
 */
export function AtlasHUD({
  label,
  selectedBodyId,
  hoveredBodyId,
  showExploreLink,
  inTransit,
  distanceRemaining,
  timeRemaining,
  screenPosition,
}: AtlasHUDProps) {
  const selected = sectionBodies.find((b) => b.id === selectedBodyId);
  const hovered = sectionBodies.find((b) => b.id === hoveredBodyId);
  const selectedSection = selected ? missionSectionFor(selected.id) : undefined;

  return (
    <div className="pointer-events-none absolute inset-0 px-6 pb-6 pt-20">
      <div className="flex items-start justify-between">
        <StatusLine
          primary={<TrajectoryIndicator label={label} inTransit={inTransit} tone="accent" />}
          secondary={
            selected ? (
              <CoordinateLabel label="Destination" value={selected.label} />
            ) : hovered ? (
              <CoordinateLabel label="Nearby" value={hovered.label} />
            ) : (
              <CoordinateLabel label="No destination selected" />
            )
          }
        />
        {/* Desktop-mouse-specific instructions ("scroll", "click empty space") — hidden below lg
            (not md, where the waypoint/node index reappears), not just visually reduced: per the
            brief's three tiers, tablet gets reduced detail (state + index, no hint prose), only
            desktop gets the full language. These hints also describe affordances a touch visitor
            doesn't have anyway. */}
        <TelemetryGroup align="end" className="hidden lg:flex">
          <CoordinateLabel label="Scroll" value="adjust altitude" />
          <CoordinateLabel label="Click a body" value="begin transfer" />
          <CoordinateLabel label="Click empty space" value="return to observation" />
        </TelemetryGroup>
      </div>

      {(selected || inTransit) && (
        <TelemetryGroup
          className="pointer-events-none absolute transition-all duration-150 ease-out"
          style={
            screenPosition
              ? clampToViewport(screenPosition.x, screenPosition.y, { panelWidth: 320, panelHeight: 260 })
              : { left: 24, top: 480 }
          }
        >
          {selected && (
            <>
              {selectedSection && <CoordinateLabel label={selectedSection.code} value={selectedSection.label} tone="accent" />}
              <CoordinateLabel label="Reference affinity" value={`${(selected.referenceStrength * 100).toFixed(0)}%`} />
              <DistanceReadout label="Orbital radius" value={selected.radiusAU} unit="AU" />
            </>
          )}
          {/* A coast phase can now run a couple of real seconds on a longer transfer — this turns
              that wait into something readable (how far, how long) rather than a bare label with
              nothing to watch. Shown for the whole maneuver, including the selection-less return
              to observation, not just while a body's own stats are also on screen. */}
          {inTransit && (
            <>
              <DistanceReadout label="Range" value={distanceRemaining} unit="AU" />
              <DistanceReadout label="ETA" value={timeRemaining} unit="s" precision={1} />
            </>
          )}
          {showExploreLink && selected && (
            <Link
              href={`/knowledge-graph-prototype?cluster=${selected.id}`}
              className="mono-label pointer-events-auto mt-1 text-bronze-bright transition-colors duration-150 hover:text-text"
            >
              Explore related ideas &rarr;
            </Link>
          )}
        </TelemetryGroup>
      )}

      {/* Hidden below sm: at narrow widths this can collide with the Range/ETA block, which is
          the more essential of the two — a meta/reviewer note yields first. */}
      <div className="absolute bottom-6 right-6 hidden sm:block">
        <MissionBadge>Prototype &middot; not integrated</MissionBadge>
      </div>
    </div>
  );
}
