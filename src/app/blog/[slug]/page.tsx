import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { getRow, s, n } from "@/lib/db";
import { sanitizePostHtml } from "@/lib/sanitize-html";

export const dynamic = "force-dynamic";

async function post(slug: string) {
  try {
    const r = await getRow("SELECT * FROM posts WHERE slug = ? AND published = 1", [slug]);
    if (!r) return null;
    return {
      title: s(r.title), meta: s(r.meta), lead: s(r.lead), body_html: s(r.body_html),
      bullets_html: s(r.bullets_html), author: s(r.author), read_minutes: n(r.read_minutes),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await post(slug);
  if (!p) return {};
  return { title: p.title, description: p.lead, alternates: { canonical: `/blog/${slug}` } };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await post(slug);
  if (!p) notFound();

  return (
    <MarketingShell>
      <article className="max-w-[820px] mx-auto w-full px-4 lg:px-6 pt-12 pb-20 flex flex-col gap-4">
        <span className="mono-label">{p.meta}</span>
        <h1 className="display text-[44px]">{p.title}</h1>
        <p className="text-[17px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>{p.lead}</p>
        <div className="prose-post pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <div dangerouslySetInnerHTML={{ __html: sanitizePostHtml(p.body_html) }} />
          <ul dangerouslySetInnerHTML={{ __html: sanitizePostHtml(p.bullets_html) }} />
        </div>
        <span className="mono-label mt-6">BY {p.author.toUpperCase()} · {p.read_minutes} MIN READ · WEBDO SOLUTIONS</span>
      </article>
    </MarketingShell>
  );
}
