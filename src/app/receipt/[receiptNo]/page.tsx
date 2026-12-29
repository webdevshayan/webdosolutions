import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRow, s, n } from "@/lib/db";
import { pkr, fmtDate, fmtDateTime } from "@/lib/format";
import { SITE } from "@/lib/content";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment receipt", robots: { index: false } };

export default async function Receipt({ params }: { params: Promise<{ receiptNo: string }> }) {
  const { receiptNo } = await params;
  const pay = await getRow(
    `SELECT p.*, i.ref AS inv_ref, u.name AS student, u.email AS student_email, e.program_key
       FROM payments p JOIN fee_invoices i ON i.id = p.invoice_id JOIN users u ON u.id = p.user_id
       LEFT JOIN enrollments e ON e.id = i.enrollment_id
      WHERE p.receipt_no = ?`,
    [receiptNo.slice(0, 40)]
  ).catch(() => null);
  if (!pay) notFound();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: "var(--surface-2)" }}>
      <div className="card-float max-w-[640px] w-full p-8 flex flex-col gap-5" style={{ background: "var(--surface)" }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="display text-[26px]">Payment Receipt</h1>
            <span className="mono-label">{SITE.name} · FBR NTN {SITE.ntn}</span>
          </div>
          <span className="chip chip-green">CONFIRMED ✓</span>
        </div>
        <div className="rounded-[14px] p-5 flex flex-col gap-2" style={{ background: "var(--surface-2)" }}>
          <div className="flex justify-between text-[14.5px]"><span style={{ color: "var(--fg-muted)" }}>Receipt no.</span><strong className="font-mono">{s(pay.receipt_no)}</strong></div>
          <div className="flex justify-between text-[14.5px]"><span style={{ color: "var(--fg-muted)" }}>Invoice</span><strong className="font-mono">{s(pay.inv_ref)}</strong></div>
          <div className="flex justify-between text-[14.5px]"><span style={{ color: "var(--fg-muted)" }}>Student</span><strong>{s(pay.student)}</strong></div>
          <div className="flex justify-between text-[14.5px]"><span style={{ color: "var(--fg-muted)" }}>Program</span><strong>{s(pay.program_key).toUpperCase()}</strong></div>
          <div className="flex justify-between text-[14.5px]"><span style={{ color: "var(--fg-muted)" }}>Method</span><strong>{s(pay.method).toUpperCase()}{s(pay.ref_code) ? ` · Ref ${s(pay.ref_code)}` : ""}</strong></div>
          <div className="flex justify-between text-[14.5px]"><span style={{ color: "var(--fg-muted)" }}>Paid at</span><strong>{fmtDateTime(n(pay.paid_at))}</strong></div>
          <div className="flex justify-between text-[16px] pt-2" style={{ borderTop: "1px solid var(--border)" }}><span style={{ color: "var(--fg-muted)" }}>Amount</span><strong className="display text-[22px]">{pkr(n(pay.amount_pkr))}</strong></div>
        </div>
        <p className="text-[12.5px]" style={{ color: "var(--fg-muted)" }}>
          Issued by Webdo Solutions (FBR NTN {SITE.ntn}), Harbanspura Road, Lahore. This receipt was generated automatically
          on {fmtDate(Date.now())}. Verify enrollment status any time in the student portal.
        </p>
        <Link href="/portal/fees" className="pill-btn btn-ghost w-fit">Open student portal →</Link>
      </div>
    </div>
  );
}
