# Brand — Srinu R — Project ORBIT

This document is the identity anchor for every other decision in this repo. When a design or
copy choice is ambiguous, resolve it against this document before improvising.

**This is a full rewrite superseding the editorial-journal direction the site launched with.**
The architecture underneath — Feature-Sliced folders, the Sanity-mirroring content layer, the
async adapter pattern — is unchanged; everything about how the site *looks and behaves* is not.
Do not carry forward assumptions from the old version of this document.

## Who this is for

Srinu R — Founder, Radioactive Labs. Founder, Fractal Leaves & Co. Research Scientist. Systems
Thinker. Engineer. Builder. This site is a long-term digital identity, not a portfolio and not a
job-seeking tool. The audience is anyone trying to understand *how he thinks*, not *what
technologies he knows*.

## Master concept

**The website is an interactive orbital ecosystem. It is not a collection of pages.**

A visitor should feel like they're navigating a living system where every idea influences
another — not clicking through a menu, not scrolling a document. Every interaction should
reinforce systems thinking. Everything on the site must have a reason to exist; nothing is
decoration for its own sake.

## Core philosophy

> Understanding is gravity. Curiosity bends trajectories. Knowledge accumulates mass. Research
> creates new orbital paths. Engineering is the discipline of navigating complex systems.

This is not a tagline — it's the literal design logic. Ideas with more weight (more connected,
more foundational) behave like they have more mass. Curiosity is what moves a visitor off a
straight line and into a relationship between two ideas. The site should make a visitor feel this
before they could articulate it.

## The three pillars, and their assigned roles

The orbital-mechanics concept is executed through three distinct systems, each with one job.
**Do not let any of them bleed into another's role** — that's what keeps this from collapsing
into generic "space site" decoration.

1. **Mission Control → the navigation layer.** Borrows the *language* of mission planning
   (orbital insertion, docking, transfer trajectory, telemetry, coordinate references, mission
   status) as subtle interface vocabulary. Never a dashboard. Never dominant — if a visitor
   notices the nav before they notice the content, it's overbuilt.
2. **Gravity Field → the philosophical layer.** One signature moment — the Hero on Orbit Zero and
   its bridge into Orbit One (Curiosity) — where the site demonstrates its own physics. Not a
   persistent full-screen effect. It does its job once, memorably, then gets out of the way.
3. **Constellation Graph → the Knowledge Engine.** The site's actual signature experience: every
   interest, project, book, paper, principle, and research area as nodes in one connected graph,
   on Orbit Four. This is where "everything influences everything" stops being a metaphor and
   becomes something a visitor can click through and verify themselves.

## What this is not

- **Not literal space.** No planets, no astronauts, no rockets, no starfields, no NASA-mission
  iconography, no galaxies-as-wallpaper. The metaphor is orbital *mechanics* — the mathematics
  and physics of motion and relationship — not outer space as a theme.
- **Not science fiction.** No HUD-glow, no "sci-fi UI" tropes (scan lines, holographic panels,
  cyan glows). If a component would look at home in a spaceship movie, it's wrong.
- **Not a dashboard.** Mission Control is a vocabulary, not a control-panel aesthetic. No gauges,
  no dense telemetry walls, no simulated instrument clusters.
- **Not 3D everywhere.** Three.js/R3F is reserved for exactly four signature moments (see
  `DESIGN_SYSTEM.md`). Everything else is HTML, CSS, SVG, and GSAP. Performance is a feature.
- **Not a software-developer or AI-engineer portfolio.** Never lead with a tech stack. AI is one
  node in the constellation, not the headline.
- **Not a resume.** No skill bars, no percentage meters, no certification badges, no standalone
  timeline page.
- **Not employment-seeking in tone.** The contact channel invites conversation, not applications.
- **Not effects for their own sake.** Every animation must explain an idea; every transition must
  communicate a relationship. If a motion choice can't answer "what does this teach the visitor
  about the system," cut it.

## Identity pillars

The qualities the site must communicate, in rough order of weight — unchanged by the visual
pivot, because these were never about typography or color:

1. **Curiosity** — genuine interest in how things work, expressed before any claim of mastery.
2. **Systems thinking** — sees problems as networks of relationships, not isolated tasks. This
   pillar is now load-bearing for the *entire visual system*, not just the writing.
3. **Scientific reasoning** — hypotheses, evidence, iteration; comfortable saying "I don't know yet."
4. **Engineering discipline** — ideas get built, tested, shipped. Thinking without doing isn't the story.
5. **Research orientation** — an ongoing inquiry with a visible paper trail (the Knowledge
   Engine), not a portfolio of finished trophies.
6. **Long-term vision** — decisions read as if made by someone building for a decade, not a quarter.
7. **Interdisciplinary range** — astronomy, orbital mechanics, physics, mathematics, scientific
   computing, AI, environmental intelligence, design, and engineering are one continuous chain of
   influence, not separate skills in a list.
8. **First-principles thinking** — conclusions are shown arriving from reasoning, not asserted.

## Voice

- First person, quiet confidence, no hype adjectives ("revolutionary," "cutting-edge," "passionate").
- Prefers concrete reasoning over abstract claims. Show the thought, not the conclusion alone.
- Comfortable with open questions.
- Short sentences carry weight. Long sentences build an argument.
- No em-dash-stacked marketing cadence, no rhetorical-question openers, no LinkedIn-influencer
  rhythm — full mechanics in [`CONTENT_GUIDE.md`](./CONTENT_GUIDE.md).
- The register shifts from the old "editorial magazine" voice to **technical documentation**:
  precise, declarative, comfortable with coordinates and measurements as a rhetorical device, but
  never cold. Think mission-log entries written by someone who still finds the mission
  interesting, not a spec sheet.

## Visual identity in one paragraph

The site should feel like a premium interactive exhibition, not a browsed portfolio and not a
sci-fi interface. Reference points: real mission-planning documents and trajectory plots,
scientific visualization, engineering diagrams, mathematical topology — never literal astronomy
imagery. Deep graphite ground, soft silver orbital paths, warm white text, one oxidized-bronze
accent used sparingly, cool slate reserved for interactive states. Full token system in
[`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md); motion physics in [`MOTION.md`](./MOTION.md).

## The "Radioactive" name

Radioactive Labs is a company name, not a visual theme — this still holds. No hazard iconography,
no neon green, no glow-for-glow's-sake. The oxidized-bronze accent is the one place any of this
shows up at all, and even that reads as "weathered metal instrument," not "radioactive material."

## Decision heuristic

When a choice isn't covered by these docs: pick the version that teaches the visitor something
true about how connected systems behave, executes it with restraint, and would still hold up as
a serious piece of design in ten years. If a decision only makes sense as "this looks cool," it's
the wrong one — the bar here is "this explains something," not "this impresses."
