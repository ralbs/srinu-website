import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/content";
import { ResearchDossierView } from "@/features/research";

interface ResearchDossierPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ResearchDossierPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {};
  }

  return {
    title: project.title,
    description: project.subtitle,
  };
}

export default async function ResearchDossierPage({ params }: ResearchDossierPageProps) {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  return <ResearchDossierView project={project} />;
}
