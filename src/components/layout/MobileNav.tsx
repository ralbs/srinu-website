"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/content";

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="caption text-ink"
      >
        {open ? "Close" : "Menu"}
      </button>
      <div
        id="mobile-nav"
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col items-start justify-center gap-6 bg-paper px-6 transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            tabIndex={open ? 0 : -1}
            className="font-display text-display-md text-ink"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
