/**
 * Canonical content schema. Written as if the Sanity schema already existed — these types are
 * the contract src/content/data must satisfy today, and what the future Sanity schema (Phase 5,
 * see ROADMAP.md) must mirror exactly so the migration is a non-invasive swap inside
 * src/content/index.ts. Nothing outside src/content may construct these by hand; always go
 * through the adapter functions.
 */

/** A block of long-form text, one string per paragraph — stands in for Portable Text today. */
export type Prose = string[];

export interface Role {
  title: string;
  org: string;
}

export interface Author {
  name: string;
  roles: Role[];
  shortBio: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  socialLinks: SocialLink[];
}

export type NavItemKind = "orbit" | "utility";

export interface NavItem {
  label: string;
  href: string;
  order: number;
  /** "orbit" gets a coordinate-reference index in the nav; "utility" (e.g. Collaborate) doesn't. */
  kind: NavItemKind;
}

export interface HomeContent {
  openingStatement: Prose;
}

export interface EssaySection {
  heading: string;
  body: Prose;
}

export interface ThinkingContent {
  intro: Prose;
  sections: EssaySection[];
}

export interface VisionContent {
  intro: Prose;
  sections: EssaySection[];
}

export interface CollaborateContent {
  heading: string;
  body: Prose;
  contactLabel: string;
  contactHref: string;
}

export type ProjectStatus = "in-progress" | "published";

export interface ProjectSections {
  problem: Prose | null;
  thinking: Prose | null;
  approach: Prose | null;
  lessons: Prose | null;
  future: Prose | null;
}

export interface Project {
  _id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  order: number;
  sections: ProjectSections;
}

export type JournalEntryKind =
  | "research-note"
  | "article"
  | "idea"
  | "technical-essay";

export interface JournalEntry {
  _id: string;
  slug: string;
  title: string;
  kind: JournalEntryKind;
  dateISO: string;
  excerpt: string;
  body: Prose;
  tags: string[];
}

export type ReadingMedium = "book" | "article" | "paper" | "video" | "other";

export interface ReadingListItem {
  _id: string;
  title: string;
  creator: string;
  medium: ReadingMedium;
  url: string | null;
  note: string | null;
  dateAddedISO: string;
}

export interface Quote {
  _id: string;
  text: string;
  attribution: string | null;
  context: string | null;
}

/**
 * The shared knowledge graph — one model, multiple visualizations. The Signature Opening
 * Experience (src/experience/opening) and the future Knowledge Graph (Phase 2,
 * src/experience/knowledge-graph) both render subsets of the same nodes/edges; neither owns a
 * bespoke node list. Visualization-specific placement (orbital elements, force-layout
 * coordinates, ...) is deliberately NOT part of this model — a book doesn't have an
 * eccentricity. See src/experience/shared/orbitAssignment.ts for how the opening experience
 * derives a layout from these nodes without storing layout data on the node itself.
 */
export type KnowledgeNodeKind =
  | "domain"
  | "project"
  | "book"
  | "paper"
  | "person"
  | "principle"
  /** A top-level site destination (Curiosity, Thinking, Research, Knowledge, Vision,
   *  Collaborate) — the Orbital Atlas's bodies. Its `cluster` is the value finer-grained nodes
   *  (domains, books, projects, ...) use to nest under it once the Knowledge Graph (Phase 2)
   *  populates them — see src/experience/orbital-atlas/atlasData.ts. */
  | "section";

export interface KnowledgeNode {
  _id: string;
  slug: string;
  label: string;
  kind: KnowledgeNodeKind;
  /** Loose grouping for visual clustering — not a rigid taxonomy. */
  cluster: string;
  /** Relative importance/connectedness — how much "mass" this idea has. */
  weight: number;
}

export interface KnowledgeEdge {
  /** KnowledgeNode._id */
  from: string;
  /** KnowledgeNode._id */
  to: string;
  /** True if this connects across clusters rather than within one. */
  bridge: boolean;
  /** 0–1, how tightly related. Optional — most edges don't need it; the Orbital Atlas's
   *  section-adjacency edges use it to derive angular placement (see atlasData.ts). Layout
   *  itself still isn't stored here — this describes the relationship, not a position. */
  strength?: number;
}
