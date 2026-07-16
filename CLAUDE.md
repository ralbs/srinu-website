@AGENTS.md

# CLAUDE.md — srinu-website

Personal, long-term digital identity site for Srinu R (Founder, Radioactive Labs; Founder,
Fractal Leaves & Co). This is not a demo or template — treat it like a production codebase with a
ten-year time horizon.

**Read the docs before writing UI or copy.** They are the actual source of truth; this file is
the map to them plus engineering conventions.

- [`docs/BRAND.md`](docs/BRAND.md) — identity pillars, voice, what this site is not
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — type scale, color tokens, spacing, grid, component inventory
- [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) — writing rules per page, the no-fabrication rule
- [`docs/CASE_STUDIES.md`](docs/CASE_STUDIES.md) — the Works page's five-part template
- [`docs/MOTION.md`](docs/MOTION.md) — motion tokens, allowed/forbidden patterns
- [`docs/EXPERIENCE_ARCHITECTURE.md`](docs/EXPERIENCE_ARCHITECTURE.md) — the Experience Layer's
  engineering reference: subsystem boundaries, shared APIs, rendering pipeline, performance
  budgets, accessibility guarantees. Read this before touching `src/experience/` or
  `src/components/mission-control/`.
- [`ROADMAP.md`](ROADMAP.md) — phased plan, what's done vs. next

## Non-negotiables (repeated here because they're the easiest to violate by accident)

1. **No fabricated content.** Never invent facts, achievements, or specifics about Srinu's actual
   projects (AQMS Intelligence Platform, TED Media Engineering, Engineering Design, Leadership) or
   personal history. If material hasn't been supplied, ship an honest empty/in-progress state
   (`docs/CASE_STUDIES.md`) instead of guessing.
2. **No hardcoded editorial text in components.** Every page pulls copy through the content layer
   (`src/content/`), never inline strings in `src/app/*` or `src/components/*`. This is what makes
   the eventual Sanity migration (Phase 5, `ROADMAP.md`) a non-invasive swap.
3. **No stock photography, ever.** Visual texture is procedural SVG/canvas art
   (`src/components/art/`) driven by math, not images.
4. **No skill bars, no certification badges, no percentage meters, no standalone timeline page.**
5. **Motion is subtle by default.** If you're not sure whether an animation is "too much," it is —
   see `docs/MOTION.md`.
6. **Three.js is not installed speculatively.** Only add it in Phase 6 for a specific,
   meaningful visualization — never for decoration.

## Architecture

Feature-Sliced Design, adapted for Next.js App Router:

```
src/
  app/            Routes only — layout.tsx + page.tsx per route. No business logic, no
                   inline copy. A page.tsx composes a feature module and passes it content
                   fetched from src/content.
  components/
    ui/           Design-system primitives (Container, Grid, Section, Typography, Button, Card).
                   Pure presentation, content passed in as props, zero knowledge of routes.
    layout/       Header, Nav, MobileNav, Footer, PageShell — site chrome.
    motion/       Reveal, SmoothScrollProvider, PageTransition, StaggerGroup.
    art/          Procedural SVG/canvas generative components.
  features/       One folder per page (home/, thinking/, works/, journal/, vision/,
                   collaborate/) — composes ui + content into the actual page body. This is
                   where page-specific layout logic lives, kept out of app/.
  content/
    data/         Local source-of-truth .ts objects, one file per content type. This is the
                   ONLY place local data lives — nothing outside src/content/data ever
                   hardcodes editorial content.
    index.ts       Async adapter functions (getAuthor, getProjects, getProject, getJournalEntries,
                   getSiteSettings, getNavigation, ...). Same call shape a Sanity/GROQ fetch
                   would have. Pages and features call these, never src/content/data directly.
  types/
    content.ts     Canonical content schema types, written as if they were already the Sanity
                   schema's generated types. This is the contract content/data and content/index
                   must satisfy, and what the future Sanity schema must mirror exactly.
  lib/
    fonts.ts        next/font/local declarations (see docs/DESIGN_SYSTEM.md for the type system).
    motion.ts        Duration/easing tokens (see docs/MOTION.md).
    utils.ts          cn() and other framework-agnostic helpers.
  hooks/            Custom hooks (useLenis, useReducedMotion, ...).
docs/               Source-of-truth docs, read before implementing.
public/fonts/       Self-hosted font files. See public/fonts/LICENSES.md before touching these.
```

### The content-layer pattern (why it exists)

`src/types/content.ts` defines shapes as if the Sanity schema already existed. `src/content/data/*`
holds real local objects satisfying those types. `src/content/index.ts` exposes `async function
getX()` — always async, even though today it just returns a local array, because that's the shape
a Sanity/GROQ fetch has. When Phase 5 (Sanity migration) happens, only the *inside* of these
functions changes to call the Sanity client; every component and page that consumes `getX()` stays
untouched. Never break this by importing `content/data` directly from a page or component.

## Coding standards

- TypeScript strict mode is on (`tsconfig.json`) — no `any`, no non-null assertions to silence the
  compiler. If a type is genuinely unknown at a boundary, model it as `unknown` and narrow.
- Server Components by default. Add `"use client"` only where interactivity/state/browser APIs
  require it (motion primitives, nav toggle, Lenis provider) — keep it as low in the tree as
  possible, not on whole page files.
- **Next.js 16 specifics** (this project is on the latest major — see `AGENTS.md`): `params` and
  `searchParams` are `Promise`s in `page.tsx`/`layout.tsx`/route handlers and must be `await`ed;
  there is no synchronous fallback. Use the `PageProps<'/route'>` / `LayoutProps` generated helper
  types (`npx next typegen`) instead of hand-rolling param types where practical.
- Components are named exports, one primary component per file, filename matches component name
  (`Button.tsx` exports `Button`).
- No default exports except Next.js route files (`page.tsx`, `layout.tsx`), which require them.
- Props interfaces are named `<Component>Props` and declared directly above the component.
- Prefer composition over configuration: a component with six boolean props is a sign it should be
  two components.
- Don't reach for a new dependency if `src/lib` or an existing primitive already covers it.
- Every commit must pass `npm run build` and `npm run lint` clean before moving to the next task —
  see the Verification section below.

## Naming conventions

- Files/components: `PascalCase.tsx` for components, `camelCase.ts` for utilities/hooks/data.
- Routes: lowercase, kebab-case if multi-word (none currently are).
- Content data files: singular type name, plural export where it's a collection
  (`src/content/data/projects.ts` exports `projects: Project[]`).
- CSS custom properties / design tokens: `--kebab-case`, matching the token names in
  `docs/DESIGN_SYSTEM.md` exactly — don't invent a parallel naming scheme in Tailwind config.
- Hooks: `use` + `PascalCase` (`useReducedMotion`).

## Verification workflow

Run before every commit, in order:

```bash
npm run build   # must succeed, zero type errors
npm run lint    # must be clean
```

Then a quick manual pass in the dev server (`npm run dev`) for anything touching layout/motion —
check light and dark mode, and mobile nav if navigation changed. Commit at the smallest logical
checkpoint; never bundle unrelated changes into one commit (see `ROADMAP.md` for the current
phase's planned commit sequence).

## Content sourcing status

Real source material for Works (AQMS Intelligence Platform, TED Media Engineering, Engineering
Design, Leadership) and Journal entries has not been supplied yet. Those routes exist with the
content layer fully wired but empty/in-progress states — do not fill them in without real
material. Home, Thinking, and Vision copy is written from what Srinu has directly stated about his
philosophy and can be treated as real first-draft content, refined as more of his voice/material
becomes available.
