"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/content";

const emptySubscribe = () => () => {};

/** True only after client hydration — the React-recommended way to gate a portal to the client. */
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const mounted = useMounted();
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

  // Header has `backdrop-blur` (backdrop-filter), which establishes a containing block for
  // fixed-position descendants per spec — a `fixed inset-0` overlay nested inside it would only
  // cover the header's own box, not the viewport. Portal to <body> to escape that entirely.
  const overlay = (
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
  );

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
      {mounted ? createPortal(overlay, document.body) : null}
    </div>
  );
}
