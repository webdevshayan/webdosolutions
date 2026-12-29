import { NextRequest, NextResponse } from "next/server";
import { getRow, s } from "@/lib/db";

/** ICS calendar invite for an orientation registration — plain text, no external service. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const clean = ref.slice(0, 40);
  const reg = await getRow(
    "SELECT r.ref, os.date, os.time, os.mode FROM registrations r JOIN orientation_sessions os ON os.id = r.session_id WHERE r.ref = ?",
    [clean]
  ).catch(() => null);
  if (!reg) return new NextResponse("Not found", { status: 404 });

  const date = s(reg.date);
  const time = s(reg.time);
  const h = /^(\d{1,2}):(\d{2})$/.exec(time);
  const hh = h ? parseInt(h[1], 10) : 10;
  const mm = h ? parseInt(h[2], 10) : 0;
  const start = new Date(`${date}T00:00:00Z`);
  start.setUTCHours(hh - 5, mm, 0, 0); // PKT = UTC+5
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const online = s(reg.mode) === "online";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Webdo Solutions//Orientation//EN",
    "BEGIN:VEVENT",
    `UID:${s(reg.ref)}@webdosolutions.net`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    "SUMMARY:Webdo Solutions — Free Live Orientation Class",
    "DESCRIPTION:Your private joining link is on your confirmation page.",
    online ? "LOCATION:Online (Zoom) — link on your confirmation page" : "LOCATION:Webdo Solutions Campus, Harbanspura Road, Lahore",
    "BEGIN:VALARM",
    "TRIGGER:-PT24H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Orientation class in 24 hours",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Orientation class in 1 hour",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${clean}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}

export const dynamic = "force-dynamic";
