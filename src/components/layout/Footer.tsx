import Link from "next/link";
import { getAuthor, getNavigation } from "@/content";
import { Container } from "@/components/ui";

export async function Footer() {
  const [author, navigation] = await Promise.all([
    getAuthor(),
    getNavigation(),
  ]);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <Container size="wide">
        <div className="flex flex-col gap-8 py-section-sm md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <p className="font-display text-xl font-semibold text-text">
              {author.name}
            </p>
            {author.roles.map((role) => (
              <p
                key={`${role.title}-${role.org}`}
                className="font-body text-sm text-text-muted"
              >
                {role.title}, {role.org}
              </p>
            ))}
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-body text-sm text-text-muted transition-colors duration-150 hover:text-text"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-6">
          <span className="mono-label text-text-muted">
            &copy; {year} {author.name}
          </span>
          <span className="mono-label text-text-muted">
            Systems &middot; Research &middot; Engineering
          </span>
        </div>
      </Container>
    </footer>
  );
}
