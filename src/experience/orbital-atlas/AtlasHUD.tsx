"use client";

import Link from "next/link";
import { sectionBodies } from "./atlasData";

export interface AtlasHUDProps {
  /** The transition phase's label while a maneuver is in progress, otherwise the settled rest
   *  tier's label — resolved by the caller (AtlasPrototype's AtlasTelemetry), since only it polls
   *  both the Atlas state and the Transition Engine's state. */
  displayLabel: string;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  showExploreLink: boolean;
}

/**
 * Mission-planning overlay, not a dashboard — coordinate labels and plain-language hints only,
 * no gauges or dense telemetry walls. See docs/MOTION.md's Mission Control HUD notes.
 */
export function AtlasHUD({ displayLabel, selectedBodyId, hoveredBodyId, showExploreLink }: AtlasHUDProps) {
  const selected = sectionBodies.find((b) => b.id === selectedBodyId);
  const hovered = sectionBodies.find((b) => b.id === hoveredBodyId);

  return (
    <div className="pointer-events-none absolute inset-0 p-6">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="mono-label text-bronze-bright">{displayLabel}</span>
          {selected ? (
            <span className="mono-label text-text-muted">Destination &middot; {selected.label}</span>
          ) : hovered ? (
            <span className="mono-label text-text-muted">Nearby &middot; {hovered.label}</span>
          ) : (
            <span className="mono-label text-text-muted">No destination selected</span>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="mono-label text-text-muted">Scroll &middot; adjust altitude</span>
          <span className="mono-label text-text-muted">Click a body &middot; begin transfer</span>
          <span className="mono-label text-text-muted">Click empty space &middot; return to observation</span>
        </div>
      </div>

      {selected && (
        <div className="absolute bottom-6 left-6 flex flex-col gap-1">
          <span className="mono-label text-text-muted">
            Reference affinity &middot; {(selected.referenceStrength * 100).toFixed(0)}%
          </span>
          <span className="mono-label text-text-muted">
            Orbital radius &middot; {selected.radiusAU.toFixed(2)} AU
          </span>
          {showExploreLink && (
            <Link
              href={`/knowledge-graph-prototype?cluster=${selected.id}`}
              className="mono-label pointer-events-auto mt-1 text-bronze-bright transition-colors duration-150 hover:text-text"
            >
              Explore related ideas &rarr;
            </Link>
          )}
        </div>
      )}

      <div className="absolute bottom-6 right-6">
        <span className="mono-label text-text-muted">Prototype &middot; not integrated</span>
      </div>
    </div>
  );
}
