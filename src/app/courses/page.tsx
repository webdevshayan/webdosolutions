import Link from "next/link";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { getRows, s, type Row } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/courses" },
  title: "All Certified Courses & the B2B Marketing Track",
  description: "Five standalone certified courses, the job-based B2B track, and the 4-Month AI Digital Marketing Diploma — online and on-campus in Lahore.",
};

function parse(r: Row) {
  return {
    key: s(r.key),
    slug: s(r.slug),
    title: s(r.title),
    descr: s(r.descr),
    lessons: s(r.lessons),
    fee: s(r.fee),
    original_fee: r.original_fee == null ? null : s(r.original_fee),
    weeks: s(r.weeks),
    cat: s(r.cat),
    modules: JSON.parse(s(r.modules) || "[]") as { t: string; d: string }[],
  };
}

export default async function Courses() {
  let progs: ReturnType<typeof parse>[] = [];
  try {
    progs = (await getRows("SELECT * FROM programs WHERE published = 1 ORDER BY sort_order")).map(parse);
  } catch { /* DB not seeded yet */ }

  const standalone = progs.filter((p) => p.cat === "standalone");
  const other = progs.filter((p) => p.cat !== "standalone");

  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 pb-8 flex flex-col gap-3">
        <span className="mono-label" style={{ color: "var(--accent-ink)" }}>COURSE CATALOG · ONLINE + LAHORE CAMPUS</span>
        <h1 className="display text-[48px] max-w-3xl">Every course, every fee, one page.</h1>
        <p className="text-[16px] max-w-2xl" style={{ color: "var(--fg-muted)" }}>
          All courses are certified and taught live by Sir Ozair Sharif. Standalone fees are one-time; the diploma is
          billed monthly at 50% concession with the 3-month agency internship included.
        </p>
      </section>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pb-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...standalone, ...other].map((p, i) => (
          <Link key={p.key} href={`/courses/${p.slug}`} className="card p-6 flex flex-col justify-between gap-4 hover:shadow-[var(--shadow-float)] transition-shadow"
            style={p.cat !== "standalone" ? { background: "var(--color-navy)", borderColor: "var(--color-navy)", color: "#fff" } : undefined}>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="mono-label" style={{ color: p.cat !== "standalone" ? "rgb(255 255 255 / .7)" : "var(--accent-ink)" }}>
                  {String(i + 1).padStart(2, "0")} · {p.lessons.toUpperCase()} · {p.weeks.toUpperCase()}
                </span>
                <span className="chip" style={p.cat !== "standalone" ? { background: "var(--color-saffron)", borderColor: "var(--color-saffron)", color: "#101828" } : undefined}>
                  {p.cat === "diploma" ? "FLAGSHIP" : p.cat === "b2b" ? "CAREER TRACK" : "IN DIPLOMA"}
                </span>
              </div>
              <h2 className="display text-[22px]">{p.title}</h2>
              <p className="text-[14.5px] leading-relaxed" style={{ color: p.cat !== "standalone" ? "rgb(255 255 255 / .78)" : "var(--fg-muted)" }}>{p.descr}</p>
            </div>
            <div className="flex items-center justify-between pt-3" style={{ borderTop: "1px solid " + (p.cat !== "standalone" ? "rgb(255 255 255 / .2)" : "var(--border)") }}>
              <span className="font-mono text-[13px]">
                {p.fee}
                {p.original_fee && <span className="line-through ml-2 opacity-60">{p.original_fee}</span>}
              </span>
              <span className="font-semibold">Details →</span>
            </div>
          </Link>
        ))}
      </section>
    </MarketingShell>
  );
}
