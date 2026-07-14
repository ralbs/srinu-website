import type { OrbitalElements } from "@/lib/orbital-mechanics";

export type GenesisCluster = "foundations" | "computational" | "applied";

export interface GenesisNode {
  id: string;
  label: string;
  cluster: GenesisCluster;
  elements: OrbitalElements;
  /** seconds into the sequence this node appears */
  appearAt: number;
}

const CLUSTER_COLOR: Record<GenesisCluster, string> = {
  foundations: "#b7bec9",
  computational: "#d9a06a",
  applied: "#8fb4cc",
};

export function clusterColor(cluster: GenesisCluster): string {
  return CLUSTER_COLOR[cluster];
}

/**
 * Nine domains of thought, matching the brief's own discipline chain. Orbital elements are
 * varied deliberately (not randomized) so the composition reads as designed, not scattered.
 * `appearAt` staggers arrival across the genesis sequence — see OrbitalGenesisScene's timeline.
 */
export const genesisNodes: GenesisNode[] = [
  {
    id: "astronomy",
    label: "Astronomy",
    cluster: "foundations",
    elements: { semiMajorAxis: 1.6, eccentricity: 0.08, inclination: 0.15, phase: 0, period: 26 },
    appearAt: 2.5,
  },
  {
    id: "physics",
    label: "Physics",
    cluster: "foundations",
    elements: { semiMajorAxis: 1.9, eccentricity: 0.15, inclination: -0.22, phase: 0.8, period: 30 },
    appearAt: 3.6,
  },
  {
    id: "mathematics",
    label: "Mathematics",
    cluster: "foundations",
    elements: { semiMajorAxis: 1.3, eccentricity: 0.05, inclination: 0.05, phase: 2.4, period: 22 },
    appearAt: 4.7,
  },
  {
    id: "scientific-computing",
    label: "Scientific Computing",
    cluster: "computational",
    elements: { semiMajorAxis: 2.3, eccentricity: 0.22, inclination: 0.3, phase: 1.6, period: 34 },
    appearAt: 5.8,
  },
  {
    id: "artificial-intelligence",
    label: "Artificial Intelligence",
    cluster: "computational",
    elements: { semiMajorAxis: 2.0, eccentricity: 0.18, inclination: -0.1, phase: 4.2, period: 28 },
    appearAt: 6.9,
  },
  {
    id: "embedded-systems",
    label: "Embedded Systems",
    cluster: "computational",
    elements: { semiMajorAxis: 2.6, eccentricity: 0.28, inclination: 0.18, phase: 3.1, period: 38 },
    appearAt: 8.0,
  },
  {
    id: "environmental-intelligence",
    label: "Environmental Intelligence",
    cluster: "applied",
    elements: { semiMajorAxis: 1.75, eccentricity: 0.12, inclination: -0.28, phase: 5.4, period: 25 },
    appearAt: 9.1,
  },
  {
    id: "systems-engineering",
    label: "Systems Engineering",
    cluster: "applied",
    elements: { semiMajorAxis: 2.85, eccentricity: 0.2, inclination: 0.08, phase: 0.4, period: 40 },
    appearAt: 10.2,
  },
  {
    id: "product-design",
    label: "Product Design",
    cluster: "applied",
    elements: { semiMajorAxis: 1.45, eccentricity: 0.1, inclination: -0.15, phase: 5.9, period: 20 },
    appearAt: 11.3,
  },
];

export interface GenesisConnection {
  from: string;
  to: string;
  /** cross-cluster bridges are drawn last, and slightly dimmer, than within-cluster ones */
  bridge: boolean;
}

export const genesisConnections: GenesisConnection[] = [
  // within-cluster
  { from: "astronomy", to: "physics", bridge: false },
  { from: "physics", to: "mathematics", bridge: false },
  { from: "mathematics", to: "astronomy", bridge: false },
  { from: "scientific-computing", to: "artificial-intelligence", bridge: false },
  { from: "artificial-intelligence", to: "embedded-systems", bridge: false },
  { from: "embedded-systems", to: "scientific-computing", bridge: false },
  { from: "environmental-intelligence", to: "systems-engineering", bridge: false },
  { from: "systems-engineering", to: "product-design", bridge: false },
  { from: "product-design", to: "environmental-intelligence", bridge: false },
  // interdisciplinary bridges
  { from: "physics", to: "scientific-computing", bridge: true },
  { from: "mathematics", to: "artificial-intelligence", bridge: true },
  { from: "astronomy", to: "environmental-intelligence", bridge: true },
  { from: "embedded-systems", to: "systems-engineering", bridge: true },
  { from: "artificial-intelligence", to: "environmental-intelligence", bridge: true },
];

export const GENESIS_DURATION = 19; // seconds, matches the ~15-20s brief
