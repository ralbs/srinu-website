# Knowledge Graph — Experience Layer Phase 2

**Prototyped, not integrated.** Standalone preview at `/knowledge-graph-prototype` (not linked
from any nav). Built to the architectural requirement set before implementation began: this is
not a visualization built for its own sake, it's an explorable model of *thought*. No
force-directed layout — every node's position is derived from the reasoning graph itself.

**This is the canonical consumer of the full shared knowledge graph**
(`src/types/content.ts`, `getKnowledgeNodes()`/`getKnowledgeEdges()`). Currently scoped to the
`"domain"` subset (9 nodes, 13 typed relationships) — the same nodes the Signature Opening uses,
here with their full depth visible.

## One universe, two scales — not two mappings

Every domain node's `cluster` is a real Atlas section id (`curiosity`/`thinking`/`vision`/
`research`/`knowledge`/`collaborate` — see `content/data/section-nodes.ts`), not an arbitrary
taxonomy label. This is the single field both systems read:

- The Signature Opening and this page use it to color-group nodes (`clusterColor()`,
  `src/experience/shared/graphVisualStyle.ts`).
- The Atlas's docked state links here with `?cluster=<sectionId>` (see
  `orbital-atlas/AtlasHUD.tsx`'s "Explore related ideas" link) — arriving with that query param
  seeds this page's emphasis with exactly the nodes whose `cluster` matches, via
  `graphState.ts`'s `clusterMatches()`. Nothing is manually mapped between the two experiences;
  docking with Vision in the Atlas and seeing Environmental Intelligence/AI/Scientific Computing
  light up here both trace back to the same three `cluster: "vision"` values in
  `knowledge-nodes.ts`.

Each domain's cluster assignment is traceable to its own `significance` text, not arbitrary:
Physics and Systems Engineering cite Thinking directly; Scientific Computing, AI, and
Environmental Intelligence cite Vision directly; Astronomy's significance frames it as a
curiosity-led detour; Embedded Systems and Product Design read as applied, project-facing work
(Research). `knowledge` and `collaborate` have no domain nodes yet — an honest reflection of
where real material doesn't exist yet, not a forced assignment to fill out the mapping.

## Layout — derived from the reasoning graph, not force-directed

`graphLayout.ts`'s `computeGraphLayout`:
- **Radius (which ring)** = `computeReasoningDepth` (`src/experience/shared/knowledgeGraph.ts`) —
  how many steps of "built upon" reasoning a node is removed from a foundational idea (one with
  nothing prior to it in this graph). Foundational ideas sit at the center; what was built from
  them radiates outward. Verified by hand against the real graph: Mathematics/Scientific
  Computing/Systems Engineering land at depth 0 (nothing here is prior to them); Environmental
  Intelligence lands furthest out at depth 3 (the most synthesized idea, built on the most prior
  layers). That's the graph talking, not a tuned number.
- **Angle (where on the ring)** = `relaxAngularPositions` (`src/experience/shared/
  graphRelaxation.ts`) — the same deterministic relaxation the Orbital Atlas uses for section
  adjacency, extracted to shared code so both derive placement from real graph structure through
  one algorithm, not two implementations of the same idea.

## Interaction

- **Hover** a node (mouse or keyboard, via the real tabbable index list — see below): highlights
  its direct neighbors, shows summary/significance in the HUD panel.
- **Click/Enter** a node: *focuses* it — highlights its full multi-hop reasoning chain (every
  node reachable by walking `influencedBy`/`influences`, not just direct neighbors), eases the
  camera into a subtle bias toward it (not a close "arrival" the way the Atlas docks — a hub
  node's chain can span the whole graph, so the highlighted chain does the visual work, the
  camera just orients). Click empty space or press the same node again to return.
- **Search**: a real text input filters/highlights matching nodes by label.
- **Escape**: clears focus and hover globally.

## Keyboard accessibility — real, not deferred

Unlike the Signature Opening's Phase 0 scaffold (architecture planned, implementation deferred),
this ships with working keyboard access: `GraphIndex` renders one real, focusable `<button>` per
node. Keyboard focus drives the same hover highlight as a mouse; Enter/Space drives the same focus
as a click. Verified via an actual Tab-order test against the running page: site nav → search
input → all 9 node buttons in document order, each one's focus correctly syncing the 3D
highlight and HUD content.

## Extensibility

Per explicit instruction: the graph model stays additive so richer fields can be introduced later
without touching the core shape. `KnowledgeEdge.rationale` (optional, one sentence on *why* a
specific relationship holds) was added this way — already populated for every domain and section
edge, grounded in Thinking/Vision content, not required by any consumer yet. The same pattern
(new optional field, no changes to `source`/`target`/`type` or existing consumers) is how a
future `citation`, `dateISO`, or confidence field should be added. Domain-node→section nesting
(above) used the *existing* `cluster` field rather than a new one — the model already anticipated
this; it just wasn't populated with real values until the mapping was actually considered.

## Performance — two real bugs found and fixed, one gap still open

Full methodology and numbers in `docs/PERFORMANCE.md`. Summary: an initial implementation
recomputed graph traversal every frame (same bug class as the Atlas's Phase 1 stall, larger
scale) and re-rendered the entire Canvas tree on every hover/focus/search change (missing
`React.memo`, found via a CDP trace, not guessed). Both fixed — throttled-mobile went from ~25fps
with a 2.4s worst-case stall to ~30–33fps with a ~1s worst-case stall. The remaining ~1s spike is
real and disclosed, not resolved; a debounced search input is the likely next step if it needs to
close further.
