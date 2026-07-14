"use client";

import { useSyncExternalStore } from "react";

export type QualityTier = "high" | "medium" | "low";

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

function detectTier(): QualityTier {
  if (typeof navigator === "undefined") return "high";

  const cores = navigator.hardwareConcurrency || 4;
  // navigator.deviceMemory is Chrome/Edge-only (undefined in Firefox/Safari) — 4GB is a neutral
  // assumption when we genuinely can't know, not an attempt to guess a specific device.
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 4;
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  if (isMobile && (cores <= 4 || memory <= 4)) return "low";
  if (!isMobile && cores >= 8 && memory >= 8) return "high";
  return "medium";
}

const emptySubscribe = () => () => {};

/**
 * Real device-capability heuristic (cores + memory + mobile UA), not a viewport-width guess —
 * see docs/MOTION.md's "adaptive quality" note. Scales rendering cost, doesn't just toggle
 * WebGL on/off.
 */
export function useDeviceQualityTier(): QualityTier {
  return useSyncExternalStore(emptySubscribe, detectTier, () => "high");
}

export interface QualitySettings {
  dpr: [number, number];
  orbitSegments: number;
  enableHoverPerturbation: boolean;
  antialias: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = {
  high: { dpr: [1, 1.75], orbitSegments: 96, enableHoverPerturbation: true, antialias: true },
  medium: { dpr: [1, 1.5], orbitSegments: 64, enableHoverPerturbation: true, antialias: true },
  low: { dpr: [1, 1], orbitSegments: 32, enableHoverPerturbation: false, antialias: false },
};
