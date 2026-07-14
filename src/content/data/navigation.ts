import type { NavItem } from "@/types/content";

/**
 * Labels/order track the current orbit sequence as each page is rebuilt for Project ORBIT
 * (see ROADMAP.md) — "Identity" reflects Home's Orbit Zero rebuild; the rest keep their current
 * names until their own phase lands (renaming the label without rebuilding the destination page
 * would misrepresent what's actually there). Collaborate is deliberately last and rendered as a
 * separate utility link, not a numbered orbit — see docs/CONTENT_GUIDE.md.
 */
export const navigation: NavItem[] = [
  { label: "Identity", href: "/", order: 0, kind: "orbit" },
  { label: "Thinking", href: "/thinking", order: 1, kind: "orbit" },
  { label: "Works", href: "/works", order: 2, kind: "orbit" },
  { label: "Journal", href: "/journal", order: 3, kind: "orbit" },
  { label: "Vision", href: "/vision", order: 4, kind: "orbit" },
  { label: "Collaborate", href: "/collaborate", order: 5, kind: "utility" },
];
