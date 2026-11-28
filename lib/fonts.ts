import { Archivo, Martian_Mono } from "next/font/google";

/**
 * Archivo carries display and body (width axis 78 for names, 100 for prose).
 * Martian Mono carries labels, indices, clocks, coordinates and numerals.
 * Both are OFL and self-hosted by next/font, with no runtime request to Google.
 */
export const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
  preload: true,
});

export const mono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mono",
  display: "swap",
  // Labels live below the fold; skipping preload keeps LCP on the hero name.
  preload: false,
});
