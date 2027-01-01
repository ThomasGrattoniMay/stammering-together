import { Geist, Newsreader, Noto_Sans_Arabic, Noto_Sans_Bengali, Noto_Sans_Devanagari } from "next/font/google";

/* Downloaded when the site is built and served from the same place as the site, so visitors never contact Google Fonts. */
const geist = Geist({ subsets: ["latin", "latin-ext", "vietnamese"], variable: "--font-geist", display: "swap" });
const news = Newsreader({ subsets: ["latin", "latin-ext", "vietnamese"], style: ["normal", "italic"], variable: "--font-news", display: "swap", axes: ["opsz"] });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", display: "swap", preload: false });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap", preload: false });

export const fontVariables = [geist, news, arabic, devanagari, bengali].map((f) => f.variable).join(" ");
