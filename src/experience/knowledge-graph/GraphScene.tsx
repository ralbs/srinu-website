"use client";

import { memo, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clusterColor, NEUTRAL_NODE_COLOR, relationshipOpacity } from "@/experience/shared/graphVisualStyle";
import { priorNodeId, laterNodeId } from "@/experience/shared/knowledgeGraph";
import type { QualitySettings } from "@/experience/shared/useDeviceQualityTier";
import { COLOR_TOKENS } from "@/experience/shared/colorTokens";
import { projectToScreen } from "@/experience/shared/spatialAttachment";
import { dampToward } from "@/experience/shared/damping";
import { computeGraphLayout, maxDepth } from "./graphLayout";
import type { GraphState } from "./graphState";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

export interface GraphSceneProps {
  state: GraphState;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  quality: QualitySettings;
  reduced?: boolean;
  onHoverNode: (id: string | null) => void;
  onFocusNode: (id: string | null) => void;
}

const HOVER_COLOR = COLOR_TOKENS.slateBright;
const FOCUS_COLOR = COLOR_TOKENS.bronzeBright;
const RING_COLOR = COLOR_TOKENS.borderStrong;
const DIMMED_OPACITY = 0.12;

const MIN_WEIGHT = 1.6;
const MAX_WEIGHT = 4;
const MIN_RADIUS = 0.05;
const MAX_RADIUS = 0.1;

function radiusForWeight(weight: number): number {
  const t = THREE.MathUtils.clamp((weight - MIN_WEIGHT) / (MAX_WEIGHT - MIN_WEIGHT), 0, 1);
  return MIN_RADIUS + t * (MAX_RADIUS - MIN_RADIUS);
}

/**
 * Memoized deliberately: every prop here (`state` is a stable ref; `nodes`/`edges`/`quality` are
 * stable references from the parent; `onHoverNode`/`onFocusNode` are useCallback'd) never changes
 * after mount. Live interaction state (hover/focus/search) flows through `state`, read inside
 * useFrame — never through props — specifically so this component has no reason to re-render.
 * Without this memo, every hover/focus/search change in GraphExperience re-renders this whole
 * component tree; React Three Fiber then has to reconcile freshly-recreated inline event-handler
 * props for every node's meshes on the main thread, competing with the animation loop for frame
 * budget. This was a real, measured cause of multi-second stalls under CPU throttle — found via a
 * CDP trace, not guessed — see docs/PERFORMANCE.md.
 */
export const GraphScene = memo(function GraphScene({
  state,
  nodes,
  edges,
  quality,
  reduced = false,
  onHoverNode,
  onFocusNode,
}: GraphSceneProps) {
  const { camera, size } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const coreMaterialRefs = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const glowMaterialRefs = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const driftTime = useRef(0);
  const screenScratch = useRef(new THREE.Vector3());

  const layout = useMemo(() => computeGraphLayout(nodes, edges), [nodes, edges]);
  const depthCount = useMemo(() => maxDepth(layout) + 1, [layout]);

  const nodeColorCache = useMemo(() => {
    const cache: Record<string, THREE.Color> = {};
    nodes.forEach((node) => {
      cache[node._id] = new THREE.Color(clusterColor(node.cluster));
    });
    return cache;
  }, [nodes]);
  const neutralColor = useMemo(() => new THREE.Color(NEUTRAL_NODE_COLOR), []);
  const hoverColor = useMemo(() => new THREE.Color(HOVER_COLOR), []);
  const focusColor = useMemo(() => new THREE.Color(FOCUS_COLOR), []);

  // Ring guides — one thin circle per depth level, purely for legibility ("this is a layered
  // structure, foundational ideas at the center") — not derived from anything per se, just a
  // visual reference grid at the radii the layout already computed.
  const ringGuides = useMemo(() => {
    const rings: THREE.Line[] = [];
    for (let d = 0; d < depthCount; d += 1) {
      const radius = 0.7 + d * 1.35;
      const segments = quality.orbitSegments;
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= segments; i += 1) {
        const a = (i / segments) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: RING_COLOR, transparent: true, opacity: 0.35 });
      rings.push(new THREE.Line(geometry, material));
    }
    return rings;
  }, [depthCount, quality.orbitSegments]);

  // Edges with a directional gradient — brighter at the prior/foundational end, dimmer at the
  // later end, via vertex colors — so the direction of influence is visible, not just implied.
  const edgeLines = useMemo(() => {
    return edges.map((edge) => {
      const priorId = priorNodeId(edge);
      const laterId = laterNodeId(edge);
      const priorPos = layout[priorId];
      const laterPos = layout[laterId];
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(6);
      if (priorPos && laterPos) {
        positions[0] = priorPos.x;
        positions[1] = 0;
        positions[2] = priorPos.z;
        positions[3] = laterPos.x;
        positions[4] = 0;
        positions[5] = laterPos.z;
      }
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const priorColor = nodeColorCache[priorId] ?? neutralColor;
      const laterColorMuted = neutralColor;
      const colors = new Float32Array([
        priorColor.r,
        priorColor.g,
        priorColor.b,
        laterColorMuted.r,
        laterColorMuted.g,
        laterColorMuted.b,
      ]);
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: relationshipOpacity(edge.type),
      });
      return new THREE.Line(geometry, material);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edges, layout]);

  useFrame((_, delta) => {
    driftTime.current += delta;

    // Target opacity per node/edge — full emphasis for whichever set is active, dimmed elsewhere.
    // `emphasizedNodeIds` is computed by the interaction handlers in GraphExperience (on hover/
    // focus/search change), never here — see graphState.ts's note on why recomputing a graph
    // traversal every frame is exactly the bug the Orbital Atlas's Phase 1 review caught.
    const emphasized = state.emphasizedNodeIds;

    nodes.forEach((node) => {
      const target = !emphasized || emphasized.has(node._id) ? 1 : DIMMED_OPACITY;
      const current = state.nodeOpacity[node._id] ?? 1;
      state.nodeOpacity[node._id] = current + (target - current) * Math.min(delta * 4, 1);
    });
    edges.forEach((edge, i) => {
      const bothEmphasized = !emphasized || (emphasized.has(edge.source) && emphasized.has(edge.target));
      const target = bothEmphasized ? relationshipOpacity(edge.type) : DIMMED_OPACITY * 0.5;
      const current = state.edgeOpacity[i] ?? 1;
      state.edgeOpacity[i] = current + (target - current) * Math.min(delta * 4, 1);
    });

    nodes.forEach((node) => {
      const group = groupRefs.current[node._id];
      if (!group) return;
      const pos = layout[node._id];
      if (!pos) return;

      const isHovered = state.hoveredNodeId === node._id;
      const isFocused = state.focusedNodeId === node._id;

      // Subtle per-node breathing — liveliness without motion that would fight clicking. Phase
      // offset by depth+angle so nodes don't pulse in unison.
      const breathing = reduced || !quality.enableHoverPerturbation
        ? 0
        : Math.sin(driftTime.current * 0.8 + pos.depth * 1.7 + pos.angle) * 0.04;
      group.position.set(pos.x, breathing, pos.z);
      group.scale.setScalar(isHovered || isFocused ? 1.4 : 1);

      const core = coreMaterialRefs.current[node._id];
      if (core) {
        const targetColor = isFocused ? focusColor : isHovered ? hoverColor : nodeColorCache[node._id] ?? neutralColor;
        core.color.lerp(targetColor, Math.min(delta * 6, 1));
        core.opacity = state.nodeOpacity[node._id] ?? 1;
      }
      const glow = glowMaterialRefs.current[node._id];
      if (glow) {
        glow.opacity = (isHovered || isFocused ? 0.3 : 0.12) * (state.nodeOpacity[node._id] ?? 1);
      }
    });

    edgeLines.forEach((line, i) => {
      (line.material as THREE.LineBasicMaterial).opacity = state.edgeOpacity[i] ?? 1;
    });

    // Live screen-space position of whichever node is active, for NodeInspector to attach itself
    // to (see GraphState.screenPosition) — projects the node's base layout position, deliberately
    // *without* the per-node breathing offset applied above. The panel is polled at 12Hz (see
    // GraphHUD's useNodeScreenPosition), much slower than the ~60Hz breathing oscillation;
    // sampling a moving sine wave at an unrelated rate produces visible aliasing (small,
    // directionless jitter) rather than a smooth follow. The base position is static apart from
    // real camera motion, so it tracks cleanly at any poll rate. `null` when nothing is active or
    // the node has rotated behind the camera (projected z outside [-1, 1] in NDC space).
    const activeNodeId = state.focusedNodeId ?? state.hoveredNodeId;
    const activePos = activeNodeId ? layout[activeNodeId] : null;
    if (activePos) {
      screenScratch.current.set(activePos.x, 0, activePos.z);
      state.screenPosition = projectToScreen(camera, size, screenScratch.current);
    } else {
      state.screenPosition = null;
    }

    // Camera as observer — gentle idle drift when nothing is focused; a slow, deliberate approach
    // toward a focused node's neighborhood otherwise. Never an instant cut.
    const focusedPos = state.focusedNodeId ? layout[state.focusedNodeId] : null;
    let targetX = 0;
    let targetY = 8.6;
    let targetZ = 2.6;
    let targetFov = 46;
    if (focusedPos) {
      // A subtle bias toward the focused node, not an approach to it — a hub node's reasoning
      // chain can span the whole graph, so trying to frame all of it defeats the point of staying
      // elevated. The highlighted chain + dimmed rest do the visual work; this just orients
      // slightly toward where the action is, keeping the full ring structure in view.
      targetX = focusedPos.x * 0.22;
      targetY = 7.6;
      targetZ = 1.8 + focusedPos.z * 0.22;
      targetFov = 46;
    } else if (!reduced) {
      const dt = driftTime.current;
      targetX = Math.sin(dt * 0.05) * 0.4;
      targetZ = 2.6 + Math.sin(dt * 0.04 + 1) * 0.3;
    }

    const smoothing = reduced ? 1 : Math.min(delta * (focusedPos ? 1.6 : 0.6), 1);
    camera.position.x = dampToward(camera.position.x, targetX, smoothing);
    camera.position.y = dampToward(camera.position.y, targetY, smoothing);
    camera.position.z = dampToward(camera.position.z, targetZ, smoothing);
    camera.lookAt(
      focusedPos ? new THREE.Vector3(focusedPos.x * 0.35, 0, focusedPos.z * 0.35) : new THREE.Vector3(0, 0, 0),
    );
    if ("fov" in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      cam.fov = dampToward(cam.fov, targetFov, smoothing);
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {ringGuides.map((ring, i) => (
        <primitive key={`ring-${i}`} object={ring} />
      ))}

      {edgeLines.map((line, i) => (
        <primitive key={`edge-${edges[i].source}-${edges[i].target}`} object={line} />
      ))}

      {nodes.map((node) => {
        const pos = layout[node._id];
        if (!pos) return null;
        return (
          <group
            key={node._id}
            ref={(el) => {
              groupRefs.current[node._id] = el;
            }}
            position={[pos.x, 0, pos.z]}
            onPointerOver={(event) => {
              event.stopPropagation();
              onHoverNode(node._id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={(event) => {
              event.stopPropagation();
              if (state.hoveredNodeId === node._id) onHoverNode(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(event) => {
              event.stopPropagation();
              onFocusNode(state.focusedNodeId === node._id ? null : node._id);
            }}
          >
            <mesh>
              <sphereGeometry args={[0.32, 12, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            <mesh raycast={() => null}>
              <sphereGeometry args={[radiusForWeight(node.weight), 16, 16]} />
              <meshBasicMaterial
                ref={(el) => {
                  coreMaterialRefs.current[node._id] = el;
                }}
                color={nodeColorCache[node._id] ?? NEUTRAL_NODE_COLOR}
                transparent
              />
            </mesh>
            <mesh raycast={() => null}>
              <sphereGeometry args={[radiusForWeight(node.weight) * 2.4, 16, 16]} />
              <meshBasicMaterial
                ref={(el) => {
                  glowMaterialRefs.current[node._id] = el;
                }}
                color={nodeColorCache[node._id] ?? NEUTRAL_NODE_COLOR}
                transparent
                opacity={0.12}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
});
