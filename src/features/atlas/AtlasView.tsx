import { AtlasExperience } from "@/experience/orbital-atlas";

/**
 * The Orbital Atlas — an optional, richer way to browse the six sections (reachable via the
 * "Explore" affordance on Home once the Signature Opening settles), alongside the lightweight
 * text nav in the header, which stays the primary, always-available navigation — see
 * `docs/BRAND.md`: "Mission Control is the navigation layer... if a visitor notices the nav
 * before the content, it's overbuilt." Same in-flow `relative h-[100svh]` pattern
 * `OpeningExperience` uses on Home, not a `fixed inset-0` takeover.
 */
export function AtlasView() {
  return (
    <>
      <h1 className="sr-only">Orbital Atlas</h1>
      <section className="relative h-[100svh] min-h-[38rem] overflow-hidden">
        <AtlasExperience />
      </section>
    </>
  );
}
