import type { Metadata } from "next";
import { getKnowledgeNodes, getKnowledgeEdges } from "@/content";
import { GraphExperience } from "@/experience/knowledge-graph";

export const metadata: Metadata = {
  title: "Knowledge Graph — Prototype",
  robots: { index: false, follow: false },
};

interface KnowledgeGraphPrototypePageProps {
  searchParams: Promise<{ cluster?: string }>;
}

/**
 * Standalone preview route for the Knowledge Graph prototype (Experience Layer Phase 2) — not
 * linked from any navigation, not part of the real site IA. Exists purely so the prototype can be
 * viewed and reviewed before it replaces/augments real navigation. See
 * src/experience/knowledge-graph/README.md and ROADMAP.md's Experience Layer section.
 *
 * `?cluster=<sectionId>` is how the Atlas's docked state links here — see
 * src/experience/orbital-atlas/AtlasHUD.tsx. The section's human label is resolved from the
 * shared graph itself (getKnowledgeNodes("section")), not a hand-maintained lookup, so the Atlas
 * and this page can never drift out of sync on what a section is called.
 */
export default async function KnowledgeGraphPrototypePage({
  searchParams,
}: KnowledgeGraphPrototypePageProps) {
  const { cluster } = await searchParams;
  const [domainNodes, sectionNodes, edges] = await Promise.all([
    getKnowledgeNodes("domain"),
    getKnowledgeNodes("section"),
    getKnowledgeEdges(),
  ]);

  const initialClusterLabel = cluster
    ? (sectionNodes.find((node) => node._id === cluster)?.label ?? null)
    : null;

  return (
    <div className="relative h-[100svh] min-h-[38rem] overflow-hidden bg-graphite">
      <GraphExperience
        nodes={domainNodes}
        edges={edges}
        initialCluster={cluster ?? null}
        initialClusterLabel={initialClusterLabel}
      />
    </div>
  );
}
