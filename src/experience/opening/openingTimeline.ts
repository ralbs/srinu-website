import { gsap } from "@/lib/gsap";
import { gsapEasing } from "@/lib/motion";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";
import type { OpeningState } from "./openingState";
import { relationshipOpacity } from "./visualStyle";

export const OPENING_DURATION = 19; // seconds, matches the ~15-20s brief

const ARRIVAL_START = 2.5;
const ARRIVAL_SPACING = 1.1;
const CONNECTIONS_START = 12.5;
const CONNECTIONS_SPACING = 0.32;
const COLOR_START = 12.5;
const COLOR_DURATION = 4;
const LABELS_EARNED_AT = 17;

export interface BuildTimelineArgs {
  nameEl: HTMLElement | null;
  epigraphEl: HTMLElement | null;
  rolesEl: HTMLElement | null;
  state: OpeningState;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  onComplete: () => void;
}

/**
 * The master ~19s choreography — see docs/MOTION.md's Signature Opening spec. One timeline
 * drives both DOM opacity (name/epigraph/roles, outside the Canvas) and the mutable OpeningState
 * object read every frame inside the R3F scene, so both halves stay perfectly in sync.
 *
 * Framing is discovery, not creation (per the Phase 0 review): nodes quietly come into focus
 * (no overshoot/pop), start in a neutral undifferentiated color and only take on their cluster
 * identity as relationships resolve, and text labels don't become available until late — motion
 * and pattern come first, labels are earned last. See visualStyle.ts and OpeningScene's baseline
 * path opacity for the "the structure already existed" half of this.
 */
export function buildOpeningTimeline({
  nameEl,
  epigraphEl,
  rolesEl,
  state,
  nodes,
  edges,
  onComplete,
}: BuildTimelineArgs): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete });

  if (nameEl) {
    tl.to(nameEl, { opacity: 1, duration: 1.1, ease: "power2.out" }, 0);
  }

  // Preview-speed orbital motion eases down to real speed across the whole sequence, so node
  // arcs are visibly readable within seconds rather than needing the full 20–40s real period.
  tl.to(state, { timeScale: 1, duration: OPENING_DURATION, ease: gsapEasing.transfer }, 0);

  nodes.forEach((node, index) => {
    const nodeState = state.nodes[node._id];
    if (!nodeState) return;
    const appearAt = ARRIVAL_START + index * ARRIVAL_SPACING;

    // Quiet fade into focus — no overshoot, no "popping into existence." Discovery, not creation.
    tl.to(nodeState, { reveal: 1, duration: 1.1, ease: "power2.out" }, appearAt);
    tl.to(nodeState, { pathOpacity: 1, duration: 1.4, ease: "power1.out" }, appearAt + 1.2);
  });

  edges.forEach((edge, i) => {
    tl.to(
      state.edges[i],
      { opacity: relationshipOpacity(edge.type), duration: 0.6, ease: "power1.out" },
      CONNECTIONS_START + i * CONNECTIONS_SPACING,
    );
  });

  // Nodes gain their cluster identity together as relationships resolve — color is the visual
  // encoding of "which group this belongs to," so it arrives with the connections, not before.
  nodes.forEach((node) => {
    const nodeState = state.nodes[node._id];
    if (!nodeState) return;
    tl.to(
      nodeState,
      { colorProgress: 1, duration: COLOR_DURATION, ease: gsapEasing.transfer },
      COLOR_START,
    );
  });

  tl.to(state, { cameraPullback: 1, duration: 2.2, ease: "power2.inOut" }, OPENING_DURATION - 3);

  // Labels are earned last — see docs/MOTION.md's Motion → Pattern → Relationships → Meaning →
  // Labels progression.
  tl.call(() => {
    state.labelsEarned = true;
  }, undefined, LABELS_EARNED_AT);

  if (epigraphEl) {
    tl.to(epigraphEl, { opacity: 1, duration: 1 }, OPENING_DURATION - 2);
  }
  if (rolesEl) {
    tl.to(rolesEl, { opacity: 1, duration: 1 }, OPENING_DURATION - 1.4);
  }

  return tl;
}
