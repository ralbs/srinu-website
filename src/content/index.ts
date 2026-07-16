/**
 * Content adapter layer. Every function here is async and returns the same shape a future
 * Sanity/GROQ query would — that's deliberate (see CLAUDE.md "content-layer pattern"). Today the
 * implementations just read src/content/data; in Phase 5 (ROADMAP.md) only the function bodies
 * change to call the Sanity client. Nothing outside this file may import src/content/data.
 */
import { author } from "@/content/data/author";
import { siteSettings } from "@/content/data/site-settings";
import { navigation } from "@/content/data/navigation";
import { homeContent } from "@/content/data/home";
import { curiosityContent } from "@/content/data/curiosity";
import { thinkingContent } from "@/content/data/thinking";
import { visionContent } from "@/content/data/vision";
import { collaborateContent } from "@/content/data/collaborate";
import { projects } from "@/content/data/projects";
import { journalEntries } from "@/content/data/journal-entries";
import { readingList } from "@/content/data/reading-list";
import { quotes } from "@/content/data/quotes";
import { knowledgeNodes } from "@/content/data/knowledge-nodes";
import { knowledgeEdges } from "@/content/data/knowledge-edges";
import { sectionNodes } from "@/content/data/section-nodes";
import { sectionEdges } from "@/content/data/section-edges";
import type {
  Author,
  SiteSettings,
  NavItem,
  HomeContent,
  CuriosityContent,
  ThinkingContent,
  VisionContent,
  CollaborateContent,
  Project,
  JournalEntry,
  JournalEntryKind,
  ReadingListItem,
  Quote,
  KnowledgeNode,
  KnowledgeNodeKind,
  KnowledgeEdge,
} from "@/types/content";

export async function getAuthor(): Promise<Author> {
  return author;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return siteSettings;
}

export async function getNavigation(): Promise<NavItem[]> {
  return [...navigation].sort((a, b) => a.order - b.order);
}

export async function getHomeContent(): Promise<HomeContent> {
  return homeContent;
}

export async function getCuriosityContent(): Promise<CuriosityContent> {
  return curiosityContent;
}

export async function getThinkingContent(): Promise<ThinkingContent> {
  return thinkingContent;
}

export async function getVisionContent(): Promise<VisionContent> {
  return visionContent;
}

export async function getCollaborateContent(): Promise<CollaborateContent> {
  return collaborateContent;
}

export async function getProjects(): Promise<Project[]> {
  return [...projects].sort((a, b) => a.order - b.order);
}

export async function getProject(slug: string): Promise<Project | null> {
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getJournalEntries(
  kind?: JournalEntryKind,
): Promise<JournalEntry[]> {
  const entries = kind
    ? journalEntries.filter((entry) => entry.kind === kind)
    : journalEntries;
  return [...entries].sort((a, b) => (a.dateISO < b.dateISO ? 1 : -1));
}

export async function getJournalEntry(
  slug: string,
): Promise<JournalEntry | null> {
  return journalEntries.find((entry) => entry.slug === slug) ?? null;
}

export async function getReadingList(): Promise<ReadingListItem[]> {
  return [...readingList].sort((a, b) =>
    a.dateAddedISO < b.dateAddedISO ? 1 : -1,
  );
}

export async function getQuotes(): Promise<Quote[]> {
  return quotes;
}

/**
 * The shared knowledge graph — see types/content.ts. `kind` filters to a subset (e.g. "domain"
 * for the Signature Opening Experience, "section" for the Orbital Atlas); omit it for the full
 * graph (Knowledge Graph, Phase 2). Section nodes/edges (the Atlas's six bodies and their
 * adjacency) live in their own data files but are part of this same graph, not a parallel one.
 */
const allKnowledgeNodes = [...knowledgeNodes, ...sectionNodes];
const allKnowledgeEdges = [...knowledgeEdges, ...sectionEdges];

export async function getKnowledgeNodes(
  kind?: KnowledgeNodeKind,
): Promise<KnowledgeNode[]> {
  const nodes = kind
    ? allKnowledgeNodes.filter((node) => node.kind === kind)
    : allKnowledgeNodes;
  return [...nodes];
}

export async function getKnowledgeEdges(): Promise<KnowledgeEdge[]> {
  return [...allKnowledgeEdges];
}
