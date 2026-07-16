import type { Metadata } from "next";
import { getCuriosityContent } from "@/content";
import { CuriosityView } from "@/features/curiosity";

export const metadata: Metadata = {
  title: "Curiosity",
  description: "How curiosity behaves like a method — from astronomy, to engineering, to systems thinking.",
};

export default async function CuriosityPage() {
  const content = await getCuriosityContent();
  return <CuriosityView content={content} />;
}
