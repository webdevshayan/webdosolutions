import { getRows, getRow, s, n } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reports", robots: { index: false } };

export default async function ClientReports() {
  const me = await requireRole("client");
  const client = await getRow("SELECT * FROM agency_clients WHERE user_id = ?", [me.userId]);
  const reports = client
    ? await getRows("SELECT * FROM client_reports WHERE client_id = ? ORDER BY id DESC", [n(client.id)])
    : [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Monthly reports{client ? <span className="text-[18px] font-normal" style={{ color: "var(--fg-muted)" }}> — {s(client.company)}</span> : null}</h1>
      {reports.map(r => {
        const k = JSON.parse(s(r.kpis) || "{}") as Record<string, string>;
        const work = JSON.parse(s(r.work_items) || "[]") as string[];
        return (
          <section key={String(r.id)} className="card p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-[24px]">{s(r.month)}</h2>
              <span className="mono-label">PUBLISHED {fmtDate(n(r.published_at))}</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[["IMPRESSIONS", k.impressions], ["CLICKS", k.clicks], ["RANKINGS MOVED", k.rankings], ["AI CITATIONS", k.ai_citations]].map(([label, val]) => (
                <div key={label} className="rounded-[14px] p-4 flex flex-col gap-1" style={{ background: "var(--surface-2)" }}>
                  <span className="stat-num">{val || "—"}</span>
                  <span className="mono-label">{label}</span>
                </div>
              ))}
            </div>
            {work.length > 0 && (
              <div>
                <span className="mono-label block mb-1.5">WORK SHIPPED</span>
                <ul className="text-[14.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>{work.map(w => <li key={w}>✓ {w}</li>)}</ul>
              </div>
            )}
            {s(r.narrative) && <div><span className="mono-label block mb-1">OWNER&apos;S NOTE</span><p className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>{s(r.narrative)}</p></div>}
            {s(r.next_plan) && <div><span className="mono-label block mb-1">NEXT-MONTH PLAN</span><p className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>{s(r.next_plan)}</p></div>}
          </section>
        );
      })}
      {reports.length === 0 && <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>Your first monthly report will appear here — published by your account manager.</p>}
    </div>
  );
}
