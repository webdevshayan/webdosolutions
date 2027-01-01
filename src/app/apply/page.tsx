import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { LeadForm } from "@/components/forms";
import { getRows, s } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/apply" },
  title: "Apply for Admission",
  description: "Apply to any Webdo Solutions course or the 4-Month AI Digital Marketing Diploma. Our admissions team confirms your seat, batch, and first invoice within one working day.",
};

export default async function Apply({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const { program } = await searchParams;
  let programs: { key: string; title: string; fee: string }[] = [];
  try {
    programs = (await getRows("SELECT key, title, fee FROM programs WHERE published = 1 ORDER BY sort_order")).map((r) => ({ key: s(r.key), title: s(r.title), fee: s(r.fee) }));
  } catch { /* DB not seeded */ }
  const selected = program || "diploma";

  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="mono-label" style={{ color: "var(--accent-ink)" }}>ADMISSIONS · ONLINE + LAHORE CAMPUS</span>
          <h1 className="display text-[50px]">Apply for admission.</h1>
          <p className="text-[16px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            Submitting this form creates your application in our admissions pipeline. Within one working day you get:
            your batch start date, enrollment confirmation, and your first fee invoice with payment instructions (bank
            transfer, JazzCash/Easypaisa, or cash at campus). Have a coupon code? Mention it — it&apos;s applied to your
            first invoice.
          </p>
          <div className="card p-6 flex flex-col gap-3">
            <span className="mono-label">PROGRAMS &amp; FEES</span>
            <div className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
              {programs.map((p) => (
                <div key={p.key} className="py-2.5 flex items-center justify-between gap-3 text-[14.5px]">
                  <span className="font-semibold">{p.title}</span>
                  <span className="font-mono text-[12.5px]" style={{ color: "var(--fg-muted)" }}>{p.fee}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-6">
          <LeadForm type="admission" interest={selected} title="Application form" submitLabel="Submit application" compact />
        </div>
      </section>
    </MarketingShell>
  );
}
