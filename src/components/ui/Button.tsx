import Link, { type LinkProps } from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "ghost";

interface ButtonBaseProps {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}

interface ButtonAsButtonProps
  extends ButtonBaseProps,
    Omit<ComponentPropsWithoutRef<"button">, keyof ButtonBaseProps> {
  href?: undefined;
}

interface ButtonAsLinkProps
  extends ButtonBaseProps,
    Omit<ComponentPropsWithoutRef<"a">, keyof ButtonBaseProps | "href"> {
  href: LinkProps["href"];
}

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const base =
  "inline-flex items-center gap-2 font-body text-body-sm font-medium transition-colors duration-150";

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "px-5 py-2.5 rounded-sm border border-hairline text-ink hover:bg-paper-raised",
  ghost: "text-ink hover:text-accent",
};

/**
 * Two variants only, per docs/DESIGN_SYSTEM.md — no accent-filled or gradient buttons. Buttons
 * are rare by design; most calls to action on this site are plain text links.
 */
export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(base, variantClass[variant], className);

  if (props.href !== undefined) {
    const { href, ...rest } = props as ButtonAsLinkProps;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
        {variant === "ghost" && <span aria-hidden="true">→</span>}
      </Link>
    );
  }

  const rest = props as ButtonAsButtonProps;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
