# Motion Principles

The experience should feel like reading a premium editorial publication that happens to be on a
screen — motion earns its place by clarifying reading order and giving weight to transitions,
never by calling attention to itself.

## Forbidden outright

- Bounce, elastic, or spring-overshoot easing.
- Parallax scroll gimmicks.
- Auto-playing looping animation faster than ~60s per cycle (ambient generative art may drift
  slowly; nothing should visibly "loop" on a human attention timescale).
- Hover effects that scale, rotate, or add drop shadows to content blocks.
- Page-load animations that delay content becoming readable (no "everything fades in over 2s"
  intros gating the hero text).
- Scroll-jacking (hijacking native scroll physics) — Lenis provides smooth *inertia*, it never
  changes *where* the user ends up.

## Tokens

Defined in `src/lib/motion.ts`, consumed by the motion primitives — never hand-write a duration
or easing curve inline in a component.

```ts
export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
  slower: 0.9,
};

export const easing = {
  // smooth deceleration — the default for reveals and entrances
  out: [0.22, 1, 0.36, 1],
  // symmetric ease — page/section transitions
  inOut: [0.65, 0, 0.35, 1],
};
```

## Patterns

### Reveal (scroll-triggered entrance)
Opacity `0 → 1` plus `translateY: 14px → 0`, duration `base`, easing `out`. Triggers once when
~20% of the element enters the viewport (not on every re-entry). Children of a group stagger at
60–90ms intervals, capped at ~6 staggered children before falling back to a single group
animation (long lists don't cascade one row at a time).

### Page transition
Cross-fade only, duration `base`, easing `inOut`. No slide/wipe transitions between routes — they
read as app-like, not editorial.

### Hover / interactive state
Color and opacity transitions only (`duration.fast`), no transform-based hover effects on text or
cards. The one exception is the underline-draw on text links (width `0 → 100%`), which is
standard editorial-web affordance, not decoration.

### Smooth scroll (Lenis)
```ts
{ lerp: 0.1, duration: 1.2, wheelMultiplier: 1, smoothWheel: true, syncTouch: false }
```
`syncTouch: false` — never fight native touch-scroll physics on mobile; smoothing is a desktop
refinement, not a mobile requirement.

### Generative art motion
Where art primitives animate (slow field drift, wave phase shift), keep it perceptually static at
a glance — the kind of motion you'd only notice if you stared for ten seconds. Never sync art
motion to scroll position in a way that feels like a toy.

## Accessibility

- Every motion primitive checks `prefers-reduced-motion` (via the `useReducedMotion` hook in
  `src/hooks/`) and substitutes an instant/opacity-only transition, never skipping the content
  itself.
- Reduced motion is the default assumption in code review: a component that only "works" with
  motion enabled is a bug.
- No motion should ever be the sole carrier of information (e.g. "the button pulses to indicate
  it's active") — motion decorates state changes that are also expressed in color/text.
