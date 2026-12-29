import Link from "next/link";
import { getRows, s, n } from "@/lib/db";
import { money, fmtDate } from "@/lib/format";
import { createEnrollment } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Students", robots: { index: false } };

export default async function Students({ searchParams }: { searchParams: Promise<{ q?: string; enroll_lead?: string; name?: string; email?: string; phone?: string }> }) {
  const { q, enroll_lead, name, email, phone } = await searchParams;
  const students = q
    ? await getRows("SELECT * FROM users WHERE role = 'student' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?) ORDER BY id DESC LIMIT 100", [`%${q}%`, `%${q}%`, `%${q}%`])
    : await getRows("SELECT * FROM users WHERE role = 'student' ORDER BY id DESC LIMIT 100");
  const programs = await getRows("SELECT key, title, cat FROM programs WHERE published = 1 ORDER BY sort_order");
  const enrollments = await getRows("SELECT e.*, (SELECT COUNT(*) FROM fee_invoices fi WHERE fi.enrollment_id = e.id) AS inv_count FROM enrollments e ORDER BY id DESC LIMIT 100");
  const byUser: Record<string, number> = {};
  for (const e of enrollments) byUser[String(e.user_id)] = (byUser[String(e.user_id)] || 0) + 1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-[30px]">Students</h1>
        <form className="flex gap-2"><input name="q" defaultValue={q || ""} placeholder="Search name/email/phone" className="field !w-56" aria-label="Search" /><button className="pill-btn btn-ghost !py-2">Search</button></form>
      </div>
      <section className="card overflow-x-auto">
        <table className="grid-table">
          <thead><tr><th>Student</th><th>Contact</th><th>Enrollments</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {students.map(u => (
              <tr key={String(u.id)}>
                <td><Link href={`/admin/students/${n(u.id)}`} className="font-semibold hover:underline">{s(u.name)}</Link></td>
                <td className="text-[13px]">{s(u.email)}<br />{s(u.phone)}</td>
                <td>{byUser[String(u.id)] || 0}</td>
                <td className="text-[12.5px]">{fmtDate(n(u.created_at))}</td>
                <td><Link href={`/admin/students/${n(u.id)}`} className="chip chip-navy">Open</Link></td>
              </tr>
            ))}
            {students.length === 0 && <tr><td colSpan={5} style={{ color: "var(--fg-muted)" }}>No students yet — enroll one below or convert a lead from the Inbox.</td></tr>}
          </tbody>
        </table>
      </section>
      <section className="card p-5 flex flex-col gap-3">
        <h2 className="display text-[20px]">Create enrollment {enroll_lead ? <span className="chip chip-green">FROM LEAD #{enroll_lead}</span> : null}</h2>
        <form action={createEnrollment} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {enroll_lead && <input type="hidden" name="lead_id" value={enroll_lead} />}
          <input name="name" required defaultValue={name || ""} placeholder="Student name" className="field" aria-label="Name" />
          <input name="email" type="email" required defaultValue={email || ""} placeholder="Email" className="field" aria-label="Email" />
          <input name="phone" defaultValue={phone || ""} placeholder="Phone" className="field" aria-label="Phone" />
          <select name="program_key" className="field" aria-label="Program">
            {programs.map(p => <option key={String(p.key)} value={String(p.key)}>{s(p.title)} ({s(p.cat)})</option>)}
          </select>
          <select name="mode" className="field" aria-label="Mode"><option value="online">Online (PKR 8k/mo diploma)</option><option value="physical">Physical (PKR 12k/mo diploma)</option></select>
          <input name="batch" placeholder="Batch (optional)" className="field" aria-label="Batch" />
          <input name="coupon_code" placeholder="Coupon code (optional)" className="field" aria-label="Coupon" />
          <button className="pill-btn btn-primary sm:col-span-3 justify-center">Enroll → generates invoices</button>
        </form>
      </section>
    </div>
  );
}
