import type { Metadata } from "next";
import { getJournalEntries } from "@/content";
import { JournalIndexView } from "@/features/journal";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "A living research notebook — research notes, articles, reading, ideas, and technical essays.",
};

export default async function JournalPage() {
  const entries = await getJournalEntries();
  return <JournalIndexView entries={entries} />;
}
