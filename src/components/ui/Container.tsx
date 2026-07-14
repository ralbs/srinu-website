import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import type { PolymorphicTag } from "@/lib/polymorphic";

export interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  /** `prose` for reading columns, `wide` for page shells and visual moments. */
  size?: "prose" | "wide";
  as?: PolymorphicTag;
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
