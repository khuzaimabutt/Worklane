import { Caveat, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";

export const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
export const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
export const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap", preload: false });
export const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

export const fontVariables = [sans.variable, serif.variable, hand.variable, mono.variable].join(" ");
