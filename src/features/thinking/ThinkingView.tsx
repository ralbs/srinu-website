import { Container, Display, Heading, Body } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";
import type { ThinkingContent } from "@/types/content";

export interface ThinkingViewProps {
  content: ThinkingContent;
}

export function ThinkingView({ content }: ThinkingViewProps) {
  return (
    <>
      <section className="py-section">
        <Container size="prose">
          <Reveal>
            <Display size="xl" as="h1">
              Thinking
            </Display>
          </Reveal>
          <div className="mt-8 flex flex-col gap-4">
            {content.intro.map((paragraph, i) => (
              <Reveal key={paragraph} delay={0.05 + i * 0.05}>
                <Body size="lg" muted>
                  {paragraph}
                </Body>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {content.sections.map((section, index) => (
        <section
          key={section.heading}
          className={cn("py-section-sm", index > 0 && "border-t border-hairline")}
        >
          <Container size="prose">
            <Reveal>
              <Heading size="lg" as="h2" className="mb-6">
                {section.heading}
              </Heading>
            </Reveal>
            <div className="flex flex-col gap-4">
              {section.body.map((paragraph, i) => (
                <Reveal key={paragraph} delay={0.05 + i * 0.05}>
                  <Body size="lg">{paragraph}</Body>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      ))}
    </>
  );
}
