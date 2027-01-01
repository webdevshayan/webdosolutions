import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { LeadForm } from "@/components/forms";
import { AGENCY_PACKAGES } from "@/lib/content";
import { getRows, s, type Row } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/agency" },
  title: "SEO, AEO & GEO Agency — US/UK Retainers from $400/mo",
  description: "Webdo Solutions is an AI Search & Digital Growth agency serving US, UK, CA & UAE clients: SEO, AEO/GEO citations, WordPress builds and white-label work. No contract, monthly reporting.",
};

type CS = { client_name: string; industry: string; country: string; services: string[]; tiles: { label: string; before: string; after: string }[] };

function parseCS(r: Row): CS {
  return {
    client_name: s(r.client_name),
    industry: s(r.industry),
    country: s(r.country),
    services: JSON.parse(s(r.services) || "[]"),
    tiles: JSON.parse(s(r.metric_tiles) || "[]"),
  };
}

export default async function Agency() {
  let cases: CS[] = [];
  try {
    cases = (await getRows("SELECT * FROM case_studies WHERE published = 1 ORDER BY featured DESC, id DESC LIMIT 6")).map(parseCS);
  } catch { /* DB not seeded */ }

  return (
    <MarketingShell>
      {/* Hero */}
      <section className="grain text-white" style={{ background: "var(--color-navy)" }}>
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <span className="mono-label !text-white/70">AI SEARCH &amp; DIGITAL GROWTH AGENCY · US · UK · CA · UAE</span>
            <h1 className="display text-[60px] max-w-3xl">
              Your customers ask AI.<br />
              <span style={{ color: "var(--color-saffron)" }}>We make sure it answers with you.</span>
            </h1>
            <p className="text-[16.5px] leading-relaxed max-w-2xl" style={{ color: "rgb(255 255 255 / .8)" }}>
              SEO that ranks, AEO that gets cited inside ChatGPT and Perplexity, GEO that owns AI Overviews — plus the
              WordPress engineering and content operation to back it. Monthly retainers, no contract, reporting aligned
              to your timezone.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#audit" className="pill-btn btn-saffron">Get my free audit →</a>
              <a href="#packages" className="pill-btn !bg-transparent !text-white !border-white/40">See retainers</a>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="rounded-[20px] p-6" style={{ background: "var(--color-navy-soft)" }}>
              <span className="display text-[40px]" style={{ color: "var(--color-saffron)" }}>100+</span>
              <span className="mono-label !text-white/70 block">PROJECTS DELIVERED</span>
            </div>
            <div className="rounded-[20px] p-6" style={{ background: "var(--color-navy-soft)" }}>
              <span className="display text-[40px]" style={{ color: "var(--color-saffron)" }}>4.9 ★</span>
              <span className="mono-label !text-white/70 block">CLIENT &amp; STUDENT REVIEWS</span>
            </div>
          </div>
        </div>
      </section>

      {/* Case studies — calder-style metric callouts */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 py-16 flex flex-col gap-8">
        <div className="flex flex-col gap-1.5">
          <span className="mono-label" style={{ color: "var(--accent-ink)" }}>SEARCH CONSOLE VERIFIED CASE STUDIES</span>
          <h2 className="display text-[40px]">Receipts, not promises.</h2>
        </div>
        {cases.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              ["Lopez Law Group", "+362% clicks", "US · Legal"],
              ["Dallas Parrots", "219K → 4.73M impressions", "US · eCommerce"],
              ["XO Cabs", "#1 on Google Maps, Letchworth", "UK · Transport"],
            ].map(([c, t, m]) => (
              <div key={c} className="card p-6 flex flex-col gap-2">
                <span className="mono-label">{m}</span>
                <h3 className="display text-[22px]">{c}</h3>
                <span className="display text-[20px]" style={{ color: "var(--color-coral)" }}>{t}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cases.map((c) => (
              <article key={c.client_name} className="card p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="mono-label">{c.industry.toUpperCase()} · {c.country.toUpperCase()}</span>
                </div>
                <h3 className="display text-[24px]">{c.client_name}</h3>
                <div className="flex flex-col gap-2">
                  {c.tiles.slice(0, 2).map((t) => (
                    <div key={t.label} className="rounded-[14px] px-4 py-3 flex items-baseline justify-between gap-2" style={{ background: "var(--surface-2)" }}>
                      <span className="mono-label">{t.label}</span>
                      <span className="display text-[17px]" style={{ color: "var(--color-coral)" }}>{t.before} → {t.after}</span>
                    </div>
                  ))}
                </div>
                <span className="mono-label mt-auto">{c.services.join(" · ").toUpperCase()}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Packages */}
      <section id="packages" className="py-16" style={{ background: "var(--surface-2)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8">
          <div className="flex flex-col gap-1.5">
            <span className="mono-label" style={{ color: "var(--color-coral)" }}>MONTHLY RETAINERS · NO CONTRACT · CANCEL ANYTIME</span>
            <h2 className="display text-[40px]">Three retainers. One job: pipeline.</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {AGENCY_PACKAGES.map((p, i) => (
              <div key={p.tier} className={i === 1 ? "card-float p-8 flex flex-col gap-4 relative" : "card p-8 flex flex-col gap-4"}
                style={i === 1 ? { borderColor: "var(--color-navy)", borderWidth: 2 } : undefined}>
                {i === 1 && <span className="chip chip-saffron absolute -top-3 left-1/2 -translate-x-1/2 !bg-[var(--color-saffron)] !text-[#101828] !border-[var(--color-saffron)]">MOST POPULAR</span>}
                <div className="flex flex-col gap-1">
                  <span className="mono-label">{p.label}</span>
                  <div className="flex items-baseline gap-2">
                    <span className="display text-[44px]">{p.price}</span>
                    <span className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>/ month</span>
                  </div>
                </div>
                <ul className="flex flex-col gap-2 text-[14.5px]" style={{ color: "var(--fg-muted)" }}>
                  {p.features.map((f) => <li key={f} className="flex gap-2"><span style={{ color: "var(--color-green)" }}>✓</span>{f}</li>)}
                </ul>
                <a href="#audit" className={i === 1 ? "pill-btn btn-primary w-full justify-center mt-auto" : "pill-btn btn-ghost w-full justify-center mt-auto"}>Start with a free audit →</a>
              </div>
            ))}
          </div>
          <p className="text-[13.5px]" style={{ color: "var(--fg-muted)" }}>
            Custom plans are quoted after the free audit — proposals arrive as a branded page you can forward to a
            partner and e-approve online. WordPress/WooCommerce builds from $300. White-label for US/UK agencies
            available.
          </p>
        </div>
      </section>

      {/* Audit form */}
      <section id="audit" className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="mono-label" style={{ color: "var(--accent-ink)" }}>FREE WEBSITE AUDIT · RESPONSE WITHIN 1 WORKING DAY</span>
          <h2 className="display text-[44px]">Start with the free audit.</h2>
          <p className="text-[16px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            Send us your URL. You get a candid video walkthrough: technical issues, ranking gaps, and where AI answer
            engines already recommend competitors instead of you. If we&apos;re not the right fit, you keep the audit
            either way.
          </p>
          <div className="card p-5 flex flex-col gap-2 text-[14.5px]" style={{ color: "var(--fg-muted)" }}>
            <span><strong className="text-[var(--fg)]">Step 1</strong> — submit the form (or WhatsApp us directly).</span>
            <span><strong className="text-[var(--fg)]">Step 2</strong> — audit review call within 48 hours, your timezone.</span>
            <span><strong className="text-[var(--fg)]">Step 3</strong> — proposal page: scope, pricing, e-approve in one click.</span>
          </div>
        </div>
        <div className="lg:col-span-6">
          <LeadForm type="agency_audit" interest="free_audit" title="Request my free audit" submitLabel="Send audit request" compact />
        </div>
      </section>
    </MarketingShell>
  );
}
