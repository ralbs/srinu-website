"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { useDeviceQualityTier, QUALITY_PRESETS } from "@/experience/shared/useDeviceQualityTier";
import { GraphScene } from "./GraphScene";
import { GraphHUD } from "./GraphHUD";
import { GraphIndex } from "./GraphIndex";
import { StaticFallback } from "./StaticFallback";
import { createGraphState, recomputeEmphasis, searchMatches } from "./graphState";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

export interface GraphExperienceProps {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  /** An Atlas section id (matches KnowledgeNode.cluster) to arrive already exploring — see
   *  app/knowledge-graph-prototype/page.tsx's `?cluster=` handling. */
  initialCluster?: string | null;
  /** The section's human label, resolved server-side from the shared graph — shown as "docked
   *  from" context, not re-derived here. */
  initialClusterLabel?: string | null;
}

/**
 * Standalone prototype — deliberately NOT wired into the real site navigation yet. See
 * src/experience/knowledge-graph/README.md: prototype independently, measure performance,
 * present a design review before integrating.
 *
 * Keyboard accessibility is real here, not deferred (unlike the Opening's plan-only Phase 0
 * scaffold) — GraphIndex renders one real, tabbable button per node; keyboard focus and mouse
 * hover both write through the same handlers below, so either input method drives identical
 * visual state.
 */
export function GraphExperience({
  nodes,
  edges: allEdges,
  initialCluster = null,
  initialClusterLabel = null,
}: GraphExperienceProps) {
  const reduced = usePrefersReducedMotion();
  const hasWebGL = useHasWebGL();
  const qualityTier = useDeviceQualityTier();
  const quality = QUALITY_PRESETS[qualityTier];

  // The content layer's getKnowledgeEdges() returns the full shared graph (domains + sections);
  // restrict to edges whose endpoints are both in the node subset this instance was given — same
  // pattern OpeningExperience uses, so a stray cross-graph edge never appears here.
  const nodeIds = useMemo(() => new Set(nodes.map((n) => n._id)), [nodes]);
  const edges = useMemo(
    () => allEdges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target)),
    [allEdges, nodeIds],
  );

  const stateRef = useRef(createGraphState(nodes, edges, initialCluster));
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleHoverNode = useCallback(
    (id: string | null) => {
      stateRef.current.hoveredNodeId = id;
      recomputeEmphasis(stateRef.current, nodes, edges);
      setHoveredNodeId(id);
    },
    [nodes, edges],
  );

  const handleFocusNode = useCallback(
    (id: string | null) => {
      stateRef.current.focusedNodeId = id;
      recomputeEmphasis(stateRef.current, nodes, edges);
      setFocusedNodeId(id);
    },
    [nodes, edges],
  );

  const handleMissedClick = useCallback(() => {
    handleFocusNode(null);
  }, [handleFocusNode]);

  const handleSearchChange = useCallback(
    (value: string) => {
      stateRef.current.searchQuery = value;
      recomputeEmphasis(stateRef.current, nodes, edges);
      setSearchQuery(value);
    },
    [nodes, edges],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleFocusNode(null);
        handleHoverNode(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleFocusNode, handleHoverNode]);

  const matchCount = useMemo(
    () => (searchQuery.trim() ? searchMatches(searchQuery, nodes).size : 0),
    [searchQuery, nodes],
  );

  const cameraInit = useMemo(() => ({ position: [0, 8.6, 2.6] as [number, number, number], fov: 46 }), []);

  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0">
        {hasWebGL ? (
          <Canvas
            camera={cameraInit}
            dpr={quality.dpr}
            gl={{ alpha: true, antialias: quality.antialias }}
            onPointerMissed={handleMissedClick}
          >
            <GraphScene
              state={stateRef.current}
              nodes={nodes}
              edges={edges}
              quality={quality}
              reduced={reduced}
              onHoverNode={handleHoverNode}
              onFocusNode={handleFocusNode}
            />
          </Canvas>
        ) : (
          <StaticFallback nodes={nodes} edges={edges} />
        )}
      </div>

      <GraphHUD
        state={stateRef.current}
        nodes={nodes}
        edges={edges}
        hoveredNodeId={hoveredNodeId}
        focusedNodeId={focusedNodeId}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        matchCount={matchCount}
        dockedFromLabel={initialClusterLabel}
      />

      <GraphIndex
        nodes={nodes}
        focusedNodeId={focusedNodeId}
        onHoverNode={handleHoverNode}
        onFocusNode={handleFocusNode}
      />
    </div>
  );
}
