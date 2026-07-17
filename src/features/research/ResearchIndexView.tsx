import Link from "next/link";
import { Container, Body } from "@/components/ui";
import { OrbitReveal } from "@/components/motion";
import { CornerFrame, CoordinateLabel, MissionBadge, SectionIdentifier } from "@/components/mission-control";
import { missionSectionFor } from "@/experience/shared/missionTaxonomy";
import type { Project } from "@/types/content";

export interface ResearchIndexViewProps {
  projects: Project[];
}

/**
 * Orbit Three — Research (was Works). Entries render as orbital stations — a row per mission, not
 * a tile grid — per docs/CASE_STUDIES.md. Presentation only: the five-part dossier structure and
 * the honest empty-state rule for unwritten sections are unchanged, only the shell around them.
 */
export function ResearchIndexView({ projects }: ResearchIndexViewProps) {
  const section = missionSectionFor("research");

  return (
    <section className="py-section">
      <Container size="prose">
        <OrbitReveal>
          <SectionIdentifier index={section?.index ?? 3} code={section?.code} label="Research" active />
          <h1 className="mt-4 font-display text-orbit-lg font-semibold text-text text-balance">Research</h1>
        </OrbitReveal>
        <OrbitReveal delay={0.05}>
          <Body size="lg" muted className="mt-6">
            Mission dossiers, not a portfolio grid — each station walks through the problem, the
            thinking behind it, the approach, what I&rsquo;d do differently, and where it&rsquo;s
            headed next.
          </Body>
        </OrbitReveal>

        <div className="mt-16 flex flex-col gap-4">
          {projects.map((project, i) => (
            <OrbitReveal key={project._id} delay={0.05 * i}>
              <Link href={`/research/${project.slug}`} className="group block">
                <CornerFrame className="transition-colors duration-150 group-hover:border-bronze-bright/60">
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex items-start gap-5">
                      <CoordinateLabel
                        label="Station"
                        value={String(project.order).padStart(2, "0")}
                        tone="interactive"
                        className="mt-1 shrink-0"
                      />
                      <div>
                        <h2 className="font-display text-lg font-semibold text-text">{project.title}</h2>
                        <Body muted className="mt-1">
                          {project.subtitle}
                        </Body>
                      </div>
                    </div>
                    {project.status === "in-progress" && (
                      <MissionBadge className="shrink-0">In progress</MissionBadge>
                    )}
                  </div>
                </CornerFrame>
              </Link>
            </OrbitReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
