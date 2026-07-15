"use client";

import type { ChangeEvent } from "react";
import { nodeInfluence } from "@/experience/shared/knowledgeGraph";
import {
  StatusLine,
  CoordinateLabel,
  TelemetryGroup,
  NodeInspector,
  RelationshipInspector,
  MissionBadge,
} from "@/components/mission-control";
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
 *
 * `pt-20` (not the site's usual `p-6`): this route's canvas wrapper is `fixed inset-0` (see
 * knowledge-graph-prototype/page.tsx), spanning the full viewport including the space the
 * sticky 53px-tall site header occupies — see AtlasHUD.tsx for the full account of this.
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
    <div className="absolute inset-0 px-6 pb-6 pt-20">
      <div className="pointer-events-none flex items-start justify-between">
        <TelemetryGroup>
          <StatusLine
            primary={focusedNodeId ? "Reasoning chain" : "Knowledge graph"}
            secondary={<CoordinateLabel label={`${nodes.length} ideas`} value={`${edges.length} relationships`} />}
          />
          {dockedFromLabel && <CoordinateLabel label="Docked from" value={dockedFromLabel} tone="interactive" />}
        </TelemetryGroup>

        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search ideas&hellip;"
            aria-label="Search the knowledge graph by idea name"
            className="w-56 border border-border-strong bg-graphite/80 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-text placeholder:text-text-muted focus:border-slate-bright focus:outline-none"
          />
          <TelemetryGroup align="end">
            {searchQuery.trim() && (
              <CoordinateLabel label={`${matchCount} match${matchCount === 1 ? "" : "es"}`} />
            )}
            {/* Desktop-mouse-specific instructions — hidden below lg (not md, where the node
                index reappears): tablet gets reduced detail (state + index, no hint prose), only
                desktop gets the full language. */}
            <div className="hidden flex-col items-end gap-1 lg:flex">
              <CoordinateLabel label="Hover" value="explore" />
              <CoordinateLabel label="Click" value="trace reasoning" />
              <CoordinateLabel label="Click empty space" value="return" />
            </div>
          </TelemetryGroup>
        </div>
      </div>

      {active && influence && (
        <div className="pointer-events-none absolute bottom-20 left-6 max-h-[60%] max-w-md overflow-y-auto">
          <NodeInspector title={active.label} summary={active.summary} detail={active.significance}>
            <RelationshipInspector
              heading="Influenced by"
              items={influence.influencedBy.map((link) => ({
                label: link.node.label,
                relationship: RELATIONSHIP_LABEL[link.type],
              }))}
              className="mt-3"
            />
            <RelationshipInspector
              heading="Influences"
              items={influence.influences.map((link) => ({
                label: link.node.label,
                relationship: RELATIONSHIP_LABEL[link.type],
              }))}
              className="mt-3"
            />
          </NodeInspector>
        </div>
      )}

      {/* Hidden below sm: a meta/reviewer note, the least essential element on a narrow screen. */}
      <div className="pointer-events-none absolute bottom-6 right-6 hidden sm:block">
        <MissionBadge>Prototype &middot; not integrated</MissionBadge>
      </div>
    </div>
  );
}
