import type { Metadata } from "next";
import { getProjects } from "@/content";
import { WorksIndexView } from "@/features/works";

export const metadata: Metadata = {
  title: "Works",
  description:
    "Editorial case studies on AQMS Intelligence Platform, TED Media Engineering, Engineering Design, and Leadership.",
};

export default async function WorksPage() {
  const projects = await getProjects();
  return <WorksIndexView projects={projects} />;
}
