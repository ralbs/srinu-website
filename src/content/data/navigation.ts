import type { NavItem } from "@/types/content";

/**
 * Matches `missionTaxonomy.ts`'s canonical ORBIT-NN sequence exactly, now that every section has
 * a real, rebuilt destination — Curiosity/Research/Knowledge no longer need to wait behind their
 * old names (Works/Journal) the way the Phase 4 comment here used to explain. Collaborate is
 * deliberately last and rendered as a separate utility link, not a numbered orbit — see
 * docs/CONTENT_GUIDE.md.
 */
export const navigation: NavItem[] = [
  { label: "Identity", href: "/", order: 0, kind: "orbit" },
  { label: "Curiosity", href: "/curiosity", order: 1, kind: "orbit" },
  { label: "Thinking", href: "/thinking", order: 2, kind: "orbit" },
  { label: "Research", href: "/research", order: 3, kind: "orbit" },
  { label: "Knowledge", href: "/knowledge", order: 4, kind: "orbit" },
  { label: "Vision", href: "/vision", order: 5, kind: "orbit" },
  { label: "Collaborate", href: "/collaborate", order: 6, kind: "utility" },
];
