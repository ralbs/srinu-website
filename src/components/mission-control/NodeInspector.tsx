import type { ReactNode } from "react";
import { CornerFrame } from "./CornerFrame";

export interface NodeInspectorProps {
  title: string;
  /** A small mono coordinate reference above the title (e.g. `"ORBIT-01 · Curiosity"`) — genuine
   *  engineering metadata, so it keeps the mono treatment the title itself no longer uses. */
  eyebrow?: string;
  summary?: string;
  detail?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * The detail panel a visitor reads once they've focused something specific — a Knowledge Graph
 * node's summary/significance, an Atlas body's stats, a future Research entry's abstract. Real
 * semantic HTML underneath the corner-bracket framing — a heading and paragraphs, not a div soup
 * a screen reader has to guess the structure of.
 *
 * `title` renders in editorial body type, not `mono-label`: this is a node's actual name — real
 * content the panel exists to present, not a technical tag annotating something else. Per the
 * Phase 4 refinement brief's typography pass ("avoid allowing technical labels to visually
 * compete with primary content"), IBM Plex Mono is reserved for `eyebrow` (a genuine coordinate
 * reference) and the smaller relationship/meta text around it.
 */
export function NodeInspector({ title, eyebrow, summary, detail, children, className }: NodeInspectorProps) {
  return (
    <CornerFrame className={className}>
      {eyebrow && <p className="mono-label text-text-muted">{eyebrow}</p>}
      <h3 className={`font-display text-lg font-semibold text-text ${eyebrow ? "mt-1" : ""}`}>{title}</h3>
      {summary && <p className="mt-2 text-sm leading-relaxed text-text">{summary}</p>}
      {detail && <p className="mt-2 text-sm leading-relaxed text-text-muted">{detail}</p>}
      {children}
    </CornerFrame>
  );
}
