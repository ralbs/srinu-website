# Roadmap

Phased plan for srinu-website. Update the status markers as phases complete — this file should
always reflect current reality, not the original plan.

## Phase 0 — Foundations ✅ in progress

- [x] Scaffold: Next.js 16, TypeScript strict, Tailwind v4, App Router, ESLint flat config.
- [x] Local type system: Fraunces, General Sans, IBM Plex Mono self-hosted via `next/font/local`.
- [x] Documentation: `docs/BRAND.md`, `DESIGN_SYSTEM.md`, `CONTENT_GUIDE.md`, `CASE_STUDIES.md`,
      `MOTION.md`.
- [x] `CLAUDE.md` + `ROADMAP.md`.
- [ ] Content layer: `src/types/content.ts`, `src/content/data/*`, `src/content/index.ts` adapters.
- [ ] Design-system UI primitives: Container, Grid, Section, Typography, Button, Card.
- [ ] Layout components: Header, Nav, MobileNav, Footer, PageShell.
- [ ] Motion primitives: Reveal, SmoothScrollProvider, PageTransition, `lib/motion.ts`.
- [ ] Procedural art primitives (1–2 SVG generative components).
- [ ] Pages: Home, Thinking, Vision, Collaborate (real copy) — Works, Journal (structural shells,
      honest empty states).
- [ ] Green build + lint at every commit.

## Phase 1 — Core Pages Refinement

Once Srinu supplies real material/voice: revise Thinking and Vision from first-draft to final.
Collaborate gets a real contact method wired in (email/form decision TBD with Srinu).

## Phase 2 — Motion & Interaction

Lenis smooth scroll wired globally, Framer Motion page transitions and scroll reveals applied
across all built pages, first ambient generative-art moments (Home and/or Vision background
treatment). All motion audited against `docs/MOTION.md` and `prefers-reduced-motion`.

## Phase 3 — Works Case Studies

Blocked on Srinu supplying source material (resume, notes, past write-ups) for: AQMS Intelligence
Platform, TED Media Engineering, Engineering Design, Leadership. Once available, write all four
using the `docs/CASE_STUDIES.md` template and the writing checklist in that doc.

## Phase 4 — Journal System

Blocked on Srinu having entries to publish. Build out filtering by type (Research Notes, Articles,
Reading List, Ideas, Technical Essays), tagging, individual entry routes, RSS/sitemap inclusion.

## Phase 5 — Sanity CMS Migration

1. Srinu creates a Sanity project/dataset (needs his account — not something that can be done on
   his behalf).
2. Define Sanity schemas mirroring `src/types/content.ts` exactly — one schema type per content
   type currently in `src/content/data/`.
3. Swap the inside of `src/content/index.ts` adapter functions to call the Sanity client + GROQ
   queries instead of returning local arrays. Function signatures and return types stay identical,
   so no component/page changes are needed.
4. Deploy the embedded Sanity Studio route, wire preview mode.
5. Image pipeline: Sanity image assets through `next/image` with proper `sizes`.

## Phase 6 — Advanced Visual Layer

- Three.js signature piece(s) — only where a specific, meaningful visualization earns its
  complexity budget (candidates: a Vision-page systems diagram, a Home-page topology field). Not
  installed or scaffolded until there's a concrete piece to build.
- GSAP scroll-driven sequences for Works case studies, if/when the content justifies it.
- Typography and motion polish pass across the whole site once real content exists everywhere.

## Phase 7 — Production Hardening

- Full metadata/OG image coverage per route, sitemap.xml, robots.txt.
- Accessibility audit against `docs/DESIGN_SYSTEM.md`'s baseline — keyboard nav, contrast,
  screen-reader pass.
- Lighthouse targets: Performance 95+, Accessibility 100, Best Practices 100, SEO 100 on every
  route.
- Deploy to Vercel, connect custom domain.

## Explicitly out of scope / rejected

- Skills page, certifications page, percentage-bar skill meters — rejected in the original brief.
- Standalone timeline page — only allowed inside a case study if it clarifies a specific narrative.
- Stock photography anywhere.
- Speculative Three.js/decorative 3D before Phase 6 has a concrete use case.
