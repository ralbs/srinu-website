import { cn } from "@/lib/utils";

export interface TrajectoryIndicatorProps {
  label: string;
  /** True while actively under way toward `label`, false once settled/arrived. */
  inTransit: boolean;
  /** "accent" for a primary/bronze reading position, "default" (muted) otherwise. */
  tone?: "default" | "accent";
  className?: string;
}

/**
 * "→ Approach" while under way, "Approach" once settled — the disambiguation the Orbital Atlas
 * adoption needed for real: three of the Transition Engine's six phase names are, deliberately,
 * the same words as three of Atlas's rest-tier names, so a bare label can't tell "still
 * decelerating toward" from "arrived at" apart. The arrow glyph is `aria-hidden`; a visually
 * hidden qualifier carries the same distinction in words, since an arrow alone isn't information
 * to a screen reader.
 */
export function TrajectoryIndicator({ label, inTransit, tone = "default", className }: TrajectoryIndicatorProps) {
  return (
    <span
      className={cn("mono-label", tone === "accent" ? "text-bronze-bright" : "text-text-muted", className)}
    >
      {inTransit && (
        <>
          <span aria-hidden="true">&rarr; </span>
          <span className="sr-only">En route to </span>
        </>
      )}
      {label}
    </span>
  );
}
