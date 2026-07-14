import * as THREE from "three";
import type { ZoomLevel } from "./atlasState";

export interface CameraTarget {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

const ORIGIN = new THREE.Vector3(0, 0, 0);

/**
 * The five zoom levels' camera specs — see docs/MOTION.md's Orbital Atlas section. Travel
 * between these is handled by the caller (smoothed/inertial approach, not an instant snap) so
 * "never jump, never fade" holds regardless of which two levels are involved.
 */
export function computeCameraTarget(
  zoomLevel: ZoomLevel,
  selectedPosition: THREE.Vector3 | null,
): CameraTarget {
  switch (zoomLevel) {
    case "farOrbit":
      return { position: new THREE.Vector3(0, 2.4, 15.5), lookAt: ORIGIN.clone(), fov: 52 };
    case "systemOverview":
      return { position: new THREE.Vector3(0, 0.4, 9.2), lookAt: ORIGIN.clone(), fov: 45 };
    case "orbit": {
      const p = selectedPosition ?? ORIGIN;
      const dir = new THREE.Vector3(p.x, 0, p.z);
      if (dir.lengthSq() < 0.0001) dir.set(0, 0, 1);
      dir.normalize();
      const camPos = p.clone().add(dir.multiplyScalar(2.4)).add(new THREE.Vector3(0, 0.9, 0));
      return { position: camPos, lookAt: p.clone(), fov: 42 };
    }
    case "docking": {
      const p = selectedPosition ?? ORIGIN;
      const camPos = p.clone().add(new THREE.Vector3(0, 0.35, 1.1));
      return { position: camPos, lookAt: p.clone(), fov: 36 };
    }
    case "destination": {
      const p = selectedPosition ?? ORIGIN;
      const camPos = p.clone().add(new THREE.Vector3(0, 0.12, 0.55));
      return { position: camPos, lookAt: p.clone(), fov: 30 };
    }
    default:
      return { position: new THREE.Vector3(0, 0.4, 9.2), lookAt: ORIGIN.clone(), fov: 45 };
  }
}
