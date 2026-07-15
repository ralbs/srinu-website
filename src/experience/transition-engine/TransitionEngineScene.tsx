"use client";

import { memo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { stepTransition, type TransitionState } from "@/experience/shared/transitionEngine";
import { waypoints, type Waypoint } from "./destinations";

export interface TransitionEngineSceneProps {
  state: TransitionState;
  /** Which waypoint is the current transition target, if any — a rendering detail (which marker
   *  to highlight), not simulation state, so it lives alongside `state` rather than inside the
   *  engine itself. Mutated by the same handler that calls requestTransition. */
  dockedIdRef: React.RefObject<string | null>;
  /** Written every frame with the current destination marker's live projected screen position
   *  (the target waypoint, or the home/reference marker while heading back to it) — lets the
   *  telemetry panel attach itself to the actual trajectory endpoint instead of a fixed HUD
   *  corner (Phase 4 refinement brief). A plain ref, not React state, for the same reason
   *  `dockedIdRef` is: written from inside useFrame, polled from a sibling of this Canvas. */
  screenPositionRef: React.RefObject<{ x: number; y: number } | null>;
  reduced?: boolean;
  onSelectWaypoint: (waypoint: Waypoint) => void;
}

const MARKER_COLOR = "#9096a3";
const DOCKED_COLOR = "#d9a06a";
// Pre-parsed once — material.color.set("#hex") re-parses the string every call, and this would
// otherwise run per marker, per frame. Same fix as the Atlas's Phase 1 review.
const MARKER_COLOR_OBJ = new THREE.Color(MARKER_COLOR);
const DOCKED_COLOR_OBJ = new THREE.Color(DOCKED_COLOR);
const ORIGIN = new THREE.Vector3(0, 0, 0);

/**
 * Memoized — `state` and `dockedIdRef` are stable ref objects (mutated in place, never
 * replaced), `onSelectWaypoint` is useCallback'd. No telemetry callback into React lives here on
 * purpose: an earlier version called back into the parent every ~83ms from inside useFrame to
 * drive the HUD, and profiling found that a re-rendering *ancestor* re-invokes this component
 * regardless of memo (confirmed with a custom `areEqual` comparator — it correctly reported "no
 * prop changed" while React re-rendered anyway, a real limitation of relying on memo across a
 * React Three Fiber `<Canvas>` boundary in this React 19 / R3F v9 setup, not a guess). The actual
 * fix lives one level up: `TransitionEngineExperience.tsx` renders the Canvas and the polling-
 * driven telemetry display as *siblings*, not ancestor/descendant, so there is no re-rendering
 * ancestor for this subtree to inherit from in the first place. This memo stays as a second line
 * of defense, not the primary fix.
 */
export const TransitionEngineScene = memo(function TransitionEngineScene({
  state,
  dockedIdRef,
  screenPositionRef,
  reduced = false,
  onSelectWaypoint,
}: TransitionEngineSceneProps) {
  const { camera, size } = useThree();
  const markerRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const screenScratch = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    stepTransition(state, delta, reduced);

    camera.position.copy(state.position);
    camera.lookAt(state.lookAt);
    if ("fov" in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      cam.fov = state.fov;
      cam.updateProjectionMatrix();
    }

    waypoints.forEach((wp) => {
      const mesh = markerRefs.current[wp.id];
      if (!mesh) return;
      const isDocked = state.phase === "docked" && dockedIdRef.current === wp.id;
      const material = mesh.material as THREE.MeshBasicMaterial;
      const targetColor = isDocked ? DOCKED_COLOR_OBJ : MARKER_COLOR_OBJ;
      if (!material.color.equals(targetColor)) material.color.copy(targetColor);
      mesh.scale.setScalar(isDocked ? 1.3 : 1);
    });

    // Live screen-space position of the current destination marker — the target/docked waypoint,
    // or the origin reference marker while idle/heading home — for the telemetry panel to attach
    // itself to (see TransitionEngineExperience's screenPositionRef). Placed after the camera
    // update above so this reflects the transform actually used to render this frame.
    const targetWaypoint = dockedIdRef.current ? waypoints.find((wp) => wp.id === dockedIdRef.current) : null;
    const attachTarget = targetWaypoint ? targetWaypoint.markerPosition : ORIGIN;
    screenScratch.current.copy(attachTarget).project(camera);
    if (screenScratch.current.z >= -1 && screenScratch.current.z <= 1) {
      screenPositionRef.current = {
        x: ((screenScratch.current.x + 1) / 2) * size.width,
        y: ((1 - screenScratch.current.y) / 2) * size.height,
      };
    } else {
      screenPositionRef.current = null;
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />

      {/* Home / reference marker — a restrained ring, same visual language as the Atlas's
          reference-frame marker, not a body itself. */}
      <mesh rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.09, 0.11, 32]} />
        <meshBasicMaterial color="#6e93ac" transparent opacity={0.4} />
      </mesh>

      {waypoints.map((wp) => (
        <group
          key={wp.id}
          position={wp.markerPosition}
          onPointerOver={(event) => {
            event.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            document.body.style.cursor = "auto";
          }}
          onClick={(event) => {
            event.stopPropagation();
            onSelectWaypoint(wp);
          }}
        >
          <mesh>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh
            raycast={() => null}
            ref={(el) => {
              markerRefs.current[wp.id] = el;
            }}
          >
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshBasicMaterial color={MARKER_COLOR} />
          </mesh>
        </group>
      ))}
    </>
  );
});
