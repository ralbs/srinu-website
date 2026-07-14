# Mission Control HUD — Experience Layer Phase 4

Coordinate labels, mission identifiers, reference grid, trajectory indicators, subtle telemetry
as a restrained, reusable component language — explicitly **not** a dashboard. Not built yet —
see `ROADMAP.md` and `docs/MOTION.md`.

Some of this vocabulary already exists ad hoc (the `mono-label`/`mono-data` CSS utilities in
`globals.css`, the coordinate-indexed nav in `components/layout/DesktopNav.tsx`, the
`ORBIT 00 · IDENTITY` label in the opening experience). This phase's job is to consolidate that
into one deliberate, documented component set other systems reuse, rather than each system
reinventing its own telemetry styling.
