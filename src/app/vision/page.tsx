import type { Metadata } from "next";
import { getVisionContent } from "@/content";
import { VisionView } from "@/features/vision";

export const metadata: Metadata = {
  title: "Vision",
  description:
    "A founder's point of view on the future of AI, scientific computing, environmental intelligence, explainable systems, and interdisciplinary engineering.",
};

export default async function VisionPage() {
  const content = await getVisionContent();
  return <VisionView content={content} />;
}
