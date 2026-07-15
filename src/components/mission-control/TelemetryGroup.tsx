import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TelemetryGroupProps {
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
  /** Passed through untouched — lets a spatially-attached consumer (see
   *  `experience/shared/spatialAttachment.ts`) position this group via inline `left`/`top`
   *  without needing its own wrapper element. */
  style?: CSSProperties;
}

/**
 * The vertical stack every HUD corner already used — a `flex flex-col gap-1` wrapper around a
 * handful of `CoordinateLabel`/`DistanceReadout`/`StatusLine` lines. A layout primitive, not a
 * visual one: no border, no background, nothing to communicate on its own — it exists so every
 * experience gets the same spacing rhythm between telemetry lines instead of each hand-tuning
 * `gap-1` vs `gap-1.5` independently.
 */
export function TelemetryGroup({ children, align = "start", className, style }: TelemetryGroupProps) {
  return (
    <div style={style} className={cn("flex flex-col gap-1", align === "end" && "items-end text-right", className)}>
      {children}
    </div>
  );
}
