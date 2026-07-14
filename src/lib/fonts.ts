import localFont from "next/font/local";

/**
 * Display serif — editorial headlines, hero statements, pull quotes.
 * Fallback for Canela / PP Editorial New (commercial, not licensed here).
 * Variable font: weight 300–700, optical sizing responds automatically.
 */
export const fontDisplay = localFont({
  src: [
    {
      path: "../../public/fonts/fraunces/Fraunces-Variable.ttf",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../../public/fonts/fraunces/Fraunces-Italic-Variable.ttf",
      weight: "300 700",
      style: "italic",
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
