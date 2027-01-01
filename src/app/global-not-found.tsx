import type { Metadata } from "next";
import { siteConfig, withBase } from "@/config/site";
import en from "@/messages/site/en.json";
import { Wordmark } from "@/components/brand";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: `${en.notFound.title} | ${siteConfig.name}` };

export default function NotFound() {
  return <html lang="en-GB" className={fontVariables}><body><main className="wrap flex min-h-dvh flex-col items-start justify-center py-16"><Wordmark /><h1 className="h1 mt-12">{en.notFound.title}</h1><p className="lead mt-4">{en.notFound.text}</p><a href={withBase("/en/")} className="btn btn-ink mt-8">{en.notFound.home}</a></main></body></html>;
}
