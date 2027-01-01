import Link from "next/link";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { SYLLABUS, TRACKS } from "@/lib/content";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/ai-diploma" },
  title: "4-Month AI Digital Marketing Diploma + 3-Month SEO Internship",
  description: "A 4-month AI digital marketing diploma covering SEO, AEO, content, paid media and Claude AI workflows, bundled with a 3-month live agency internship and job placement support.",
};

export default function Diploma() {
  return (
    <MarketingShell>
      {/* Full-bleed navy field (marigold flat-field logic) */}
      <section className="grain text-white" style={{ background: "var(--color-navy)" }}>
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-16 flex flex-col gap-6">
          <span className="mono-label !text-white/70">BATCH OPEN · ORIENTATION SAT · FBR NTN {SITE.ntn}</span>
          <h1 className="display text-[64px] max-w-4xl">
            The 4-Month AI Digital Marketing Diploma.
            <br />
            <span style={{ color: "var(--color-saffron)" }}>Then a real job, not a certificate.</span>
          </h1>
          <p className="text-[17px] leading-relaxed max-w-2xl" style={{ color: "rgb(255 255 255 / .8)" }}>
            All 5 certified tracks in sequence — Meta Ads, WordPress engineering, SEO/AEO/GEO, AI video, and client
            hunting — capped by a 3-month internship on live US, UK, CA &amp; UAE agency accounts. 50% concession, billed
            monthly, never lump-sum.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/apply?program=diploma" className="pill-btn btn-saffron">Apply — from PKR 8,000/mo →</Link>
            <Link href="/orientation" className="pill-btn !bg-transparent !text-white !border-white/40">Free orientation first</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8" style={{ borderTop: "1px solid rgb(255 255 255 / .15)" }}>
            {[
              ["100+", "Practical lessons"],
              ["4 + 3", "Months + internship"],
              ["PKR 54k", "Standalone value bundled"],
              ["4.9 ★", "120+ verified reviews"],
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col gap-1">
                <span className="display text-[30px]" style={{ color: "var(--color-saffron)" }}>{v}</span>
                <span className="mono-label !text-white/70">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Syllabus inspector */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 py-16 flex flex-col gap-8">
        <div className="flex flex-col gap-1.5">
          <span className="mono-label" style={{ color: "var(--accent-ink)" }}>MONTH-BY-MONTH SYLLABUS</span>
          <h2 className="display text-[40px]">What each month builds</h2>
        </div>
        <div className="flex flex-col gap-4">
          {SYLLABUS.map((m) => (
            <details key={m.month} className="card p-6">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
                <div className="flex flex-col gap-1">
                  <span className="mono-label">{m.eyebrow}</span>
                  <h3 className="display text-[22px]">{m.title}</h3>
                </div>
                <span className="chip chip-navy shrink-0">MONTH {m.month}</span>
              </summary>
              <p className="text-[15px] mt-3 mb-2" style={{ color: "var(--fg-muted)" }}>{m.desc}</p>
              <ul className="text-[14.5px] leading-relaxed list-disc pl-5" style={{ color: "var(--fg-muted)" }}>
                {m.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </details>
          ))}
        </div>
      </section>

      {/* Tracks */}
      <section className="py-16" style={{ background: "var(--surface-2)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8">
          <span className="mono-label" style={{ color: "var(--color-coral)" }}>ONLINE OR LAHORE CAMPUS — SAME DIPLOMA</span>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {TRACKS.map((t, i) => (
              <div key={t.key} className={i === 0 ? "rounded-[24px] p-8 flex flex-col justify-between gap-8 text-white shadow-[var(--shadow-float-lg)]" : "card-float p-8 flex flex-col justify-between gap-8"}
                style={i === 0 ? { background: "var(--color-navy)" } : undefined}>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="chip" style={i === 0 ? { background: "var(--color-navy-soft)", borderColor: "rgb(255 255 255 / .25)", color: "#fff" } : undefined}>{t.badge}</span>
                    <span className="font-mono text-[12.5px] line-through" style={i === 0 ? { color: "rgb(255 255 255 / .6)" } : { color: "var(--fg-muted)" }}>{t.regular}</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="display text-[48px] leading-none">{t.price}</span>
                    <span className="text-[15px]" style={i === 0 ? { color: "rgb(255 255 255 / .75)" } : { color: "var(--fg-muted)" }}>/ month × 4</span>
                  </div>
                  <p className="text-[15px] leading-relaxed" style={i === 0 ? { color: "rgb(255 255 255 / .78)" } : { color: "var(--fg-muted)" }}>{t.summary}</p>
                </div>
                <Link href={`/apply?program=diploma&mode=${t.key}`} className={i === 0 ? "pill-btn btn-saffron w-full justify-center" : "pill-btn btn-primary w-full justify-center"}>{t.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Internship banner */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 py-16">
        <div className="card-float p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <span className="mono-label" style={{ color: "var(--color-green)" }}>MONTHS 5–7 · GUARANTEED FOR QUALIFYING STUDENTS</span>
            <h2 className="display text-[34px]">The internship is the point.</h2>
            <p className="text-[15.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              Diploma students who maintain 80% assignment completion join our agency floor and work real client accounts:
              Screaming Frog audits, Search Console growth, AEO citations in ChatGPT &amp; Perplexity, guest-post outreach.
              You graduate with an experience letter, verifiable certificate, and first earnings.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <Link href="/apply?program=diploma" className="pill-btn btn-primary w-full justify-center">Apply for the diploma →</Link>
            <Link href="/verify-certificate" className="pill-btn btn-ghost w-full justify-center">See a sample certificate</Link>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
