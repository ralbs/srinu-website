import { gsap } from "@/lib/gsap";
import { gsapEasing } from "@/lib/motion";
import { genesisNodes, genesisConnections, GENESIS_DURATION } from "./genesisData";
import type { GenesisState } from "./genesisState";

export interface BuildTimelineArgs {
  nameEl: HTMLElement | null;
  epigraphEl: HTMLElement | null;
  rolesEl: HTMLElement | null;
  state: GenesisState;
  onComplete: () => void;
}

/**
 * The master ~19s choreography — see docs/MOTION.md's Signature Opening spec. One timeline
 * drives both DOM opacity (name/epigraph/roles, outside the Canvas) and the mutable GenesisState
 * object read every frame inside the R3F scene, so both halves stay perfectly in sync.
 */
export function buildGenesisTimeline({
  nameEl,
  epigraphEl,
  rolesEl,
  state,
  onComplete,
}: BuildTimelineArgs): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete });

  if (nameEl) {
    tl.to(nameEl, { opacity: 1, duration: 1.1, ease: gsapEasing.insertion }, 0);
  }

  // Preview-speed orbital motion eases down to real speed across the whole sequence, so node
  // arcs are visibly readable within seconds rather than needing the full 20–40s real period.
  tl.to(state, { timeScale: 1, duration: GENESIS_DURATION, ease: "power1.inOut" }, 0);

  genesisNodes.forEach((node) => {
    const nodeState = state.nodes[node.id];
    tl.to(
      nodeState,
      { reveal: 1, duration: 0.9, ease: gsapEasing.settle },
      node.appearAt,
    );
    tl.to(
      nodeState,
      { pathOpacity: 1, duration: 1.2, ease: "power1.out" },
      node.appearAt + 1.4,
    );
  });

  const connectionsStart = 12.5;
  genesisConnections.forEach((conn, i) => {
    tl.to(
      state.connections[i],
      { opacity: conn.bridge ? 0.28 : 0.5, duration: 0.6, ease: "power1.out" },
      connectionsStart + i * 0.32,
    );
  });

  tl.to(
    state,
    { cameraPullback: 1, duration: 2.2, ease: "power2.inOut" },
    GENESIS_DURATION - 3,
  );

  if (epigraphEl) {
    tl.to(epigraphEl, { opacity: 1, duration: 1 }, GENESIS_DURATION - 2);
  }
  if (rolesEl) {
    tl.to(rolesEl, { opacity: 1, duration: 1 }, GENESIS_DURATION - 1.4);
  }

  return tl;
}
