import * as THREE from "three";
import type { OrbitalState, RestState } from "./atlasState";

export interface CameraTarget {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

export function createCameraTarget(): CameraTarget {
  return { position: new THREE.Vector3(0, 2.4, 15.5), lookAt: new THREE.Vector3(), fov: 52 };
}

const ORIGIN = new THREE.Vector3(0, 0, 0);
const FAR_POSITION = new THREE.Vector3(0, 2.4, 15.5);
const NEAR_POSITION = new THREE.Vector3(0, 0.4, 9.2);
const FAR_FOV = 52;
const NEAR_FOV = 45;

// Scratch vectors reused across calls — see the perf note below on why this matters.
const scratchDir = new THREE.Vector3();
const scratchOffset = new THREE.Vector3();

/**
 * Writes the camera target for the current orbital state into `out`, mutating its fields in
 * place rather than allocating new Vector3s. This function runs every frame; the earlier version
 * returned a freshly-allocated `{ position: new THREE.Vector3(...), ... }` object on every call,
 * which is a very plausible source of the one-second mobile stall measured in the Phase 1 review
 * (garbage collection pauses under memory/CPU pressure) — see docs/PERFORMANCE.md.
 *
 * "transfer" resolves to whatever `transferTarget` is headed for, so the camera keeps smoothing
 * toward the real destination throughout the maneuver — the caller ends the transfer once the
 * camera actually arrives, not on a fixed timer.
 */
export function computeCameraTarget(
  out: CameraTarget,
  orbitalState: OrbitalState,
  transferTarget: RestState,
  observationAltitude: number,
  selectedPosition: THREE.Vector3 | null,
): void {
  const resolved: RestState = orbitalState === "transfer" ? transferTarget : orbitalState;
  const p = selectedPosition ?? ORIGIN;

  switch (resolved) {
    case "observation": {
      const a = THREE.MathUtils.clamp(observationAltitude, 0, 1);
      out.position.lerpVectors(FAR_POSITION, NEAR_POSITION, a);
      out.lookAt.copy(ORIGIN);
      out.fov = FAR_FOV + (NEAR_FOV - FAR_FOV) * a;
      return;
    }
    case "approach": {
      scratchDir.set(p.x, 0, p.z);
      if (scratchDir.lengthSq() < 0.0001) scratchDir.set(0, 0, 1);
      scratchDir.normalize().multiplyScalar(2.4);
      scratchOffset.set(0, 0.9, 0);
      out.position.copy(p).add(scratchDir).add(scratchOffset);
      out.lookAt.copy(p);
      out.fov = 42;
      return;
    }
    case "capture": {
      scratchOffset.set(0, 0.35, 1.1);
      out.position.copy(p).add(scratchOffset);
      out.lookAt.copy(p);
      out.fov = 36;
      return;
    }
    case "docked": {
      scratchOffset.set(0, 0.12, 0.55);
      out.position.copy(p).add(scratchOffset);
      out.lookAt.copy(p);
      out.fov = 30;
      return;
    }
  }
}
