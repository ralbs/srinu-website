"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

/**
 * Server/first-client-render snapshot is optimistic (`true`) so hydration always matches — the
 * real probe only runs once useSyncExternalStore re-reads getSnapshot on the client after mount.
 * WebGL support doesn't change during a session, so there's nothing to subscribe to.
 */
export function useHasWebGL(): boolean {
  return useSyncExternalStore(emptySubscribe, detectWebGL, () => true);
}
