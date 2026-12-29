import Link from "next/link";
import { getRows, getRow, s, n } from "@/lib/db";
import { money, fmtDate, fmtDateTime } from "@/lib/format";
import { recordPayment, waiveInvoice } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Money", robots: { index: false } };

export default async function Money() {
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
  const due = await getRow("SELECT COUNT(*) AS c FROM fee_invoices WHERE status = 'due'");
  const overdue = await getRow("SELECT COUNT(*) AS c FROM fee_invoices WHERE status = 'due' AND due_date < date('now')");
  const paidMonth = await getRow("SELECT COUNT(*) AS c, COALESCE(SUM(amount_pkr),0) AS sum FROM payments WHERE paid_at > ?", [monthStart.getTime()]);
  const byMethod = await getRows("SELECT method, COUNT(*) AS c, SUM(amount_pkr) AS sum FROM payments GROUP BY method");
  const invoices = await getRows(
    `SELECT fi.*, u.name FROM fee_invoices fi JOIN users u ON u.id = fi.user_id
      WHERE fi.status IN ('due','overdue') OR (fi.status = 'paid' AND fi.created_at > ?) ORDER BY CASE WHEN fi.status='due' THEN 0 ELSE 1 END, fi.due_date LIMIT 40`,
    [monthStart.getTime()]
  );
  const payments = await getRows(
    `SELECT p.*, u.name, i.ref AS inv_ref FROM payments p JOIN users u ON u.id = p.user_id JOIN fee_invoices i ON i.id = p.invoice_id ORDER BY p.id DESC LIMIT 25`
  );
  const coupons = await getRows("SELECT * FROM coupons");
  const pending = await getRows(`SELECT p.*, u.name, fi.ref AS inv_ref FROM payments p JOIN users u ON u.id = p.user_id JOIN fee_invoices fi ON fi.id = p.invoice_id WHERE p.status = 'pending_verify'`);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Money</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4"><span className="stat-num">{n(due?.c)}</span><span className="mono-label block">OPEN INVOICES</span></div>
        <div className="card p-4"><span className="stat-num" style={{ color: "var(--color-coral)" }}>{n(overdue?.c)}</span><span className="mono-label block">OVERDUE</span></div>
        <div className="card p-4"><span className="stat-num" style={{ color: "var(--color-green)" }}>{money(n(paidMonth?.sum), "PKR")}</span><span className="mono-label block">RECEIVED THIS MONTH ({n(paidMonth?.c)})</span></div>
        <div className="card p-4"><span className="stat-num">{byMethod.length}</span><span className="mono-label block">METHODS IN USE</span></div>
      </div>
      <div className="flex flex-wrap gap-2">
        {byMethod.map(m => <span key={String(m.method)} className="chip chip-navy">{s(m.method).toUpperCase()} · {n(m.c)} · {money(n(m.sum), "PKR")}</span>)}
      </div>
      {pending.length > 0 && (
        <section className="card p-5 flex flex-col gap-2">
          <h2 className="display text-[20px]">Student-submitted references awaiting verify</h2>
          {pending.map(p => (
            <div key={String(p.id)} className="flex items-center justify-between gap-3 text-[14px] py-1.5" style={{ borderBottom: "1px solid var(--border)" }}>
              <span>{s(p.name)} · invoice {s(p.inv_ref)} · ref <strong className="font-mono">{s(p.ref_code)}</strong></span>
              <form action={recordPayment} className="flex gap-1.5">
                <input type="hidden" name="invoice_id" value={String(n(p.invoice_id))} />
                <input type="hidden" name="amount" value={String(n(p.amount_pkr))} />
                <input type="hidden" name="method" value={s(p.method)} />
                <input type="hidden" name="ref_code" value={s(p.ref_code)} />
                <button className="chip chip-green">Confirm + receipt</button>
              </form>
            </div>
          ))}
        </section>
      )}
      <section className="card overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Invoice</th><th>Student</th><th>Kind</th><th>Amount</th><th>Due</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {invoices.map(iv => {
              const isOverdue = s(iv.status) === "due" && new Date(s(iv.due_date) + "T23:59:59").getTime() < Date.now();
              return (
                <tr key={String(iv.id)}>
                  <td className="font-mono text-[12px]">{s(iv.ref)}</td>
                  <td><Link href={`/admin/students/${n(iv.user_id)}`} className="hover:underline">{s(iv.name)}</Link></td>
                  <td>{s(iv.kind)} #{n(iv.seq)}</td>
                  <td>{money(n(iv.amount_pkr), s(iv.currency))}</td>
                  <td>{fmtDate(s(iv.due_date))}</td>
                  <td><span className={"chip " + (s(iv.status) === "paid" ? "chip-green" : isOverdue ? "chip-coral" : "chip-saffron")}>{isOverdue ? "overdue" : s(iv.status)}</span></td>
                  <td>
                    {s(iv.status) !== "paid" ? (
                      <form action={recordPayment} className="flex flex-wrap gap-1.5 items-center">
                        <input type="hidden" name="invoice_id" value={String(n(iv.id))} />
                        <input name="amount" type="number" defaultValue={n(iv.amount_pkr)} className="field !w-24 !py-1 text-[13px]" aria-label="Amount" />
                        <select name="method" className="field !w-28 !py-1 text-[13px]" aria-label="Method"><option value="bank">Bank</option><option value="jazzcash">JazzCash</option><option value="easypaisa">Easypaisa</option><option value="cash">Cash</option><option value="card">Card</option></select>
                        <input name="ref_code" placeholder="Ref #" className="field !w-24 !py-1 text-[13px]" aria-label="Reference" />
                        <button className="chip chip-green">✓ record</button>
                        <span className="inline-flex"><button formAction={waiveInvoice} className="chip">waive</button></span>
                      </form>
                    ) : <span className="chip">paid ✓</span>}
                  </td>
                </tr>
              );
            })}
            {invoices.length === 0 && <tr><td colSpan={7} style={{ color: "var(--fg-muted)" }}>No invoices in view.</td></tr>}
          </tbody>
        </table>
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="display text-[20px] mb-3">Recent payments</h2>
          {payments.map(p => (
            <div key={String(p.id)} className="flex items-center justify-between gap-2 py-1.5 text-[13.5px]" style={{ borderBottom: "1px solid var(--border)" }}>
              <span>{s(p.name)} · {money(n(p.amount_pkr), "PKR")} · {s(p.method)}</span>
              <Link href={`/receipt/${s(p.receipt_no)}`} className="chip chip-navy">{s(p.receipt_no)}</Link>
            </div>
          ))}
          {payments.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No payments recorded yet.</p>}
        </div>
        <div className="card p-5">
          <h2 className="display text-[20px] mb-3">Coupons</h2>
          {coupons.map(c => (
            <div key={String(c.id)} className="flex items-center justify-between gap-2 py-1.5 text-[13.5px]" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="font-mono">{s(c.code)}</span>
              <span>−{money(n(c.value), "PKR")} · used {n(c.used_count)}/{n(c.max_uses) || "∞"} · till {fmtDate(s(c.valid_until))}</span>
            </div>
          ))}
          {coupons.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No coupons defined.</p>}
        </div>
      </section>
    </div>
  );
}
