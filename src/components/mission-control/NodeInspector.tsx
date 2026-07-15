import type { ReactNode } from "react";
import { CornerFrame } from "./CornerFrame";

export interface NodeInspectorProps {
  title: string;
  summary?: string;
  detail?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * The detail panel a visitor reads once they've focused something specific — a Knowledge Graph
 * node's summary/significance, an Atlas body's stats, a future Research entry's abstract. One
 * `title` (bronze, `mono-label`) plus up to two prose blocks (`summary` in full-emphasis text,
 * `detail` muted) and a `children` slot for structured content like a `RelationshipInspector`
 * list. Real semantic HTML underneath the corner-bracket framing — a heading and paragraphs, not
 * a div soup a screen reader has to guess the structure of.
 */
export function NodeInspector({ title, summary, detail, children, className }: NodeInspectorProps) {
  return (
    <CornerFrame className={className}>
      <h3 className="mono-label text-bronze-bright">{title}</h3>
      {summary && <p className="mt-2 text-sm leading-relaxed text-text">{summary}</p>}
      {detail && <p className="mt-2 text-sm leading-relaxed text-text-muted">{detail}</p>}
      {children}
    </CornerFrame>
  );
}
