import { cn } from "@/lib/utils";

export interface ReferenceGridProps {
  /** Number of evenly-spaced ticks across the width, including both ends. */
  ticks?: number;
  /** Fixed pixel width to match the bar/readout being annotated — omit to fill the parent. */
  width?: number;
  className?: string;
}

/**
 * Scale marks for a bar/readout that already states its own value in text elsewhere — e.g. a
 * velocity or progress bar gets tick marks at 0/25/50/75/100% so its fill reads against a real
 * scale, not just as an unlabeled bar of unknown proportion. This is the one primitive in the
 * language that's visual-only, so it's `aria-hidden` unconditionally: the number it's giving
 * scale to is already real text somewhere else (a `DistanceReadout`, typically), never the only
 * place that information exists — per the brief, "if an element has no informational purpose,
 * remove it," and a tick mark's purpose is to calibrate a number a visitor can already read.
 */
export function ReferenceGrid({ ticks = 5, width, className }: ReferenceGridProps) {
  const positions = Array.from({ length: ticks }, (_, i) => (i / (ticks - 1)) * 100);
  return (
    <div
      aria-hidden="true"
      className={cn("relative h-1.5", width === undefined && "w-full", className)}
      style={width !== undefined ? { width } : undefined}
    >
      {positions.map((pos) => (
        <span
          key={pos}
          className="absolute top-0 h-full w-px bg-border-strong"
          style={{ left: `${pos}%` }}
        />
      ))}
    </div>
  );
}
