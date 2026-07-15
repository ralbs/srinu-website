/**
 * The canonical ORBIT-NN classification — one identifier per section, used everywhere a section
 * is referenced: the Opening's hero label, the Atlas's bodies, the Knowledge Graph's clusters,
 * and (per the Phase 4 refinement brief) any future experience or piece of documentation that
 * needs to name a section. Not a new taxonomy — this is `section-nodes.ts`'s existing six
 * sections (`curiosity`/`thinking`/`research`/`knowledge`/`vision`/`collaborate`) plus Identity
 * (the reference frame, deliberately not a `KnowledgeNode` — see `atlasData.ts`), given one fixed
 * number apiece so "ORBIT-03" means the same section in a Knowledge Graph tooltip, an Atlas
 * telemetry line, and a future Research page's own metadata.
 *
 * The numbers are fixed identifiers, not positions in a rendered list — `curiosity` is always
 * `ORBIT-01` whether or not a Curiosity page exists yet to link to. The site's primary nav
 * deliberately does NOT renumber itself against this table: `content/data/navigation.ts` numbers
 * only the pages that are actually built and rebuilt for Project ORBIT, and relabeling or
 * renumbering navigation to a section that doesn't have a real destination yet would misrepresent
 * what's actually there (see that file's own comment). This table is the canonical *identifier*
 * language; the live nav adopts it page by page, as each section is actually rebuilt, per
 * ROADMAP.md's phased plan — not retroactively imposed on links that don't exist yet.
 */
export interface MissionSection {
  id: string;
  index: number;
  code: string;
  label: string;
}

const SECTIONS: Omit<MissionSection, "code">[] = [
  { id: "identity", index: 0, label: "Identity" },
  { id: "curiosity", index: 1, label: "Curiosity" },
  { id: "thinking", index: 2, label: "Thinking" },
  { id: "research", index: 3, label: "Research" },
  { id: "knowledge", index: 4, label: "Knowledge" },
  { id: "vision", index: 5, label: "Vision" },
  { id: "collaborate", index: 6, label: "Collaborate" },
];

function code(index: number): string {
  return `ORBIT-${String(index).padStart(2, "0")}`;
}

export const MISSION_SECTIONS: MissionSection[] = SECTIONS.map((s) => ({ ...s, code: code(s.index) }));

const BY_ID = new Map(MISSION_SECTIONS.map((s) => [s.id, s]));

export function missionSectionFor(id: string): MissionSection | undefined {
  return BY_ID.get(id);
}
