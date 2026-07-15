import type { Metadata } from "next";
import { VisualizationEnginePrototype } from "@/experience/visualization";

export const metadata: Metadata = {
  title: "Scientific Visualization Engine — Prototype",
  robots: { index: false, follow: false },
};

/**
 * Standalone preview route for the Scientific Visualization Engine (Experience Layer Phase 5) —
 * not linked from any navigation, not part of the real site IA. Exists purely so the engine can
 * be viewed and reviewed before any family is integrated throughout the website. See
 * src/experience/visualization/README.md and ROADMAP.md's Experience Layer section.
 *
 * Unlike the other four prototype routes, this isn't a full-bleed `fixed inset-0` canvas
 * experience — it's a normal scrollable grid of independent 2D diagrams, so it uses the site's
 * ordinary page layout (no header-clearance workaround needed; that issue was specific to routes
 * whose canvas spans the entire viewport).
 */
export default function VisualizationEnginePrototypePage() {
  return <VisualizationEnginePrototype />;
}
