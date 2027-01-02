import { Geist, Newsreader, Noto_Sans_Arabic, Noto_Sans_Bengali, Noto_Sans_Devanagari, Noto_Sans_Ethiopic, Noto_Sans_Tamil, Noto_Sans_Thai } from "next/font/google";

/* Downloaded when the site is built and served from the same place as the site, so visitors never contact Google Fonts. */
const geist = Geist({ subsets: ["latin", "latin-ext", "vietnamese"], variable: "--font-geist", display: "swap" });
const news = Newsreader({ subsets: ["latin", "latin-ext", "vietnamese"], style: ["normal", "italic"], variable: "--font-news", display: "swap", axes: ["opsz"] });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", display: "swap", preload: false });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap", preload: false });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", display: "swap", preload: false });
const thai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-thai", display: "swap", preload: false });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-ethiopic", display: "swap", preload: false });

export const fontVariables = [geist, news, arabic, devanagari, bengali, tamil, thai, ethiopic].map((f) => f.variable).join(" ");
