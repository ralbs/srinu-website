import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StatusLineProps {
  primary: ReactNode;
  /** Usually a string, but accepts a composed primitive (`CoordinateLabel`, `TrajectoryIndicator`)
   *  when a status line's second row needs more than plain text — the `role="status"` region
   *  still wraps both rows as one announcement either way. */
  secondary?: ReactNode;
  /** Announce primary changes to assistive tech — on by default, since a primary line's value
   *  only changes at meaningful state transitions (a docked/phase change), never per-frame, so a
   *  live region here can't spam. Turn off for a StatusLine that updates for other reasons. */
  live?: boolean;
  className?: string;
}

/**
 * The two-line corner readout every HUD in this codebase already converged on independently
 * (Atlas/Knowledge Graph/Transition Engine all render a bronze primary line over a muted
 * secondary line in their top-left corner) — formalized here so it's one component, not four
 * near-identical `<div className="flex flex-col gap-1">` blocks.
 */
export function StatusLine({ primary, secondary, live = true, className }: StatusLineProps) {
  return (
    <div
      className={cn("flex flex-col gap-1", className)}
      role={live ? "status" : undefined}
      aria-live={live ? "polite" : undefined}
    >
      <span className="mono-label text-bronze-bright">{primary}</span>
      {secondary && <span className="mono-label text-text-muted">{secondary}</span>}
    </div>
  );
}
