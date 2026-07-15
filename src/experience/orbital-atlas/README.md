# Orbital Atlas — Experience Layer Phase 1

**Prototyped, not integrated — revised after design review.** Standalone preview at
`/atlas-prototype` (not linked from any nav). Awaiting a follow-up review before it replaces the
current site navigation — see `ROADMAP.md` and `docs/MOTION.md`.

## Orbital states, not zoom levels

The visitor changes **orbital state**, not camera zoom: `observation` → `transfer` → one of
`approach` / `capture` / `docked` (see `atlasState.ts`). `transfer` is a real, HUD-visible state
covering the maneuver between any two rest states — not an invisible camera tween — so the motion
itself reads as a mission event. `observation` carries a continuous, scroll-driven `altitude`
(0–1) rather than a discrete "system overview" stop; state only changes on a real action (select,
deselect), not on ambient zooming.

## Identity is a reference frame, not a body

Identity is the coordinate origin the Atlas is measured from — it is **not** a `KnowledgeNode`,
has no mass, and isn't rendered as a central sun. `AtlasScene.tsx` draws a restrained reference
marker (a dim ring) at the origin instead of a glowing center. Nothing in the Atlas orbits
Identity gravitationally; the six section bodies orbit the *reference frame*, not a body within it.

## One graph, not a bespoke type

The six bodies (Curiosity, Thinking, Research, Knowledge, Vision, Collaborate) are real
`KnowledgeNode`s (`kind: "section"`, see `src/content/data/section-nodes.ts`), and their adjacency
is a real `KnowledgeEdge[]` (`section-edges.ts`) — the same shared graph type the Signature Opening
and the future Knowledge Graph use, fetched through the same `getKnowledgeNodes`/`getKnowledgeEdges`
adapters. Each section's `cluster` is what Phase 2's finer-grained nodes (domains, books, projects,
...) will nest under once populated — Atlas and Knowledge Graph read one graph at different scales,
not two disconnected interactions.

What's graph-derived vs. authored, in `atlasData.ts`:
- **Angular phase** (which direction around the ring a body sits) is derived from the
  section-adjacency graph via a small deterministic relaxation — no hand-picked per-body angle.
- **Orbital radius / eccentricity** come from `referenceStrength`, an honestly-labeled authored
  input (how directly a section expresses the personal reference frame). The section-adjacency
  graph has no member representing Identity, so there's no graph distance to derive "closeness to
  center" from — naming this as authored is more honest than faking a graph relationship that
  doesn't exist.
- **Orbital period** is derived from radius via Kepler's third law — never independently tuned.

## Performance — real regression, root-caused and fixed

The original review flagged throttled-mobile performance as a blocker: ~36.7fps with a measured
1049.9ms stall. Root cause: `computeCameraTarget` and `orbitalPosition` allocated new `Vector3`/
array objects every frame, and under CPU throttling that garbage was enough to trigger a GC pause
consistent with the observed stall. Fixed by making both allocation-free (mutate-in-place), plus
caching `THREE.Color` instances instead of re-parsing hex strings every frame. Measured result:
mobile-throttled average fps roughly doubled in the best runs (~43–55fps across 3 runs) and worst-
case stall dropped from 1049.9ms to 254–558ms. Full numbers and methodology in
`docs/PERFORMANCE.md`.

A related correctness bug was found in the same pass: the camera was chasing a continuously-
orbiting body during approach/capture/docked, so it never satisfied an arrival check. Fixed by
holding a selected body's position once approached (matching orbital velocity for the rendezvous).

`href` is `null` on bodies whose destination page doesn't exist yet (Curiosity, Knowledge) —
reaching "docked" doesn't navigate anywhere yet; that wiring is explicitly deferred until after
review, per the brief.

## One universe with the Knowledge Graph, not two visualizations

Reaching "docked" now surfaces a real, working link — "Explore related ideas →"
(`AtlasHUD.tsx`) — to `/knowledge-graph-prototype?cluster=<sectionId>`, using the docked body's
own `id` (which *is* the section id: `curiosity`/`thinking`/`vision`/`research`/`knowledge`/
`collaborate`). The Knowledge Graph reads that param and seeds its emphasis with every domain
node whose `cluster` matches — the same field both systems already shared, now populated with
real values (see `content/data/knowledge-nodes.ts`). Nothing here is a manual visual mapping: dock
with Vision and the ideas that light up in the Knowledge Graph are exactly the domain nodes
tagged `cluster: "vision"`, full stop. `knowledge` and `collaborate` currently have no domain
nodes assigned — the link still works, it just lands on an ungrouped graph, an honest reflection
of where content doesn't exist yet rather than a broken destination.
