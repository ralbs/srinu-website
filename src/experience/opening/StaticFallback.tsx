import { orbitalPosition } from "@/experience/shared/orbital-mechanics";
import { assignOrbitalElements } from "@/experience/shared/orbitAssignment";
import { COLOR_TOKENS } from "@/experience/shared/colorTokens";
import { clusterColor, relationshipOpacity } from "./visualStyle";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

const WIDTH = 900;
const HEIGHT = 640;
const SCALE = 110;

function project(x: number, y: number): [number, number] {
  return [WIDTH / 2 + x * SCALE, HEIGHT / 2 + y * SCALE * 0.62];
}

export interface StaticFallbackProps {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

/**
 * Pure-SVG, server-renderable equivalent for browsers without WebGL — the settled composition
 * (t=0, each node at its designed phase), no animation. Same data, same math, same visual
 * language; just not driven by a render loop that doesn't exist here.
 */
export function StaticFallback({ nodes, edges }: StaticFallbackProps) {
  const elements = nodes.map((node, index) => assignOrbitalElements(node, index, nodes.length));
  const points: Record<string, [number, number]> = {};
  nodes.forEach((node, index) => {
    const [x, y] = orbitalPosition(elements[index], 0);
    points[node._id] = project(x, y);
  });

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-full w-full"
      role="img"
      aria-label="A constellation of connected domains of thought orbiting a central point."
    >
      {edges.map((edge) => {
        const from = points[edge.source];
        const to = points[edge.target];
        if (!from || !to) return null;
        return (
          <line
            key={`${edge.source}-${edge.target}`}
            x1={from[0]}
            y1={from[1]}
            x2={to[0]}
            y2={to[1]}
            stroke={COLOR_TOKENS.silver}
            strokeWidth={1}
            opacity={relationshipOpacity(edge.type)}
          />
        );
      })}
      {nodes.map((node) => {
        const point = points[node._id];
        if (!point) return null;
        const [x, y] = point;
        return (
          <g key={node._id}>
            <circle cx={x} cy={y} r={7} fill={clusterColor(node.cluster)} opacity={0.16} />
            <circle cx={x} cy={y} r={2.4} fill={clusterColor(node.cluster)} />
          </g>
        );
      })}
    </svg>
  );
}
