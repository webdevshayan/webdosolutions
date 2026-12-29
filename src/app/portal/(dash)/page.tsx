import { getRows, s, n } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { toggleLesson } from "@/app/actions/portal";

export const dynamic = "force-dynamic";
export const metadata = { title: "My courses", robots: { index: false } };

export default async function PortalCourses() {
  const me = await requireRole("student");
  const enrollments = await getRows(
    `SELECT e.*, p.title, p.modules, p.lessons FROM enrollments e JOIN programs p ON p.key = e.program_key
      WHERE e.user_id = ? ORDER BY e.id DESC`, [me.userId]
  );
  const progress = await getRows(
    `SELECT lp.* FROM lesson_progress lp JOIN enrollments e ON e.id = lp.enrollment_id WHERE e.user_id = ?`, [me.userId]
  );
  const done = new Set(progress.map(lp => `${n(lp.enrollment_id)}:${s(lp.lesson_key)}`));
  const internship = ["Orientation & agency tooling setup", "First live client audit", "Guest post published", "Experience letter + placement review"];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">My courses</h1>
      {enrollments.map(e => {
        const modules = JSON.parse(s(e.modules) || "[]") as { t: string; d: string }[];
        const lessons = modules.map((m, i) => ({ key: `${s(e.program_key)}-${i + 1}`, title: m.t, desc: m.d }));
        const doneCount = lessons.filter(l => done.has(`${n(e.id)}:${l.key}`)).length;
        const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
        return (
          <section key={String(e.id)} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-[22px]">{s(e.title)}</h2>
              <span className="flex gap-2"><span className="chip chip-navy">{s(e.mode).toUpperCase()}</span><span className="chip">{s(e.batch)}</span><span className="chip chip-navy">{s(e.ref)}</span></span>
            </div>
            <div className="h-2 rounded-full mt-3 mb-1" style={{ background: "var(--surface-2)" }}>
              <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: "var(--color-saffron)" }} />
            </div>
            <span className="mono-label">{doneCount}/{lessons.length} MODULES · {pct}%</span>
            <div className="mt-3 flex flex-col gap-2">
              {lessons.map(l => {
                const isDone = done.has(`${n(e.id)}:${l.key}`);
                return (
                  <form key={l.key} action={toggleLesson} className="flex items-center gap-3 py-2" style={{ borderBottom: "1px solid var(--border)" }}>
                    <input type="hidden" name="enrollment_id" value={String(n(e.id))} />
                    <input type="hidden" name="lesson_key" value={l.key} />
                    <button className={"chip " + (isDone ? "chip-green" : "")} aria-label={isDone ? "Mark not done" : "Mark done"}>{isDone ? "✓ done" : "○ mark"}</button>
                    <span className="text-[14.5px]"><strong>{l.title}</strong> <span style={{ color: "var(--fg-muted)" }}>— {l.desc}</span></span>
                  </form>
                );
              })}
            </div>
            {s(e.program_key) === "diploma" && (
              <div className="mt-4 rounded-[14px] p-4" style={{ background: "var(--surface-2)" }}>
                <span className="mono-label block mb-2">INTERNSHIP MILESTONES (MONTHS 5–7)</span>
                {internship.map(i => <div key={i} className="text-[13.5px]">○ {i}</div>)}
              </div>
            )}
          </section>
        );
      })}
      {enrollments.length === 0 && <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>No enrollments yet — your enrollment will appear here once admissions confirms it.</p>}
    </div>
  );
}
