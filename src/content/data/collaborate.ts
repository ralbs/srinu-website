import type { CollaborateContent } from "@/types/content";

/**
 * contactHref defaults to the email on file for this workspace — confirm with Srinu before this
 * is treated as final public contact info; swap freely, nothing else references this value.
 */
export const collaborateContent: CollaborateContent = {
  heading: "Let's talk",
  body: [
    "I'm interested in conversations at the intersection of artificial intelligence, scientific computing, and the systems we're all going to have to live with. If that's what you're thinking about too, I'd like to hear from you.",
    "This isn't a job board. If you're hiring, this probably isn't the right page — but if you're working on a problem you think I'd find interesting, write to me.",
  ],
  contactLabel: "core.radioactive@gmail.com",
  contactHref: "mailto:core.radioactive@gmail.com",
};
