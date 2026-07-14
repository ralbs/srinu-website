import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export interface SectionProps extends ComponentPropsWithoutRef<"section"> {
  spacing?: "default" | "sm";
  surface?: "paper" | "raised";
  /** Hairline rule at the top of the section — use to separate stacked sections. */
  divider?: boolean;
}

export function Section({
  spacing = "default",
  surface = "paper",
  divider = false,
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        spacing === "sm" ? "py-section-sm" : "py-section",
        surface === "raised" ? "bg-paper-raised" : "bg-paper",
        divider && "border-t border-hairline",
        className,
      )}
      {...props}
    />
  );
}
