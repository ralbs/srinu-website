# Design System — Project ORBIT

Concrete tokens and component inventory for the orbital-mechanics hybrid direction. This
supersedes the previous editorial-journal system entirely — see [`BRAND.md`](./BRAND.md) for why.
If you change a token in code, update it here in the same commit.

## Typography

Three typefaces, all sans-plus-mono — no serif anywhere. The old system used an editorial serif
for display; this system reads as technical documentation instead.

| Role | Typeface | Used for |
|---|---|---|
| Display / structure | **Geist** (variable) | Orbit titles, the Identity name, key numerals |
| Body | **General Sans** | Running text |
| Technical labels | **IBM Plex Mono** | Coordinates, telemetry, dates, mission-status labels |

All three are self-hosted via `next/font/local` — no change to that pattern. Geist is added new;
General Sans and IBM Plex Mono carry over unchanged from the previous system (already licensed
and already in `public/fonts/`).

### Type scale

Tighter than the old editorial scale — a technical document breathes less extravagantly than a
magazine.

| Token | Size | Weight | Typeface |
|---|---|---|---|
| `display-xl` | `clamp(2.75rem, 2.25rem + 2.5vw, 4.5rem)` | 600 | Geist — Identity name only |
| `display-lg` | `clamp(2rem, 1.75rem + 1.5vw, 3rem)` | 600 | Geist — orbit titles |
| `display-md` | `clamp(1.5rem, 1.35rem + 0.75vw, 2rem)` | 600 | Geist — subsection titles |
| `heading` | `1.25rem` | 600 | Geist |
| `body-lg` | `1.125rem` | 400 | General Sans |
| `body` | `1rem` | 400 | General Sans |
| `body-sm` | `0.875rem` | 400 | General Sans |
| `mono-label` | `0.75rem` | 500 | IBM Plex Mono, uppercase, `letter-spacing: 0.08em` |
| `mono-data` | `0.8125rem` | 400 | IBM Plex Mono, not uppercase, `font-variant-numeric: tabular-nums` |

`mono-label` is for words (`ORBIT 02 · THINKING`); `mono-data` is for numbers that need to line up
in columns (coordinates, dates, counts).

**Implementation note:** in `globals.css`, these are exposed as `--text-orbit-*` custom
properties (e.g. `--text-orbit-xl`, `--text-orbit-mono-label`) to avoid colliding with the
legacy editorial scale (`--text-display-xl`, `--text-heading-lg`, ...) that pages not yet
rebuilt for Project ORBIT still depend on — see the migration note at the top of that file.
Color tokens don't have this problem: the legacy color names were repointed to the new palette
directly, since a color swap can't break layout the way a size swap could.

## Color

Deep graphite ground — this reads as an instrument, not a page.

| Token | Value | Use |
|---|---|---|
| `graphite` | `#14161B` | Page background |
| `surface` | `#1B1E24` | Panel backgrounds |
| `surface-raised` | `#21252C` | Nested/elevated panels |
| `border` | `#2C313A` | Hairlines, dividers, grid lines |
| `border-strong` | `#3A4049` | Frame corners, emphasized rules |
| `silver` | `#B7BEC9` | Orbital-path line work (used at 15–55% opacity, never solid fill) |
| `text` | `#F2EFE8` | Primary text (warm white, not pure white) |
| `text-muted` | `#9096A3` | Secondary text, deck copy |
| `slate` | `#6E93AC` | Interactive states — links, focus, hover |
| `slate-bright` | `#8FB4CC` | Interactive states on dark-on-dark contexts |
| `bronze` | `#BE8752` | Primary accent — sparingly: marks, key numerals, active state |
| `bronze-bright` | `#D9A06A` | Accent on hover / higher-emphasis accent moments |
| `bronze-dim` | `rgba(190, 135, 82, 0.14)` | Accent background tint |

Rules:
- This is a **deliberately single-theme, dark system** — see `BRAND.md`. No light mode. The
  graphite ground is the identity, not a preference.
- `bronze` and `slate` are two different accent roles, not interchangeable: bronze = emphasis /
  meaning ("this matters"), slate = interactivity ("this responds to you"). Never use one for the
  other's job.
- No pure `#000000`. No neon, no saturated glow — see `BRAND.md`'s "what this is not."

## Spacing & grid

- `--space-section: clamp(4rem, 3rem + 5vw, 7rem)` — tighter than the old editorial rhythm.
- `--space-section-sm: clamp(2.5rem, 2rem + 3vw, 4.5rem)`
- `container-prose`: `max-width: 42rem` — reading column, unchanged concept.
- `container-wide`: `max-width: 90rem` — slightly wider than before; technical layouts want the
  extra width for coordinate columns and label rails.
- Background grid: a faint fixed graph-paper grid (`64px` cells, `border` color, ~4% opacity) is
  a site-wide texture, not a per-component decoration — apply it once on `body`.
- No cards, no rounded blobs. The replacement device is the **corner-bracket frame** (see below).

## Component inventory

### Corner-bracket frame (replaces "card" as the default container)
Four short `border` segments at each corner of a panel, echoing blueprint/engineering-drawing
convention, instead of a full bordered box or shadowed card. Panel content sits on `surface`
inside a full hairline border; the corner brackets in `bronze` are the only accent. This is the
default container for anything that would previously have been a `Card`. The site-wide
`orbit-frame` CSS utility only ever drew a full border (spec vs. implementation gap); the actual
bracket marks were finally built as `CornerFrame`, an internal helper inside
`src/components/mission-control/` (Phase 4) — used by `NodeInspector`. Promote it out of that
module if a non-Mission-Control consumer needs the same frame.

### Typography primitives (`Display`, `Heading`, `Body`, `Caption`)
Same component API as before — only the underlying tokens changed. `Caption` now doubles as the
mono telemetry-label style (`mono-label`/`mono-data`).

### Button
Same two-variant API (`primary`, `ghost`) carried over; re-skinned to the graphite palette.
`primary` = hairline border, `mono-label`-styled text, fills to `surface-raised` on hover.
`ghost` = text + arrow, `slate` on hover. Never a bronze-filled button — bronze doesn't fill, it
marks.

### Navigation (Mission Control language)
Text-only nav using mission-planning vocabulary as **labels, not decoration**: the current orbit
shows a coordinate reference (e.g. `00 IDENTITY`), transitioning between orbits is described
internally as "docking." `DesktopNav`'s index+label pattern now renders through the same
`SectionIdentifier` component (Phase 4) the Opening's "Orbit 00 · Identity" hero label uses — one
component, not two independent implementations of the same idea. This is real content the labels
communicate, not cosmetic flourish — see `BRAND.md`: "if a visitor notices the nav before they
notice the content, it's overbuilt." No dashboard gauges, no dense telemetry walls.

### Mission Control Language (Phase 4 — built, refined, FROZEN)
Ten reusable primitives in `src/components/mission-control/` — `CoordinateLabel`,
`SectionIdentifier`, `StatusLine`, `MissionBadge`, `TrajectoryIndicator`, `DistanceReadout`,
`TelemetryGroup`, `ReferenceGrid`, `NodeInspector`, `RelationshipInspector` — the formalized
version of the mono-label/middle-dot/corner-badge vocabulary the Atlas, Knowledge Graph, and
Transition Engine HUDs had each independently converged on. Every experience consumes these
rather than hand-rolling its own labels; demonstrated across all four Experience Layer systems
plus the primary nav in the Phase 4 design review, then refined once more (spatial attachment,
a canonical `ORBIT-NN` mission taxonomy, a typography-hierarchy pass, information-density
reduction, one signature detail) and explicitly **frozen** — Phase 5 onward consumes this
language rather than extending it. Two shared support modules live in `src/experience/shared/`:
`missionTaxonomy.ts` (the canonical section identifiers) and `spatialAttachment.ts` (viewport-
clamping for panels that track a live screen-projected point instead of a fixed corner). Full
behavior spec and the accessibility/responsive-tier contract in [`MOTION.md`](./MOTION.md)'s
Mission Control Language section.

### GravityField (signature R3F moment #1)
A single contained Three.js scene: a deformed-plane grid (vertex displacement, distance-based
falloff toward a bronze singularity) behind the Identity block on Orbit Zero. Settles after the
initial reveal — this is a moment, not ambient wallpaper. Full behavior spec in
[`MOTION.md`](./MOTION.md).

### Constellation Graph — built as the Orbital Atlas + Knowledge Graph
What this entry originally spec'd (one reusable graph component, two data sets) shipped as two
purpose-built systems sharing one underlying `KnowledgeNode`/`KnowledgeEdge` model instead of one
shared visual component — Atlas at the section scale, Knowledge Graph at the domain scale, the
same graph at two scales rather than one component parameterized two ways. Every node is a real
focusable link underneath the visual graph in both (`GraphIndex`/keyboard access — see
Experience Layer Phase 2 in `ROADMAP.md`).

### Docking transition — built as the shared Transition Engine
What this entry originally spec'd as a GSAP/CSS 2D effect shipped instead as a real 3D camera
transit with physically-modeled kinematics (`src/experience/shared/transitionEngine.ts`) — the
brief's own fuller description ("camera performs orbital transfer") argued for this once the
Experience Layer's Phase 3 brief made the requirement explicit. See `MOTION.md`'s Transition
Engine section and `ROADMAP.md`'s Phase 3 entry for the full account.

## 3D scoping

**Settled, per the completed Experience Layer** (see `ROADMAP.md` and
`docs/EXPERIENCE_ARCHITECTURE.md`) — the earlier "exactly two R3F scenes" budget was correct for
the Phase B pivot; Srinu then asked for six independent experience systems, four of which touch
R3F. All six are now built, frozen, and connected into real routes.

**95% of the interface is HTML, CSS, SVG, and GSAP** remains the governing principle regardless —
R3F earns its place per signature moment, never by default. The Scientific Visualization Engine
(Phase 5) is the concrete proof: none of its ten families needed 3D, and it stayed Canvas2D
throughout.

Built and integrated:

1. **Signature Opening Experience** (Orbit Zero, `/`) — `src/experience/opening/`. One scene, nine
   nodes on real Keplerian orbits (from the shared knowledge graph — see `types/content.ts`),
   settles after ~19s, never persists as ambient wallpaper. Real measured performance in
   `docs/PERFORMANCE.md`; full behavioral detail in `MOTION.md`.
2. **Orbital Atlas** (`/atlas`) — `src/experience/orbital-atlas/`. Site navigation as orbital
   bodies, reachable via an "Explore" affordance from Home rather than replacing the primary text
   nav — see `docs/BRAND.md`'s "if a visitor notices the nav before the content, it's overbuilt."
3. **Knowledge Graph** (Orbit Four, `/knowledge`) — `src/experience/knowledge-graph/`. One
   reusable graph component rendering the real domain-node dataset, R3F-driven, now the page's
   primary content rather than a standalone prototype.
4. **Transition Engine** — `src/experience/shared/transitionEngine.ts`. Not its own route; a real
   trapezoidal-kinematics camera transit every other R3F experience requests from, most visibly
   inside the Orbital Atlas's docking sequence.

The persistent-nav "orbital position indicator" from the original hybrid brief stays **lightweight
SVG/CSS, not R3F** — a persistent 3D canvas mounted on every route is a real performance/battery
cost for something on-screen the whole session, and the mission-planning *language* in the nav
(§ Navigation above) delivers the same brand signal without it. This held throughout the Experience
Layer's build-out: none of the six systems runs continuously across every route.

## Accessibility baseline

- Contrast: `text` on `graphite`/`surface` and `text-muted` on the same grounds must clear WCAG
  AA — verified against the hex values above.
- Every 3D/graph interaction is a progressive enhancement over real semantic HTML underneath —
  nav is a real `<nav>` with real links regardless of the coordinate-label styling; the knowledge
  graph is a real list of links underneath the visual graph.
- Focus states use `slate-bright` as a visible outline, not just a color shift.
- `prefers-reduced-motion` is handled per signature moment individually — see `MOTION.md`.
