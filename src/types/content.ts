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

export interface CuriosityContent {
  intro: Prose;
  sections: EssaySection[];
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
 * The shared knowledge graph — one model, multiple visualizations. This is not "nodes and
 * edges" in the generic sense; it's a model of reasoning. Every node should be able to answer
 * what it is, why it exists in this system, and (via typed-edge traversal, not a stored field —
 * see below) what it influenced and what influenced it. Every edge names the specific kind of
 * relationship it represents rather than a generic link or a cross-category flag — see
 * `RelationshipType`. The Signature Opening Experience (src/experience/opening), the Orbital
 * Atlas (src/experience/orbital-atlas), and the future Knowledge Graph (Phase 2,
 * src/experience/knowledge-graph) all render subsets/scales of the same graph; none owns a
 * bespoke node or edge list.
 *
 * Visualization-specific placement (orbital elements, force-layout coordinates, ...) is
 * deliberately NOT part of this model — a book doesn't have an eccentricity. See
 * src/experience/shared/orbitAssignment.ts for how the opening experience derives a layout from
 * these nodes without storing layout data on the node itself. Likewise, "what this node
 * influenced" / "what influenced it" are graph queries over typed edges, not stored fields —
 * storing them would let them drift out of sync with the edges that are the actual source of
 * truth.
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
  /** Answers "what is this?" — one or two plain sentences, no jargon assumed. */
  summary: string;
  /** Answers "why does it exist [in this system of thought]?" — its role or function, not a
   *  taxonomy label. First-draft content in the same category as docs/CONTENT_GUIDE.md's
   *  Thinking/Vision copy: grounded in what's already stated there, flagged for refinement as
   *  more of Srinu's own material becomes available — never a fabricated personal anecdote. */
  significance: string;
}

/**
 * What kind of relationship this edge represents — the whole point of this model. Read an edge
 * as a sentence: "{source} {type, humanized} {target}" — e.g. `{ source: "astronomy", target:
 * "physics", type: "depends-on" }` reads "Astronomy depends on Physics." Direction matters and
 * is NOT symmetric: "evolved-into" means source came first and became target; "derived-from",
 * "inspired-by", and "depends-on" mean target came first and source built on it.
 */
export type RelationshipType =
  | "inspired-by"
  | "derived-from"
  | "depends-on"
  | "extends"
  | "supports"
  | "questions"
  | "contrasts-with"
  | "evolved-into";

export interface KnowledgeEdge {
  /** KnowledgeNode._id — see RelationshipType's doc comment for how to read source/target/type
   *  together as a sentence. */
  source: string;
  /** KnowledgeNode._id */
  target: string;
  /** The specific kind of relationship — required. This is what makes an edge mean something,
   *  rather than being a generic link or a same-cluster/cross-cluster categorization flag. */
  type: RelationshipType;
  /** 0–1, how strong/central this specific relationship is. Optional — most edges don't need it;
   *  the Orbital Atlas's section-adjacency edges use it to derive angular placement (see
   *  atlasData.ts). This is a magnitude on top of `type`, not a replacement for it. */
  strength?: number;
  /** One sentence on *why* this specific relationship holds — the difference between "these are
   *  typed" and "these explain themselves." Optional and additive on purpose: this field, and any
   *  future one (citation, dateISO, confidence, ...), can be introduced the same way — a new
   *  optional property — without touching `source`/`target`/`type` or any code that already
   *  consumes this interface. Keep new fields here optional; don't widen the required surface. */
  rationale?: string;
}
