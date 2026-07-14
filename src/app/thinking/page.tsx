import type { Metadata } from "next";
import { getThinkingContent } from "@/content";
import { ThinkingView } from "@/features/thinking";

export const metadata: Metadata = {
  title: "Thinking",
  description:
    "How I think: first principles, systems thinking, curiosity, and engineering as the bridge between scientific understanding and real-world impact.",
};

export default async function ThinkingPage() {
  const content = await getThinkingContent();
  return <ThinkingView content={content} />;
}
