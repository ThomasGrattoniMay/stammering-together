import type { CommunityEvent } from "@/data/types";

/** Converts a wall-clock time in a named time zone to an absolute moment. */
export function zonedTime(year: number, month: number, day: number, hhmm: string, timeZone: string): Date {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  const wanted = Date.UTC(year, month, day, h, m);
  const offsetAt = (at: number) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
        .formatToParts(at).map((p) => [p.type, Number(p.value)]),
    ) as Record<"year" | "month" | "day" | "hour" | "minute", number>;
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) - at;
  };
  const first = wanted - offsetAt(wanted);
  return new Date(wanted - offsetAt(first));
}

export const eventStart = (e: CommunityEvent, today: Date) => {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + e.inDays);
  return zonedTime(d.getFullYear(), d.getMonth(), d.getDate(), e.time, e.timeZone);
};

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escapeIcs = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

export function eventToIcs(e: CommunityEvent, start: Date, organiser: string) {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Community platform demonstration//EN", "BEGIN:VEVENT",
    `UID:${e.id}@demonstration.invalid`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + e.durationMinutes * 60000))}`,
    `SUMMARY:${escapeIcs(`[Sample] ${e.title}`)}`,
    `DESCRIPTION:${escapeIcs(`Fictional sample event from a demonstration website. Organiser: ${organiser}. ${e.description}`)}`,
    `LOCATION:${escapeIcs(e.place ?? "Online")}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadText(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
