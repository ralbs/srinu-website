import { COLOR_TOKENS } from "@/experience/shared/colorTokens";

/**
 * Canvas-space color tokens — Canvas2D can't read CSS custom properties, so every visualization
 * family draws from this alias of the shared `COLOR_TOKENS` (same values every R3F scene's
 * materials use — `AtlasScene.tsx`, `GraphScene.tsx`, etc. — see `colorTokens.ts`). The Mission
 * Control Language is frozen — this file exists so the engine draws with that language's palette,
 * not a new one.
 */
export const VIZ_COLORS = COLOR_TOKENS;

export type VizColorKey = keyof typeof VIZ_COLORS;
