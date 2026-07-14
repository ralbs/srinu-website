import type { Metadata } from "next";
import { getCollaborateContent } from "@/content";
import { CollaborateView } from "@/features/collaborate";

export const metadata: Metadata = {
  title: "Collaborate",
  description:
    "An invitation to conversation at the intersection of artificial intelligence, scientific computing, and the systems we're all going to have to live with.",
};

export default async function CollaboratePage() {
  const content = await getCollaborateContent();
  return <CollaborateView content={content} />;
}
