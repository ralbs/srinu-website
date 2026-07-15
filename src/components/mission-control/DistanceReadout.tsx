import { cn } from "@/lib/utils";

export interface DistanceReadoutProps {
  label: string;
  value: number;
  unit: string;
  precision?: number;
  className?: string;
}

/**
 * A live numeric readout — "Range · 12.34 AU", "ETA · 3.4s", "Velocity · 2.11 u/s" — the pattern
 * every telemetry line in the Atlas/Transition Engine HUDs already followed by hand. Deliberately
 * NOT an `aria-live` region: these values update at polling rate (~12Hz) while a transfer is in
 * progress, and announcing a new number ten-odd times a second would be actively hostile to a
 * screen reader user, not informative. The current value is still real, readable text — just not
 * force-announced on every tick, the same restraint `docs/DESIGN_SYSTEM.md` already asks of
 * motion generally.
 */
export function DistanceReadout({ label, value, unit, precision = 2, className }: DistanceReadoutProps) {
  return (
    <span className={cn("mono-label text-text-muted", className)}>
      {label}
      <span aria-hidden="true"> &middot; </span>
      <span className="mono-data">
        {value.toFixed(precision)} {unit}
      </span>
    </span>
  );
}
