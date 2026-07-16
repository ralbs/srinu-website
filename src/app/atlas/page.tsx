import type { Metadata } from "next";
import { AtlasView } from "@/features/atlas";

export const metadata: Metadata = {
  title: "Atlas",
  description: "Site navigation as orbital bodies — an alternate, exploratory way to reach every section.",
};

/**
 * The real Orbital Atlas, prototyped independently, measured, reviewed, and approved before
 * integration (see src/experience/orbital-atlas/README.md and docs/EXPERIENCE_ARCHITECTURE.md).
 * Reached via the "Explore" affordance on Home, not the primary nav — see AtlasView's doc comment.
 */
export default function AtlasPage() {
  return <AtlasView />;
}
