import { Container, Display, Body, Card, CardTitle, Caption } from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { Project } from "@/types/content";

export interface WorksIndexViewProps {
  projects: Project[];
}

export function WorksIndexView({ projects }: WorksIndexViewProps) {
  return (
    <section className="py-section">
      <Container size="prose">
        <Reveal>
          <Display size="xl" as="h1">
            Works
          </Display>
        </Reveal>
        <Reveal delay={0.05}>
          <Body size="lg" muted className="mt-6">
            Editorial case studies, not a portfolio grid — each entry walks
            through the problem, the thinking behind it, the approach, what
            I&rsquo;d do differently, and where it&rsquo;s headed next.
          </Body>
        </Reveal>

        <div className="mt-16 flex flex-col">
          {projects.map((project, i) => (
            <Reveal key={project._id} delay={0.05 * i}>
              <Card href={`/works/${project.slug}`}>
                <div className="flex items-baseline justify-between gap-4">
                  <CardTitle>{project.title}</CardTitle>
                  {project.status === "in-progress" && (
                    <Caption className="shrink-0">In progress</Caption>
                  )}
                </div>
                <Body muted className="mt-2">
                  {project.subtitle}
                </Body>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
