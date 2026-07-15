"use client";

import { memo } from "react";
import { waypoints, type Waypoint } from "./destinations";

export interface TransitionEngineIndexProps {
  dockedId: string | null;
  onSelectWaypoint: (waypoint: Waypoint) => void;
}

/**
 * Real, tabbable keyboard path to every waypoint — same precedent as the Knowledge Graph's
 * GraphIndex (Phase 2). A keyboard user can request every transition this prototype offers
 * without touching the canvas at all.
 */
export const TransitionEngineIndex = memo(function TransitionEngineIndex({
  dockedId,
  onSelectWaypoint,
}: TransitionEngineIndexProps) {
  return (
    <nav aria-label="Transition Engine waypoints" className="pointer-events-auto absolute left-6 top-24 flex flex-col gap-0.5">
      {waypoints.map((wp) => (
        <button
          key={wp.id}
          type="button"
          onClick={() => onSelectWaypoint(wp)}
          className={`mono-label px-2 py-1 text-left transition-colors duration-150 hover:text-text focus-visible:outline focus-visible:outline-1 focus-visible:outline-slate-bright ${
            dockedId === wp.id ? "text-bronze-bright" : "text-text-muted"
          }`}
        >
          {wp.label}
        </button>
      ))}
    </nav>
  );
});
