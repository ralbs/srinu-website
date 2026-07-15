# Knowledge Graph — Experience Layer Phase 2

**Not built yet.** Architectural requirement for this phase, set before implementation began (see
`ROADMAP.md`): this is not a visualization built for its own sake. It is the underlying cognitive
model of the site — an explorable model of *thought*, not a force-directed graph built because
graphs look good. Do not reach for force-direction as a default; use whatever layout actually
communicates reasoning, and justify it the way `src/experience/shared/orbitAssignment.ts` and
`orbital-atlas/atlasData.ts` justify Keplerian placement — derived from something real, not
decoration.

**This is the canonical consumer of the full shared knowledge graph**
(`src/types/content.ts`, `getKnowledgeNodes()`/`getKnowledgeEdges()` with no `kind` filter). The
Signature Opening (`"domain"` subset) and the Orbital Atlas (`"section"` subset) both already
consume this same model — this phase is what makes the graph's full depth visible, not a fresh
data model.

## The model itself (already built, revised per explicit review feedback)

- Every `KnowledgeNode` carries `summary` (what is this) and `significance` (why does it exist —
  its role in the system, not an invented origin story) — see `types/content.ts`.
- Every `KnowledgeEdge` carries a required `type: RelationshipType` — `inspired-by`,
  `derived-from`, `depends-on`, `extends`, `supports`, `questions`, `contrasts-with`,
  `evolved-into` — never a generic link or a same-cluster/cross-cluster boolean. Read
  `{ source, target, type }` as a sentence: "source TYPE target."
- "What did this node influence" / "what influenced it" are **not stored fields** — they're
  computed by traversing typed edges via `src/experience/shared/knowledgeGraph.ts`'s
  `nodeInfluence()`, which reads direction per relationship type rather than assuming a uniform
  convention across all eight.
- The visitor should gradually understand how ideas evolve into research, research into
  engineering, engineering into products — the section-level graph (`section-nodes.ts`/
  `section-edges.ts`) already models exactly this progression (Curiosity → Thinking → {Research,
  Vision} → {Knowledge, Collaborate}); this phase is what does the same thing at the domain/
  project/book/paper/person/principle scale, once that material exists.

## Still required before this ships

- Keyboard accessibility for graph nodes is **required** before this phase ships (see the
  Signature Opening's Phase 0 review) — the architecture for that was planned during Phase 0;
  implement it for real here, don't defer again.
- No fabricated books/papers/projects/people/principles — see `docs/CONTENT_GUIDE.md`'s
  no-fabrication rule. This phase's node/edge count grows only as real material is supplied.
