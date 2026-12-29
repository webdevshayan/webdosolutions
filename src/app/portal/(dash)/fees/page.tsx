import Link from "next/link";
import { getRows, s, n } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { money, fmtDate, invoiceStatus } from "@/lib/format";
import { submitPaymentRef } from "@/app/actions/portal";
import { SITE } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata = { title: "Fees", robots: { index: false } };

export default async function PortalFees() {
  const me = await requireRole("student");
  const invoices = await getRows("SELECT * FROM fee_invoices WHERE user_id = ? ORDER BY due_date", [me.userId]);
  const payments = await getRows(
    `SELECT p.*, fi.ref AS inv_ref FROM payments p JOIN fee_invoices fi ON fi.id = p.invoice_id WHERE p.user_id = ? ORDER BY p.id DESC`, [me.userId]
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Fees</h1>
      <section className="card overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Invoice</th><th>Kind</th><th>Amount</th><th>Due</th><th>Status</th><th>Submit payment reference</th></tr></thead>
          <tbody>
            {invoices.map(iv => {
              const st = invoiceStatus({ status: s(iv.status), due_date: s(iv.due_date) });
              const chip = st === "paid" ? "chip-green" : st === "overdue" ? "chip-coral" : st === "waived" ? "chip" : "chip-saffron";
              return (
                <tr key={String(iv.id)}>
                  <td className="font-mono text-[12px]">{s(iv.ref)}</td>
                  <td>{s(iv.kind)} #{n(iv.seq)}</td>
                  <td>{money(n(iv.amount_pkr), s(iv.currency))}</td>
                  <td>{fmtDate(s(iv.due_date))}</td>
                  <td><span className={"chip " + chip}>{st}</span></td>
                  <td>
                    {st !== "paid" && st !== "waived" ? (
                      <form action={submitPaymentRef} className="flex gap-1.5">
                        <input type="hidden" name="invoice_id" value={String(n(iv.id))} />
                        <input name="ref_code" required placeholder="Bank/JazzCash ref #" className="field !w-44 !py-1 text-[13px]" aria-label="Payment reference" />
                        <button className="chip chip-navy">Submit</button>
                      </form>
                    ) : <span className="chip">—</span>}
                  </td>
                </tr>
              );
            })}
            {invoices.length === 0 && <tr><td colSpan={6} style={{ color: "var(--fg-muted)" }}>No invoices yet.</td></tr>}
          </tbody>
        </table>
      </section>
      <section className="card p-5">
        <h2 className="display text-[20px] mb-2">Payment instructions</h2>
        <p className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>
          Bank transfer, JazzCash/Easypaisa, or cash at campus ({SITE.campus}). After paying, submit the transaction
          reference above — staff verify it and your receipt appears here carrying FBR NTN {SITE.ntn}. Questions?{" "}
          <a href={`https://wa.me/${SITE.whatsapp}`} className="underline">WhatsApp admissions</a>.
        </p>
      </section>
      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Payments &amp; receipts</h2>
        {payments.map(p => (
          <div key={String(p.id)} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[14px]" style={{ borderBottom: "1px solid var(--border)" }}>
            <span>{money(n(p.amount_pkr), "PKR")} · {s(p.method)} · invoice {s(p.inv_ref)} · {fmtDate(n(p.paid_at))}</span>
            {p.receipt_no != null && s(p.receipt_no) !== "" ? (
              <Link href={`/receipt/${s(p.receipt_no)}`} className="chip chip-green">Receipt {s(p.receipt_no)}</Link>
            ) : <span className="chip chip-saffron">AWAITING VERIFY</span>}
          </div>
        ))}
        {payments.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No payments recorded yet.</p>}
      </section>
    </div>
  );
}
