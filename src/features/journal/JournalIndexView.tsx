import {
  Container,
  Display,
  Body,
  Caption,
  Card,
  CardTitle,
} from "@/components/ui";
import { Reveal } from "@/components/motion";
import type { JournalEntry } from "@/types/content";

const categories = [
  "Research Notes",
  "Articles",
  "Reading List",
  "Ideas",
  "Technical Essays",
];

const kindLabels: Record<JournalEntry["kind"], string> = {
  "research-note": "Research Note",
  article: "Article",
  idea: "Idea",
  "technical-essay": "Technical Essay",
};

export interface JournalIndexViewProps {
  entries: JournalEntry[];
}

export function JournalIndexView({ entries }: JournalIndexViewProps) {
  return (
    <section className="py-section">
      <Container size="prose">
        <Reveal>
          <Display size="xl" as="h1">
            Journal
          </Display>
        </Reveal>
        <Reveal delay={0.05}>
          <Body size="lg" muted className="mt-6">
            A living research notebook — research notes, articles, reading,
            ideas, and technical essays, published as they&rsquo;re written
            rather than polished into a blog.
          </Body>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
            {categories.map((category) => (
              <Caption key={category}>{category}</Caption>
            ))}
          </div>
        </Reveal>

        {entries.length === 0 ? (
          <Reveal delay={0.12}>
            <div className="mt-16 border-t border-hairline py-16">
              <Caption>Notebook</Caption>
              <Body size="lg" muted className="mt-4 italic">
                Nothing published here yet. This notebook is intentionally
                empty until there&rsquo;s something real to put in it.
              </Body>
            </div>
          </Reveal>
        ) : (
          <div className="mt-16 flex flex-col">
            {entries.map((entry, i) => (
              <Reveal key={entry._id} delay={0.05 * i}>
                <Card href={`/journal/${entry.slug}`}>
                  <Caption>{kindLabels[entry.kind]}</Caption>
                  <CardTitle className="mt-2">{entry.title}</CardTitle>
                  <Body muted className="mt-2">
                    {entry.excerpt}
                  </Body>
                </Card>
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
