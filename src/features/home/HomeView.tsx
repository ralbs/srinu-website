import { OpeningExperience } from "@/experience/opening";
import type { Author, HomeContent, KnowledgeNode, KnowledgeEdge } from "@/types/content";

export interface HomeViewProps {
  author: Author;
  content: HomeContent;
  knowledgeNodes: KnowledgeNode[];
  knowledgeEdges: KnowledgeEdge[];
}

/**
 * Orbit Zero — Identity. The Signature Opening Experience is the whole page: an already-existing
 * orbital ecosystem the visitor gradually becomes aware of, built from the same shared knowledge
 * graph that will power the Knowledge Graph (Phase 2) — see docs/MOTION.md and
 * src/experience/opening.
 */
export function HomeView({ author, content, knowledgeNodes, knowledgeEdges }: HomeViewProps) {
  return (
    <section className="relative h-[100svh] min-h-[38rem] overflow-hidden">
      <OpeningExperience
        author={author}
        content={content}
        nodes={knowledgeNodes}
        edges={knowledgeEdges}
      />
    </section>
  );
}
