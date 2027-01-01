import { Newsreader, Noto_Sans_Arabic, Noto_Sans_Devanagari, Schibsted_Grotesk } from "next/font/google";

/* Downloaded when the site is built and served from the same place as the site, so visitors never contact Google Fonts. */
const grotesk = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-grotesk", display: "swap" });
const news = Newsreader({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-news", display: "swap", axes: ["opsz"] });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", display: "swap", preload: false });

export const fontVariables = [grotesk, news, arabic, devanagari].map((f) => f.variable).join(" ");
