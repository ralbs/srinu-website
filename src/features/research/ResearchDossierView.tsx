import { Container, Body } from "@/components/ui";
import { OrbitReveal } from "@/components/motion";
import { CoordinateLabel, MissionBadge, TelemetryGroup } from "@/components/mission-control";
import { cn } from "@/lib/utils";
import type { Project, ProjectSections } from "@/types/content";

export interface ResearchDossierViewProps {
  project: Project;
}

/**
 * Mono-label mission tags per docs/CASE_STUDIES.md's optional framing ("OBJECTIVE",
 * "INVESTIGATION", "SYSTEM ARCHITECTURE", "LESSONS", "NEXT MISSION") — the five-part *content*
 * structure underneath is unchanged, only these labels shift from the plain section names.
 */
const sectionOrder: { key: keyof ProjectSections; tag: string; label: string }[] = [
  { key: "problem", tag: "OBJECTIVE", label: "Problem" },
  { key: "thinking", tag: "INVESTIGATION", label: "Thinking" },
  { key: "approach", tag: "SYSTEM ARCHITECTURE", label: "Approach" },
  { key: "lessons", tag: "LESSONS", label: "Lessons" },
  { key: "future", tag: "NEXT MISSION", label: "Future" },
];

/**
 * Renders the five-part mission dossier. Any section with no content yet shows an honest "being
 * written" state per docs/CASE_STUDIES.md — never fabricated prose. Presentation-only rebuild of
 * the former ProjectView: same content model, same honest-empty-state rule, mission-log labels
 * and a real station coordinate instead of a plain "Case study" caption.
 */
export function ResearchDossierView({ project }: ResearchDossierViewProps) {
  return (
    <>
      <section className="py-section">
        <Container size="prose">
          <OrbitReveal>
            <TelemetryGroup>
              <CoordinateLabel label="Station" value={String(project.order).padStart(2, "0")} tone="interactive" />
              <MissionBadge>{project.status === "in-progress" ? "In progress" : "Published"}</MissionBadge>
            </TelemetryGroup>
          </OrbitReveal>
          <OrbitReveal delay={0.05}>
            <h1 className="mt-4 font-display text-orbit-lg font-semibold text-text text-balance">
              {project.title}
            </h1>
          </OrbitReveal>
          <OrbitReveal delay={0.1}>
            <Body size="lg" muted className="mt-6">
              {project.subtitle}
            </Body>
          </OrbitReveal>
        </Container>
      </section>

      {sectionOrder.map(({ key, tag, label }, index) => {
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
              <OrbitReveal>
                <CoordinateLabel label={tag} value={label} className="mb-4 block" />
              </OrbitReveal>
              {body ? (
                <div className="flex flex-col gap-4">
                  {body.map((paragraph, i) => (
                    <OrbitReveal key={paragraph} delay={0.05 + i * 0.05}>
                      <Body size="lg">{paragraph}</Body>
                    </OrbitReveal>
                  ))}
                </div>
              ) : (
                <OrbitReveal>
                  <Body size="lg" muted className="italic">
                    This section is being written.
                  </Body>
                </OrbitReveal>
              )}
            </Container>
          </section>
        );
      })}
    </>
  );
}
