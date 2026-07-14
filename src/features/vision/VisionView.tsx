import { Container, Display, Heading, Body } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { RippleRings } from "@/components/art";
import { cn } from "@/lib/utils";
import type { VisionContent } from "@/types/content";

export interface VisionViewProps {
  content: VisionContent;
}

export function VisionView({ content }: VisionViewProps) {
  return (
    <>
      <section className="relative overflow-hidden py-section">
        <RippleRings
          seed="vision-intro"
          className="pointer-events-none absolute -right-24 -top-24 h-[36rem] w-[36rem] text-hairline md:-right-12 md:-top-12"
        />
        <Container size="prose" className="relative">
          <Reveal>
            <Display size="xl" as="h1">
              Vision
            </Display>
          </Reveal>
          <div className="mt-8 flex flex-col gap-4">
            {content.intro.map((paragraph, i) => (
              <Reveal key={paragraph} delay={0.05 + i * 0.05}>
                <Display size="md" as="p" italic className="text-balance">
                  {paragraph}
                </Display>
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
