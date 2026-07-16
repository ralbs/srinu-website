import type { ReactNode } from "react";
import { Container, Body } from "@/components/ui";
import { OrbitReveal } from "@/components/motion";
import { SectionIdentifier, CoordinateLabel } from "@/components/mission-control";
import { missionSectionFor } from "@/experience/shared/missionTaxonomy";
import type { EssaySection, Prose } from "@/types/content";

export interface EssayLayoutProps {
  /** A missionTaxonomy.ts section id (e.g. "curiosity", "thinking", "vision") — resolves the real
   *  ORBIT-NN code and index for the page's SectionIdentifier eyebrow. */
  sectionId: string;
  title: string;
  intro: Prose;
  sections: EssaySection[];
  /** A real Scientific Visualization Engine diagram illustrating a specific claim in one of
   *  `sections` — inserted after that section, never decoration. Omit where no section has a
   *  claim worth diagramming yet. */
  figure?: { afterSectionIndex: number; node: ReactNode };
  /** A background/corner art primitive (ContourField, RippleRings) — purely textural, so it's
   *  positioned behind the reading column and given no semantic role. */
  art?: ReactNode;
  /** Vision's manifesto register — intro paragraphs render as large italic pull-statements
   *  instead of plain body copy, matching the "most opinionated page on the site" treatment it
   *  had before this shared layout existed. Off by default (Curiosity, Thinking). */
  introEmphasis?: boolean;
}

/**
 * The shared long-form-essay shell for Curiosity, Thinking, and Vision — replacing the identical
 * single centered prose column all three previously rendered independently. A narrow rail of real
 * section anchors (not decoration) sits alongside the reading column on wide viewports; on
 * narrower ones it drops out entirely rather than becoming unreadable clutter.
 */
export function EssayLayout({
  sectionId,
  title,
  intro,
  sections,
  figure,
  art,
  introEmphasis = false,
}: EssayLayoutProps) {
  const section = missionSectionFor(sectionId);

  return (
    <section className="relative overflow-hidden py-section">
      {art && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {art}
        </div>
      )}
      <Container size="wide" className="relative">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,42rem)_12rem] lg:gap-16">
          <div>
            <OrbitReveal>
              <SectionIdentifier index={section?.index ?? 0} code={section?.code} label={title} active />
              <h1 className="mt-4 font-display text-orbit-lg font-semibold text-text text-balance">{title}</h1>
            </OrbitReveal>
            {intro.map((paragraph, i) =>
              introEmphasis ? (
                <OrbitReveal key={paragraph} delay={0.05 + i * 0.03}>
                  <p className="mt-6 font-display text-orbit-md italic text-text text-balance">
                    {paragraph}
                  </p>
                </OrbitReveal>
              ) : (
                <OrbitReveal key={paragraph} delay={0.05 + i * 0.03}>
                  <Body size="lg" muted className="mt-6">
                    {paragraph}
                  </Body>
                </OrbitReveal>
              ),
            )}

            {sections.map((s, i) => (
              <div key={s.heading}>
                <section id={`section-${i}`} className="mt-16 scroll-mt-28 border-t border-hairline pt-10">
                  <OrbitReveal>
                    <h2 className="font-display text-orbit-heading font-semibold text-text">{s.heading}</h2>
                  </OrbitReveal>
                  <div className="mt-5 flex flex-col gap-4">
                    {s.body.map((paragraph, j) => (
                      <OrbitReveal key={paragraph} delay={0.03 * j}>
                        <Body size="lg">{paragraph}</Body>
                      </OrbitReveal>
                    ))}
                  </div>
                </section>
                {figure?.afterSectionIndex === i && <div className="mt-10">{figure.node}</div>}
              </div>
            ))}
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28 flex flex-col gap-3">
              <CoordinateLabel label="Sections" value={String(sections.length).padStart(2, "0")} />
              <nav aria-label={`${title} sections`} className="flex flex-col gap-2">
                {sections.map((s, i) => (
                  <a
                    key={s.heading}
                    href={`#section-${i}`}
                    className="mono-label text-text-muted transition-colors duration-150 hover:text-bronze-bright"
                  >
                    {String(i + 1).padStart(2, "0")} &middot; {s.heading}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
