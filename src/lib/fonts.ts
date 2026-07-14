import localFont from "next/font/local";

/**
 * Display / structure — Project ORBIT's technical-documentation register. No serif anywhere
 * in this system; see docs/BRAND.md. Fraunces (the previous display serif) is retired from
 * active use but its files remain in public/fonts/fraunces for pages not yet rebuilt to
 * reference if needed — nothing currently imports it.
 */
export const fontDisplay = localFont({
  src: [
    {
      path: "../../public/fonts/geist/Geist-Variable.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-display-raw",
  display: "swap",
});

/**
 * Interface grotesk — body copy, navigation, UI chrome.
 * Fallback for Neue Haas Grotesk (commercial, not licensed here).
 */
export const fontBody = localFont({
  src: [
    {
      path: "../../public/fonts/general-sans/GeneralSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/general-sans/GeneralSans-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/general-sans/GeneralSans-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/general-sans/GeneralSans-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-body-raw",
  display: "swap",
});

/**
 * Monospace — technical labels, dates, metadata, journal categories.
 */
export const fontMono = localFont({
  src: [
    {
      path: "../../public/fonts/ibm-plex-mono/IBMPlexMono-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/ibm-plex-mono/IBMPlexMono-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/ibm-plex-mono/IBMPlexMono-Italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-mono-raw",
  display: "swap",
});
