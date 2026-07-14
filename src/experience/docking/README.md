# Docking Transition — Experience Layer Phase 3

Orbital-transfer camera move + slow docking on entering a destination (Research entry, Atlas
node, Knowledge Graph node), undocking on return. Not built yet — see `ROADMAP.md` and
`docs/MOTION.md`.

Prototype independently before integrating, per the same process Phase 0 followed. Likely shared
by the Orbital Atlas, the Knowledge Graph, and Research (Orbit Three) entries — build it once
here, reuse it, don't fork three copies of "docking."

Note in `docs/DESIGN_SYSTEM.md`: an earlier scope correction (Phase B pivot) reduced this to a
GSAP/CSS-only transform effect rather than a literal 3D camera flight. The fuller Experience
Layer brief has since put a full phase behind this, so the fuller 3D-camera treatment is back in
scope — decide for real when this is actually prototyped, not in the abstract.
