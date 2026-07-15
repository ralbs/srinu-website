/**
 * Canvas-space color tokens — Canvas2D can't read CSS custom properties, so this is the single
 * source every visualization family draws from, kept in exact sync with the values in
 * `src/app/globals.css` (same pattern the R3F experiences already use: AtlasScene.tsx, GraphScene.tsx
 * etc. all hardcode the same hex values rather than querying computed style per frame). The
 * Mission Control Language is frozen — this file exists so the engine draws with that language's
 * palette, not a new one.
 */
export const VIZ_COLORS = {
  graphite: "#14161b",
  surface: "#1b1e24",
  border: "#2c313a",
  borderStrong: "#3a4049",
  silver: "#b7bec9",
  text: "#f2efe8",
  textMuted: "#9096a3",
  slate: "#6e93ac",
  slateBright: "#8fb4cc",
  bronze: "#be8752",
  bronzeBright: "#d9a06a",
} as const;

export type VizColorKey = keyof typeof VIZ_COLORS;
