import { mulberry32, seedFromString } from "./prng";

export interface ContourFieldProps {
  seed?: string;
  lines?: number;
  className?: string;
  width?: number;
  height?: number;
}

/**
 * Layered sine-wave contours — wave propagation / topographic-map reading. Pure server
 * component: no client JS, no images, colored via `currentColor` so it inherits the caller's
 * text color (typically hairline or accent at low opacity) and stays theme-aware automatically.
 */
export function ContourField({
  seed = "srinu-contour",
  lines = 8,
  className,
  width = 1200,
  height = 480,
}: ContourFieldProps) {
  const rand = mulberry32(seedFromString(seed));
  const segments = 24;

  const paths = Array.from({ length: lines }, (_, lineIndex) => {
    const baseY = (height / (lines + 1)) * (lineIndex + 1);
    const amplitude = 12 + rand() * 28;
    const frequency = 1 + rand() * 2;
    const phase = rand() * Math.PI * 2;

    const d = Array.from({ length: segments + 1 }, (_, i) => {
      const x = (width / segments) * i;
      const y =
        baseY +
        Math.sin((i / segments) * Math.PI * 2 * frequency + phase) *
          amplitude;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");

    return {
      d,
      key: lineIndex,
      opacity: 0.15 + (lineIndex / lines) * 0.25,
    };
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="none"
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
