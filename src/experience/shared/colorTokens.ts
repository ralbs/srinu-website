/**
 * The Mission Control Language's palette (`docs/DESIGN_SYSTEM.md`'s Color table), as plain hex
 * strings — the one canonical source for every context that can't read CSS custom properties:
 * Three.js materials (`AtlasScene`, `GraphScene`, `TransitionEngineScene`, `OpeningScene`,
 * `GravityFieldScene`), Canvas2D draws (the Scientific Visualization Engine's `VIZ_COLORS`), and
 * server-rendered SVG (the three `StaticFallback` components). Must stay byte-identical to the
 * `--*` custom properties in `src/app/globals.css` — if a token changes there, change it here in
 * the same commit.
 */
export const COLOR_TOKENS = {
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

export type ColorTokenKey = keyof typeof COLOR_TOKENS;
