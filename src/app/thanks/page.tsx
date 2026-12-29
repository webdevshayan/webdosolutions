import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { waLink } from "@/lib/format";

export const metadata: Metadata = { title: "Request received", robots: { index: false } };

export default async function Thanks({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  let wa = "";
  let ref = "";
  if (next && next.startsWith("wa:")) {
    const [digits, leadRef] = next.slice(3).split("|");
    if (/^\d{8,15}$/.test(digits || "")) {
      ref = (leadRef || "").slice(0, 40);
      wa = waLink(`Hi Webdo Solutions — I just submitted request ${ref} on your website. Please confirm my details.`, digits);
    }
  }

  return (
    <MarketingShell>
      <section className="max-w-[640px] mx-auto w-full px-4 lg:px-6 pt-16 pb-20 flex flex-col gap-5 text-center items-center">
        <span className="chip chip-green">REQUEST RECEIVED ✓</span>
        <h1 className="display text-[44px]">You&apos;re in our pipeline.</h1>
        {ref && <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>Your reference: <strong className="font-mono">{ref}</strong></p>}
        <p className="text-[15.5px]" style={{ color: "var(--fg-muted)" }}>
          Our team follows up within one working day (Mon–Sat, 9 AM–7 PM PKT). For the fastest reply, continue in WhatsApp:
        </p>
        {wa ? (
          <a href={wa} className="pill-btn btn-saffron">Continue on WhatsApp →</a>
        ) : (
          <a href="https://wa.me/923055245594" className="pill-btn btn-saffron">Message us on WhatsApp →</a>
        )}
        <a href="/" className="text-[14.5px] underline" style={{ color: "var(--fg-muted)" }}>Back to home</a>
      </section>
    </MarketingShell>
  );
}
