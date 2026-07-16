import { GraphExperience } from "@/experience/knowledge-graph";
import { Container, Body, Caption } from "@/components/ui";
import { OrbitReveal } from "@/components/motion";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

export interface KnowledgeViewProps {
  domainNodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  initialCluster: string | null;
  initialClusterLabel: string | null;
}

/**
 * Orbit Four — Knowledge. Replaces Journal's "notebook" framing with the real Knowledge Graph
 * (`src/experience/knowledge-graph/`) as the page's primary content — the connected-graph model
 * `docs/CONTENT_GUIDE.md` calls "the biggest content-model change in the pivot." The graph fills
 * one viewport height in normal document flow (same pattern `OpeningExperience` uses on Home, not
 * a `fixed inset-0` takeover), so the sticky header sits above it with no clearance hack needed.
 *
 * The five old Journal sub-types become node types in this graph rather than a flat list per
 * CONTENT_GUIDE.md — until real notes/reading/essays exist as authored nodes, the honest state is
 * a plain empty note below the graph, not a populated list with nothing real to show.
 */
export function KnowledgeView({ domainNodes, edges, initialCluster, initialClusterLabel }: KnowledgeViewProps) {
  return (
    <>
      <h1 className="sr-only">Knowledge</h1>
      <section className="relative h-[100svh] min-h-[38rem] overflow-hidden">
        <GraphExperience
          nodes={domainNodes}
          edges={edges}
          initialCluster={initialCluster}
          initialClusterLabel={initialClusterLabel}
        />
      </section>

      <section className="border-t border-hairline py-section">
        <Container size="prose">
          <OrbitReveal>
            <Caption>Notes</Caption>
            <Body size="lg" muted className="mt-4 italic">
              Research notes, reading, and technical essays will surface here as real nodes in the
              graph above, once there&rsquo;s something real to add — intentionally empty until
              then.
            </Body>
          </OrbitReveal>
        </Container>
      </section>
    </>
  );
}
