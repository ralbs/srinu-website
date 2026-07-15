import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MissionBadgeProps {
  children: ReactNode;
  className?: string;
}

/**
 * A single restrained status chip — the "Prototype · not integrated" marker every standalone
 * experience route already carries in its bottom-right corner, now one component instead of a
 * hand-written `<span>` per route. No background, no border, no pill shape: this is a label, not
 * a UI chrome element, consistent with "nothing decorative — every visible element must
 * communicate information."
 */
export function MissionBadge({ children, className }: MissionBadgeProps) {
  return <span className={cn("mono-label text-text-muted", className)}>{children}</span>;
}
