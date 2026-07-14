# Procedural Illustration System — Experience Layer Phase 5

Reusable generative illustration library — orbital trajectories, gravity fields, vector fields,
topological surfaces, contour maps, wave propagation, engineering diagrams — for use throughout
the site, not just Orbit Zero. Not built yet — see `ROADMAP.md` and `docs/MOTION.md`.

Precedent already exists: `src/components/art/` (ContourField, RippleRings, the seeded
`mulberry32`/`seedFromString` PRNG) from the pre-pivot editorial system, and the GPU-shader
gravity-well grid in `src/experience/gravity/`. This phase's job is to generalize that precedent
into a real library other pages/experiences reach for by default, rather than each page building
one-off procedural art.
