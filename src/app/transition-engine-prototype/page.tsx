import type { Metadata } from "next";
import { TransitionEngineExperience } from "@/experience/transition-engine";

export const metadata: Metadata = {
  title: "Transition Engine — Prototype",
  robots: { index: false, follow: false },
};

/**
 * Standalone preview route for the Transition Engine prototype (Experience Layer Phase 3) — not
 * linked from any navigation, not part of the real site IA. Exists purely so the engine can be
 * demonstrated and reviewed before any experience actually requests a transition from it. See
 * src/experience/transition-engine/README.md and ROADMAP.md's Experience Layer section.
 */
export default function TransitionEnginePrototypePage() {
  return (
    <div className="fixed inset-0 overflow-hidden bg-graphite">
      <TransitionEngineExperience />
    </div>
  );
}
