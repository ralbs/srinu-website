import { orbitalPosition } from "@/lib/orbital-mechanics";
import { genesisNodes, genesisConnections, clusterColor } from "./genesisData";

const WIDTH = 900;
const HEIGHT = 640;
const SCALE = 110;

function project(x: number, y: number): [number, number] {
  return [WIDTH / 2 + x * SCALE, HEIGHT / 2 + y * SCALE * 0.62];
}

/**
 * Pure-SVG, server-renderable equivalent for browsers without WebGL — the settled composition
 * (t=0, each node at its designed phase), no animation. Same data, same math, same visual
 * language; just not driven by a render loop that doesn't exist here.
 */
export function GenesisStaticFallback() {
  const points: Record<string, [number, number]> = {};
  genesisNodes.forEach((node) => {
    const [x, y] = orbitalPosition(node.elements, 0);
    points[node.id] = project(x, y);
  });

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-full w-full"
      role="img"
      aria-label="A constellation of nine connected domains of thought orbiting a central point."
    >
      {genesisConnections.map((conn) => {
        const [x1, y1] = points[conn.from];
        const [x2, y2] = points[conn.to];
        return (
          <line
            key={`${conn.from}-${conn.to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#b7bec9"
            strokeWidth={1}
            opacity={conn.bridge ? 0.22 : 0.4}
          />
        );
      })}
      {genesisNodes.map((node) => {
        const [x, y] = points[node.id];
        return (
          <g key={node.id}>
            <circle cx={x} cy={y} r={7} fill={clusterColor(node.cluster)} opacity={0.16} />
            <circle cx={x} cy={y} r={2.4} fill={clusterColor(node.cluster)} />
          </g>
        );
      })}
    </svg>
  );
}
