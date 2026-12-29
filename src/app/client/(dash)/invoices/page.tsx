import { getRows, getRow, s, n } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { money, fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoices", robots: { index: false } };

export default async function ClientInvoices() {
  const me = await requireRole("client");
  const client = await getRow("SELECT * FROM agency_clients WHERE user_id = ?", [me.userId]);
  const invoices = client ? await getRows("SELECT * FROM client_invoices WHERE client_id = ? ORDER BY id DESC", [n(client.id)]) : [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Invoices</h1>
      <section className="card overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Invoice</th><th>Period</th><th>Amount</th><th>Due</th><th>Status</th><th>Payment instructions</th></tr></thead>
          <tbody>
            {invoices.map(iv => (
              <tr key={String(iv.id)}>
                <td className="font-mono text-[12px]">{s(iv.ref)}</td>
                <td>{s(iv.period)}</td>
                <td>{money(n(iv.amount), s(iv.currency))}</td>
                <td>{fmtDate(s(iv.due_date))}</td>
                <td><span className={"chip " + (s(iv.status) === "paid" ? "chip-green" : "chip-saffron")}>{s(iv.status).toUpperCase()}</span></td>
                <td className="text-[13px]" style={{ color: "var(--fg-muted)" }}>Bank transfer / card — details emailed with the invoice; reply in Messages to request a method.</td>
              </tr>
            ))}
            {invoices.length === 0 && <tr><td colSpan={6} style={{ color: "var(--fg-muted)" }}>No invoices yet.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
