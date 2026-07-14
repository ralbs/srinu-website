import { Container, Display, Body, Caption } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";
import type { Project, ProjectSections } from "@/types/content";

export interface ProjectViewProps {
  project: Project;
}

const sectionOrder: { key: keyof ProjectSections; label: string }[] = [
  { key: "problem", label: "Problem" },
  { key: "thinking", label: "Thinking" },
  { key: "approach", label: "Approach" },
  { key: "lessons", label: "Lessons" },
  { key: "future", label: "Future" },
];

/**
 * Renders the five-part case-study template. Any section with no content yet shows an honest
 * "being written" state per docs/CASE_STUDIES.md — never fabricated prose.
 */
export function ProjectView({ project }: ProjectViewProps) {
  return (
    <>
      <section className="py-section">
        <Container size="prose">
          <Reveal>
            <Caption>
              {project.status === "in-progress"
                ? "Case study in progress"
                : "Case study"}
            </Caption>
          </Reveal>
          <Reveal delay={0.05}>
            <Display size="xl" as="h1" className="mt-4">
              {project.title}
            </Display>
          </Reveal>
          <Reveal delay={0.1}>
            <Body size="lg" muted className="mt-6">
              {project.subtitle}
            </Body>
          </Reveal>
        </Container>
      </section>

      {sectionOrder.map(({ key, label }, index) => {
        const body = project.sections[key];
        return (
          <section
            key={key}
            className={cn(
              "py-section-sm",
              index > 0 && "border-t border-hairline",
            )}
          >
            <Container size="prose">
              <Reveal>
                <Caption className="mb-4 block">{label}</Caption>
              </Reveal>
              {body ? (
                <div className="flex flex-col gap-4">
                  {body.map((paragraph, i) => (
                    <Reveal key={paragraph} delay={0.05 + i * 0.05}>
                      <Body size="lg">{paragraph}</Body>
                    </Reveal>
                  ))}
                </div>
              ) : (
                <Reveal>
                  <Body size="lg" muted className="italic">
                    This section is being written.
                  </Body>
                </Reveal>
              )}
            </Container>
          </section>
        );
      })}
    </>
  );
}
