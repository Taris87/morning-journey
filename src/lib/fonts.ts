import localFont from "next/font/local";

// Both families are self-hosted (SIL Open Font License, see src/fonts/OFL-*.txt). The design
// uses no italics, so only the upright DM Sans file is loaded.
//
// `swap`: a first-time visitor always gets the real fonts, also on a slow connection (with
// `optional` even a cable connection kept the fallback for the whole visit). The fallback faces
// (src/styles/fonts.css, listed in --font-sans, --font-display and --font-mono) are measured against the two fonts per weight, so the swap hardly moves
// the text and a deep link still lands on its section.
export const dmSans = localFont({
  src: [{ path: "../fonts/dm-sans-latin-opsz-normal.woff2", weight: "100 1000", style: "normal" }],
  variable: "--font-dm-sans",
  display: "swap",
  adjustFontFallback: false,
});

export const cascadia = localFont({
  src: [{ path: "../fonts/cascadia-code-latin-wght-normal.woff2", weight: "200 700" }],
  variable: "--font-cascadia",
  display: "swap",
  adjustFontFallback: false,
});

export const fontClassName = `${dmSans.variable} ${cascadia.variable}`;
