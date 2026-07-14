"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { duration, easing } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Cross-fade only between routes, per docs/MOTION.md — no slide/wipe, that reads as app-like. */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.base, ease: easing.inOut }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
