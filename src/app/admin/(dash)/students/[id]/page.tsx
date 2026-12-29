import Link from "next/link";
import { notFound } from "next/navigation";
import { getRows, getRow, s, n } from "@/lib/db";
import { money, fmtDate, fmtDateTime } from "@/lib/format";
import { recordPayment, issueCertificate, waiveInvoice } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Student profile", robots: { index: false } };

export default async function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const uid = Number(id);
  const user = await getRow("SELECT * FROM users WHERE id = ? AND role = 'student'", [uid]);
  if (!user) notFound();
  const enrollments = await getRows("SELECT e.*, p.title AS program_title FROM enrollments e JOIN programs p ON p.key = e.program_key WHERE e.user_id = ? ORDER BY e.id DESC", [uid]);
  const invoices = await getRows("SELECT fi.*, e.program_key, e.ref AS en_ref FROM fee_invoices fi LEFT JOIN enrollments e ON e.id = fi.enrollment_id WHERE fi.user_id = ? ORDER BY fi.due_date", [uid]);
  const certs = await getRows("SELECT * FROM certificates WHERE user_id = ? ORDER BY id DESC", [uid]);
  const progress = await getRows("SELECT lp.*, e.program_key FROM lesson_progress lp JOIN enrollments e ON e.id = lp.enrollment_id WHERE e.user_id = ?", [uid]);
  const logs = await getRows("SELECT * FROM audit_logs WHERE entity IN ('payment','certificate','enrollment') ORDER BY id DESC LIMIT 12");

  const statusChip = (st: string, due: string) => st === "paid" ? "chip-green" : st === "waived" ? "chip" : new Date(due + "T23:59:59").getTime() < Date.now() ? "chip-coral" : "chip-saffron";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="display text-[30px]">{s(user.name)}</h1>
        <Link href="/admin/students" className="chip">← Students</Link>
      </div>
      <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>{s(user.email)} · {s(user.phone) || "no phone"} · joined {fmtDate(n(user.created_at))}</p>

      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Enrollments</h2>
        {enrollments.map(e => (
          <div key={String(e.id)} className="flex flex-wrap items-center justify-between gap-2 py-2" style={{ borderBottom: "1px solid var(--border)" }}>
            <span><strong>{s(e.program_title)}</strong> · {s(e.mode)} · {s(e.batch)} <span className="chip chip-navy ml-1">{s(e.status)}</span> <span className="font-mono text-[12px]">{s(e.ref)}</span></span>
            <form action={issueCertificate}><input type="hidden" name="enrollment_id" value={String(n(e.id))} /><button className="chip chip-green">🎓 Issue certificate</button></form>
          </div>
        ))}
        {enrollments.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No enrollments.</p>}
      </section>

      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Fee invoices</h2>
        <div className="overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Invoice</th><th>Program</th><th>Kind</th><th>Amount</th><th>Due</th><th>Status</th><th>Record payment</th></tr></thead>
          <tbody>
            {invoices.map(iv => (
              <tr key={String(iv.id)}>
                <td className="font-mono text-[12px]">{s(iv.ref)}</td>
                <td>{s(iv.program_key).toUpperCase()}</td>
                <td>{s(iv.kind)} #{n(iv.seq)}</td>
                <td>{money(n(iv.amount_pkr), s(iv.currency))}</td>
                <td>{fmtDate(s(iv.due_date))}</td>
                <td><span className={"chip " + statusChip(s(iv.status), s(iv.due_date))}>{iv.status === "due" && new Date(s(iv.due_date) + "T23:59:59").getTime() < Date.now() ? "overdue" : s(iv.status)}</span></td>
                <td>
                  {s(iv.status) !== "paid" && s(iv.status) !== "waived" ? (
                    <form action={recordPayment} className="flex flex-wrap gap-1.5 items-center">
                      <input type="hidden" name="invoice_id" value={String(n(iv.id))} />
                      <input name="amount" type="number" defaultValue={n(iv.amount_pkr)} className="field !w-24 !py-1 text-[13px]" aria-label="Amount" />
                      <select name="method" className="field !w-28 !py-1 text-[13px]" aria-label="Method"><option value="bank">Bank</option><option value="jazzcash">JazzCash</option><option value="easypaisa">Easypaisa</option><option value="cash">Cash</option><option value="card">Card</option></select>
                      <input name="ref_code" placeholder="Ref #" className="field !w-24 !py-1 text-[13px]" aria-label="Reference" />
                      <button className="chip chip-green">✓</button>
                    </form>
                  ) : <span className="chip">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {invoices.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No invoices.</p>}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <h2 className="display text-[20px] mb-3">Certificates</h2>
          {certs.map(c => (
            <div key={String(c.id)} className="flex items-center justify-between gap-2 py-2" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="font-mono text-[13px]">{s(c.cert_id)} · {s(c.student_name)}</span>
              <a href={`/verify-certificate?id=${encodeURIComponent(s(c.cert_id))}`} className="chip chip-green">Verify</a>
            </div>
          ))}
          {certs.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>None issued.</p>}
        </section>
        <section className="card p-5">
          <h2 className="display text-[20px] mb-3">Lesson progress</h2>
          {progress.map(lp => (
            <div key={String(lp.id)} className="text-[13.5px] py-1">✓ {s(lp.lesson_key)} <span className="mono-label">{s(lp.program_key).toUpperCase()}</span></div>
          ))}
          {progress.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No ticks recorded yet.</p>}
        </section>
      </div>

      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Recent audit trail</h2>
        {logs.map(l => (
          <div key={String(l.id)} className="text-[13px] py-1" style={{ color: "var(--fg-muted)" }}><span className="font-mono">{s(l.action)}</span> · {s(l.detail) || s(l.entity)} · {fmtDateTime(l.created_at)}</div>
        ))}
        {logs.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No actions logged yet.</p>}
      </section>
    </div>
  );
}
