"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { nodeInfluence } from "@/experience/shared/knowledgeGraph";
import { missionSectionFor } from "@/experience/shared/missionTaxonomy";
import { clampToViewport } from "@/experience/shared/spatialAttachment";
import {
  StatusLine,
  CoordinateLabel,
  TelemetryGroup,
  NodeInspector,
  RelationshipInspector,
} from "@/components/mission-control";
import type { GraphState } from "./graphState";
import type { KnowledgeNode, KnowledgeEdge, RelationshipType } from "@/types/content";

export interface GraphHUDProps {
  state: GraphState;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  hoveredNodeId: string | null;
  focusedNodeId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  matchCount: number;
  /** Section label the visitor docked from in the Atlas, if they arrived via `?cluster=` — see
   *  app/knowledge/page.tsx. Persistent context, not tied to hover/focus state. */
  dockedFromLabel?: string | null;
}

const POLL_INTERVAL_MS = 83; // ~12Hz — same cadence as the Atlas/Transition Engine telemetry

/** Mirrors `state.screenPosition` into React state at the same cadence the rest of this codebase
 *  polls per-frame engine state — GraphHUD is already a sibling of the Canvas (see
 *  GraphExperience.tsx), never its ancestor, so this has nothing to cascade into the R3F tree. */
function useNodeScreenPosition(state: GraphState) {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      setPosition(state.screenPosition ? { ...state.screenPosition } : null);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [state]);
  return position;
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
 * `p-6`, not a header-clearance hack: `app/knowledge/page.tsx` places this experience in an
 * in-flow `relative h-[100svh]` section (the same pattern `OpeningExperience` already uses on
 * Home), which sits below the sticky site header in normal document flow rather than covering it
 * via `fixed inset-0` — see AtlasHUD.tsx for the fuller account of this integration pattern.
 */
export function GraphHUD({
  state,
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
  const activeSection = active ? missionSectionFor(active.cluster) : undefined;
  const screenPosition = useNodeScreenPosition(state);

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    onSearchChange(event.target.value);
  }

  return (
    <div className="absolute inset-0 p-6">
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
        <div
          className="pointer-events-none absolute max-h-[60%] max-w-md overflow-y-auto transition-all duration-150 ease-out"
          style={clampToViewport(screenPosition?.x ?? 24, screenPosition?.y ?? 500, { maxHeightFraction: 0.6 })}
        >
          <NodeInspector
            title={active.label}
            eyebrow={activeSection ? `${activeSection.code} · ${activeSection.label}` : undefined}
            summary={active.summary}
            detail={active.significance}
          >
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
    </div>
  );
}
