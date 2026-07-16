import { clusterColor, relationshipOpacity } from "@/experience/shared/graphVisualStyle";
import { priorNodeId, laterNodeId } from "@/experience/shared/knowledgeGraph";
import { COLOR_TOKENS } from "@/experience/shared/colorTokens";
import { computeGraphLayout } from "./graphLayout";
import type { KnowledgeNode, KnowledgeEdge } from "@/types/content";

const WIDTH = 900;
const HEIGHT = 700;
const SCALE = 120;

function project(x: number, z: number): [number, number] {
  return [WIDTH / 2 + x * SCALE, HEIGHT / 2 + z * SCALE];
}

export interface StaticFallbackProps {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

/**
 * Pure-SVG, server-renderable equivalent for browsers without WebGL — same layout math
 * (graphLayout.ts), same data, no animation. Every node's label is always visible here (unlike
 * the Opening's earned-labels progression) since this is a reference document, not a moment.
 */
export function StaticFallback({ nodes, edges }: StaticFallbackProps) {
  const layout = computeGraphLayout(nodes, edges);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-full w-full"
      role="img"
      aria-label="A graph of ideas connected by typed relationships, arranged in rings by how many steps removed each idea is from a foundational one."
    >
      {edges.map((edge) => {
        const prior = layout[priorNodeId(edge)];
        const later = layout[laterNodeId(edge)];
        if (!prior || !later) return null;
        const [x1, y1] = project(prior.x, prior.z);
        const [x2, y2] = project(later.x, later.z);
        return (
          <line
            key={`${edge.source}-${edge.target}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={COLOR_TOKENS.silver}
            strokeWidth={1}
            opacity={relationshipOpacity(edge.type)}
          />
        );
      })}
      {nodes.map((node) => {
        const pos = layout[node._id];
        if (!pos) return null;
        const [x, y] = project(pos.x, pos.z);
        return (
          <g key={node._id}>
            <circle cx={x} cy={y} r={9} fill={clusterColor(node.cluster)} opacity={0.16} />
            <circle cx={x} cy={y} r={3} fill={clusterColor(node.cluster)} />
            <text
              x={x}
              y={y - 12}
              textAnchor="middle"
              fontSize={11}
              fontFamily="var(--font-mono)"
              fill={COLOR_TOKENS.textMuted}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
