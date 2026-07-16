import type { Metadata } from "next";
import { getProjects } from "@/content";
import { ResearchIndexView } from "@/features/research";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Mission dossiers on AQMS Intelligence Platform, TED Media Engineering, Engineering Design, and Leadership.",
};

export default async function ResearchPage() {
  const projects = await getProjects();
  return <ResearchIndexView projects={projects} />;
}
