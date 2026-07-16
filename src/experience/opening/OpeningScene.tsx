"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { orbitalPosition, orbitalPath } from "@/experience/shared/orbital-mechanics";
import { assignOrbitalElements } from "@/experience/shared/orbitAssignment";
import type { QualitySettings } from "@/experience/shared/useDeviceQualityTier";
import { COLOR_TOKENS } from "@/experience/shared/colorTokens";
import { dampToward } from "@/experience/shared/damping";
import { clusterColor, NEUTRAL_NODE_COLOR } from "./visualStyle";
import type { OpeningState } from "./openingState";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

export interface OpeningSceneProps {
  state: OpeningState;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  quality: QualitySettings;
  /** Freezes orbital motion, camera drift, and hover perturbation. See MOTION.md. */
  reduced?: boolean;
}

const BASE_CAMERA_Z = 7.2;
const PULLBACK_CAMERA_Z = 8.6;
const PERTURBATION_RADIUS = 1.8;
const PERTURBATION_STRENGTH = 0.12;
/** Paths are never fully invisible — the structure is discovered, not built. See MOTION.md. */
const PATH_BASELINE_OPACITY = 0.05;
const PATH_MAX_OPACITY = 0.32;

export function OpeningScene({
  state,
  nodes,
  edges,
  quality,
  reduced = false,
}: OpeningSceneProps) {
  const { camera } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const glowRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const coreMaterialRefs = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const positions = useRef<Record<string, THREE.Vector3>>({});
  const driftTime = useRef(0);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const orbitalElements = useMemo(
    () =>
      Object.fromEntries(
        nodes.map((node, index) => [node._id, assignOrbitalElements(node, index, nodes.length)]),
      ),
    [nodes],
  );

  nodes.forEach((node) => {
    if (!positions.current[node._id]) {
      positions.current[node._id] = new THREE.Vector3();
    }
  });

  // Real THREE.Line instances built directly (not JSX <line>/<threeLine>) — R3F v9 renames the
  // `line` intrinsic to `threeLine` to avoid colliding with SVG's <line>, but that tag isn't
  // wired to THREE.Line in the runtime catalogue without an explicit `extend()` call. Building
  // the objects ourselves sidesteps the registration question entirely and lets us hold direct
  // references (no ref-callback indirection needed for the per-frame opacity/geometry writes).
  const pathLines = useMemo(() => {
    const map: Record<string, THREE.Line> = {};
    nodes.forEach((node) => {
      const points = orbitalPath(orbitalElements[node._id], quality.orbitSegments).map(
        ([x, y, z]) => new THREE.Vector3(x, y, z),
      );
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      // Paths start visible at their baseline immediately — the structure already existed
      // before any node was noticed; opacity here only ever adds ON TOP of that baseline.
      const material = new THREE.LineBasicMaterial({
        color: clusterColor(node.cluster),
        transparent: true,
        opacity: PATH_BASELINE_OPACITY,
      });
      map[node._id] = new THREE.Line(geometry, material);
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, quality.orbitSegments]);

  const connectionLines = useMemo(
    () =>
      edges.map(() => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
        const material = new THREE.LineBasicMaterial({
          color: COLOR_TOKENS.silver,
          transparent: true,
          opacity: 0,
        });
        return new THREE.Line(geometry, material);
      }),
    [edges],
  );

  function focusNode(id: string) {
    state.focusedNodeId = id;
    setFocusedId(id);
  }

  function clearFocus() {
    state.focusedNodeId = null;
    setFocusedId(null);
  }

  const neutralColor = useMemo(() => new THREE.Color(NEUTRAL_NODE_COLOR), []);
  const clusterColorCache = useMemo(() => {
    const cache: Record<string, THREE.Color> = {};
    nodes.forEach((node) => {
      cache[node._id] = new THREE.Color(clusterColor(node.cluster));
    });
    return cache;
  }, [nodes]);

  useFrame((_, delta) => {
    if (!reduced) {
      state.elapsedOrbitalTime += delta * state.timeScale;
    }
    const t = state.elapsedOrbitalTime;

    nodes.forEach((node) => {
      const [x, y, z] = orbitalPosition(orbitalElements[node._id], t);
      positions.current[node._id].set(x, y, z);
    });

    // Gravitational hover influence — nearby nodes nudge gently toward the hovered node.
    // Subtle by design: capped strength, radius-limited, framerate-independent via delta.
    // Skipped under reduced motion or on low-quality devices (see useDeviceQualityTier).
    const hoveredId = reduced || !quality.enableHoverPerturbation ? null : state.hoveredNodeId;
    if (hoveredId && positions.current[hoveredId]) {
      const hoverPoint = positions.current[hoveredId];
      nodes.forEach((node) => {
        if (node._id === hoveredId) return;
        const p = positions.current[node._id];
        const dist = p.distanceTo(hoverPoint);
        const influence = Math.max(0, 1 - dist / PERTURBATION_RADIUS) * PERTURBATION_STRENGTH;
        if (influence > 0) {
          p.lerp(hoverPoint, Math.min(influence * delta * 8, 0.4));
        }
      });
    }

    nodes.forEach((node) => {
      const group = groupRefs.current[node._id];
      const nodeState = state.nodes[node._id];
      if (!group || !nodeState) return;

      group.position.copy(positions.current[node._id]);

      const isHovered = state.hoveredNodeId === node._id;
      const isFocused = state.focusedNodeId === node._id;
      const emphasis = isHovered || isFocused ? 1.6 : 1;
      group.scale.setScalar(nodeState.reveal * emphasis);

      const path = pathLines[node._id];
      if (path) {
        (path.material as THREE.LineBasicMaterial).opacity =
          PATH_BASELINE_OPACITY +
          nodeState.pathOpacity * (PATH_MAX_OPACITY - PATH_BASELINE_OPACITY);
      }

      const target = clusterColorCache[node._id];
      if (target) {
        const core = coreMaterialRefs.current[node._id];
        if (core) core.color.copy(neutralColor).lerp(target, nodeState.colorProgress);
        const glow = glowRefs.current[node._id];
        if (glow) {
          const glowMat = glow.material as THREE.MeshBasicMaterial;
          glowMat.color.copy(neutralColor).lerp(target, nodeState.colorProgress);
          glowMat.opacity = nodeState.reveal * (isHovered || isFocused ? 0.35 : 0.18);
        }
      }
    });

    edges.forEach((edge, i) => {
      const line = connectionLines[i];
      if (!line) return;
      const a = positions.current[edge.source];
      const b = positions.current[edge.target];
      if (!a || !b) return;

      const posAttr = line.geometry.getAttribute("position") as THREE.BufferAttribute;
      posAttr.setXYZ(0, a.x, a.y, a.z);
      posAttr.setXYZ(1, b.x, b.y, b.z);
      posAttr.needsUpdate = true;

      (line.material as THREE.LineBasicMaterial).opacity = state.edges[i].opacity;
    });

    // Camera as observer, not presenter: continuous slow drift and lagged (inertial) approach
    // to its target rather than an instant snap — see docs/MOTION.md. Reduced motion holds it
    // perfectly still instead.
    if (reduced) {
      camera.position.set(0, 0, PULLBACK_CAMERA_Z);
    } else {
      driftTime.current += delta;
      const dt = driftTime.current;
      const driftX = Math.sin(dt * 0.07) * 0.05 + Math.sin(dt * 0.13 + 1.7) * 0.025;
      const driftY = Math.cos(dt * 0.05) * 0.035 + Math.sin(dt * 0.11 + 0.4) * 0.02;
      const targetZ = THREE.MathUtils.lerp(BASE_CAMERA_Z, PULLBACK_CAMERA_Z, state.cameraPullback);

      camera.position.x = dampToward(camera.position.x, driftX, Math.min(delta * 0.5, 1));
      camera.position.y = dampToward(camera.position.y, driftY, Math.min(delta * 0.5, 1));
      camera.position.z = dampToward(camera.position.z, targetZ, Math.min(delta * 0.7, 1));
    }
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {nodes.map((node) => (
        <primitive key={`path-${node._id}`} object={pathLines[node._id]} />
      ))}

      {edges.map((edge, i) => (
        <primitive key={`edge-${edge.source}-${edge.target}`} object={connectionLines[i]} />
      ))}

      {nodes.map((node) => (
        <group
          key={node._id}
          ref={(el) => {
            groupRefs.current[node._id] = el;
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            state.hoveredNodeId = node._id;
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            if (state.hoveredNodeId === node._id) state.hoveredNodeId = null;
            document.body.style.cursor = "auto";
          }}
          onClick={(event) => {
            event.stopPropagation();
            focusNode(node._id);
          }}
        >
          {/* Invisible, generously-sized hit target — the visible spheres below are much
              smaller than a comfortable click/tap area, so interaction is handled separately
              from what's actually painted. */}
          <mesh>
            <sphereGeometry args={[0.3, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh raycast={() => null}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshBasicMaterial
              ref={(el) => {
                coreMaterialRefs.current[node._id] = el;
              }}
              color={NEUTRAL_NODE_COLOR}
            />
          </mesh>
          <mesh
            raycast={() => null}
            ref={(el) => {
              glowRefs.current[node._id] = el;
            }}
          >
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshBasicMaterial
              color={NEUTRAL_NODE_COLOR}
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
          {/* Labels are earned, not presented — withheld until late in the sequence even if the
              visitor clicks early. See docs/MOTION.md. */}
          {focusedId === node._id && state.labelsEarned && (
            <Html center distanceFactor={7} style={{ pointerEvents: "none" }}>
              <div
                className="whitespace-nowrap rounded-sm border border-border-strong bg-graphite/90 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-text"
                onClick={(e) => e.stopPropagation()}
              >
                {node.label}
              </div>
            </Html>
          )}
        </group>
      ))}

      {/* Invisible-but-raycastable backplane: clicking empty space undocks the focused node. */}
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          clearFocus();
        }}
        position={[0, 0, -3]}
      >
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}
