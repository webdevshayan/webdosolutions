import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { LeadForm } from "@/components/forms";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact — Institute & Agency",
  description: "Reach Webdo Solutions: WhatsApp, phone, email, or the contact form. Mon–Sat, 9 AM–7 PM PKT, Harbanspura Road, Lahore.",
};

export default function Contact() {
  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="mono-label" style={{ color: "var(--accent-ink)" }}>CONTACT · LAHORE &amp; ONLINE</span>
          <h1 className="display text-[50px]">Talk to a human, not a bot.</h1>
          <p className="text-[16px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            Students and parents: WhatsApp is fastest. Agency clients: send the form and you&apos;ll hear back within one
            working day, in your timezone.
          </p>
          <div className="card p-6 flex flex-col gap-2.5 text-[15px]">
            <span className="mono-label">DIRECT</span>
            <a href={`https://wa.me/${SITE.whatsapp}`} className="hover:underline">💬 WhatsApp {SITE.phone}</a>
            <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:underline">📞 {SITE.phone}</a>
            <a href={`mailto:${SITE.email}`} className="hover:underline">✉️ {SITE.email}</a>
            <span style={{ color: "var(--fg-muted)" }}>📍 {SITE.campus} · {SITE.hours}</span>
          </div>
        </div>
        <div className="lg:col-span-6">
          <LeadForm type="contact" title="Send us a message" submitLabel="Send message" compact />
        </div>
      </section>
    </MarketingShell>
  );
}
