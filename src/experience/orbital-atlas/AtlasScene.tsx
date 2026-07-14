"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { orbitalPosition, orbitalPath } from "@/experience/shared/orbital-mechanics";
import type { QualitySettings } from "@/experience/shared/useDeviceQualityTier";
import { sectionBodies } from "./atlasData";
import { computeCameraTarget, createCameraTarget } from "./cameraRig";
import type { AtlasState } from "./atlasState";

export interface AtlasSceneProps {
  state: AtlasState;
  quality: QualitySettings;
  reduced?: boolean;
  onSelectBody: (id: string) => void;
  onHoverBody: (id: string | null) => void;
  /** Called once the camera has actually arrived at a "transfer" maneuver's target — the state
   *  machine settles into transferTarget only on real arrival, not a fixed timer. */
  onTransferArrived: () => void;
}

const NEUTRAL = "#9096a3";
const HOVER_COLOR = "#8fb4cc";
const SELECTED_COLOR = "#d9a06a";
const REFERENCE_COLOR = "#6e93ac";

// Pre-parsed once — `material.color.set("#hex")` re-parses the string every call, and this runs
// per body, per frame. Copying a cached THREE.Color avoids that repeated string parse.
const NEUTRAL_C = new THREE.Color(NEUTRAL);
const HOVER_C = new THREE.Color(HOVER_COLOR);
const SELECTED_C = new THREE.Color(SELECTED_COLOR);

// Arrival thresholds for ending a "transfer" maneuver.
const ARRIVAL_POSITION_EPSILON = 0.07;
const ARRIVAL_FOV_EPSILON = 0.5;

export function AtlasScene({
  state,
  quality,
  reduced = false,
  onSelectBody,
  onHoverBody,
  onTransferArrived,
}: AtlasSceneProps) {
  const { camera } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const coreMaterialRefs = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const positions = useRef<Record<string, THREE.Vector3>>({});
  const posScratch = useRef<[number, number, number]>([0, 0, 0]);
  const cameraTarget = useRef(createCameraTarget());
  const driftTime = useRef(0);

  sectionBodies.forEach((body) => {
    if (!positions.current[body.id]) positions.current[body.id] = new THREE.Vector3();
  });

  const pathLines = useMemo(() => {
    const map: Record<string, THREE.Line> = {};
    sectionBodies.forEach((body) => {
      const points = orbitalPath(body.elements, quality.orbitSegments).map(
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
  }, [quality.orbitSegments]);

  // A restrained reference-frame marker at the origin — not a body, not a glowing center.
  // Identity is the vantage point the system is measured from, so this reads as a coordinate
  // reticle rather than a sun other bodies orbit.
  const referenceMarker = useMemo(() => {
    const segments = 40;
    const radius = 0.11;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i += 1) {
      const a = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: REFERENCE_COLOR,
      transparent: true,
      opacity: 0.4,
    });
    return new THREE.Line(geometry, material);
  }, []);

  useFrame((_, delta) => {
    if (!reduced) {
      state.elapsedOrbitalTime += delta * state.timeScale;
    }
    const t = state.elapsedOrbitalTime;

    sectionBodies.forEach((body) => {
      // A selected body holds its position once approached — matching orbital velocity for the
      // rendezvous, not continuing to drift mid-maneuver. Without this the camera chases a
      // perpetually-moving target and settles into a pursuit lag that never satisfies arrival
      // (see the transfer-arrival check below). It resumes live orbital motion once deselected.
      const isHeld = state.selectedBodyId === body.id && state.orbitalState !== "observation";
      if (isHeld) return;
      orbitalPosition(body.elements, t, posScratch.current);
      positions.current[body.id].set(posScratch.current[0], posScratch.current[1], posScratch.current[2]);
    });

    sectionBodies.forEach((body) => {
      const group = groupRefs.current[body.id];
      if (!group) return;
      group.position.copy(positions.current[body.id]);

      const isHovered = state.hoveredBodyId === body.id;
      const isSelected = state.selectedBodyId === body.id;
      group.scale.setScalar(isHovered || isSelected ? 1.5 : 1);

      const material = coreMaterialRefs.current[body.id];
      if (material) {
        const targetColor = isSelected ? SELECTED_C : isHovered ? HOVER_C : NEUTRAL_C;
        if (!material.color.equals(targetColor)) material.color.copy(targetColor);
      }
    });

    // Camera: smoothed (inertial) approach to the current orbital state's target — never an
    // instant snap. Continuous ambient drift only during observation; a transfer or a settled
    // approach/capture/docked state should read as purposeful, not idly wandering.
    const selectedPos = state.selectedBodyId ? positions.current[state.selectedBodyId] : null;
    computeCameraTarget(
      cameraTarget.current,
      state.orbitalState,
      state.transferTarget,
      state.observationAltitude,
      selectedPos ?? null,
    );
    const target = cameraTarget.current;

    let driftX = 0;
    let driftY = 0;
    if (!reduced && state.orbitalState === "observation") {
      driftTime.current += delta;
      const dt = driftTime.current;
      driftX = Math.sin(dt * 0.06) * 0.06 + Math.sin(dt * 0.11 + 1.2) * 0.03;
      driftY = Math.cos(dt * 0.045) * 0.04 + Math.sin(dt * 0.09 + 0.6) * 0.02;
    }

    // A resting camera drifts gently (observer, not presentation camera — see docs/MOTION.md).
    // A transfer maneuver converges faster: it should read as a deliberate, few-second journey,
    // not an imperceptibly slow asymptotic approach that never quite satisfies arrival.
    const isTransferring = state.orbitalState === "transfer";
    const smoothing = reduced ? 1 : Math.min(delta * (isTransferring ? 2.4 : 0.9), 1);
    camera.position.x += (target.position.x + driftX - camera.position.x) * smoothing;
    camera.position.y += (target.position.y + driftY - camera.position.y) * smoothing;
    camera.position.z += (target.position.z - camera.position.z) * smoothing;
    camera.lookAt(target.lookAt);
    let remainingFov = 0;
    if ("fov" in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      remainingFov = target.fov - cam.fov;
      cam.fov += remainingFov * smoothing;
      cam.updateProjectionMatrix();
    }

    if (isTransferring) {
      const positionGap = camera.position.distanceTo(target.position);
      const arrived = positionGap < ARRIVAL_POSITION_EPSILON && Math.abs(remainingFov) < ARRIVAL_FOV_EPSILON;
      if (arrived || reduced) onTransferArrived();
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {sectionBodies.map((body) => (
        <primitive key={`path-${body.id}`} object={pathLines[body.id]} />
      ))}

      <primitive object={referenceMarker} />

      {sectionBodies.map((body) => (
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
    </>
  );
}
