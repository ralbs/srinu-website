import type { Metadata } from "next";
import { getKnowledgeNodes, getKnowledgeEdges } from "@/content";
import { GraphExperience } from "@/experience/knowledge-graph";

export const metadata: Metadata = {
  title: "Knowledge Graph — Prototype",
  robots: { index: false, follow: false },
};

/**
 * Standalone preview route for the Knowledge Graph prototype (Experience Layer Phase 2) — not
 * linked from any navigation, not part of the real site IA. Exists purely so the prototype can be
 * viewed and reviewed before it replaces/augments real navigation. See
 * src/experience/knowledge-graph/README.md and ROADMAP.md's Experience Layer section.
 */
export default async function KnowledgeGraphPrototypePage() {
  const [nodes, edges] = await Promise.all([getKnowledgeNodes("domain"), getKnowledgeEdges()]);

  return (
    <div className="relative h-[100svh] min-h-[38rem] overflow-hidden bg-graphite">
      <GraphExperience nodes={nodes} edges={edges} />
    </div>
  );
}
