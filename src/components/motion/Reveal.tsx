"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { duration, easing } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const variants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Scroll-triggered entrance: opacity + 14px translateY, once, ~20% into view. Falls back to a
 * plain div under prefers-reduced-motion — the content still renders, it just doesn't animate.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={variants}
      transition={{ duration: duration.base, ease: easing.out, delay }}
    >
      {children}
    </motion.div>
  );
}
