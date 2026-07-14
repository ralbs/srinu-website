# Orbital Atlas — Experience Layer Phase 1

**Prototyped, not integrated.** Standalone preview at `/atlas-prototype` (not linked from any
nav). Awaiting design review before it replaces the current site navigation — see `ROADMAP.md`
and `docs/MOTION.md`.

Seven orbital bodies (Identity, Curiosity, Thinking, Research, Knowledge, Vision, Collaborate),
with orbital period and eccentricity **derived** from mass/radius/relationship-strength
(`atlasData.ts` — Kepler's third law, not hand-tuned) rather than independently assigned. Five
zoom levels (Far Orbit → System Overview → Orbit → Docking → Destination), camera always smoothed/
lagged toward its target, never an instant cut.

Real, measured performance in `docs/PERFORMANCE.md` — **honest flag**: this is measurably heavier
than the Signature Opening under the same throttled-mobile test (a one-second stall was
observed), likely because per-frame camera math isn't yet gated by `useDeviceQualityTier` the
way geometry is. Needs attention before replacing real navigation, not before this review.

`href` is `null` on bodies whose destination page doesn't exist yet (Curiosity, Knowledge) —
clicking through to "destination" zoom doesn't navigate anywhere yet; that wiring is explicitly
deferred until after this design review, per the brief.
