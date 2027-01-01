import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { OrientationForm } from "@/components/forms";
import { getRows, s, n } from "@/lib/db";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/orientation" },
  title: "Free Live Orientation Class — Reserve Your Seat",
  description: "Attend a free live orientation with Sir Ozair Sharif before enrolling. Reserve a seat online and receive your joining link and WhatsApp group invite automatically.",
};

export default async function Orientation() {
  let sessions: { id: number; label: string; full: boolean; seatsLeft: number }[] = [];
  try {
    const rows = await getRows(
      `SELECT os.*, (SELECT COUNT(*) FROM registrations r WHERE r.session_id = os.id) AS taken
         FROM orientation_sessions os
        WHERE os.status = 'open' AND os.date >= date('now')
        ORDER BY os.date, os.time`
    );
    sessions = rows.map((r) => {
      const cap = n(r.capacity);
      const taken = n(r.taken);
      const seatsLeft = Math.max(0, cap - taken);
      const mode = s(r.mode) === "on_campus" ? "Lahore campus" : "Online (Zoom)";
      return {
        id: n(r.id),
        label: `${fmtDate(s(r.date))} · ${s(r.time)} PKT · ${mode}`,
        full: seatsLeft <= 0,
        seatsLeft,
      };
    });
  } catch { /* DB not seeded yet */ }

  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 flex flex-col gap-5">
          <span className="chip chip-saffron w-fit">FREE LIVE ORIENTATION · SEATS LIMITED</span>
          <h1 className="display text-[52px]">Reserve your free seat before it fills.</h1>
          <p className="text-[16.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            One live session with Sir Ozair Sharif: the diploma roadmap, live AI client workflows, real earning proofs,
            and open Q&amp;A for students and parents. <strong>No direct meeting link is published</strong> — your private
            joining link and the batch WhatsApp group invite are generated automatically the moment you reserve.
          </p>
          <div className="card p-6 flex flex-col gap-3">
            <span className="mono-label">WHAT HAPPENS AFTER YOU RESERVE</span>
            <ol className="flex flex-col gap-2 text-[15px]" style={{ color: "var(--fg-muted)" }}>
              <li><strong className="text-[var(--fg)]">1.</strong> You get a confirmation page + calendar invite (.ics) instantly.</li>
              <li><strong className="text-[var(--fg)]">2.</strong> Your WhatsApp group add-link is shown on the same page — join the batch group.</li>
              <li><strong className="text-[var(--fg)]">3.</strong> The joining link is re-shared in the group 24h and 1h before class.</li>
            </ol>
          </div>
        </div>
        <div className="lg:col-span-6">
          <OrientationForm sessions={sessions} />
        </div>
      </section>
    </MarketingShell>
  );
}
