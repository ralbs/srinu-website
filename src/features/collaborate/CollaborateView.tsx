import { Container, Body, Button } from "@/components/ui";
import { OrbitReveal } from "@/components/motion";
import { ContourField } from "@/components/art";
import { CornerFrame, CoordinateLabel } from "@/components/mission-control";
import type { CollaborateContent } from "@/types/content";

export interface CollaborateViewProps {
  content: CollaborateContent;
}

/**
 * Collaborate — deliberately not a numbered orbit, per docs/CONTENT_GUIDE.md: "the persistent way
 * to open a channel, available from anywhere, not a stop on the tour." Reads that framing in
 * Mission Control vocabulary as a real `CoordinateLabel` ("Open Channel"), not a numbered
 * `SectionIdentifier`, and wraps the contact block in the same `CornerFrame` Research and
 * Knowledge already use, replacing the previous bare centered-prose block. Content unchanged.
 */
export function CollaborateView({ content }: CollaborateViewProps) {
  return (
    <section className="relative flex min-h-[70svh] items-center overflow-hidden py-section">
      <ContourField
        seed="collaborate-channel"
        lines={7}
        className="pointer-events-none absolute -left-32 bottom-0 h-[26rem] w-[50rem] text-hairline opacity-50"
      />
      <Container size="prose" className="relative">
        <OrbitReveal>
          <CornerFrame className="max-w-xl">
            <CoordinateLabel label="Open Channel" tone="accent" />
            <h1 className="mt-4 font-display text-orbit-lg font-semibold text-text text-balance">
              {content.heading}
            </h1>
            <div className="mt-6 flex flex-col gap-4">
              {content.body.map((paragraph, i) => (
                <Body key={paragraph} size="lg" muted={i > 0}>
                  {paragraph}
                </Body>
              ))}
            </div>
            <div className="mt-8">
              <Button href={content.contactHref} variant="ghost" className="text-heading-sm">
                {content.contactLabel}
              </Button>
            </div>
          </CornerFrame>
        </OrbitReveal>
      </Container>
    </section>
  );
}
