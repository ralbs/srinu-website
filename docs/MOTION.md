# Motion — Project ORBIT

Every movement should feel governed by orbital physics: momentum, gravity, orbital insertion,
escape velocity, transfer orbit. No arbitrary easing. This supersedes the previous "editorial
publication" motion system entirely.

**The test for every animation**: can you say what idea or relationship it's explaining? If not,
cut it. Effects for their own sake are explicitly off-brand — see `BRAND.md`.

## Library decision

**GSAP is the primary motion engine** for everything that isn't one of the two R3F signature
scenes (see `DESIGN_SYSTEM.md`'s 3D scoping section) — timeline control and physics-flavored
easing are what the orbital-transition language actually needs, and the brief names GSAP
explicitly for "everything else."

Framer Motion remains installed and in use on pages not yet rebuilt for this direction (Thinking,
Vision, Works, Journal, Collaborate — see `ROADMAP.md`). As each of those gets rebuilt, its motion
moves to GSAP too; don't add new Framer Motion usage to new components. `useReducedMotion` for
new GSAP-driven components is a plain `matchMedia` hook (see `src/hooks/`), not the Framer one —
no reason to pull Framer in just for that check.

Lenis (smooth scroll) is unaffected by this — it's orthogonal to which animation library drives
individual components.

## Tokens

```ts
// src/lib/motion.ts
export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  transfer: 1.6, // orbital-transfer-length transitions (docking, section handoff)
};

export const easing = {
  // orbital insertion — fast approach, hard deceleration into place (mimics burn-then-coast)
  insertion: "power3.out",
  // escape velocity — slow build, releases fast (mimics burn-then-away)
  escape: "power2.in",
  // transfer orbit — smooth accel/decel symmetric arc, for anything moving between two fixed points
  transfer: "power1.inOut",
  // gravity settle — slight overshoot-then-settle, used ONLY by the GravityField hero's intro
  settle: "back.out(1.4)",
};
```

Never hand-write a duration or easing string inline — import from here. If a moment needs an
easing curve not listed, add it here first with a one-line comment on which physical event it's
standing in for.

## The two R3F signature moments

### GravityField (Orbit Zero → One)
- Plays **once**, on load/first scroll into view. The grid dips toward the singularity over
  ~1.2s with `easing.settle`, then holds nearly still — a slow ambient drift (`amplitude ±3%`,
  ~6s cycle) is the only ongoing motion, imperceptible unless stared at.
- As the visitor scrolls from Orbit Zero into Orbit One, the field's intensity fades to zero over
  the scroll distance of that transition — it does not persist as a full-screen effect past that
  point. This is the one-signature-moment constraint from the brief, enforced in code via scroll
  progress, not a fixed timer.
- Reduced motion: renders its final settled frame immediately, no intro animation, no ambient
  drift. Still visually present — a static gravity-well image is not a loss of content.
- Low-power / mobile: same reduced-motion fallback additionally applies below a device/viewport
  threshold (see implementation) — this is a performance necessity, not optional polish.

### Knowledge Graph (Orbit Four — not built this pass)
- Idle state: gentle near-static drift (force-simulation resting state), not a spinning toy.
- Focus/hover on a node: connected edges pulse once, `duration.fast`, `easing.insertion`.
- Reduced motion: nodes render at fixed positions, no idle drift; focus/hover still pulses edges
  once (state changes stay visible, only continuous/ambient motion is cut).

## 2D / GSAP motion patterns

### Reveal (scroll-triggered entrance)
Opacity `0 → 1` plus `translateY: 12px → 0`, `duration.base`, `easing.insertion`, triggered once
via GSAP ScrollTrigger at ~20% into view. Groups stagger at 70ms intervals, capped around 6
elements before falling back to a single group reveal.

### Orbit-to-orbit section transition
Not a slide, not a fade-through-black. Sections cross-fade (`duration.base`) while a thin
`silver` orbital-path line (already present as background texture) very subtly shifts opacity to
suggest continuity — the visitor is moving along one continuous path, not jumping between
disconnected pages.

### Docking transition (Orbit Three — not built this pass)
Entering a Research entry: content scales from 96% → 100% and opacity 0 → 1 over
`duration.transfer` with `easing.insertion` ("docking" — decelerating into place). Leaving
reverses with `easing.escape` ("undocking" — accelerating away). This is a GSAP timeline on CSS
transforms, not a 3D camera flight — see `DESIGN_SYSTEM.md`'s scoping note on why.

### Hover / interactive state
Color and opacity only, `duration.fast`. Text links get an underline draw (`width: 0 → 100%`) —
the one transform-adjacent affordance that's standard enough not to read as decoration.

## Forbidden outright

- Bounce/elastic easing anywhere except `easing.settle`, and only for the GravityField's one-time
  intro.
- A full-screen 3D effect running for the entire session — the brief is explicit that this is the
  mistake to avoid.
- Parallax scroll gimmicks unrelated to the orbital metaphor.
- Scroll-jacking — Lenis provides inertia, never changes where the user ends up.
- Any animation whose sole purpose is decoration rather than explaining an idea or relationship.

## Accessibility

- `prefers-reduced-motion` is checked per signature moment individually (see above), not as one
  global on/off switch — each has its own correct static fallback, not just "no animation."
- No motion is ever the sole carrier of information — orbit position, active state, and
  relationships in the knowledge graph are always also expressed in text/color, never motion alone.
- GSAP ScrollTrigger instances are killed/recreated correctly on route change (App Router
  navigation) — a stale ScrollTrigger pinned to an unmounted element is the most common source of
  broken scroll behavior with this stack; treat it as a build-blocking bug, not a polish item.
