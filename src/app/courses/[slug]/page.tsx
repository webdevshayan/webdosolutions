import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingShell } from "@/components/site";
import { LeadForm } from "@/components/forms";
import { getRow, s } from "@/lib/db";

export const dynamic = "force-dynamic";

type Prog = {
  key: string; slug: string; title: string; descr: string; lessons: string; fee: string;
  original_fee: string | null; weeks: string; cat: string; modules: { t: string; d: string }[];
};

async function program(slug: string): Promise<Prog | null> {
  try {
    const r = await getRow("SELECT * FROM programs WHERE slug = ? AND published = 1", [slug]);
    if (!r) return null;
    return {
      key: s(r.key), slug: s(r.slug), title: s(r.title), descr: s(r.descr), lessons: s(r.lessons),
      fee: s(r.fee), original_fee: r.original_fee == null ? null : s(r.original_fee), weeks: s(r.weeks), cat: s(r.cat),
      modules: JSON.parse(s(r.modules) || "[]"),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await program(slug);
  if (!p) return {};
  return { title: p.title, description: p.descr, alternates: { canonical: `/courses/${slug}` } };
}

export default async function CourseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await program(slug);
  if (!p) notFound();

  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <span className="chip chip-navy">{p.cat === "diploma" ? "FLAGSHIP DIPLOMA" : p.cat === "b2b" ? "CAREER TRACK" : "STANDALONE COURSE"}</span>
            <span className="chip">{p.lessons.toUpperCase()} · {p.weeks.toUpperCase()}</span>
          </div>
          <h1 className="display text-[46px]">{p.title}</h1>
          <p className="text-[16.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>{p.descr}</p>
          <div className="card p-6 flex flex-col gap-4">
            <span className="mono-label">WHAT YOU&apos;LL MASTER</span>
            {p.modules.map((m, i) => (
              <div key={m.t} className="flex flex-col gap-1 pb-4" style={i < p.modules.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}>
                <h3 className="display text-[19px]"><span className="font-mono text-[13px] mr-2" style={{ color: "var(--accent-ink)" }}>{String(i + 1).padStart(2, "0")}</span>{m.t}</h3>
                <p className="text-[14.5px]" style={{ color: "var(--fg-muted)" }}>{m.d}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="card-float p-6 flex flex-col gap-3" style={{ background: "var(--color-navy)", borderColor: "var(--color-navy)", color: "#fff" }}>
            <span className="mono-label !text-white/70">FEE</span>
            <div className="flex items-baseline gap-3">
              <span className="display text-[40px]">{p.fee}</span>
              {p.original_fee && <span className="font-mono text-[13px] line-through" style={{ color: "rgb(255 255 255 / .55)" }}>{p.original_fee}</span>}
            </div>
            <p className="text-[14px]" style={{ color: "rgb(255 255 255 / .75)" }}>
              50% concession applied. Monthly installments available on the diploma track. Pay via bank transfer,
              JazzCash/Easypaisa, or cash at the Lahore campus — receipts carry our FBR NTN.
            </p>
            <Link href={`/apply?program=${p.key}`} className="pill-btn btn-saffron w-fit mt-1">Apply for this course →</Link>
            <Link href="/orientation" className="text-[14px] underline" style={{ color: "rgb(255 255 255 / .8)" }}>…or attend a free orientation first</Link>
          </div>
          <LeadForm
            type={p.key === "diploma" ? "diploma_inquiry" : "admission"}
            interest={p.key}
            title={`Questions about ${p.title}?`}
            submitLabel="Send my question"
            compact
          />
        </div>
      </section>
    </MarketingShell>
  );
}
