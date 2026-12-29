import Link from "next/link";
import { getRows, getRow, s, n } from "@/lib/db";
import { fmtDateTime } from "@/lib/format";
import { setLeadStatus } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Inbox", robots: { index: false } };

const STATUS_CHIPS: Record<string, string> = { new: "chip-saffron", contacted: "chip-navy", converted: "chip-green", lost: "chip-coral" };

export default async function AdminInbox({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: filter } = await searchParams;
  const leads = await getRows(
    filter && ["new", "contacted", "converted", "lost"].includes(filter)
      ? "SELECT * FROM leads WHERE status = ? ORDER BY id DESC LIMIT 200"
      : "SELECT * FROM leads ORDER BY id DESC LIMIT 200",
    filter && ["new", "contacted", "converted", "lost"].includes(filter) ? [filter] : []
  );
  const counts = await getRows("SELECT status, COUNT(*) AS c FROM leads GROUP BY status");
  const week = await getRow("SELECT COUNT(*) AS c FROM leads WHERE created_at > ?", [Date.now() - 7 * 864e5]);
  const today = await getRow("SELECT COUNT(*) AS c FROM leads WHERE created_at > ?", [Date.now() - 864e5]);
  const cc = Object.fromEntries(counts.map(r => [s(r.status), n(r.c)]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-[30px]">Leads inbox</h1>
        <div className="flex gap-2 flex-wrap">
          <span className="chip chip-navy">TODAY {n(today?.c)}</span>
          <span className="chip chip-navy">THIS WEEK {n(week?.c)}</span>
          <span className="chip chip-saffron">NEW {cc["new"] || 0}</span>
          <span className="chip">CONTACTED {cc["contacted"] || 0}</span>
          <span className="chip chip-green">CONVERTED {cc["converted"] || 0}</span>
          <span className="chip chip-coral">LOST {cc["lost"] || 0}</span>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        {["all", "new", "contacted", "converted", "lost"].map(f => (
          <Link key={f} href={f === "all" ? "/admin" : `/admin?status=${f}`} className={"chip " + ((filter || "all") === f ? "chip-navy" : "")}>{f.toUpperCase()}</Link>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Ref</th><th>Lead</th><th>Type</th><th>Interest</th><th>Source</th><th>Status</th><th>Received</th><th>Actions</th></tr></thead>
          <tbody>
            {leads.map(l => (
              <tr key={String(l.id)}>
                <td className="font-mono text-[12px]">{s(l.ref)}</td>
                <td><strong>{s(l.name)}</strong><br /><span className="text-[12.5px]" style={{ color: "var(--fg-muted)" }}>{s(l.phone)} {s(l.email) ? "· " + s(l.email) : ""}</span></td>
                <td><span className="chip">{s(l.type).replace("_", " ")}</span></td>
                <td className="text-[13px]">{s(l.interest) || "—"}</td>
                <td><span className="chip chip-navy">{s(l.source)}{JSON.parse(s(l.utm) || "{}")?.utm_source ? " · " + JSON.parse(s(l.utm) || "{}").utm_source : ""}</span></td>
                <td><span className={"chip " + (STATUS_CHIPS[s(l.status)] || "")}>{s(l.status)}</span></td>
                <td className="text-[12.5px] whitespace-nowrap">{fmtDateTime(l.created_at)}</td>
                <td>
                  <div className="flex gap-1.5 flex-wrap">
                    <form action={setLeadStatus}>
                      <input type="hidden" name="id" value={String(l.id)} />
                      <input type="hidden" name="status" value="contacted" />
                      <button className="chip">✉ contact</button>
                    </form>
                    <form action={setLeadStatus}>
                      <input type="hidden" name="id" value={String(l.id)} />
                      <input type="hidden" name="status" value="lost" />
                      <button className="chip chip-coral">✗ lost</button>
                    </form>
                    <Link href={`/admin/students?enroll_lead=${s(l.id)}&name=${encodeURIComponent(s(l.name))}&email=${encodeURIComponent(s(l.email))}&phone=${encodeURIComponent(s(l.phone))}`} className="chip chip-green">+ enroll</Link>
                  </div>
                </td>
              </tr>
            ))}
            {leads.length === 0 && <tr><td colSpan={8} style={{ color: "var(--fg-muted)" }}>No leads yet — submit any form on the site to see it appear here.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
