# Design System

Concrete tokens and component inventory. This document is the source of truth — Tailwind theme
values and component implementations must match what's written here. If you change a token in
code, update it here in the same commit.

See [`BRAND.md`](./BRAND.md) for the reasoning behind these choices, and [`MOTION.md`](./MOTION.md)
for animation-specific tokens.

## Typography

Three typefaces, each with one job. Never mix them outside their role.

| Role | Typeface | Fallback chain | Used for |
|---|---|---|---|
| Display serif | Fraunces (variable) | ui-serif, Georgia, serif | Hero statements, section openers, pull quotes, page titles |
| Interface grotesk | General Sans | ui-sans-serif, system-ui, sans-serif | Body copy, navigation, buttons, UI chrome |
| Monospace | IBM Plex Mono | ui-monospace, SFMono-Regular, monospace | Dates, journal categories, technical labels, meta rows |

Preferred (not currently licensed — see `public/fonts/LICENSES.md` for the swap path): Canela or
PP Editorial New for display, Neue Haas Grotesk for body.

CSS variables (defined in `src/lib/fonts.ts` via `next/font/local`, exposed as `--font-display`,
`--font-body`, `--font-mono` in `src/app/globals.css`):

```css
--font-display: var(--font-display-raw), ui-serif, Georgia, serif;
--font-body: var(--font-body-raw), ui-sans-serif, system-ui, sans-serif;
--font-mono: var(--font-mono-raw), ui-monospace, "SFMono-Regular", monospace;
```

### Type scale

Fluid sizes via `clamp()` so the scale holds its proportions from phone to ultrawide without
per-breakpoint overrides.

| Token | Size | Line-height | Weight | Typeface |
|---|---|---|---|---|
| `display-2xl` | `clamp(3rem, 4rem + 4vw, 7rem)` | 1.02 | 400 | Fraunces |
| `display-xl` | `clamp(2.5rem, 3rem + 3vw, 5rem)` | 1.05 | 400 | Fraunces |
| `display-lg` | `clamp(2rem, 2.25rem + 2vw, 3.5rem)` | 1.08 | 400 | Fraunces |
| `display-md` | `clamp(1.625rem, 1.75rem + 1vw, 2.5rem)` | 1.12 | 400 | Fraunces |
| `heading-lg` | `1.75rem` | 1.3 | 600 | General Sans |
| `heading-md` | `1.375rem` | 1.35 | 600 | General Sans |
| `heading-sm` | `1.125rem` | 1.4 | 600 | General Sans |
| `body-lg` | `1.25rem` | 1.7 | 400 | General Sans |
| `body` | `1.125rem` | 1.7 | 400 | General Sans |
| `body-sm` | `1rem` | 1.6 | 400 | General Sans |
| `caption` | `0.8125rem` | 1.4 | 500 | IBM Plex Mono, uppercase, `letter-spacing: 0.06em` |

Rules:
- Display serif is for statements, never for UI labels or buttons.
- Body copy defaults to `body` (18px) — this is an editorial site, not a dashboard; don't drop to
  14–16px base sizes.
- `caption` (mono, uppercase, tracked) is the only place monospace appears. It marks metadata —
  dates, categories, "Problem / Thinking / Approach" template labels — never long-form text.
- Italic Fraunces is the emphasis mechanism inside long-form prose (pull quotes, first lines of
  section openers) — prefer it over bold within serif contexts.

## Color

Warm paper/ink neutrals, not pure black/white — the page should feel like it's printed on stock,
not rendered on a screen. One restrained accent.

### Light mode ("paper")

| Token | Value | Use |
|---|---|---|
| `paper` | `#FAF8F3` | Page background |
| `paper-raised` | `#F2EEE5` | Card/section backgrounds, subtle separation |
| `ink` | `#18160F` | Primary text |
| `ink-muted` | `#5B564A` | Secondary text, deck copy |
| `ink-faint` | `#8C8676` | Tertiary text, captions, disabled |
| `hairline` | `#E3DDCF` | Borders, dividers, rules |
| `accent` | `#A85C2E` | Links, active states, small emphasis marks |
| `accent-soft` | `rgba(168, 92, 46, 0.10)` | Accent background tint (hover, selected chip) |

### Dark mode ("ink")

| Token | Value | Use |
|---|---|---|
| `paper` | `#0C0B08` | Page background |
| `paper-raised` | `#161409` | Card/section backgrounds |
| `ink` | `#EFEAE0` | Primary text |
| `ink-muted` | `#A6A092` | Secondary text |
| `ink-faint` | `#726C5D` | Tertiary text, captions |
| `hairline` | `#2B271C` | Borders, dividers |
| `accent` | `#D98A52` | Links, active states (brightened for dark contrast) |
| `accent-soft` | `rgba(217, 138, 82, 0.14)` | Accent background tint |

Rules:
- Accent color is used sparingly: text links, one small mark per section maximum, focus rings.
  Never as a large fill, never as a button background by default (buttons are ink/paper with a
  hairline border — see Buttons below).
- Dark mode is a first-class target, not an afterthought toggle. Both palettes are tuned to the
  same perceived warmth so switching never feels like a different brand.
- No pure `#000000` / `#FFFFFF` anywhere in the system.

## Spacing scale

4px base unit. Named tokens map to Tailwind spacing so components stay off raw pixel values.

```
0.5 = 2px   1 = 4px   2 = 8px    3 = 12px   4 = 16px   6 = 24px
8 = 32px    12 = 48px 16 = 64px  24 = 96px  32 = 128px 48 = 192px
```

Section rhythm (vertical padding between major page sections) is a fluid token, not a fixed
Tailwind class:

```css
--space-section: clamp(5rem, 4rem + 8vw, 10rem);
--space-section-sm: clamp(3rem, 2.5rem + 4vw, 6rem);
```

## Grid & containers

- **Reading column** (`container-prose`): `max-width: 42rem` (~ 65–75ch at body size). Used for
  long-form text — Thinking, Vision, Journal entries, case-study prose.
- **Wide container** (`container-wide`): `max-width: 88rem` (1408px). Used for page shells, Home
  hero, Works index, art/visual moments.
- Container horizontal padding: `clamp(1.5rem, 1rem + 4vw, 4rem)`.
- Layout grid inside `container-wide`: 12 columns, `gap: clamp(1rem, 0.75rem + 1.5vw, 2rem)`.
  Most pages use 6–8 of the 12 columns for text, leaving asymmetric margins — avoid centering
  everything at max-width, asymmetry reads as editorial rather than templated.
- No card-grid dashboards. Works and Journal indices are stacked editorial lists with generous
  vertical rhythm, not a tile grid of equal-sized boxes.

## Component inventory

Built in `src/components/ui/`, composed by `src/features/*`, never touched directly inside
`src/app/*` route files beyond composition.

### Container
Wraps content at `container-prose` or `container-wide` with responsive padding. Props: `size:
"prose" | "wide"`, `as` (polymorphic element).

### Grid
Thin wrapper over the 12-column CSS grid described above. Props: `cols`, `gap`.

### Section
Vertical rhythm primitive — applies `--space-section` (or `-sm`) as block padding, optional
`hairline` top border, optional background (`paper` vs `paper-raised`).

### Typography primitives
`Display`, `Heading`, `Body`, `Caption` — thin wrappers that apply the type-scale tokens above via
a fixed `as`/`size` prop combination, so no raw `text-*` Tailwind classes get scattered through
page code. `Display` and `Heading` accept an `italic` prop mapped to Fraunces italic for emphasis.

### Button
Two variants only: `primary` (ink text, hairline border, fills to `ink`/`paper-raised` on hover —
no accent-colored buttons) and `ghost` (text + arrow, no border, accent color on hover). No
gradient, shadow, or icon-heavy buttons. Buttons are rare on this site by design (Home explicitly
has none) — most calls to action are text links.

### Card
Used sparingly (e.g. Journal entry preview rows, Works index rows). Hairline border, no shadow,
no rounded-corner-heavy styling — corners at most `rounded-sm`. Hover state is a subtle background
shift to `paper-raised` plus the accent-colored title, not a lift/shadow effect.

### Navigation (Header/Nav/MobileNav)
Fixed, minimal, text-only nav — no icons next to labels. Six items: Home, Thinking, Works,
Journal, Vision, Collaborate. Mobile nav is a full-height overlay (not a slide-out drawer with a
hamburger doing a lot of visual work) with the same typographic hierarchy as desktop, just larger.

### Footer
Minimal: name, the two venture lines (Radioactive Labs / Fractal Leaves & Co.), a repeat of the
nav as text links, and a copyright line. No social icon row unless real links exist — an empty
icon row reads as a template.

### Art primitives (`src/components/art/`)
Procedural SVG/canvas components — no raster images, no stock photography anywhere in the system.
Driven by math (topology, fluid dynamics, wave propagation), parameterized so the same primitive
can be reused with different seeds/palettes per page. Always respect `prefers-reduced-motion` —
static frame if motion is disabled, not a stripped-down replacement image.

## Iconography

None beyond what's functionally necessary (e.g. a menu-close glyph, an external-link arrow). No
decorative icon sets, no skill/technology badges — this is explicitly forbidden by the brief.

## Accessibility baseline (see also `MOTION.md`)

- Color contrast: body text against `paper`/`paper-raised` must clear WCAG AA (4.5:1) in both
  modes — the values above were chosen with this in mind; re-check if you adjust them.
- All interactive elements reachable and operable by keyboard, with a visible focus ring using
  `accent` at sufficient contrast (not just a color shift — an actual outline).
- Semantic HTML first: `<nav>`, `<main>`, `<article>`, `<section>`, heading levels in strict order
  per page. No `<div>` soup standing in for structure.
- Every non-decorative image/art primitive has meaningful `alt` or `aria-hidden` if purely
  ornamental.
