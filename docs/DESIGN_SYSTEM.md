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

### Corner-bracket frame (new — replaces "card" as the default container)
Four short `border` segments at each corner of a panel, echoing blueprint/engineering-drawing
convention, instead of a full bordered box or shadowed card. Panel content sits on `surface`
inside a full hairline border; the corner brackets in `bronze` are the only accent. This is the
default container for anything that would previously have been a `Card`.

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
shows a `mono-label` coordinate reference (e.g. `ORBIT 00 · IDENTITY`), transitioning between
orbits is described internally as "docking," and there's a small persistent status readout
(current orbit / total orbits) in mono type. This is real content the labels communicate, not
cosmetic flourish — see `BRAND.md`: "if a visitor notices the nav before they notice the
content, it's overbuilt." No dashboard gauges, no dense telemetry walls.

### GravityField (new — signature R3F moment #1)
A single contained Three.js scene: a deformed-plane grid (vertex displacement, distance-based
falloff toward a bronze singularity) behind the Identity block on Orbit Zero. Settles after the
initial reveal — this is a moment, not ambient wallpaper. Full behavior spec in
[`MOTION.md`](./MOTION.md).

### Constellation Graph (spec only — built when Orbit Four/Knowledge is implemented)
Node-link graph, R3F-driven, reused for both the Orbit One discipline chain and the Orbit Four
Knowledge Engine with different data. Every node is a real focusable link underneath the visual
graph — the graph is a progressive enhancement over a semantic list, never the only way to reach
the content. Not built this pass; documented now so the data model and accessibility contract are
decided before implementation.

### Docking transition (spec only — built when Orbit Three/Research is implemented)
The camera-move effect for entering/leaving a Research entry: accelerates leaving the index,
decelerates arriving at the entry ("docking"), and reverses symmetrically on exit. GSAP-driven,
not R3F — this is a 2D/CSS transform effect that borrows orbital *language*, not literal 3D flight.

## 3D scoping — exactly four signature moments

Per the brief: **95% of the interface is HTML, CSS, SVG, and GSAP.** R3F is reserved for:

1. **Hero gravity interaction** (Orbit Zero → One) — built this pass. One scene, settles after
   intro, never full-screen-persistent.
2. **Knowledge graph** (Orbit Four) — one reusable graph component, two data sets. Not built this
   pass.
3. **Docking transitions** (Orbit Three) — see above; on reflection this is executed in GSAP/CSS
   transforms, not a literal 3D flight scene, since a real camera-fly-through per project would be
   the single biggest performance and motion-sickness risk in the whole system. Documented here as
   a deliberate scope correction from the original four-item list — orbital *language*, not a
   fourth R3F scene.
4. **Orbital position indicator** (persistent, in nav) — built as **lightweight SVG/CSS**, not
   R3F. A persistent 3D canvas mounted on every route is a real performance and battery cost for
   something that's on-screen 100% of the time; the mission-planning *language* in the nav (§
   Navigation above) delivers the same brand signal without that cost. This is a deliberate
   substitution — flagged rather than silently made, since the original brief listed "orbital
   navigation" under R3F usage.

Net: **two real R3F scenes** (gravity field, knowledge graph), not four. This is the call that
keeps the Performance 95+ target realistic — see `MOTION.md` for the reduced-motion and fallback
behavior each one needs.

## Accessibility baseline

- Contrast: `text` on `graphite`/`surface` and `text-muted` on the same grounds must clear WCAG
  AA — verified against the hex values above.
- Every 3D/graph interaction is a progressive enhancement over real semantic HTML underneath —
  nav is a real `<nav>` with real links regardless of the coordinate-label styling; the knowledge
  graph is a real list of links underneath the visual graph.
- Focus states use `slate-bright` as a visible outline, not just a color shift.
- `prefers-reduced-motion` is handled per signature moment individually — see `MOTION.md`.
