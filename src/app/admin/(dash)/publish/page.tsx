import { getRows, s, n } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { upsertProgram, upsertCaseStudy, createAnnouncement, togglePostPublished } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Publish", robots: { index: false } };

export default async function Publish() {
  const programs = await getRows("SELECT * FROM programs ORDER BY sort_order");
  const cases = await getRows("SELECT * FROM case_studies ORDER BY id DESC LIMIT 12");
  const posts = await getRows("SELECT * FROM posts ORDER BY id");
  const anns = await getRows("SELECT * FROM announcements ORDER BY id DESC LIMIT 8");

  return (
    <div className="flex flex-col gap-8">
      <h1 className="display text-[30px]">Publish</h1>

      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Programs &amp; courses</h2>
        {programs.map(p => (
          <details key={String(p.id)} className="py-2" style={{ borderBottom: "1px solid var(--border)" }}>
            <summary className="flex items-center justify-between gap-3 cursor-pointer text-[14.5px]">
              <span><strong>{s(p.title)}</strong> <span className="mono-label">{s(p.key)} · {s(p.fee)}</span></span>
              <span className={"chip " + (n(p.published) ? "chip-green" : "chip-coral")}>{n(p.published) ? "PUBLISHED" : "HIDDEN"}</span>
            </summary>
            <form action={upsertProgram} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
              <input type="hidden" name="id" value={String(n(p.id))} />
              <input name="key" defaultValue={s(p.key)} className="field" aria-label="Key" />
              <input name="slug" defaultValue={s(p.slug)} className="field" aria-label="Slug" />
              <input name="title" defaultValue={s(p.title)} className="field" aria-label="Title" />
              <input name="fee" defaultValue={s(p.fee)} className="field" aria-label="Fee" />
              <input name="original_fee" defaultValue={p.original_fee == null ? "" : s(p.original_fee)} className="field" aria-label="Original fee" />
              <input name="lessons" defaultValue={s(p.lessons)} className="field" aria-label="Lessons" />
              <input name="weeks" defaultValue={s(p.weeks)} className="field" aria-label="Weeks" />
              <select name="cat" defaultValue={s(p.cat)} className="field" aria-label="Category"><option value="standalone">standalone</option><option value="diploma">diploma</option><option value="b2b">b2b</option></select>
              <textarea name="descr" defaultValue={s(p.descr)} rows={2} className="field col-span-2 sm:col-span-4" aria-label="Description" />
              <input name="sort_order" type="number" defaultValue={n(p.sort_order)} className="field" aria-label="Sort order" />
              <label className="flex items-center gap-2 text-[13.5px]"><input type="checkbox" name="published" defaultChecked={n(p.published) === 1} /> Published</label>
              <button className="pill-btn btn-primary col-span-2 justify-center">Save program</button>
            </form>
          </details>
        ))}
        <details className="mt-4">
          <summary className="chip cursor-pointer">+ New program</summary>
          <form action={upsertProgram} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
            <input name="key" required placeholder="key (smm)" className="field" />
            <input name="slug" required placeholder="slug" className="field" />
            <input name="title" required placeholder="Title" className="field" />
            <input name="fee" placeholder="PKR 10,000" className="field" />
            <input name="descr" placeholder="Description" className="field col-span-2 sm:col-span-4" />
            <label className="flex items-center gap-2 text-[13.5px]"><input type="checkbox" name="published" defaultChecked /> Published</label>
            <button className="pill-btn btn-primary col-span-2 justify-center">Create</button>
          </form>
        </details>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="card p-5">
          <h2 className="display text-[20px] mb-3">Case studies (feed the agency page + proposals)</h2>
          {cases.map(c => (
            <div key={String(c.id)} className="py-2 text-[14px]" style={{ borderBottom: "1px solid var(--border)" }}>
              <strong>{s(c.client_name)}</strong> <span className="mono-label">{s(c.industry)} · {s(c.country)}</span>
              <span className="text-[12.5px] block" style={{ color: "var(--fg-muted)" }}>{JSON.parse(s(c.metric_tiles) || "[]").map((t: { label: string; before: string; after: string }) => `${t.label}: ${t.before} → ${t.after}`).join(" · ")}</span>
            </div>
          ))}
          <details className="mt-3">
            <summary className="chip cursor-pointer">+ New case study</summary>
            <form action={upsertCaseStudy} className="grid grid-cols-2 gap-2 mt-3">
              <input name="client_name" required placeholder="Client" className="field" />
              <input name="industry" required placeholder="Industry" className="field" />
              <input name="country" placeholder="Country" className="field" />
              <input name="services" placeholder="Services, comma-separated" className="field" />
              {[0, 1].map(i => (
                <div key={i} className="contents">
                  <input name={`label${i}`} placeholder={`Metric ${i + 1} label`} className="field" />
                  <div className="flex gap-2"><input name={`before${i}`} placeholder="Before" className="field" /><input name={`after${i}`} placeholder="After" className="field" /></div>
                </div>
              ))}
              <label className="flex items-center gap-2 text-[13.5px]"><input type="checkbox" name="featured" defaultChecked /> Featured</label>
              <button className="pill-btn btn-primary">Create</button>
            </form>
          </details>
        </section>
        <section className="card p-5">
          <h2 className="display text-[20px] mb-3">Blog posts</h2>
          {posts.map(p => (
            <div key={String(p.id)} className="flex items-center justify-between gap-2 py-2 text-[14px]" style={{ borderBottom: "1px solid var(--border)" }}>
              <span>{s(p.title)}</span>
              <form action={togglePostPublished}><input type="hidden" name="id" value={String(n(p.id))} /><button className={"chip " + (n(p.published) ? "chip-green" : "chip-coral")}>{n(p.published) ? "PUBLISHED" : "DRAFT"}</button></form>
            </div>
          ))}
        </section>
      </div>

      <section className="card p-5">
        <h2 className="display text-[20px] mb-3">Announcements</h2>
        <form action={createAnnouncement} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input name="title" required placeholder="Title" className="field" />
          <select name="audience" className="field" aria-label="Audience"><option value="students">students</option><option value="batch">batch</option><option value="all">all</option></select>
          <textarea name="body" required rows={1} placeholder="Notice for the student portal…" className="field sm:col-span-2" />
          <button className="pill-btn btn-primary sm:col-span-4 justify-center">Post announcement →</button>
        </form>
        {anns.map(a => (
          <div key={String(a.id)} className="py-2 text-[14px]" style={{ borderBottom: "1px solid var(--border)" }}>
            <strong>{s(a.title)}</strong> <span className="chip ml-1">{s(a.audience)}</span>
            <p className="text-[13px]" style={{ color: "var(--fg-muted)" }}>{s(a.body)} · {fmtDate(n(a.created_at))}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
