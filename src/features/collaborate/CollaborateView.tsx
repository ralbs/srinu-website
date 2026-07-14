import { Container, Display, Body, Button } from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { CollaborateContent } from "@/types/content";

export interface CollaborateViewProps {
  content: CollaborateContent;
}

export function CollaborateView({ content }: CollaborateViewProps) {
  return (
    <section className="flex min-h-[70svh] items-center py-section">
      <Container size="prose">
        <Reveal>
          <Display size="xl" as="h1">
            {content.heading}
          </Display>
        </Reveal>
        <div className="mt-8 flex flex-col gap-4">
          {content.body.map((paragraph, i) => (
            <Reveal key={paragraph} delay={0.05 + i * 0.05}>
              <Body size="lg" muted={i > 0}>
                {paragraph}
              </Body>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.15}>
          <div className="mt-10">
            <Button
              href={content.contactHref}
              variant="ghost"
              className="text-heading-sm"
            >
              {content.contactLabel}
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
