import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CornerFrameProps {
  children: ReactNode;
  className?: string;
}

const CORNER_BASE = "absolute h-2.5 w-2.5 border-bronze";

/**
 * Four short bracket marks at each corner instead of a full drawn border — the "corner-bracket
 * frame" `docs/DESIGN_SYSTEM.md` specifies as the card replacement ("blueprint/engineering-
 * drawing convention... the corner brackets in bronze are the only accent") but that the site's
 * `orbit-frame` CSS utility never actually implemented (it draws a full border instead).
 * Originally internal to `NodeInspector`/`RelationshipInspector`; promoted to a public export once
 * a third consumer (the Scientific Visualization Engine's demo grid, Phase 5) needed the same
 * frame — reused, not reinvented, per the frozen Mission Control Language's own rule against
 * parallel container styles.
 */
export function CornerFrame({ children, className }: CornerFrameProps) {
  return (
    <div className={cn("relative border border-border bg-graphite/90 p-4", className)}>
      <span aria-hidden="true" className={cn(CORNER_BASE, "top-0 left-0 border-t-2 border-l-2")} />
      <span aria-hidden="true" className={cn(CORNER_BASE, "top-0 right-0 border-t-2 border-r-2")} />
      <span aria-hidden="true" className={cn(CORNER_BASE, "bottom-0 left-0 border-b-2 border-l-2")} />
      <span aria-hidden="true" className={cn(CORNER_BASE, "bottom-0 right-0 border-b-2 border-r-2")} />
      {children}
    </div>
  );
}
