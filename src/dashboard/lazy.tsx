"use client";
import dynamic from "next/dynamic";
import { useNearViewport } from "@/lib/hooks";

const Inner = dynamic(() => import("./dashboard").then((m) => m.Dashboard), { ssr: false });

/** Loads the dashboard only as it comes into view. */
export function Dashboard() {
  const [ref, near] = useNearViewport<HTMLDivElement>("800px");
  return <div ref={ref} className="min-h-[760px]">{near && <Inner />}</div>;
}
