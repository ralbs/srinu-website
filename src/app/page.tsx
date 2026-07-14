import { getAuthor, getHomeContent } from "@/content";
import { HomeView } from "@/features/home";

export default async function Home() {
  const [author, content] = await Promise.all([
    getAuthor(),
    getHomeContent(),
  ]);

  return <HomeView author={author} content={content} />;
}
