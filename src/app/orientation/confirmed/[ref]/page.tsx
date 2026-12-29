import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { getRow, getRows, s, n, type Row } from "@/lib/db";
import { fmtDate, waLink } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Orientation seat confirmed", robots: { index: false } };

export default async function Confirmed({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  let reg: Row | null = null;
  try {
    reg = await getRow(
      `SELECT r.*, os.date, os.time, os.mode, os.capacity, os.meeting_url, os.whatsapp_group_url,
              (SELECT COUNT(*) FROM registrations r2 WHERE r2.session_id = os.id) AS taken
         FROM registrations r JOIN orientation_sessions os ON os.id = r.session_id
        WHERE r.ref = ?`,
      [ref]
    );
  } catch { reg = null; }
  if (!reg) notFound();

  const seatsLeft = Math.max(0, n(reg.capacity) - n(reg.taken));
  const isOnline = s(reg.mode) === "online";
  const meetingUrl = s(reg.meeting_url);
  const groupUrl = s(reg.whatsapp_group_url);
  const icsUrl = `/api/calendar/${encodeURIComponent(ref)}`;
  const when = `${fmtDate(s(reg.date))} · ${s(reg.time)} PKT`;

  return (
    <MarketingShell>
      <section className="max-w-[820px] mx-auto w-full px-4 lg:px-6 pt-12 pb-20 flex flex-col gap-6">
        <span className="chip chip-green w-fit">SEAT RESERVED ✓ · REF {s(reg.ref).toUpperCase()}</span>
        <h1 className="display text-[44px]">You&apos;re in. Here&apos;s everything for class day.</h1>
        <div className="card-float p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="mono-label">YOUR SESSION</span>
            <span className="display text-[24px]">{when}</span>
            <span className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>
              {isOnline ? "Online via Zoom (live, interactive)" : "On campus — Harbanspura Road, Lahore"} · {seatsLeft} seat{seatsLeft === 1 ? "" : "s"} still open
            </span>
          </div>
          {isOnline && meetingUrl && (
            <a href={meetingUrl} target="_blank" rel="noreferrer" className="pill-btn btn-primary w-fit">
              🔒 Open my private joining link →
            </a>
          )}
          {groupUrl && (
            <a href={groupUrl} target="_blank" rel="noreferrer" className="pill-btn btn-saffron w-fit">
              💬 Join the batch WhatsApp group →
            </a>
          )}
          <a href={icsUrl} className="pill-btn btn-ghost w-fit" download={`${s(reg.ref)}.ics`}>
            📅 Add to calendar (.ics)
          </a>
          <p className="text-[13.5px]" style={{ color: "var(--fg-muted)" }}>
            Keep this page bookmarked — your links live here. Reminders are posted in the WhatsApp group 24h and 1h
            before the session. Questions? Message us:{" "}
            <a className="underline" href={waLink(`Hi, I reserved orientation seat ${s(reg.ref)} (${when}).`)} target="_blank" rel="noreferrer">WhatsApp us →</a>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="/courses" className="pill-btn btn-ghost">Browse courses</a>
          <a href="/apply" className="pill-btn btn-primary">Apply for admission →</a>
        </div>
      </section>
    </MarketingShell>
  );
}
