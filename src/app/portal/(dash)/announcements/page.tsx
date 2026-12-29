import { getRows, s, n } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Announcements", robots: { index: false } };

export default async function PortalAnnouncements() {
  const me = await requireRole("student");
  const anns = await getRows("SELECT * FROM announcements WHERE audience IN ('students','all') ORDER BY created_at DESC LIMIT 20");
  return (
    <div className="flex flex-col gap-5">
      <h1 className="display text-[30px]">Announcements</h1>
      {anns.map(a => (
        <article key={String(a.id)} className="card p-5 flex flex-col gap-1.5">
          <div className="flex items-center gap-2"><h2 className="display text-[19px]">{s(a.title)}</h2><span className="chip chip-navy">{s(a.audience).toUpperCase()}</span></div>
          <p className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>{s(a.body)}</p>
          <span className="mono-label">{fmtDateTime(n(a.created_at))}</span>
        </article>
      ))}
      {anns.length === 0 && <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>No announcements right now.</p>}
    </div>
  );
}
