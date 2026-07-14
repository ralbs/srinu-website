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

  const orbits = items.filter((item) => item.kind === "orbit");
  const utility = items.filter((item) => item.kind === "utility");

  // Header has `backdrop-blur` (backdrop-filter), which establishes a containing block for
  // fixed-position descendants per spec — a `fixed inset-0` overlay nested inside it would only
  // cover the header's own box, not the viewport. Portal to <body> to escape that entirely.
  const overlay = (
    <div
      id="mobile-nav"
      aria-hidden={!open}
      className={cn(
        "fixed inset-0 z-40 flex flex-col items-start justify-center gap-5 bg-graphite px-6 transition-opacity duration-300",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      {orbits.map((item, index) => (
        <Link
          key={item.href}
          href={item.href}
          tabIndex={open ? 0 : -1}
          className="flex items-baseline gap-3"
        >
          <span className="font-mono text-xs tabular-nums text-bronze">
            {String(index).padStart(2, "0")}
          </span>
          <span className="font-display text-3xl font-semibold text-text">
            {item.label}
          </span>
        </Link>
      ))}
      {utility.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          {utility.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              tabIndex={open ? 0 : -1}
              className="font-body text-lg text-slate-bright"
            >
              {item.label} &rarr;
            </Link>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="mono-label text-text"
      >
        {open ? "Close" : "Menu"}
      </button>
      {mounted ? createPortal(overlay, document.body) : null}
    </div>
  );
}
