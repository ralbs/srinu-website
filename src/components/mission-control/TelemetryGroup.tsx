import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TelemetryGroupProps {
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}

/**
 * The vertical stack every HUD corner already used — a `flex flex-col gap-1` wrapper around a
 * handful of `CoordinateLabel`/`DistanceReadout`/`StatusLine` lines. A layout primitive, not a
 * visual one: no border, no background, nothing to communicate on its own — it exists so every
 * experience gets the same spacing rhythm between telemetry lines instead of each hand-tuning
 * `gap-1` vs `gap-1.5` independently.
 */
export function TelemetryGroup({ children, align = "start", className }: TelemetryGroupProps) {
  return (
    <div className={cn("flex flex-col gap-1", align === "end" && "items-end text-right", className)}>
      {children}
    </div>
  );
}
