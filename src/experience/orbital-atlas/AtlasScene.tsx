"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { orbitalPosition, orbitalPath } from "@/experience/shared/orbital-mechanics";
import type { QualitySettings } from "@/experience/shared/useDeviceQualityTier";
import { orbitalBodies, bodyToOrbitalElements } from "./atlasData";
import { computeCameraTarget } from "./cameraRig";
import type { AtlasState } from "./atlasState";

export interface AtlasSceneProps {
  state: AtlasState;
  quality: QualitySettings;
  reduced?: boolean;
  onSelectBody: (id: string) => void;
  onHoverBody: (id: string | null) => void;
  onMissedClick: () => void;
}

const NEUTRAL = "#9096a3";
const HOVER_COLOR = "#8fb4cc";
const SELECTED_COLOR = "#d9a06a";
const CENTER_COLOR = "#f2efe8";

const orbitingBodies = orbitalBodies.filter((b) => b.radiusAU > 0);

export function AtlasScene({
  state,
  quality,
  reduced = false,
  onSelectBody,
  onHoverBody,
  onMissedClick,
}: AtlasSceneProps) {
  const { camera } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const coreMaterialRefs = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const positions = useRef<Record<string, THREE.Vector3>>({});
  const driftTime = useRef(0);

  orbitingBodies.forEach((body) => {
    if (!positions.current[body.id]) positions.current[body.id] = new THREE.Vector3();
  });
  positions.current.identity = positions.current.identity ?? new THREE.Vector3(0, 0, 0);

  const elements = useMemo(
    () =>
      Object.fromEntries(
        orbitingBodies.map((body, index) => [body.id, bodyToOrbitalElements(body, index)]),
      ),
    [],
  );

  const pathLines = useMemo(() => {
    const map: Record<string, THREE.Line> = {};
    orbitingBodies.forEach((body) => {
      const points = orbitalPath(elements[body.id], quality.orbitSegments).map(
        ([x, y, z]) => new THREE.Vector3(x, y, z),
      );
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: NEUTRAL,
        transparent: true,
        opacity: 0.22,
      });
      map[body.id] = new THREE.Line(geometry, material);
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality.orbitSegments]);

  useFrame((_, delta) => {
    if (!reduced) {
      state.elapsedOrbitalTime += delta * state.timeScale;
    }
    const t = state.elapsedOrbitalTime;

    orbitingBodies.forEach((body) => {
      const [x, y, z] = orbitalPosition(elements[body.id], t);
      positions.current[body.id].set(x, y, z);
    });

    orbitingBodies.forEach((body) => {
      const group = groupRefs.current[body.id];
      if (!group) return;
      group.position.copy(positions.current[body.id]);

      const isHovered = state.hoveredBodyId === body.id;
      const isSelected = state.selectedBodyId === body.id;
      group.scale.setScalar(isHovered || isSelected ? 1.5 : 1);

      const material = coreMaterialRefs.current[body.id];
      if (material) {
        const targetColor = isSelected ? SELECTED_COLOR : isHovered ? HOVER_COLOR : NEUTRAL;
        material.color.set(targetColor);
      }
    });

    // Camera: smoothed (inertial) approach to the current zoom level's target — never an
    // instant snap. Continuous small drift only during the two ambient levels; a deliberate
    // approach toward a selected body should read as purposeful, not idly wandering.
    const selectedPos = state.selectedBodyId ? positions.current[state.selectedBodyId] : null;
    const target = computeCameraTarget(state.zoomLevel, selectedPos ?? null);

    const isAmbient = state.zoomLevel === "farOrbit" || state.zoomLevel === "systemOverview";
    let driftX = 0;
    let driftY = 0;
    if (!reduced && isAmbient) {
      driftTime.current += delta;
      const dt = driftTime.current;
      driftX = Math.sin(dt * 0.06) * 0.06 + Math.sin(dt * 0.11 + 1.2) * 0.03;
      driftY = Math.cos(dt * 0.045) * 0.04 + Math.sin(dt * 0.09 + 0.6) * 0.02;
    }

    const smoothing = reduced ? 1 : Math.min(delta * 0.9, 1);
    camera.position.x += (target.position.x + driftX - camera.position.x) * smoothing;
    camera.position.y += (target.position.y + driftY - camera.position.y) * smoothing;
    camera.position.z += (target.position.z - camera.position.z) * smoothing;
    camera.lookAt(target.lookAt);
    if ("fov" in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      cam.fov += (target.fov - cam.fov) * smoothing;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {orbitingBodies.map((body) => (
        <primitive key={`path-${body.id}`} object={pathLines[body.id]} />
      ))}

      {/* Identity — the gravitational center, fixed at the origin. */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.09, 20, 20]} />
        <meshBasicMaterial color={CENTER_COLOR} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.22, 20, 20]} />
        <meshBasicMaterial color={CENTER_COLOR} transparent opacity={0.1} depthWrite={false} />
      </mesh>

      {orbitingBodies.map((body) => (
        <group
          key={body.id}
          ref={(el) => {
            groupRefs.current[body.id] = el;
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            state.hoveredBodyId = body.id;
            onHoverBody(body.id);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            if (state.hoveredBodyId === body.id) state.hoveredBodyId = null;
            onHoverBody(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(event) => {
            event.stopPropagation();
            onSelectBody(body.id);
          }}
        >
          <mesh>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh raycast={() => null}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshBasicMaterial
              ref={(el) => {
                coreMaterialRefs.current[body.id] = el;
              }}
              color={NEUTRAL}
            />
          </mesh>
        </group>
      ))}

      <mesh
        onClick={(event) => {
          event.stopPropagation();
          onMissedClick();
        }}
        position={[0, 0, -4]}
      >
        <planeGeometry args={[50, 50]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}
