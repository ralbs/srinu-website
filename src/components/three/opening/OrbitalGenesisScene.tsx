"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { orbitalPosition, orbitalPath } from "@/lib/orbital-mechanics";
import { genesisNodes, genesisConnections, clusterColor } from "./genesisData";
import type { GenesisState } from "./genesisState";

export interface OrbitalGenesisSceneProps {
  state: GenesisState;
  /** Freezes orbital motion and hover perturbation — click-to-focus still works. See MOTION.md. */
  reduced?: boolean;
}

const BASE_CAMERA_Z = 7.2;
const PULLBACK_CAMERA_Z = 8.6;
const PERTURBATION_RADIUS = 1.8;
const PERTURBATION_STRENGTH = 0.12;

export function OrbitalGenesisScene({ state, reduced = false }: OrbitalGenesisSceneProps) {
  const { camera } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const glowRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const positions = useRef<Record<string, THREE.Vector3>>({});
  const [focusedId, setFocusedId] = useState<string | null>(null);

  genesisNodes.forEach((node) => {
    if (!positions.current[node.id]) {
      positions.current[node.id] = new THREE.Vector3();
    }
  });

  // Real THREE.Line instances built directly (not JSX <line>/<threeLine>) — R3F v9 renames the
  // `line` intrinsic to `threeLine` to avoid colliding with SVG's <line>, but that tag isn't
  // wired to THREE.Line in the runtime catalogue without an explicit `extend()` call. Building
  // the objects ourselves sidesteps the registration question entirely and lets us hold direct
  // references (no ref-callback indirection needed for the per-frame opacity/geometry writes).
  const pathLines = useMemo(() => {
    const map: Record<string, THREE.Line> = {};
    genesisNodes.forEach((node) => {
      const points = orbitalPath(node.elements).map(
        ([x, y, z]) => new THREE.Vector3(x, y, z),
      );
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: clusterColor(node.cluster),
        transparent: true,
        opacity: 0,
      });
      map[node.id] = new THREE.Line(geometry, material);
    });
    return map;
  }, []);

  const connectionLines = useMemo(
    () =>
      genesisConnections.map(() => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.BufferAttribute(new Float32Array(6), 3),
        );
        const material = new THREE.LineBasicMaterial({
          color: "#b7bec9",
          transparent: true,
          opacity: 0,
        });
        return new THREE.Line(geometry, material);
      }),
    [],
  );

  function focusNode(id: string) {
    state.focusedNodeId = id;
    setFocusedId(id);
  }

  function clearFocus() {
    state.focusedNodeId = null;
    setFocusedId(null);
  }

  useFrame((_, delta) => {
    if (!reduced) {
      state.elapsedOrbitalTime += delta * state.timeScale;
    }
    const t = state.elapsedOrbitalTime;

    genesisNodes.forEach((node) => {
      const [x, y, z] = orbitalPosition(node.elements, t);
      positions.current[node.id].set(x, y, z);
    });

    // Gravitational hover influence — nearby nodes nudge gently toward the hovered node.
    // Subtle by design: capped strength, radius-limited, framerate-independent via delta.
    // Skipped entirely under reduced motion — the composition stays fixed.
    const hoveredId = reduced ? null : state.hoveredNodeId;
    if (hoveredId && positions.current[hoveredId]) {
      const hoverPoint = positions.current[hoveredId];
      genesisNodes.forEach((node) => {
        if (node.id === hoveredId) return;
        const p = positions.current[node.id];
        const dist = p.distanceTo(hoverPoint);
        const influence = Math.max(0, 1 - dist / PERTURBATION_RADIUS) * PERTURBATION_STRENGTH;
        if (influence > 0) {
          p.lerp(hoverPoint, Math.min(influence * delta * 8, 0.4));
        }
      });
    }

    genesisNodes.forEach((node) => {
      const group = groupRefs.current[node.id];
      const nodeState = state.nodes[node.id];
      if (!group || !nodeState) return;

      group.position.copy(positions.current[node.id]);

      const isHovered = state.hoveredNodeId === node.id;
      const isFocused = state.focusedNodeId === node.id;
      const emphasis = isHovered || isFocused ? 1.6 : 1;
      group.scale.setScalar(nodeState.reveal * emphasis);

      const path = pathLines[node.id];
      if (path) {
        (path.material as THREE.LineBasicMaterial).opacity = nodeState.pathOpacity * 0.32;
      }

      const glow = glowRefs.current[node.id];
      if (glow) {
        (glow.material as THREE.MeshBasicMaterial).opacity =
          nodeState.reveal * (isHovered || isFocused ? 0.35 : 0.18);
      }
    });

    genesisConnections.forEach((conn, i) => {
      const line = connectionLines[i];
      if (!line) return;
      const a = positions.current[conn.from];
      const b = positions.current[conn.to];
      if (!a || !b) return;

      const posAttr = line.geometry.getAttribute("position") as THREE.BufferAttribute;
      posAttr.setXYZ(0, a.x, a.y, a.z);
      posAttr.setXYZ(1, b.x, b.y, b.z);
      posAttr.needsUpdate = true;

      (line.material as THREE.LineBasicMaterial).opacity = state.connections[i].opacity;
    });

    camera.position.z = THREE.MathUtils.lerp(
      BASE_CAMERA_Z,
      PULLBACK_CAMERA_Z,
      state.cameraPullback,
    );
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {genesisNodes.map((node) => (
        <primitive key={`path-${node.id}`} object={pathLines[node.id]} />
      ))}

      {genesisConnections.map((conn, i) => (
        <primitive key={`conn-${conn.from}-${conn.to}`} object={connectionLines[i]} />
      ))}

      {genesisNodes.map((node) => (
        <group
          key={node.id}
          ref={(el) => {
            groupRefs.current[node.id] = el;
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            state.hoveredNodeId = node.id;
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            if (state.hoveredNodeId === node.id) state.hoveredNodeId = null;
            document.body.style.cursor = "auto";
          }}
          onClick={(event) => {
            event.stopPropagation();
            focusNode(node.id);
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
            <meshBasicMaterial color={clusterColor(node.cluster)} />
          </mesh>
          <mesh
            raycast={() => null}
            ref={(el) => {
              glowRefs.current[node.id] = el;
            }}
          >
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshBasicMaterial
              color={clusterColor(node.cluster)}
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
          {focusedId === node.id && (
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
