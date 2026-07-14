import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import type { PolymorphicTag } from "@/lib/polymorphic";

const displaySizes = {
  "2xl": "text-display-2xl",
  xl: "text-display-xl",
  lg: "text-display-lg",
  md: "text-display-md",
} as const;

export interface DisplayProps extends ComponentPropsWithoutRef<"h1"> {
  size?: keyof typeof displaySizes;
  italic?: boolean;
  as?: PolymorphicTag;
}

/** Editorial serif — hero statements, page titles, pull quotes. Never for UI labels. */
export function Display({
  size = "lg",
  italic = false,
  as: Component = "h1",
  className,
  ...props
}: DisplayProps) {
  return (
    <Component
      className={cn(
        "font-display font-normal text-ink",
        displaySizes[size],
        italic && "italic",
        className,
      )}
      {...props}
    />
  );
}

const headingSizes = {
  lg: "text-heading-lg",
  md: "text-heading-md",
  sm: "text-heading-sm",
} as const;

export interface HeadingProps extends ComponentPropsWithoutRef<"h2"> {
  size?: keyof typeof headingSizes;
  as?: PolymorphicTag;
}

/** Interface grotesk headings — section labels, card titles, nav-adjacent structure. */
export function Heading({
  size = "md",
  as: Component = "h2",
  className,
  ...props
}: HeadingProps) {
  return (
    <Component
      className={cn(
        "font-body font-semibold text-ink",
        headingSizes[size],
        className,
      )}
      {...props}
    />
  );
}

const bodySizes = {
  lg: "text-body-lg",
  base: "text-body",
  sm: "text-body-sm",
} as const;

export interface BodyProps extends ComponentPropsWithoutRef<"p"> {
  size?: keyof typeof bodySizes;
  muted?: boolean;
  as?: PolymorphicTag;
}

/** Editorial body copy. Default size is 18px — this is a reading site, not a dashboard. */
export function Body({
  size = "base",
  muted = false,
  as: Component = "p",
  className,
  ...props
}: BodyProps) {
  return (
    <Component
      className={cn(
        "font-body",
        bodySizes[size],
        muted ? "text-ink-muted" : "text-ink",
        className,
      )}
      {...props}
    />
  );
}

export interface CaptionProps extends ComponentPropsWithoutRef<"span"> {
  as?: PolymorphicTag;
}

/** Mono, uppercase, letter-spaced — the only home for monospace type. Dates, kinds, labels. */
export function Caption({
  as: Component = "span",
  className,
  ...props
}: CaptionProps) {
  return (
    <Component
      className={cn("caption text-ink-faint", className)}
      {...props}
    />
  );
}
