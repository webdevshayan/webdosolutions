import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { POLICIES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Policies — Privacy, Terms & Refunds",
  description: "Webdo Solutions privacy policy, terms & conditions, and 7-day refund policy.",
};

export default function Policies() {
  return (
    <MarketingShell>
      <section className="max-w-[900px] mx-auto w-full px-4 lg:px-6 pt-12 pb-20 flex flex-col gap-8">
        <span className="mono-label" style={{ color: "var(--accent-ink)" }}>GOVERNANCE · PRIVACY · TERMS · REFUNDS</span>
        <h1 className="display text-[46px]">Policies, in plain language.</h1>
        <div className="flex flex-col gap-6">
          {POLICIES.map((d) => (
            <section key={d.key} className="card p-6 flex flex-col gap-3">
              <span className="mono-label">{d.tag}</span>
              <h2 className="display text-[24px]">{d.title}</h2>
              {d.paras.map(([h, b]) => (
                <div key={h} className="flex flex-col gap-1">
                  <h3 className="display text-[17px]">{h}</h3>
                  <p className="text-[14.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>{b}</p>
                </div>
              ))}
            </section>
          ))}
        </div>
      </section>
    </MarketingShell>
  );
}
