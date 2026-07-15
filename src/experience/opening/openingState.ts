import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";
import { relationshipOpacity } from "./visualStyle";

export interface NodeState {
  /** 0–1, drives the node mesh's opacity/scale as it becomes perceptible. */
  reveal: number;
  /** 0–1, how far this node's orbital path has brightened above its always-present baseline. */
  pathOpacity: number;
  /** 0 = neutral/undifferentiated color, 1 = full cluster color. See visualStyle.ts. */
  colorProgress: number;
}

export interface EdgeState {
  opacity: number;
}

/**
 * Plain mutable object, not React state — tweened directly by GSAP and read every frame inside
 * useFrame. Re-rendering React 60 times a second for this would be wasteful; this is the
 * standard R3F + GSAP pattern for continuous, high-frequency animation.
 */
export interface OpeningState {
  timeScale: number;
  elapsedOrbitalTime: number;
  cameraPullback: number;
  hoveredNodeId: string | null;
  focusedNodeId: string | null;
  /** Labels are earned, not presented — see docs/MOTION.md. False until late in the sequence. */
  labelsEarned: boolean;
  nodes: Record<string, NodeState>;
  edges: EdgeState[];
}

export function createOpeningState(
  nodes: KnowledgeNode[],
  edges: KnowledgeEdge[],
): OpeningState {
  const nodeState: Record<string, NodeState> = {};
  nodes.forEach((n) => {
    nodeState[n._id] = { reveal: 0, pathOpacity: 0, colorProgress: 0 };
  });

  return {
    timeScale: 6,
    elapsedOrbitalTime: 0,
    cameraPullback: 0,
    hoveredNodeId: null,
    focusedNodeId: null,
    labelsEarned: false,
    nodes: nodeState,
    edges: edges.map(() => ({ opacity: 0 })),
  };
}

/** Reduced-motion / no-WebGL — jump straight to the fully-assembled, fully-earned resting state. */
export function applySettledState(state: OpeningState, edges: KnowledgeEdge[]): void {
  state.timeScale = 1;
  state.cameraPullback = 1;
  state.labelsEarned = true;
  Object.values(state.nodes).forEach((n) => {
    n.reveal = 1;
    n.pathOpacity = 1;
    n.colorProgress = 1;
  });
  state.edges.forEach((e, i) => {
    const edgeType = edges[i]?.type;
    e.opacity = edgeType ? relationshipOpacity(edgeType) : 0.4;
  });
}
