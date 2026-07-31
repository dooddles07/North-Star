import { Inter, Syncopate, Space_Mono } from "next/font/google";

// Body, UI and all headings. Tight tracking is applied per-use, not here.
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Wordmark and hero statements only - too wide for anything longer.
export const syncopate = Syncopate({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-syncopate",
  display: "swap",
});

// Part numbers, SKUs, fitment codes, spec values.
export const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const fontVariables = `${inter.variable} ${syncopate.variable} ${spaceMono.variable}`;
