import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CoordinateLabelProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  label: string;
  /** A plain string for the common case, or a composed node (e.g. `DistanceReadout`'s
   *  `mono-data`-styled tabular value) when the value needs its own formatting. */
  value?: ReactNode;
  tone?: "default" | "accent" | "interactive";
}

const TONE_CLASS: Record<NonNullable<CoordinateLabelProps["tone"]>, string> = {
  default: "text-text-muted",
  accent: "text-bronze-bright",
  interactive: "text-slate-bright",
};

/**
 * The base primitive every other Mission Control label composes: one `mono-label` line, a
 * middle-dot separator, an optional value — the "LABEL · VALUE" pattern already used informally
 * throughout the Atlas/Knowledge Graph/Transition Engine HUDs, formalized into one component so
 * every experience renders it identically instead of hand-writing `mono-label` + `&middot;` each
 * time. Real text, not an icon or a glyph standing in for meaning — a screen reader gets the same
 * "label, value" pair a sighted visitor reads.
 */
export function CoordinateLabel({ label, value, tone = "default", className, ...props }: CoordinateLabelProps) {
  return (
    <span className={cn("mono-label", TONE_CLASS[tone], className)} {...props}>
      {label}
      {value !== undefined && (
        <>
          <span aria-hidden="true"> &middot; </span>
          {value}
        </>
      )}
    </span>
  );
}
