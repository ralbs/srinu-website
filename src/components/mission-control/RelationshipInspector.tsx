export interface RelationshipItem {
  label: string;
  relationship: string;
}

export interface RelationshipInspectorProps {
  heading: string;
  items: RelationshipItem[];
  className?: string;
}

/**
 * A labeled list of typed connections — "Influenced by: Astronomy · inspired by", "Influences:
 * Systems Engineering · extends" — the Knowledge Graph's reasoning-chain lists, formalized so any
 * future experience with its own typed relationships (a Research entry's citations, a project's
 * dependencies) renders them the same way. A real `<ul>`, not a styled `<div>` stack — list
 * semantics are the actual structure here, not an accident of markup.
 */
export function RelationshipInspector({ heading, items, className }: RelationshipInspectorProps) {
  if (items.length === 0) return null;
  return (
    <div className={className}>
      <span className="mono-label text-text-muted">{heading}</span>
      <ul className="mt-1 flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={`${item.label}-${item.relationship}`} className="text-xs text-text-muted">
            <span className="text-text">{item.label}</span>
            <span aria-hidden="true"> &middot; </span>
            {item.relationship}
          </li>
        ))}
      </ul>
    </div>
  );
}
