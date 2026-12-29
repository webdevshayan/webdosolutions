import Link from "next/link";
import { getRows, s, n } from "@/lib/db";
import { money, fmtDate } from "@/lib/format";
import { createProposal } from "@/app/actions/proposals";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Clients", robots: { index: false } };

export default async function Clients() {
  const clients = await getRows(
    `SELECT ac.*, u.id AS uid,
            (SELECT COUNT(*) FROM client_reports cr WHERE cr.client_id = ac.id AND cr.month = strftime('%Y-%m','now')) AS reports_this_month,
            (SELECT COUNT(*) FROM proposals pp WHERE pp.client_id = ac.id) AS proposals
       FROM agency_clients ac LEFT JOIN users u ON u.id = ac.user_id ORDER BY ac.id DESC`
  );
  const proposals = await getRows("SELECT * FROM proposals ORDER BY id DESC LIMIT 20");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Agency clients</h1>
      <section className="card overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Company</th><th>Contact</th><th>Retainer</th><th>Status</th><th>Report this month</th><th></th></tr></thead>
          <tbody>
            {clients.map(c => (
              <tr key={String(c.id)}>
                <td><Link href={`/admin/clients/${n(c.id)}`} className="font-semibold hover:underline">{s(c.company)}</Link></td>
                <td className="text-[13px]">{s(c.contact_name)}<br />{s(c.email)}</td>
                <td>{money(n(c.monthly_fee), s(c.currency) || "USD")}/mo</td>
                <td><span className={"chip " + (s(c.status) === "active" ? "chip-green" : "chip-navy")}>{s(c.status)}</span></td>
                <td>{n(c.reports_this_month) > 0 ? <span className="chip chip-green">PUBLISHED ✓</span> : <span className="chip chip-coral">CHURN RISK</span>}</td>
                <td><Link href={`/admin/clients/${n(c.id)}`} className="chip chip-navy">Open</Link></td>
              </tr>
            ))}
            {clients.length === 0 && <tr><td colSpan={6} style={{ color: "var(--fg-muted)" }}>No clients yet — send a proposal and have it e-approved.</td></tr>}
          </tbody>
        </table>
      </section>
      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Proposals pipeline</h2>
        {proposals.map(p => (
          <div key={String(p.id)} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[14px]" style={{ borderBottom: "1px solid var(--border)" }}>
            <span><strong>{s(p.company)}</strong> · {s(p.package_tier)} · {money(n(p.monthly_amount), s(p.currency))} · {fmtDate(n(p.created_at))}</span>
            <span className="flex gap-2">
              <span className={"chip " + (s(p.status) === "approved" ? "chip-green" : s(p.status) === "declined" ? "chip-coral" : "chip-saffron")}>{s(p.status).toUpperCase()}</span>
              <Link href={`/admin/proposals/${n(p.id)}`} className="chip chip-navy">Open</Link>
            </span>
          </div>
        ))}
        {proposals.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No proposals yet.</p>}
        <details className="mt-3">
          <summary className="chip cursor-pointer">+ New proposal</summary>
          <form action={async (fd: FormData) => { "use server"; await createProposal(null, fd); }} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
            <input name="title" required placeholder="Proposal title, e.g. Lopez Law — SEO Growth" className="field" aria-label="Title" />
            <input name="contact_name" required placeholder="Client contact name" className="field" aria-label="Contact name" />
            <input name="email" type="email" required placeholder="Client email" className="field" aria-label="Email" />
            <input name="company" placeholder="Company" className="field" aria-label="Company" />
            <input name="industry" placeholder="Industry (legal, dental…)" className="field" aria-label="Industry" />
            <select name="package_tier" className="field" aria-label="Tier"><option>Starter</option><option>Standard</option><option>Premium</option><option>Custom</option></select>
            <select name="currency" className="field" aria-label="Currency"><option>USD</option><option>PKR</option></select>
            <input name="monthly_amount" type="number" min="1" required placeholder="Monthly amount" className="field" aria-label="Amount" />
            <button className="pill-btn btn-primary sm:col-span-3 justify-center">Create draft →</button>
          </form>
        </details>
      </section>
    </div>
  );
}

