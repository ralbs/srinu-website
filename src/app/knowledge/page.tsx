import type { Metadata } from "next";
import { getKnowledgeNodes, getKnowledgeEdges } from "@/content";
import { KnowledgeView } from "@/features/knowledge";

export const metadata: Metadata = {
  title: "Knowledge",
  description:
    "Every interest, project, book, paper, principle, and research area as nodes in one connected graph, related by influence.",
};

interface KnowledgePageProps {
  searchParams: Promise<{ cluster?: string }>;
}

/**
 * Orbit Four — the real Knowledge Graph, prototyped independently, measured, reviewed, and
 * approved before integration (see src/experience/knowledge-graph/README.md and
 * docs/EXPERIENCE_ARCHITECTURE.md). `?cluster=<sectionId>` is how the Atlas's docked state links
 * here — see src/experience/orbital-atlas/atlasData.ts's HREF map.
 */
export default async function KnowledgePage({ searchParams }: KnowledgePageProps) {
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
    <KnowledgeView
      domainNodes={domainNodes}
      edges={edges}
      initialCluster={cluster ?? null}
      initialClusterLabel={initialClusterLabel}
    />
  );
}
