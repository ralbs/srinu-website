import { Container, Display, Body } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { ContourField } from "@/components/art";
import type { Author, HomeContent } from "@/types/content";

export interface HomeViewProps {
  author: Author;
  content: HomeContent;
}

export function HomeView({ author, content }: HomeViewProps) {
  return (
    <>
      <section className="relative flex min-h-[80svh] items-center overflow-hidden py-section">
        <ContourField
          seed="home-opening"
          className="pointer-events-none absolute inset-0 h-full w-full text-hairline"
        />
        <Container size="prose" className="relative">
          {content.openingStatement.map((line, index) => (
            <Reveal key={line} delay={index * 0.12}>
              <Display size="2xl" className="text-balance">
                {line}
              </Display>
            </Reveal>
          ))}
        </Container>
      </section>

      <section className="border-t border-hairline py-section-sm">
        <Container size="prose">
          <Reveal>
            <Display size="md" as="p" className="mb-8">
              {author.name}
            </Display>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-col gap-5">
              {author.roles.map((role) => (
                <div key={`${role.title}-${role.org}`}>
                  <Body size="lg" className="leading-snug">
                    {role.title}
                  </Body>
                  <Body size="lg" muted className="leading-snug">
                    {role.org}
                  </Body>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
