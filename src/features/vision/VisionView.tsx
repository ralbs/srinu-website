"use client";

import { DemoCard } from "@/experience/visualization/DemoCard";
import { flowFieldFamily } from "@/experience/visualization";
import { RippleRings } from "@/components/art";
import { EssayLayout } from "@/features/shared/EssayLayout";
import type { VisionContent } from "@/types/content";

/**
 * Orbit Five — Vision. Same real content as before the Project ORBIT depth pass, migrated onto
 * the shared EssayLayout with `introEmphasis` for the manifesto register this page already had.
 * The flow-field diagram after "Scientific computing as infrastructure" is a real RK4-integrated
 * streamline field — chosen because it's numerical computation the section is actually arguing
 * for, not a generic decoration standing in for the idea of "computing."
 */
export interface VisionViewProps {
  content: VisionContent;
}

export function VisionView({ content }: VisionViewProps) {
  return (
    <EssayLayout
      sectionId="vision"
      title="Vision"
      intro={content.intro}
      sections={content.sections}
      introEmphasis
      art={
        <RippleRings
          seed="vision-intro"
          className="absolute -right-24 -top-24 h-[36rem] w-[36rem] text-hairline md:-right-12 md:-top-12"
        />
      }
      figure={{
        afterSectionIndex: content.sections.findIndex(
          (s) => s.heading === "Scientific computing as infrastructure, not a specialty",
        ),
        node: (
          <DemoCard family={flowFieldFamily} params={flowFieldFamily.defaultParams}>
            <p className="text-xs text-text-muted">
              Streamlines integrated through a real vector field via 4th-order Runge-Kutta — the
              same numerical discipline the section argues scientific computing deserves.
            </p>
          </DemoCard>
        ),
      }}
    />
  );
}
