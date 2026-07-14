import { SignatureOpening } from "@/components/three/opening";
import type { Author, HomeContent } from "@/types/content";

export interface HomeViewProps {
  author: Author;
  content: HomeContent;
}

/**
 * Orbit Zero — Identity. The Signature Opening Experience is the whole page: an empty screen,
 * a name, then nine domains of thought arriving and connecting into a living orbital ecosystem
 * before settling. See docs/MOTION.md and src/components/three/opening.
 */
export function HomeView({ author, content }: HomeViewProps) {
  return (
    <section className="relative h-[100svh] min-h-[38rem] overflow-hidden">
      <SignatureOpening author={author} content={content} />
    </section>
  );
}
