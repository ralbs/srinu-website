import type { KnowledgeEdge } from "@/types/content";

export const knowledgeEdges: KnowledgeEdge[] = [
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
