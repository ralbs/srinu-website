"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/content";

export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const orbits = items.filter((item) => item.kind === "orbit");
  const utility = items.filter((item) => item.kind === "utility");

  return (
    <nav aria-label="Primary" className="hidden items-center md:flex">
      <ul className="flex items-center gap-1">
        {orbits.map((item, index) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex items-baseline gap-1.5 rounded-sm px-2.5 py-1.5 text-sm transition-colors duration-150",
                  active ? "text-text" : "text-text-muted hover:text-text",
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[0.6875rem] tabular-nums transition-colors duration-150",
                    active
                      ? "text-bronze-bright"
                      : "text-text-muted/70 group-hover:text-bronze",
                  )}
                >
                  {String(index).padStart(2, "0")}
                </span>
                <span className="font-body">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {utility.length > 0 && (
        <div className="ml-4 flex items-center gap-1 border-l border-border pl-4">
          {utility.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "font-body text-sm transition-colors duration-150",
                  active ? "text-slate-bright" : "text-text-muted hover:text-slate-bright",
                )}
              >
                {item.label} <span aria-hidden="true">&rarr;</span>
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
