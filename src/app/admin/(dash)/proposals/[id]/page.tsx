import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getRow, s, n } from "@/lib/db";
import { money, fmtDate } from "@/lib/format";
import { sendProposal } from "@/app/actions/proposals";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Proposal", robots: { index: false } };

export default async function ProposalDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getRow("SELECT * FROM proposals WHERE id = ?", [Number(id)]);
  if (!p) notFound();
  const h = await headers();
  const host = h.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  const publicUrl = `${proto}://${host}/p/${s(p.token)}`;
  const items = JSON.parse(s(p.items) || "[]") as { label: string; qty: string }[];
  const status = s(p.status);

  return (
    <div className="flex flex-col gap-6 max-w-[820px]">
      <div className="flex items-center justify-between gap-3">
        <h1 className="display text-[28px]">{s(p.title)}</h1>
        <Link href="/admin/clients" className="chip">← Clients</Link>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <span className="chip chip-navy">{s(p.ref)}</span>
        <span className={"chip " + (status === "approved" ? "chip-green" : status === "declined" ? "chip-coral" : status === "viewed" ? "chip-saffron" : "chip")}>{status.toUpperCase()}</span>
        <span className="chip">{s(p.package_tier)} · {money(n(p.monthly_amount), s(p.currency))}/mo</span>
        <span className="chip">VALID {fmtDate(s(p.valid_until))}</span>
        {n(p.viewed_at) > 0 && <span className="chip">VIEWED {fmtDate(n(p.viewed_at))}</span>}
        {n(p.approved_at) > 0 && <span className="chip chip-green">SIGNED BY {s(p.signature_name)}</span>}
      </div>
      <div className="card p-5 flex flex-col gap-2">
        <span className="mono-label">CLIENT LINK (send via email/WhatsApp — no login needed)</span>
        <code className="text-[13px] break-all font-mono" style={{ color: "var(--accent-ink)" }}>{publicUrl}</code>
        <p className="text-[13px]" style={{ color: "var(--fg-muted)" }}>
          {status === "draft" ? "Mark as sent to start tracking views." : status === "approved" ? "Approved — client record + first invoice were created automatically." : "Waiting for the client's decision."}
        </p>
        {status === "draft" && <form action={sendProposal}><input type="hidden" name="id" value={String(n(p.id))} /><button className="pill-btn btn-primary w-fit">Mark as sent →</button></form>}
      </div>
      <div className="card p-5">
        <span className="mono-label block mb-2">SCOPE</span>
        {items.map(it => <div key={it.label} className="flex justify-between gap-3 py-1.5 text-[14.5px]" style={{ borderBottom: "1px solid var(--border)" }}><span>{it.label}</span><span className="mono-label">{it.qty}</span></div>)}
      </div>
      {s(p.signature_comment) && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>Client note: “{s(p.signature_comment)}”</p>}
    </div>
  );
}
