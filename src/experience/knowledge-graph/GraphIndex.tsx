"use client";

import { memo } from "react";
import type { KnowledgeNode } from "@/types/content";

export interface GraphIndexProps {
  nodes: KnowledgeNode[];
  focusedNodeId: string | null;
  onHoverNode: (id: string | null) => void;
  onFocusNode: (id: string | null) => void;
}

/**
 * A real, tabbable list of nodes — the keyboard path into the graph, not a decorative afterthought.
 * Keyboard focus on a button drives the same highlight as mouse hover over the 3D node; Enter/
 * Space (native button activation) drives the same "focus" as clicking it. A sighted mouse user
 * can ignore this entirely; a keyboard or screen-reader user gets full access to every node and
 * its relationships through GraphHUD's detail panel, which reads whichever node is hovered *or*
 * focused — including via this list.
 *
 * Memoized: this list's own props don't change while the user is typing into GraphHUD's search
 * input (only `searchQuery`/`matchCount` do, and those live on GraphHUD, not here) — without this,
 * every keystroke re-renders all 9 buttons for no reason. See GraphScene's memo comment for the
 * fuller story (found via a CDP trace during Phase 2 profiling).
 */
export const GraphIndex = memo(function GraphIndex({
  nodes,
  focusedNodeId,
  onHoverNode,
  onFocusNode,
}: GraphIndexProps) {
  return (
    <nav
      aria-label="Knowledge graph index"
      className="pointer-events-auto absolute left-6 top-24 flex max-h-[60%] flex-col gap-0.5 overflow-y-auto"
    >
      {nodes.map((node) => (
        <button
          key={node._id}
          type="button"
          onFocus={() => onHoverNode(node._id)}
          onBlur={() => onHoverNode(null)}
          onMouseEnter={() => onHoverNode(node._id)}
          onMouseLeave={() => onHoverNode(null)}
          onClick={() => onFocusNode(focusedNodeId === node._id ? null : node._id)}
          className={`mono-label px-2 py-1 text-left transition-colors duration-150 hover:text-text focus-visible:outline focus-visible:outline-1 focus-visible:outline-slate-bright ${
            focusedNodeId === node._id ? "text-bronze-bright" : "text-text-muted"
          }`}
        >
          {node.label}
        </button>
      ))}
    </nav>
  );
});
