import { waypoints } from "./destinations";

const WIDTH = 900;
const HEIGHT = 640;
const SCALE = 55;

function project(x: number, z: number): [number, number] {
  return [WIDTH / 2 + x * SCALE, HEIGHT / 2 + z * SCALE];
}

/**
 * Pure-SVG equivalent for browsers without WebGL — the waypoint layout at rest, no simulated
 * transfer (there's no render loop here to drive one). Same positions as the 3D scene, projected
 * flat.
 */
export function StaticFallback() {
  const [homeX, homeY] = project(0, 0);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-full w-full"
      role="img"
      aria-label="A set of waypoints in space, each reachable by an orbital transfer."
    >
      <circle cx={homeX} cy={homeY} r={5} fill="none" stroke="#6e93ac" strokeWidth={1.5} opacity={0.5} />
      {waypoints.map((wp) => {
        const [x, y] = project(wp.markerPosition.x, wp.markerPosition.z);
        return (
          <g key={wp.id}>
            <line x1={homeX} y1={homeY} x2={x} y2={y} stroke="#3a4049" strokeWidth={1} />
            <circle cx={x} cy={y} r={7} fill="#9096a3" opacity={0.16} />
            <circle cx={x} cy={y} r={2.4} fill="#9096a3" />
            <text x={x} y={y - 12} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono)" fill="#9096a3">
              {wp.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
