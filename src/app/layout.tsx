import type { Metadata } from "next";
import { fontDisplay, fontBody, fontMono } from "@/lib/fonts";
import { PageShell } from "@/components/layout";
import { SmoothScrollProvider } from "@/components/motion";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Srinu R",
    template: "%s — Srinu R",
  },
  description:
    "Founder, Radioactive Labs. Founder, Fractal Leaves & Co. I don't build technology. I build understanding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SmoothScrollProvider>
          <PageShell>{children}</PageShell>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
