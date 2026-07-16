"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { orbitalPosition, orbitalPath } from "@/experience/shared/orbital-mechanics";
import type { QualitySettings } from "@/experience/shared/useDeviceQualityTier";
import { stepTransition, releaseToObservation, type TransitionState } from "@/experience/shared/transitionEngine";
import { COLOR_TOKENS } from "@/experience/shared/colorTokens";
import { projectToScreen } from "@/experience/shared/spatialAttachment";
import { dampToward } from "@/experience/shared/damping";
import { sectionBodies } from "./atlasData";
import { computeCameraTarget, createCameraTarget } from "./cameraRig";
import type { AtlasState } from "./atlasState";

export interface AtlasSceneProps {
  state: AtlasState;
  /** Owned by the parent, shared with the Transition Engine — see AtlasExperience.tsx. Any
   *  discrete rest-tier maneuver (approach/capture/docked/return-to-observation) is requested
   *  there and stepped here every frame; this component never calls `requestTransition` itself. */
  transitionState: TransitionState;
  /** Written every frame with each body's live orbital position — shared with the parent so a
   *  click handler outside this component can read "where is the selected body right now" at the
   *  moment it requests a transition, without this component needing to know about requests. */
  positions: React.RefObject<Record<string, THREE.Vector3>>;
  quality: QualitySettings;
  reduced?: boolean;
  onSelectBody: (id: string) => void;
}

const NEUTRAL = COLOR_TOKENS.textMuted;
const HOVER_COLOR = COLOR_TOKENS.slateBright;
const SELECTED_COLOR = COLOR_TOKENS.bronzeBright;
const REFERENCE_COLOR = COLOR_TOKENS.slate;

// Pre-parsed once — `material.color.set("#hex")` re-parses the string every call, and this runs
// per body, per frame. Copying a cached THREE.Color avoids that repeated string parse.
const NEUTRAL_C = new THREE.Color(NEUTRAL);
const HOVER_C = new THREE.Color(HOVER_COLOR);
const SELECTED_C = new THREE.Color(SELECTED_COLOR);

/**
 * The invisible click/hover hitbox is scaled every frame to hold a roughly constant *angular*
 * size instead of a fixed world-space one. A fixed radius can't serve every rest tier: sized for
 * comfortable clicking at observation's ~10-17 unit camera distance, the same sphere at docked
 * range (~0.56 units — see cameraRig.ts's DOCKED offset) subtends more than the entire 30° FOV,
 * covering the whole frame. That's not a hypothetical: it was an actual dead end found end-to-end
 * testing this Phase 3 adoption's return-to-observation flow — "click empty space to return"
 * had no empty space left to click. `HITBOX_BASE_RADIUS` is the size at `HITBOX_REFERENCE_DISTANCE`
 * (roughly a typical observation-tier viewing distance); closer tiers scale it down proportionally,
 * clamped so it never vanishes or balloons.
 */
const HITBOX_BASE_RADIUS = 0.32;
const HITBOX_REFERENCE_DISTANCE = 12;
const HITBOX_MIN_RADIUS = 0.05;
const HITBOX_MAX_RADIUS = 0.4;
const hitboxScratch = new THREE.Vector3();
const ORIGIN = new THREE.Vector3(0, 0, 0);

export function AtlasScene({
  state,
  transitionState,
  positions,
  quality,
  reduced = false,
  onSelectBody,
}: AtlasSceneProps) {
  const { camera, size } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const coreMaterialRefs = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const hitboxRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const posScratch = useRef<[number, number, number]>([0, 0, 0]);
  const observationTarget = useRef(createCameraTarget());
  const driftTime = useRef(0);
  const screenScratch = useRef(new THREE.Vector3());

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

  // A restrained trajectory construction line — the reference frame to whichever body is
  // hovered/selected, echoing engineering-drawing construction/reference lines rather than
  // decoration: it states a real relationship (this is the body currently under consideration)
  // the HUD's own distance/affinity readouts already describe in text. Fades in/out rather than
  // snapping, and stays a thin dash, never competing with the orbital paths themselves. Phase 4
  // refinement brief's "signature details" — recognition without visual noise.
  const constructionLine = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints([ORIGIN, ORIGIN]);
    const material = new THREE.LineDashedMaterial({
      color: REFERENCE_COLOR,
      transparent: true,
      opacity: 0,
      dashSize: 0.08,
      gapSize: 0.06,
    });
    const line = new THREE.Line(geometry, material);
    line.computeLineDistances();
    return line;
  }, []);

  useFrame((_, delta) => {
    if (!reduced) {
      state.elapsedOrbitalTime += delta * state.timeScale;
    }
    const t = state.elapsedOrbitalTime;

    sectionBodies.forEach((body) => {
      // A selected body holds its position once approached — matching orbital velocity for the
      // rendezvous, not continuing to drift mid-maneuver. Without this the camera chases a
      // perpetually-moving target the Transition Engine can never actually reach (its destination
      // is fixed the moment a transition is requested). It resumes live orbital motion once
      // deselected.
      const isHeld = state.selectedBodyId === body.id && state.restState !== "observation";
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
      const groupScale = isHovered || isSelected ? 1.5 : 1;
      group.scale.setScalar(groupScale);

      const material = coreMaterialRefs.current[body.id];
      if (material) {
        const targetColor = isSelected ? SELECTED_C : isHovered ? HOVER_C : NEUTRAL_C;
        if (!material.color.equals(targetColor)) material.color.copy(targetColor);
      }

      // Keep the hitbox's *world-space* radius purely distance-driven (see the constant block
      // above) by dividing out the group's own hover/select scale — otherwise a selected body's
      // already-shrunk-for-distance hitbox would grow back by 1.5x from group.scale alone.
      const hitbox = hitboxRefs.current[body.id];
      if (hitbox) {
        const distance = hitboxScratch.copy(camera.position).distanceTo(positions.current[body.id]);
        const worldRadius = THREE.MathUtils.clamp(
          HITBOX_BASE_RADIUS * (distance / HITBOX_REFERENCE_DISTANCE),
          HITBOX_MIN_RADIUS,
          HITBOX_MAX_RADIUS,
        );
        hitbox.scale.setScalar(worldRadius / HITBOX_BASE_RADIUS / groupScale);
      }
    });

    // Trajectory construction line — origin to whichever body is under consideration, fading
    // with it rather than snapping (see the useMemo above for why this exists).
    {
      const attachId = state.selectedBodyId ?? state.hoveredBodyId;
      const lineMaterial = constructionLine.material as THREE.LineDashedMaterial;
      const targetOpacity = attachId ? 0.35 : 0;
      lineMaterial.opacity += (targetOpacity - lineMaterial.opacity) * Math.min(delta * 4, 1);
      if (attachId) {
        const bodyPos = positions.current[attachId];
        const posAttr = constructionLine.geometry.attributes.position as THREE.BufferAttribute;
        posAttr.setXYZ(0, ORIGIN.x, ORIGIN.y, ORIGIN.z);
        posAttr.setXYZ(1, bodyPos.x, bodyPos.y, bodyPos.z);
        posAttr.needsUpdate = true;
        constructionLine.computeLineDistances();
      }
    }

    // Camera: a discrete rest-tier maneuver (any transfer requested by a click — see
    // AtlasExperience.tsx's requestAtlasTransition) is owned entirely by the shared Transition
    // Engine once requested; this component only steps it and applies the result. Continuous,
    // scroll-driven observation-altitude control has no fixed destination for the engine's
    // trapezoidal profile to aim at, so it stays a bespoke ease, exactly as before Phase 3.
    if (transitionState.phase !== "observation") {
      stepTransition(transitionState, delta, reduced);
      camera.position.copy(transitionState.position);
      camera.lookAt(transitionState.lookAt);
      if ("fov" in camera) {
        const cam = camera as THREE.PerspectiveCamera;
        cam.fov = transitionState.fov;
        cam.updateProjectionMatrix();
      }
      // A maneuver that just settled back into the observation tier hands continuous camera
      // control back to the ambient-drift/altitude code below — the engine only owns motion
      // during an actual transfer, never while the visitor free-scrolls.
      if (transitionState.phase === "docked" && state.restState === "observation") {
        releaseToObservation(transitionState);
      }
    } else if (state.restState === "observation") {
      computeCameraTarget(observationTarget.current, "observation", state.observationAltitude, null);
      const target = observationTarget.current;

      let driftX = 0;
      let driftY = 0;
      if (!reduced) {
        driftTime.current += delta;
        const dt = driftTime.current;
        driftX = Math.sin(dt * 0.06) * 0.06 + Math.sin(dt * 0.11 + 1.2) * 0.03;
        driftY = Math.cos(dt * 0.045) * 0.04 + Math.sin(dt * 0.09 + 0.6) * 0.02;
      }

      // A resting camera drifts gently (observer, not presentation camera — see docs/MOTION.md).
      const smoothing = reduced ? 1 : Math.min(delta * 0.9, 1);
      camera.position.x = dampToward(camera.position.x, target.position.x + driftX, smoothing);
      camera.position.y = dampToward(camera.position.y, target.position.y + driftY, smoothing);
      camera.position.z = dampToward(camera.position.z, target.position.z, smoothing);
      camera.lookAt(target.lookAt);
      if ("fov" in camera) {
        const cam = camera as THREE.PerspectiveCamera;
        cam.fov = dampToward(cam.fov, target.fov, smoothing);
        cam.updateProjectionMatrix();
      }
    }
    // else: the engine is idle (phase === "observation") and restState is a non-observation tier
    // — settled at approach/capture/docked, camera already holds that target, nothing to do.

    // Live screen-space position for the HUD's detail panel to attach itself to (see
    // AtlasState.screenPosition) — the selected body's held position, or the origin reference
    // frame while a transit with no selection (the return-to-observation maneuver) is under way,
    // so the panel still has something real to track rather than vanishing mid-transfer. Placed
    // after the camera update above, so this reflects the camera transform actually used to
    // render this frame, not the previous one.
    const attachTarget = state.selectedBodyId
      ? positions.current[state.selectedBodyId]
      : transitionState.phase !== "observation"
        ? ORIGIN
        : null;
    if (attachTarget) {
      screenScratch.current.copy(attachTarget);
      state.screenPosition = projectToScreen(camera, size, screenScratch.current);
    } else {
      state.screenPosition = null;
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {sectionBodies.map((body) => (
        <primitive key={`path-${body.id}`} object={pathLines[body.id]} />
      ))}

      <primitive object={referenceMarker} />
      <primitive object={constructionLine} />

      {sectionBodies.map((body) => (
        <group
          key={body.id}
          ref={(el) => {
            groupRefs.current[body.id] = el;
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            state.hoveredBodyId = body.id;
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            if (state.hoveredBodyId === body.id) state.hoveredBodyId = null;
            document.body.style.cursor = "auto";
          }}
          onClick={(event) => {
            event.stopPropagation();
            onSelectBody(body.id);
          }}
        >
          {/* Invisible click/hover target — see the HITBOX_* constants above for why its scale
              is driven per-frame by camera distance rather than left at this base geometry size. */}
          <mesh
            ref={(el) => {
              hitboxRefs.current[body.id] = el;
            }}
          >
            <sphereGeometry args={[HITBOX_BASE_RADIUS, 12, 12]} />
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
