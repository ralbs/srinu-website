import Link from "next/link";
import { getAuthor, getNavigation } from "@/content";
import { Container } from "@/components/ui";
import { DesktopNav } from "./DesktopNav";
import { MobileNav } from "./MobileNav";

export async function Header() {
  const [author, navigation] = await Promise.all([
    getAuthor(),
    getNavigation(),
  ]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-graphite/85 backdrop-blur-md">
      <Container size="wide">
        <div className="flex items-center justify-between py-3.5">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-display text-base font-semibold tracking-tight text-text">
              {author.name}
            </span>
            <span className="hidden font-mono text-[0.625rem] uppercase tracking-[0.14em] text-text-muted sm:inline">
              Project Orbit
            </span>
          </Link>
          <DesktopNav items={navigation} />
          <MobileNav items={navigation} />
        </div>
      </Container>
    </header>
  );
}
