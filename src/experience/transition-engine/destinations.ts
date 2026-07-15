import * as THREE from "three";

/**
 * Demo waypoints for the Transition Engine prototype — deliberately not editorial content (no
 * KnowledgeNode involved), just enough geometry to request transitions across a range of real
 * distances. Alpha is close enough that a transfer never reaches cruise velocity (a triangular
 * profile); Gamma is far enough to demonstrate a full accelerate/cruise/decelerate trapezoid.
 * That range is the point — the engine should visibly behave differently for each, because the
 * physics is real, not a fixed-duration animation reused at different distances.
 */
export interface Waypoint {
  id: string;
  label: string;
  /** Where the marker sits in the scene. */
  markerPosition: THREE.Vector3;
  /** Where the camera settles once docked with this waypoint. */
  dockedPosition: THREE.Vector3;
  dockedFov: number;
}

const HOME_POSITION = new THREE.Vector3(0, 3, 9);
const HOME_LOOKAT = new THREE.Vector3(0, 0, 0);
const HOME_FOV = 50;

function waypoint(
  id: string,
  label: string,
  marker: [number, number, number],
  dockedOffset: [number, number, number],
  dockedFov: number,
): Waypoint {
  const markerPosition = new THREE.Vector3(...marker);
  const dockedPosition = markerPosition.clone().add(new THREE.Vector3(...dockedOffset));
  return { id, label, markerPosition, dockedPosition, dockedFov };
}

export const waypoints: Waypoint[] = [
  waypoint("alpha", "Alpha", [2.2, 0.3, 1.8], [0, 0.35, 1.1], 36),
  waypoint("beta", "Beta", [-4, 0.6, -1.5], [0, 0.4, 1.3], 34),
  waypoint("gamma", "Gamma", [6.5, -0.4, -6], [0, 0.3, 1.4], 32),
  waypoint("delta", "Delta", [-6, 0.8, 5], [0, 0.45, 1.2], 35),
];

export function homeTarget() {
  return { position: HOME_POSITION.clone(), lookAt: HOME_LOOKAT.clone(), fov: HOME_FOV };
}

export { HOME_POSITION, HOME_LOOKAT, HOME_FOV };
