import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/components/site";
import { SITE, HERO_STATS, TRUST_FACTS, TESTIMONIALS, PATHWAY, TRACKS } from "@/lib/content";
import { getRows, s } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

type Program = { key: string; slug: string; title: string; descr: string; lessons: string; fee: string; original_fee: string | null; weeks: string; cat: string };

async function programs(): Promise<Program[]> {
  try {
    const rows = await getRows("SELECT key, slug, title, descr, lessons, fee, original_fee, weeks, cat FROM programs WHERE published = 1 ORDER BY sort_order LIMIT 7");
    return rows.map((r) => ({ key: s(r.key), slug: s(r.slug), title: s(r.title), descr: s(r.descr), lessons: s(r.lessons), fee: s(r.fee), original_fee: r.original_fee == null ? null : s(r.original_fee), weeks: s(r.weeks), cat: s(r.cat) }));
  } catch {
    return [];
  }
}

export default async function Home() {
  const progs = await programs();
  return (
    <MarketingShell>
      {/* Hero */}
      <section className="grain max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-green">FBR NTN {SITE.ntn} · LAHORE &amp; ONLINE</span>
                <span className="chip chip-saffron">50% CONCESSION · 4.9 ★ (120+ REVIEWS)</span>
              </div>
              <h1 className="display display-hero">
                Get Found. Get Cited.
                <br />
                <span className="wavy">Get Customers.</span>
              </h1>
              <p className="text-[17px] leading-relaxed max-w-xl" style={{ color: "var(--fg-muted)" }}>
                Learn Technical SEO, Answer Engine (AEO) and Generative AI Optimization (GEO), WordPress, and Claude AI
                workflows directly from Sir Ozair Sharif — then take a guaranteed 3-month live agency internship on real
                US, UK, CA &amp; UAE client accounts.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/apply" className="pill-btn btn-primary">Enroll from PKR 8,000/mo →</Link>
                <a href="/orientation" className="pill-btn btn-ghost">▶ Reserve a free orientation seat</a>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
              {HERO_STATS.map((st) => (
                <div key={st.label} className="flex flex-col gap-1">
                  <span className="display text-[30px]" style={{ color: st.tone === "coral" ? "var(--color-coral)" : st.tone === "green" ? "var(--color-green)" : "var(--accent-ink)" }}>
                    {st.value}
                  </span>
                  <span className="mono-label">{st.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 rounded-[24px] overflow-hidden text-white flex flex-col justify-between shadow-[var(--shadow-float-lg)]" style={{ background: "var(--color-navy)" }}>
            <div className="relative flex-1 min-h-[280px]" style={{ background: "var(--color-navy-soft)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/ozair-sharif.png" alt="Sir Ozair Sharif, CEO and Founder at Webdo Solutions" className="w-full h-full object-cover object-top" />
              <span className="absolute bottom-4 left-4 pill !bg-white !border-white/0 !text-[#00246e] !py-1.5 text-[12px]">▶ WATCH 1-MIN REEL</span>
            </div>
            <div className="p-6 flex items-center justify-between gap-3" style={{ borderTop: "1px solid rgb(255 255 255 / .15)" }}>
              <div>
                <h2 className="display text-[22px] text-white">Sir Ozair Sharif</h2>
                <p className="text-[14px]" style={{ color: "rgb(255 255 255 / .72)" }}>CEO &amp; Founder · Harbanspura Rd, Lahore</p>
              </div>
              <span className="chip !text-white" style={{ background: "var(--color-navy-soft)", borderColor: "rgb(255 255 255 / .25)" }}>LIVE LAB</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
          {TRUST_FACTS.map((f, i) => (
            <div key={f.label} className="py-7 flex flex-col gap-1" style={i > 0 ? { borderLeft: "1px solid var(--border)", paddingLeft: 24 } : undefined}>
              <span className="mono-label">{f.label}</span>
              <span className="display text-[22px]">{f.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section id="courses" className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-16 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="mono-label" style={{ color: "var(--accent-ink)" }}>CERTIFIED DIGITAL PROGRAMS</span>
            <h2 className="display text-[40px]">Popular certified courses</h2>
          </div>
          <p className="text-[15px] max-w-md" style={{ color: "var(--fg-muted)" }}>
            Take any course standalone — or unlock all 5 core tracks plus the 3-month live internship inside the 4-Month
            AI Diploma at 50% off.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {progs.map((p, i) => (
            <Link
              key={p.key}
              href={`/courses/${p.slug}`}
              className="card p-6 flex flex-col justify-between gap-4 hover:shadow-[var(--shadow-float)] transition-shadow"
              style={p.cat === "diploma" || p.cat === "b2b" ? { background: "var(--color-navy)", borderColor: "var(--color-navy)", color: "#fff" } : undefined}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="mono-label" style={{ color: p.cat === "diploma" || p.cat === "b2b" ? "rgb(255 255 255 / .7)" : "var(--accent-ink)" }}>
                    {String(i + 1).padStart(2, "0")} · {p.lessons.toUpperCase()}
                  </span>
                  <span className="chip" style={p.cat === "diploma" || p.cat === "b2b" ? { background: "var(--color-saffron)", borderColor: "var(--color-saffron)", color: "#101828" } : undefined}>
                    {p.cat === "diploma" ? "FLAGSHIP" : p.cat === "b2b" ? "CAREER TRACK" : "IN DIPLOMA"}
                  </span>
                </div>
                <h3 className="display text-[22px]">{p.title}</h3>
                <p className="text-[14.5px] leading-relaxed" style={{ color: p.cat === "diploma" || p.cat === "b2b" ? "rgb(255 255 255 / .78)" : "var(--fg-muted)" }}>
                  {p.descr}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 text-[13.5px]" style={{ borderTop: "1px solid " + (p.cat === "diploma" || p.cat === "b2b" ? "rgb(255 255 255 / .2)" : "var(--border)") }}>
                <span className="font-mono text-[12.5px]">
                  {p.cat === "diploma" ? p.fee : `Standalone: ${p.fee}`}
                </span>
                <span className="font-semibold">Enroll →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Orientation */}
      <section id="orientation-preview" className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-16">
        <div className="card p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" style={{ background: "var(--surface-2)" }}>
          <div className="lg:col-span-5 rounded-[20px] overflow-hidden aspect-[4/3] border" style={{ borderColor: "var(--border)", background: "var(--color-navy)" }}>
            <iframe src="https://www.youtube-nocookie.com/embed/LiKKmctU5kU?rel=0&cc_load_policy=0&iv_load_policy=3&modestbranding=1" title="Webdo Solutions Orientation Class 1-Minute Reel Preview" className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="mono-label" style={{ color: "var(--color-coral)" }}>FREE LIVE ORIENTATION · 100% FREE ACCESS</span>
            <h2 className="display text-[36px]">See how we build &amp; monetize AI assets live</h2>
            <p className="text-[15.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              Parents and students attend a free live orientation with Sir Ozair Sharif before enrolling. Inspect live AI
              client workflows, real earning proofs, and ask questions directly in Q&amp;A. Seats are limited — the
              joining link is delivered automatically after you reserve.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/orientation" className="pill-btn btn-saffron">Get my live class pass →</Link>
              <span className="mono-label">LIVE Q&amp;A · ZERO COMMITMENT</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pathway */}
      <section id="pathway" className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-16 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="mono-label" style={{ color: "var(--color-coral)" }}>ZERO TO CLIENT-READY</span>
            <h2 className="display text-[40px]">7-month career architecture</h2>
          </div>
          <p className="text-[15px] max-w-md" style={{ color: "var(--fg-muted)" }}>
            One clear pathway replacing guesswork: 4 months of structured skill mastery followed by 3 months of supervised
            agency execution.
          </p>
        </div>
        <div style={{ borderTop: "1px solid var(--border)" }}>
          {PATHWAY.map((step) => (
            <article key={step.step} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="md:col-span-2 font-mono text-[13px] tracking-wider" style={{ color: "var(--accent-ink)" }}>{step.step}</span>
              <h3 className="md:col-span-4 display text-[24px]">{step.title}</h3>
              <p className="md:col-span-4 text-[15px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>{step.body}</p>
              <span className="md:col-span-2 md:text-right mono-label">{step.tag}</span>
            </article>
          ))}
        </div>
      </section>

      {/* Tuition */}
      <section id="tuition" className="mt-16 py-16" style={{ background: "var(--surface-2)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="mono-label" style={{ color: "var(--color-coral)" }}>50% SPECIAL CONCESSION · ZERO LUMP-SUM PRESSURE</span>
              <h2 className="display text-[40px]">Transparent monthly tuition</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 rounded-[24px] p-8 flex flex-col justify-between gap-8 text-white shadow-[var(--shadow-float-lg)]" style={{ background: "var(--color-navy)" }}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="chip !text-white" style={{ background: "var(--color-navy-soft)", borderColor: "rgb(255 255 255 / .25)" }}>{TRACKS[0].badge}</span>
                  <span className="font-mono text-[12.5px] line-through" style={{ color: "rgb(255 255 255 / .6)" }}>{TRACKS[0].regular}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="display text-[56px] leading-none">{TRACKS[0].price}</span>
                  <span className="text-[15px]" style={{ color: "rgb(255 255 255 / .75)" }}>/ month × 4</span>
                </div>
                <p className="text-[15px] leading-relaxed" style={{ color: "rgb(255 255 255 / .78)" }}>{TRACKS[0].summary}</p>
              </div>
              <Link href="/apply?program=diploma&mode=online" className="pill-btn !bg-white !text-[#00246e] w-full justify-center">{TRACKS[0].cta}</Link>
            </div>
            <div className="lg:col-span-7 card-float p-8 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
                <h3 className="display text-[24px]">5 courses + internship included</h3>
                <span className="mono-label" style={{ color: "var(--color-green)" }}>STANDALONE VALUE: PKR 54,000</span>
              </div>
              <div className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
                {progs.filter((p) => p.cat === "standalone").map((p, i) => (
                  <div key={p.key} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-[12.5px]" style={{ color: "var(--accent-ink)" }}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-semibold text-[15.5px]">{p.title}</span>
                    </div>
                    <span className="mono-label">{p.lessons.toUpperCase()}</span>
                  </div>
                ))}
                <div className="mt-2 rounded-[14px] px-5 py-3.5 flex items-center justify-between gap-4" style={{ background: "var(--color-green-tint)" }}>
                  <div className="flex items-center gap-4">
                    <span className="mono-label !text-[#075540]">BONUS</span>
                    <span className="font-semibold text-[15.5px] text-[#075540]">3-Month Live SEO Agency Internship</span>
                  </div>
                  <span className="mono-label !text-[#075540]">INCLUDED FREE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section id="outcomes" className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-16 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="flex flex-col gap-1.5">
            <span className="mono-label" style={{ color: "var(--color-green)" }}>4.9 / 5.0 · 120+ GOOGLE &amp; 38+ VIDEO REVIEWS</span>
            <h2 className="display text-[40px]">Verified graduate outcomes</h2>
          </div>
          <span className="mono-label">GOOGLE MAPS &amp; YOUTUBE VERIFIED</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <article key={t.name} className="card p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="display text-[20px]">{t.name}</span>
                  <span className="chip chip-saffron">{t.badge}</span>
                </div>
                <p className="text-[15px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>“{t.quote}”</p>
              </div>
              <span className="mono-label">{t.meta}</span>
            </article>
          ))}
        </div>
      </section>

      {/* Campus + verification */}
      <section id="verification" className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 card overflow-hidden flex flex-col justify-between">
          <div className="aspect-[16/9] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/campus.jpg" alt="Webdo Solutions Digital Lab on Harbanspura Road, Lahore" className="w-full h-full object-cover" />
          </div>
          <div className="p-6 flex flex-col gap-1.5">
            <span className="mono-label">HARBANSPURA ROAD, LAHORE · MON–SAT 9 AM – 7 PM</span>
            <h3 className="display text-[24px]">Visit our Lahore campus</h3>
            <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>
              Parents are welcome to meet Sir Ozair Sharif in person, verify our FBR registration, and inspect our
              air-conditioned computer lab.
            </p>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-[24px] p-8 flex flex-col justify-between gap-6 text-white shadow-[var(--shadow-float-lg)]" style={{ background: "var(--color-navy)" }}>
          <div className="flex flex-col gap-2">
            <span className="mono-label !text-white/70">FEDERAL BOARD OF REVENUE · GOVERNMENT OF PAKISTAN</span>
            <h3 className="display text-[34px]">Official FBR &amp; certificate verification</h3>
            <p className="text-[15px]" style={{ color: "rgb(255 255 255 / .78)" }}>
              Verify Webdo Solutions&apos; active FBR tax registration or validate any graduate&apos;s digital certificate ID online.
            </p>
          </div>
          <div className="rounded-[16px] p-5 flex items-center justify-between gap-4" style={{ background: "var(--color-navy-soft)" }}>
            <div>
              <span className="mono-label !text-white/70 block">OFFICIAL NTN / REG NO.</span>
              <span className="font-mono text-[19px] text-white">{SITE.ntn}</span>
            </div>
            <a href="/verify-certificate" className="pill-btn !bg-white !text-[#00246e] !py-2 !px-4 text-[13.5px]">Verify a certificate</a>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/apply" className="pill-btn btn-saffron w-fit">Apply for admission →</Link>
            <Link href="/agency" className="text-[14.5px] underline" style={{ color: "rgb(255 255 255 / .8)" }}>
              Running a business? See our SEO/AEO/GEO retainers →
            </Link>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
