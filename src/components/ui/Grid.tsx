import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export interface GridProps extends ComponentPropsWithoutRef<"div"> {
  /** Number of columns in the base 12-column layout grid. Defaults to 12. */
  cols?: number;
}

export function Grid({ cols = 12, className, style, ...props }: GridProps) {
  return (
    <div
      className={cn("grid gap-gutter", className)}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, ...style }}
      {...props}
    />
  );
}
