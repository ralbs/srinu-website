import { mulberry32, seedFromString } from "./prng";

export interface RippleRingsProps {
  seed?: string;
  rings?: number;
  className?: string;
  size?: number;
}

/**
 * Concentric perturbed rings — fluid-ripple / topological-surface reading. Pure server
 * component, colored via `currentColor`. Pairs well as a small mark rather than a full-bleed
 * background (see ContourField for the wide-field version).
 */
export function RippleRings({
  seed = "radioactive-ripple",
  rings = 6,
  className,
  size = 480,
}: RippleRingsProps) {
  const rand = mulberry32(seedFromString(seed));
  const cx = size / 2;
  const cy = size / 2;
  const segments = 48;

  const paths = Array.from({ length: rings }, (_, ringIndex) => {
    const baseRadius = ((size / 2) / (rings + 0.5)) * (ringIndex + 1);
    const amplitude = baseRadius * (0.03 + rand() * 0.05);
    const frequency = 3 + Math.floor(rand() * 4);
    const phase = rand() * Math.PI * 2;

    const d =
      Array.from({ length: segments + 1 }, (_, i) => {
        const angle = (i / segments) * Math.PI * 2;
        const r = baseRadius + Math.sin(angle * frequency + phase) * amplitude;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ") + " Z";

    return {
      d,
      key: ringIndex,
      opacity: 0.12 + (ringIndex / rings) * 0.2,
    };
  });

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      role="img"
      aria-hidden="true"
    >
      {paths.map((path) => (
        <path
          key={path.key}
          d={path.d}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          opacity={path.opacity}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
