import type { ElementType, ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  /** `prose` for reading columns, `wide` for page shells and visual moments. */
  size?: "prose" | "wide";
  as?: ElementType;
}

export function Container({
  size = "wide",
  as: Component = "div",
  className,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        size === "prose" ? "container-prose" : "container-wide",
        className,
      )}
      {...props}
    />
  );
}
