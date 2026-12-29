import Link from "next/link";
import { notFound } from "next/navigation";
import { getRows, getRow, s, n } from "@/lib/db";
import { money, fmtDate, fmtDateTime } from "@/lib/format";
import { createClientReport, postClientMessage, createClientInvoice, markClientInvoicePaid } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Client profile", robots: { index: false } };

export default async function ClientDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cid = Number(id);
  const client = await getRow("SELECT * FROM agency_clients WHERE id = ?", [cid]);
  if (!client) notFound();
  const reports = await getRows("SELECT * FROM client_reports WHERE client_id = ? ORDER BY id DESC", [cid]);
  const invoices = await getRows("SELECT * FROM client_invoices WHERE client_id = ? ORDER BY id DESC", [cid]);
  const msgs = await getRows("SELECT * FROM messages WHERE scope = 'client' AND client_id = ? ORDER BY id ASC LIMIT 50", [cid]);
  const proposals = await getRows("SELECT * FROM proposals WHERE client_id = ? ORDER BY id DESC", [cid]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="display text-[30px]">{s(client.company)}</h1>
        <Link href="/admin/clients" className="chip">← Clients</Link>
      </div>
      <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>
        {s(client.contact_name)} · {s(client.email)} · {s(client.country)} · {s(client.timezone)} · retainer {money(n(client.monthly_fee), s(client.currency) || "USD")}/mo · <span className="chip chip-navy">{s(client.status)}</span>
      </p>

      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Monthly report — publish (client sees instantly)</h2>
        <form action={createClientReport} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input type="hidden" name="client_id" value={cid} />
          <input name="month" required placeholder={new Date().toISOString().slice(0, 7)} className="field" aria-label="Month" />
          <input name="impressions" placeholder="Impressions" className="field" aria-label="Impressions" />
          <input name="clicks" placeholder="Clicks" className="field" aria-label="Clicks" />
          <input name="ai_citations" placeholder="AI citations" className="field" aria-label="AI citations" />
          <input name="rankings" placeholder="Rankings moved (e.g. 'personal injury lawyer: 14→4')" className="field sm:col-span-4" aria-label="Rankings" />
          <textarea name="work_items" rows={2} placeholder="Work shipped — one per line" className="field sm:col-span-2" aria-label="Work items" />
          <textarea name="narrative" rows={2} placeholder="Owner's note" className="field sm:col-span-2" aria-label="Narrative" />
          <textarea name="next_plan" rows={2} placeholder="Next-month plan" className="field sm:col-span-4" aria-label="Next plan" />
          <button className="pill-btn btn-primary sm:col-span-4 justify-center">Publish report →</button>
        </form>
        <div className="mt-4">
          {reports.map(r => {
            const k = JSON.parse(s(r.kpis) || "{}");
            return (
              <div key={String(r.id)} className="py-2.5" style={{ borderBottom: "1px solid var(--border)" }}>
                <div className="flex flex-wrap items-center gap-2"><strong>{s(r.month)}</strong><span className="chip chip-navy">{String(k.impressions)}</span><span className="chip chip-navy">{String(k.clicks)} clicks</span><span className="chip chip-green">{String(k.ai_citations)} AI citations</span></div>
                {s(r.narrative) && <p className="text-[13.5px] mt-1" style={{ color: "var(--fg-muted)" }}>{s(r.narrative)}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="card p-5">
          <h2 className="display text-[20px] mb-3">Invoices</h2>
          {invoices.map(iv => (
            <div key={String(iv.id)} className="flex items-center justify-between gap-2 py-2 text-[14px]" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="font-mono text-[12.5px]">{s(iv.ref)} · {s(iv.period)} · {money(n(iv.amount), s(iv.currency))} · due {fmtDate(s(iv.due_date))}</span>
              {s(iv.status) === "paid" ? <span className="chip chip-green">PAID</span> : (
                <form action={markClientInvoicePaid}><input type="hidden" name="invoice_id" value={String(n(iv.id))} /><button className="chip chip-green">✓ mark paid</button></form>
              )}
            </div>
          ))}
          {invoices.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No invoices.</p>}
          <details className="mt-3">
            <summary className="chip cursor-pointer">+ New invoice</summary>
            <form action={createClientInvoice} className="grid grid-cols-2 gap-2 mt-3">
              <input type="hidden" name="client_id" value={cid} />
              <input name="amount" type="number" min="1" required placeholder="Amount" className="field" aria-label="Amount" />
              <select name="currency" className="field" aria-label="Currency"><option>USD</option><option>PKR</option></select>
              <input name="period" required placeholder="Period e.g. 2026-01" className="field" aria-label="Period" />
              <button className="pill-btn btn-primary">Create</button>
            </form>
          </details>
        </section>
        <section className="card p-5">
          <h2 className="display text-[20px] mb-3">Messages</h2>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {msgs.map(m => (
              <div key={String(m.id)} className={"rounded-[14px] px-3 py-2 text-[13.5px] max-w-[90%] " + (s(m.author) === "staff" ? "self-end" : "self-start")} style={{ background: s(m.author) === "staff" ? "var(--color-navy)" : "var(--surface-2)", color: s(m.author) === "staff" ? "#fff" : "var(--fg)" }}>
                {s(m.body)}<span className="block text-[11px] opacity-70 mt-0.5">{fmtDateTime(n(m.created_at))}</span>
              </div>
            ))}
            {msgs.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No messages yet.</p>}
          </div>
          <form action={postClientMessage} className="flex gap-2 mt-3">
            <input type="hidden" name="client_id" value={cid} />
            <input name="body" required placeholder="Reply to client…" className="field" aria-label="Message" />
            <button className="pill-btn btn-primary !px-4">Send</button>
          </form>
        </section>
      </div>
      {proposals.length > 0 && (
        <section className="card p-5">
          <h2 className="display text-[20px] mb-2">Proposals</h2>
          {proposals.map(p => <span key={String(p.id)} className="chip chip-navy mr-2">{s(p.ref)} · {s(p.status)}</span>)}
        </section>
      )}
    </div>
  );
}
