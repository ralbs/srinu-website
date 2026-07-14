import { Container, Display, Body, Caption } from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { JournalEntry } from "@/types/content";

const kindLabels: Record<JournalEntry["kind"], string> = {
  "research-note": "Research Note",
  article: "Article",
  idea: "Idea",
  "technical-essay": "Technical Essay",
};

export interface JournalEntryViewProps {
  entry: JournalEntry;
}

export function JournalEntryView({ entry }: JournalEntryViewProps) {
  const formattedDate = new Date(entry.dateISO)
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();

  return (
    <section className="py-section">
      <Container size="prose">
        <Reveal>
          <Caption>
            {kindLabels[entry.kind]} · {formattedDate}
          </Caption>
        </Reveal>
        <Reveal delay={0.05}>
          <Display size="xl" as="h1" className="mt-4">
            {entry.title}
          </Display>
        </Reveal>
        <div className="mt-10 flex flex-col gap-4">
          {entry.body.map((paragraph, i) => (
            <Reveal key={paragraph} delay={0.05 + i * 0.05}>
              <Body size="lg">{paragraph}</Body>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
