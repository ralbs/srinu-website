# Orbital Atlas — Experience Layer Phase 1

Site navigation as orbital bodies rather than links. Not built yet — see `ROADMAP.md`'s
Experience Layer section and `docs/MOTION.md`.

Prototype independently (own route/harness, no page wiring) before integrating into the real
site chrome, per the same process Phase 0 (`src/experience/opening`) followed.

Expected to consume the shared knowledge graph (`src/types/content.ts`'s `KnowledgeNode`/
`KnowledgeEdge`, via `getKnowledgeNodes`/`getKnowledgeEdges`) for whichever subset represents
site sections, and `src/experience/shared` for orbital math and device-quality tiering.
