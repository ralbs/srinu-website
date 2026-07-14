import type { GenesisNode, GenesisConnection } from "./genesisData";

export interface NodeState {
  /** 0–1, drives the node mesh's scale/opacity as it "arrives" */
  reveal: number;
  /** 0–1, opacity of that node's orbital path line */
  pathOpacity: number;
}

export interface ConnectionState {
  opacity: number;
}

/**
 * Plain mutable object, not React state — tweened directly by GSAP and read every frame inside
 * useFrame. Re-rendering React 60 times a second for this would be wasteful; this is the
 * standard R3F + GSAP pattern for continuous, high-frequency animation.
 */
export interface GenesisState {
  timeScale: number;
  elapsedOrbitalTime: number;
  cameraPullback: number;
  hoveredNodeId: string | null;
  focusedNodeId: string | null;
  nodes: Record<string, NodeState>;
  connections: ConnectionState[];
}

export function createGenesisState(
  nodes: GenesisNode[],
  connections: GenesisConnection[],
): GenesisState {
  const nodeState: Record<string, NodeState> = {};
  nodes.forEach((n) => {
    nodeState[n.id] = { reveal: 0, pathOpacity: 0 };
  });

  return {
    timeScale: 6,
    elapsedOrbitalTime: 0,
    cameraPullback: 0,
    hoveredNodeId: null,
    focusedNodeId: null,
    nodes: nodeState,
    connections: connections.map(() => ({ opacity: 0 })),
  };
}

/** Used for reduced-motion / no-WebGL — jump straight to the fully-assembled resting state. */
export function applySettledState(
  state: GenesisState,
  connections: GenesisConnection[],
): void {
  state.timeScale = 1;
  state.cameraPullback = 1;
  Object.values(state.nodes).forEach((n) => {
    n.reveal = 1;
    n.pathOpacity = 1;
  });
  state.connections.forEach((c, i) => {
    c.opacity = connections[i]?.bridge ? 0.28 : 0.5;
  });
}
