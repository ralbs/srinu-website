"use client";

import type { ChangeEvent } from "react";
import { nodeInfluence } from "@/experience/shared/knowledgeGraph";
import type { KnowledgeNode, KnowledgeEdge, RelationshipType } from "@/types/content";

export interface GraphHUDProps {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  hoveredNodeId: string | null;
  focusedNodeId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  matchCount: number;
  /** Section label the visitor docked from in the Atlas, if they arrived via `?cluster=` — see
   *  app/knowledge-graph-prototype/page.tsx. Persistent context, not tied to hover/focus state. */
  dockedFromLabel?: string | null;
}

const RELATIONSHIP_LABEL: Record<RelationshipType, string> = {
  "inspired-by": "inspired by",
  "derived-from": "derived from",
  "depends-on": "depends on",
  extends: "extends",
  supports: "supports",
  questions: "questions",
  "contrasts-with": "contrasts with",
  "evolved-into": "evolved into",
};

/**
 * Mission-planning overlay, same restrained language as the Atlas/Opening HUDs — but this one
 * carries real content (a node's summary/significance/reasoning), not just coordinate labels,
 * because the point of this system is to be read, not just watched.
 */
export function GraphHUD({
  nodes,
  edges,
  hoveredNodeId,
  focusedNodeId,
  searchQuery,
  onSearchChange,
  matchCount,
  dockedFromLabel = null,
}: GraphHUDProps) {
  const activeId = focusedNodeId ?? hoveredNodeId;
  const active = activeId ? nodes.find((n) => n._id === activeId) : null;
  const influence = activeId ? nodeInfluence(activeId, nodes, edges) : null;

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    onSearchChange(event.target.value);
  }

  return (
    <div className="absolute inset-0 p-6">
      <div className="pointer-events-none flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="mono-label text-bronze-bright">
            {focusedNodeId ? "Reasoning chain" : "Knowledge graph"}
          </span>
          <span className="mono-label text-text-muted">
            {nodes.length} ideas &middot; {edges.length} relationships
          </span>
          {dockedFromLabel && (
            <span className="mono-label text-slate-bright">Docked from &middot; {dockedFromLabel}</span>
          )}
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search ideas&hellip;"
            aria-label="Search the knowledge graph by idea name"
            className="w-56 border border-border-strong bg-graphite/80 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-text placeholder:text-text-muted focus:border-slate-bright focus:outline-none"
          />
          {searchQuery.trim() && (
            <span className="mono-label text-text-muted">
              {matchCount} match{matchCount === 1 ? "" : "es"}
            </span>
          )}
          <span className="mono-label text-text-muted">Hover &middot; explore</span>
          <span className="mono-label text-text-muted">Click &middot; trace reasoning</span>
          <span className="mono-label text-text-muted">Click empty space &middot; return</span>
        </div>
      </div>

      {active && influence && (
        <div className="pointer-events-none absolute bottom-20 left-6 max-h-[60%] max-w-md overflow-y-auto">
          <div className="border border-border-strong bg-graphite/90 p-4">
            <span className="mono-label text-bronze-bright">{active.label}</span>
            <p className="mt-2 text-sm leading-relaxed text-text">{active.summary}</p>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">{active.significance}</p>

            {influence.influencedBy.length > 0 && (
              <div className="mt-3">
                <span className="mono-label text-text-muted">Influenced by</span>
                <ul className="mt-1 flex flex-col gap-0.5">
                  {influence.influencedBy.map((link) => (
                    <li key={link.node._id} className="text-xs text-text-muted">
                      <span className="text-text">{link.node.label}</span> &middot; {RELATIONSHIP_LABEL[link.type]}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {influence.influences.length > 0 && (
              <div className="mt-3">
                <span className="mono-label text-text-muted">Influences</span>
                <ul className="mt-1 flex flex-col gap-0.5">
                  {influence.influences.map((link) => (
                    <li key={link.node._id} className="text-xs text-text-muted">
                      <span className="text-text">{link.node.label}</span> &middot; {RELATIONSHIP_LABEL[link.type]}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-6 right-6">
        <span className="mono-label text-text-muted">Prototype &middot; not integrated</span>
      </div>
    </div>
  );
}
