# Scientific Visualization Engine — Experience Layer Phase 5

Renamed mid-brief from "Procedural Illustration System": not a hand-authored illustration
library, a reusable visualization system that expresses scientific ideas through computation.
Standalone preview at `/visualization-engine-prototype` (not linked from any navigation).

## What this is, precisely

Every family generates its geometry from real parameters — Keplerian mechanics, vector calculus,
a real gravitational potential, marching-squares contour extraction, wave interference, fourth-
order Runge-Kutta streamline integration, Lissajous and conic-section equations — never a
hand-authored SVG shape or a randomized decorative pattern. The precedent this superseded
(`src/components/art/`'s `ContourField`/`RippleRings`) was pre-pivot decorative sine-wave art with
no real scientific content; only its deterministic PRNG utility carried forward (used nowhere in
this engine yet, kept for a future family that genuinely needs seeded randomness — none of the
current ten do, since real math doesn't need seeding).

## Architecture — one engine, ten consumers

```
core/
  types.ts               VisualizationFamily<P, G> contract: generate(params, t, quality) -> G,
                          draw(ctx, geometry, size, interaction) -> void
  VisualizationCanvas.tsx the one shared renderer every family plugs into — DPR-aware sizing,
                          ResizeObserver, a single rAF loop (skipped entirely under reduced
                          motion), hover-driven redraw decoupled from that loop
  quality.ts              useDeviceQualityTier() (the same real capability heuristic every R3F
                          experience already uses) mapped to 2D-canvas budgets: grid samples,
                          particle counts, curve segments — not WebGL-specific settings
  theme.ts                canvas-space hex constants, kept in exact sync with the Mission Control
                          Language's frozen palette (Canvas2D can't read CSS custom properties)
  drawHelpers.ts           shared primitives every family draws through — axes, tick marks,
                          arrows, dashed construction lines, paths — so "don't duplicate
                          rendering logic" is an architectural property, not a guideline
families/
  orbitalTrajectory.ts     reuses src/experience/shared/orbital-mechanics.ts directly
  vectorField.ts / flowField.ts   share one field-function module (raw arrows vs. integrated
                          streamlines through the same field)
  gravityField.ts          real Φ = −GM/√(r²+ε²) potential
  topologicalSurface.ts    real height fields with named critical points (saddle, single max,
                          monkey saddle)
  contourMap.ts            real marching-squares isoline extraction from an irregular field
  wavePropagation.ts       real two-source interference, animated
  parametricCurve.ts        Lissajous curves, animated as a real construction sequence
  constructionDiagram.ts    the two-foci string construction of an ellipse
  referenceGeometry.ts      the conic-section family from one continuous eccentricity parameter
```

`generate` and `draw` are deliberately separate pure functions: `generate` never touches a
rendering context (independently testable, and what a future non-canvas consumer — an export, a
different renderer — would actually need), `draw` never computes geometry. This is what makes
"generate visualizations from parameters" real rather than a slogan bolted onto ten one-off
canvas components.

## Real bugs found and fixed — by looking at a screenshot, not assumed correct on paper

`orbitalTrajectory`'s perihelion/aphelion markers were computed by taking the already focus-
relative position `orbitalPosition()` returns and shifting it by the focus offset a *second* time
— a straightforward-looking formula that was simply wrong. At moderate eccentricity this put the
perihelion marker a fraction of a world-unit from the focus instead of the correct `a(1−e)`, close
enough that the "FOCUS" and "PERIHELION" text labels rendered on top of each other as a garbled
overlap. Fixed by using the position `orbitalPosition()`'s own convention already implies:
`perihelion = a(1−e)`, `aphelion = −a(1+e)`, no extra shift.

The same screenshot caught a second bug at its own edge: the diagram's frame scale was sized to
`a * 1.15` — fitting the semi-major axis with a small margin — but aphelion sits at `a(1+e)` from
the focus, which exceeds that at anything past a low eccentricity. The "APHELION" label rendered
clipped against the canvas edge. Fixed by sizing the frame to `a * (1 + e) * 1.1` instead.

Both were caught by actually rendering the default parameters and looking at the result, not by
re-deriving the geometry on paper and trusting it — consistent with this whole project's standing
"measure, don't assume" methodology.

## Performance — measured, not assumed

Production-build frame-time sampling with all ten families visible and all five animated ones
(orbital trajectory, wave propagation, flow field, parametric curve, construction diagram)
running concurrently — the realistic worst case for this demo page, not a cherry-picked single
family:

| | avg | p95 | max |
|---|---|---|---|
| Desktop, real GPU | 16.61ms (60.2fps) | 18.30ms | 20.00ms |
| 4× CPU throttle | 29.93ms (33.4fps) | 55.70ms | 98.40ms |

Locked 60fps on desktop with every animation running at once. Under 4× CPU throttle (a capable
device temporarily constrained — thermal, background load — not a genuine low-end device, which
would also drop to the `low` quality tier's roughly 2.3× coarser grid sampling and likely fare
better than this number) frame time degrades to ~33fps average with no multi-second stalls —
graceful degradation, not a cliff. `wavePropagation` is almost certainly the single most expensive
family (a per-cell `fillRect` heatmap over an ~85×85 grid, recomputed every frame) but the
aggregate numbers above already clear this project's performance bar without needing to replace
it with a single `putImageData` call — flagged here as the honest place to look first if a future
pass needs more headroom, not fixed pre-emptively for a problem the numbers don't show yet.

## Accessibility — verified, not assumed

- Every canvas: `role="img"` plus a real, substantial `aria-label` (`family.description` — the
  same text rendered visibly under each diagram, not a separate throwaway string) — confirmed
  every one of the ten exceeds 150 characters of real description, not a placeholder.
- Reduced motion stops the animation loop entirely — confirmed by sampling an animated canvas's
  pixels twice, 600ms apart, under `prefers-reduced-motion: reduce`: byte-for-byte identical.
  Hover-driven redraw stays live even then — an explicit pointer response isn't the continuous,
  ambient motion `prefers-reduced-motion` exists to suppress.
- Every parameter control is a real, natively-focusable, natively-labeled HTML element — eleven
  `<input type="range">` sliders, three `role="radiogroup"`/`role="radio"` button groups with
  correct `aria-checked` state — not a canvas-drawn control standing in for one. Confirmed a
  slider actually changes on a keyboard arrow-key press, not just a mouse drag.
- Hover-based field/contour inspection (the nearest-sample magnitude readout in `vectorField`) is
  progressive enhancement over the required `description` text, the same relationship the R3F
  experiences already have between hover highlighting and the real semantic content underneath it
  — not the only way to understand what a diagram shows.

## Deliverable status

Prototyped independently, all ten families demonstrated in isolation on one page, per the brief.
Not yet integrated into any real page — awaiting the Scientific Visualization Engine design
review, then the complete Experience Layer review (Opening, Atlas, Knowledge Graph, Transition
Engine, Mission Control Language, this engine) before any of the six systems is wired into real
site navigation.
