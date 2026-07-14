# Knowledge Graph — Experience Layer Phase 2

Books, papers, fields, projects, principles, people — one connected graph. Hover, focus, zoom,
search, animated relationships, cluster expansion. Not built yet — see `ROADMAP.md` and
`docs/MOTION.md`.

**This is the canonical consumer of the full shared knowledge graph** (`src/types/content.ts`,
`getKnowledgeNodes()`/`getKnowledgeEdges()` with no `kind` filter). The Signature Opening
Experience (`src/experience/opening`) consumes only the `"domain"` subset of the same model —
when this is built, confirm both stay visually/behaviorally consistent where it makes sense to
(e.g. cluster coloring) without forcing them to share a layout algorithm (this uses force-directed
placement; the opening uses Keplerian orbits — see `src/experience/shared/orbitAssignment.ts` vs.
whatever layout this system introduces).

Keyboard accessibility for graph nodes is **required** before this phase ships (see the
Signature Opening's Phase 0 review) — the architecture for that was planned during Phase 0;
implement it for real here, don't defer again.
