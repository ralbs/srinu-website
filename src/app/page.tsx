import { getAuthor, getHomeContent, getKnowledgeNodes, getKnowledgeEdges } from "@/content";
import { HomeView } from "@/features/home";

export default async function Home() {
  const [author, content, knowledgeNodes, knowledgeEdges] = await Promise.all([
    getAuthor(),
    getHomeContent(),
    getKnowledgeNodes("domain"),
    getKnowledgeEdges(),
  ]);

  return (
    <HomeView
      author={author}
      content={content}
      knowledgeNodes={knowledgeNodes}
      knowledgeEdges={knowledgeEdges}
    />
  );
}
