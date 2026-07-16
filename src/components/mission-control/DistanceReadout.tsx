import { CoordinateLabel } from "./CoordinateLabel";

export interface DistanceReadoutProps {
  label: string;
  value: number;
  unit: string;
  precision?: number;
  className?: string;
}

/**
 * A live numeric readout — "Range · 12.34 AU", "ETA · 3.4s", "Velocity · 2.11 u/s" — the pattern
 * every telemetry line in the Atlas/Transition Engine HUDs already followed by hand. Composes
 * `CoordinateLabel` (the "label · value" primitive every other Mission Control label already
 * builds on) rather than re-laying out the same middle-dot pattern independently, passing the
 * formatted number as `value` with its own `mono-data` (tabular-nums) styling. Deliberately NOT
 * an `aria-live` region: these values update at polling rate (~12Hz) while a transfer is in
 * progress, and announcing a new number ten-odd times a second would be actively hostile to a
 * screen reader user, not informative. The current value is still real, readable text — just not
 * force-announced on every tick, the same restraint `docs/DESIGN_SYSTEM.md` already asks of
 * motion generally.
 */
export function DistanceReadout({ label, value, unit, precision = 2, className }: DistanceReadoutProps) {
  return (
    <CoordinateLabel
      label={label}
      value={
        <span className="mono-data">
          {value.toFixed(precision)} {unit}
        </span>
      }
      className={className}
    />
  );
}
