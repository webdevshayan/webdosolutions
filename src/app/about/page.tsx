import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { SITE, TRUST_FACTS } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About, Lahore Campus & FBR Verification",
  description: "Webdo Solutions is an FBR-registered (NTN 3520141929089) AI digital marketing institute and agency on Harbanspura Road, Lahore, led by Sir Ozair Sharif.",
};

export default function About() {
  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <span className="mono-label" style={{ color: "var(--accent-ink)" }}>ABOUT · CAMPUS · VERIFICATION</span>
          <h1 className="display text-[50px]">One roof. Two businesses. Zero shortcuts.</h1>
          <p className="text-[16.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            Webdo Solutions trains Pakistan&apos;s next generation of AI marketers and runs live SEO/AEO/GEO retainers for
            clients in the US, UK, CA &amp; UAE — from a physical campus on Harbanspura Road, Lahore. Students learn on
            real client accounts; clients get agency execution backed by trained, supervised talent. FBR-registered,
            receipt-issuing, and proud of it.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {TRUST_FACTS.map((f) => (
              <div key={f.label} className="card p-5 flex flex-col gap-1">
                <span className="mono-label">{f.label}</span>
                <span className="display text-[20px]">{f.value}</span>
              </div>
            ))}
          </div>
          <div className="card overflow-hidden mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/campus.jpg" alt="Webdo Solutions campus computer lab, Harbanspura Road, Lahore" className="w-full aspect-[16/10] object-cover" />
          </div>
        </div>
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="card-float p-6 flex flex-col gap-3" style={{ background: "var(--color-navy)", borderColor: "var(--color-navy)", color: "#fff" }}>
            <span className="mono-label !text-white/70">FEDERAL BOARD OF REVENUE · GOVERNMENT OF PAKISTAN</span>
            <h2 className="display text-[26px]">Verify our FBR registration</h2>
            <div className="rounded-[14px] p-4 flex items-center justify-between gap-3" style={{ background: "var(--color-navy-soft)" }}>
              <div>
                <span className="mono-label !text-white/70 block">OFFICIAL NTN / REG NO.</span>
                <span className="font-mono text-[17px]">{SITE.ntn}</span>
              </div>
              <span className="chip" style={{ background: "var(--color-green-tint)", borderColor: "transparent", color: "#075540" }}>ACTIVE</span>
            </div>
            <p className="text-[13.5px]" style={{ color: "rgb(255 255 255 / .75)" }}>
              Parents and clients are welcome to visit the campus, meet Sir Ozair Sharif, and verify registration in
              person during working hours.
            </p>
          </div>
          <div className="card p-6 flex flex-col gap-3">
            <span className="mono-label">CAMPUS &amp; CONTACT</span>
            <p className="text-[15px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              <strong className="text-[var(--fg)]">Address:</strong> {SITE.campus}<br />
              <strong className="text-[var(--fg)]">Hours:</strong> {SITE.hours}<br />
              <strong className="text-[var(--fg)]">Principal:</strong> {SITE.principal}<br />
              <strong className="text-[var(--fg)]">Phone:</strong> {SITE.phone}<br />
              <strong className="text-[var(--fg)]">Email:</strong> {SITE.email}
            </p>
            <a href={`https://wa.me/${SITE.whatsapp}`} className="pill-btn btn-saffron w-fit">Message on WhatsApp →</a>
          </div>
          <div className="card p-6 flex flex-col gap-2">
            <span className="mono-label">PRINCIPAL</span>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/ozair-sharif.png" alt="Sir Ozair Sharif" className="w-16 h-16 rounded-full object-cover" />
              <div>
                <h3 className="display text-[20px]">Sir Ozair Sharif</h3>
                <p className="text-[13.5px]" style={{ color: "var(--fg-muted)" }}>CEO &amp; Founder · teaches Month 1–4 live</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
