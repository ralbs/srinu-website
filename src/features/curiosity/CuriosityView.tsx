import { ContourField } from "@/components/art";
import { EssayLayout } from "@/features/shared/EssayLayout";
import type { CuriosityContent } from "@/types/content";

export interface CuriosityViewProps {
  content: CuriosityContent;
}

/**
 * Orbit One — Curiosity. Real first-draft prose per docs/CONTENT_GUIDE.md's brief: thematic, not
 * autobiographical. First page to use the shared EssayLayout, replacing the flat centered-prose
 * column every not-yet-rebuilt page used — a real section rail plus a contour-field texture
 * behind the reading column instead of a bare grid background.
 */
export function CuriosityView({ content }: CuriosityViewProps) {
  return (
    <EssayLayout
      sectionId="curiosity"
      title="Curiosity"
      intro={content.intro}
      sections={content.sections}
      art={
        <ContourField
          seed="curiosity-orbit"
          lines={10}
          className="absolute -right-32 top-0 h-[34rem] w-[60rem] text-hairline opacity-70"
        />
      }
    />
  );
}
