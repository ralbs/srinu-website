"use client";

import type { ReactNode } from "react";
import { CornerFrame, CoordinateLabel } from "@/components/mission-control";
import { VisualizationCanvas } from "./core/VisualizationCanvas";
import type { VisualizationFamily } from "./core/types";

export interface DemoCardProps<P, G> {
  family: VisualizationFamily<P, G>;
  params: P;
  children?: ReactNode;
}

/**
 * The one card shape every family's demo renders through — canvas, title, real description,
 * parameter controls slot. Page-local (not exported from `src/components/mission-control/`):
 * this is a prototype-page composition, not a new reusable design-system primitive, built
 * entirely from existing ones (`CornerFrame`, `CoordinateLabel`) per the explicit instruction not
 * to introduce new interface primitives in this phase.
 */
export function DemoCard<P, G>({ family, params, children }: DemoCardProps<P, G>) {
  return (
    <CornerFrame className="flex flex-col gap-3 p-0">
      <div className="aspect-[4/3] w-full border-b border-border">
        <VisualizationCanvas family={family} params={params} />
      </div>
      <div className="flex flex-col gap-2 p-4 pt-0">
        <h3 className="font-display text-base font-semibold text-text">{family.label}</h3>
        <p className="text-sm leading-relaxed text-text-muted">{family.description}</p>
        {children && (
          <div className="mt-1 flex flex-col gap-2 border-t border-border pt-3">
            <CoordinateLabel label="Parameters" tone="default" />
            {children}
          </div>
        )}
      </div>
    </CornerFrame>
  );
}
