import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { getProposalByToken, markViewed, approveProposal } from "@/app/actions/proposals";
import { ApproveForm } from "@/components/forms";
import { money, fmtDate } from "@/lib/format";
import { s, n } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your proposal", robots: { index: false } };

export default async function ProposalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const p = await getProposalByToken(token.slice(0, 64)).catch(() => null);
  if (!p) {
    return (
      <MarketingShell>
        <section className="max-w-[640px] mx-auto px-4 py-20 text-center flex flex-col gap-4 items-center">
          <h1 className="display text-[40px]">Link not found</h1>
          <p style={{ color: "var(--fg-muted)" }}>This proposal link is invalid or has been revoked. Please request a fresh link from the Webdo team.</p>
        </section>
      </MarketingShell>
    );
  }
  await markViewed(token).catch(() => {});
  const items = JSON.parse(s(p.items) || "[]") as { label: string; qty: string }[];
  const status = s(p.status);
  const cur = s(p.currency);
  const approved = status === "approved";

  return (
    <MarketingShell>
      <section className="max-w-[820px] mx-auto w-full px-4 lg:px-6 pt-10 pb-20 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="mono-label">PROPOSAL {s(p.ref)} · WEBDO SOLUTIONS · VALID {fmtDate(s(p.valid_until))}</span>
          <span className={"chip " + (approved ? "chip-green" : status === "declined" ? "chip-coral" : "chip-navy")}>{status.toUpperCase()}</span>
        </div>
        <h1 className="display text-[44px]">{s(p.title)}</h1>
        <div className="card-float p-7 flex flex-col gap-4" style={{ background: "var(--surface)" }}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
            <div>
              <span className="mono-label block">PREPARED FOR</span>
              <span className="display text-[20px]">{s(p.company)}</span>
              <span className="block text-[13.5px]" style={{ color: "var(--fg-muted)" }}>{s(p.contact_name)} · {s(p.email)}</span>
            </div>
            <div className="text-right">
              <span className="mono-label block">MONTHLY RETAINER</span>
              <span className="display text-[30px]" style={{ color: "var(--accent-ink)" }}>{money(n(p.monthly_amount), cur)}</span>
              <span className="block mono-label">{s(p.package_tier).toUpperCase()} TIER · {cur}</span>
            </div>
          </div>
          <span className="mono-label">SCOPE OF WORK</span>
          <ul className="flex flex-col gap-2">
            {items.map((it) => (
              <li key={it.label} className="flex items-center justify-between gap-3 text-[15px] py-2" style={{ borderBottom: "1px solid var(--border)" }}>
                <span>{it.label}</span>
                {it.qty && <span className="mono-label shrink-0">{it.qty.toUpperCase()}</span>}
              </li>
            ))}
          </ul>
          <p className="text-[13.5px]" style={{ color: "var(--fg-muted)" }}>
            No contract — month-to-month, cancel anytime. Reporting aligned to your timezone. First invoice is issued on approval; onboarding starts within 2 working days.
          </p>
        </div>

        {approved ? (
          <div className="rounded-[16px] px-5 py-4 flex flex-col gap-1" style={{ background: "var(--color-green-tint)" }}>
            <span className="mono-label !text-[#075540]">APPROVED ✓ · {fmtDate(n(p.approved_at))}</span>
            <p className="text-[15px] text-[#075540]">Signed by <strong>{s(p.signature_name)}</strong>{s(p.signature_title) ? `, ${s(p.signature_title)}` : ""}. Your client portal access and first invoice are on their way — check your email.</p>
          </div>
        ) : status === "declined" ? (
          <div className="rounded-[16px] px-5 py-4" style={{ background: "#fde8e2" }}>
            <p className="text-[15px] text-[#992d15]">This proposal was declined{s(p.signature_comment) ? `: “${s(p.signature_comment)}”` : ""}. The agency will follow up with a revised plan.</p>
          </div>
        ) : (
          <ApproveForm token={token} />
        )}
      </section>
    </MarketingShell>
  );
}
