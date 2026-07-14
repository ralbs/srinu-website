import Link from "next/link";
import { getAuthor, getNavigation } from "@/content";
import { Container, Caption } from "@/components/ui";

export async function Footer() {
  const [author, navigation] = await Promise.all([
    getAuthor(),
    getNavigation(),
  ]);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-hairline">
      <Container size="wide">
        <div className="flex flex-col gap-8 py-section-sm md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <p className="font-display text-heading-lg italic text-ink">
              {author.name}
            </p>
            {author.roles.map((role) => (
              <p
                key={`${role.title}-${role.org}`}
                className="font-body text-body-sm text-ink-muted"
              >
                {role.title}, {role.org}
              </p>
            ))}
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-6 gap-y-2"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-body text-body-sm text-ink-muted transition-colors duration-150 hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="border-t border-hairline py-6">
          <Caption>
            © {year} {author.name}
          </Caption>
        </div>
      </Container>
    </footer>
  );
}
