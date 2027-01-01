import Link from "next/link";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { getRows, s } from "@/lib/db";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Blog — SEO / AEO / GEO Field Notes",
  description: "Field notes from the Webdo agency floor and institute: AEO/GEO engineering, Meta Ads in Pakistan, and high-income freelancing skills.",
};

export default async function Blog() {
  let posts: { slug: string; title: string; meta: string; lead: string; cat: string; read_minutes: number; updated_at: number }[] = [];
  try {
    posts = (await getRows("SELECT slug, title, meta, lead, cat, read_minutes, updated_at FROM posts WHERE published = 1 ORDER BY updated_at DESC")).map((r) => ({
      slug: s(r.slug), title: s(r.title), meta: s(r.meta), lead: s(r.lead), cat: s(r.cat), read_minutes: Number(r.read_minutes), updated_at: Number(r.updated_at),
    }));
  } catch { /* DB not seeded */ }

  return (
    <MarketingShell>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pt-12 pb-6 flex flex-col gap-3">
        <span className="mono-label" style={{ color: "var(--accent-ink)" }}>FIELD NOTES · SEO / AEO / GEO · PAID MEDIA · CAREERS</span>
        <h1 className="display text-[50px]">Written by the people doing the work.</h1>
      </section>
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-6 pb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card p-6 flex flex-col gap-3 hover:shadow-[var(--shadow-float)] transition-shadow">
            <span className="mono-label">{p.meta || `${p.cat.toUpperCase()} · ${p.read_minutes} MIN`}</span>
            <h2 className="display text-[22px]">{p.title}</h2>
            <p className="text-[14.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>{p.lead}</p>
            <span className="mono-label mt-auto">{fmtDate(p.updated_at)} · READ →</span>
          </Link>
        ))}
        {posts.length === 0 && (
          <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>Posts are being published — check back shortly.</p>
        )}
      </section>
    </MarketingShell>
  );
}
