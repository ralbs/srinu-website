import type { Metadata } from "next";
import { AtlasPrototype } from "@/experience/orbital-atlas";

export const metadata: Metadata = {
  title: "Orbital Atlas — Prototype",
  robots: { index: false, follow: false },
};

/**
 * Standalone preview route for the Orbital Atlas prototype (Experience Layer Phase 1) — not
 * linked from any navigation, not part of the real site IA. Exists purely so the prototype can
 * be viewed and reviewed before it replaces the current navigation. See docs/MOTION.md and
 * ROADMAP.md's Experience Layer section. Remove once the Atlas is approved and integrated for
 * real (see src/experience/orbital-atlas/README.md).
 */
export default function AtlasPrototypePage() {
  return (
    <div className="relative h-[100svh] min-h-[38rem] overflow-hidden bg-graphite">
      <AtlasPrototype />
    </div>
  );
}
