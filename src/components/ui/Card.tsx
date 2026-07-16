import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardBaseProps {
  className?: string;
  children: ReactNode;
}

interface CardAsDivProps
  extends CardBaseProps,
    Omit<ComponentPropsWithoutRef<"div">, keyof CardBaseProps> {
  href?: undefined;
}

interface CardAsLinkProps
  extends CardBaseProps,
    Omit<ComponentPropsWithoutRef<"a">, keyof CardBaseProps | "href"> {
  href: string;
}

export type CardProps = CardAsDivProps | CardAsLinkProps;

const base = "group block border-t border-hairline py-6 transition-colors duration-150";

/**
 * Editorial list row, not a boxed dashboard card — hairline top border, no shadow, minimal
 * radius. When `href` is set the whole row is a link and the title picks up the accent color on
 * hover via <CardTitle>. Research and Knowledge now use their own Mission Control-primitive
 * layouts (CornerFrame-based rows, the live graph) instead of this — kept as the general-purpose
 * list-row primitive for any future page that wants a plain editorial list.
 */
export function Card({ className, children, ...props }: CardProps) {
  const isLink = props.href !== undefined;
  const classes = cn(base, isLink && "-mx-4 px-4 rounded-sm hover:bg-paper-raised", className);

  if (isLink) {
    const { href, ...rest } = props as CardAsLinkProps;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const rest = props as CardAsDivProps;
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      className={cn(
        "font-body text-heading-sm font-semibold text-ink transition-colors duration-150 group-hover:text-accent",
        className,
      )}
      {...props}
    />
  );
}
