"use client";

import { DemoCard } from "@/experience/visualization/DemoCard";
import { vectorFieldFamily, type VectorFieldParams } from "@/experience/visualization";
import { ContourField } from "@/components/art";
import { EssayLayout } from "@/features/shared/EssayLayout";
import type { ThinkingContent } from "@/types/content";

export interface ThinkingViewProps {
  content: ThinkingContent;
}

/** Stable module-level reference — VisualizationCanvas keys its render loop off object identity,
 *  not value, so this must not be recreated per render (see VisualizationCanvas's own doc
 *  comment). "rotation" reads as circulation between points, not a single source — the field
 *  shape that actually illustrates "the failure mode is in the relationship, not the part." */
const SYSTEMS_FIGURE_PARAMS: VectorFieldParams = { fieldType: "rotation" };

/**
 * Orbit Two — Thinking. Same real content as before the Project ORBIT depth pass (already
 * declarative, already register-matched per docs/CONTENT_GUIDE.md — no rewrite needed), migrated
 * onto the shared EssayLayout with a real illustration: the vector-field diagram after "Systems,
 * not parts" is the same rotational field family used in the Scientific Visualization Engine,
 * chosen because it's a concrete instance of the section's own claim — the field's behavior is a
 * property of the relationships across the whole space, not any single point in it.
 */
export function ThinkingView({ content }: ThinkingViewProps) {
  return (
    <EssayLayout
      sectionId="thinking"
      title="Thinking"
      intro={content.intro}
      sections={content.sections}
      art={
        <ContourField
          seed="thinking-orbit"
          lines={9}
          className="absolute -right-40 top-10 h-[30rem] w-[56rem] text-hairline opacity-60"
        />
      }
      figure={{
        afterSectionIndex: content.sections.findIndex((s) => s.heading === "Systems, not parts"),
        node: (
          <DemoCard family={vectorFieldFamily} params={SYSTEMS_FIGURE_PARAMS}>
            <p className="text-xs text-text-muted">
              A rotational vector field — every arrow&rsquo;s direction is a property of its
              position relative to the whole field, not something the point holds on its own.
            </p>
          </DemoCard>
        ),
      }}
    />
  );
}
