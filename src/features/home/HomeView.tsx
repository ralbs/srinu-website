import { Container } from "@/components/ui";
import { GravityField } from "@/components/three";
import type { Author, HomeContent } from "@/types/content";

export interface HomeViewProps {
  author: Author;
  content: HomeContent;
}

/**
 * Orbit Zero — Identity. Minimal, elegant, calm: no heavy graphics beyond the one signature
 * gravity interaction. Centered composition (distinct from the old editorial left-aligned
 * reading column) so content reads as gravitating toward a center, matching GravityField's
 * singularity — no visual elements carried over from the previous implementation.
 */
export function HomeView({ author, content }: HomeViewProps) {
  return (
    <section className="relative flex min-h-[86svh] items-center overflow-hidden">
      <GravityField />

      <Container size="wide" className="relative">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="mono-label text-text-muted">Orbit 00 &middot; Identity</p>

          <div className="mt-7 flex flex-col gap-1">
            {content.openingStatement.map((line) => (
              <p key={line} className="font-body text-base text-text-muted sm:text-lg">
                {line}
              </p>
            ))}
          </div>

          <h1 className="mt-7 font-display text-orbit-xl font-semibold text-text text-balance">
            {author.name}
          </h1>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 font-body text-sm text-text-muted">
            {author.roles.map((role, index) => (
              <span key={`${role.title}-${role.org}`}>
                {role.title}, {role.org}
                {index < author.roles.length - 1 && (
                  <span className="mx-2 text-border-strong" aria-hidden="true">
                    &middot;
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
