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
    <header className="sticky top-0 z-50 border-b border-hairline bg-paper/90 backdrop-blur">
      <Container size="wide">
        <div className="flex items-center justify-between py-4">
          <Link
            href="/"
            className="font-display text-heading-sm italic text-ink"
          >
            {author.name}
          </Link>
          <DesktopNav items={navigation} />
          <MobileNav items={navigation} />
        </div>
      </Container>
    </header>
  );
}
