import { getRows, getRow, s, n } from "@/lib/db";
import { fmtDate, money } from "@/lib/format";
import { createOrientationSession, toggleAttendance } from "@/app/actions/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Today", robots: { index: false } };

export default async function Today() {
  const sessions = await getRows(
    `SELECT os.*, (SELECT COUNT(*) FROM registrations r WHERE r.session_id = os.id) AS taken,
            (SELECT COUNT(*) FROM registrations r2 WHERE r2.session_id = os.id AND r2.attended = 1) AS attended
       FROM orientation_sessions os ORDER BY os.date DESC LIMIT 10`
  );
  const dueToday = await getRows(`SELECT fi.*, u.name, u.email FROM fee_invoices fi JOIN users u ON u.id = fi.user_id WHERE fi.status = 'due' AND fi.due_date <= date('now') ORDER BY fi.due_date LIMIT 10`);
  const overdue = await getRow("SELECT COUNT(*) AS c FROM fee_invoices WHERE status = 'due' AND due_date < date('now')");
  const pendingProposals = await getRows("SELECT * FROM proposals WHERE status IN ('sent','viewed') ORDER BY id DESC LIMIT 8");

  return (
    <div className="flex flex-col gap-8">
      <h1 className="display text-[30px]">Today</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="card p-5 flex flex-col gap-3">
          <h2 className="display text-[20px]">Orientation sessions</h2>
          <table className="grid-table">
            <thead><tr><th>Date</th><th>Mode</th><th>Seats</th><th>Attended</th></tr></thead>
            <tbody>
              {sessions.map(ss => (
                <tr key={String(ss.id)}>
                  <td>{fmtDate(s(ss.date))} · {s(ss.time)}</td>
                  <td><span className="chip">{s(ss.mode) === "online" ? "ONLINE" : "CAMPUS"}</span></td>
                  <td>{n(ss.taken)}/{n(ss.capacity)}{n(ss.taken) >= n(ss.capacity) && <span className="chip chip-coral ml-1">FULL</span>}</td>
                  <td>
                    <form action={toggleAttendance} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={String(n(ss.id))} />
                      <span className="text-[13px]">{n(ss.attended)} marked</span>
                    </form>
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && <tr><td colSpan={4} style={{ color: "var(--fg-muted)" }}>No sessions yet.</td></tr>}
            </tbody>
          </table>
          <details>
            <summary className="chip cursor-pointer">+ New session</summary>
            <form action={createOrientationSession} className="grid grid-cols-2 gap-2 mt-3">
              <input name="date" type="date" required className="field" aria-label="Date" />
              <input name="time" required placeholder="10:00" className="field" aria-label="Time (PKT)" />
              <select name="mode" className="field" aria-label="Mode"><option value="online">Online</option><option value="on_campus">On campus</option></select>
              <input name="capacity" type="number" min="1" max="10000" required placeholder="Capacity" className="field" aria-label="Capacity" />
              <input name="meeting_url" placeholder="Zoom/Meet URL" className="field col-span-2" aria-label="Meeting URL" />
              <input name="whatsapp_group_url" placeholder="WhatsApp group invite URL" className="field col-span-2" aria-label="WhatsApp group URL" />
              <button className="pill-btn btn-primary col-span-2 justify-center">Create session</button>
            </form>
          </details>
        </section>
        <section className="card p-5 flex flex-col gap-3">
          <h2 className="display text-[20px]">Fees due now <span className="chip chip-coral align-middle">{n(overdue?.c)} OVERDUE</span></h2>
          <table className="grid-table">
            <thead><tr><th>Student</th><th>Invoice</th><th>Due</th><th>Amount</th></tr></thead>
            <tbody>
              {dueToday.map(iv => (
                <tr key={String(iv.id)}>
                  <td>{s(iv.name)}</td>
                  <td className="font-mono text-[12px]">{s(iv.ref)}</td>
                  <td>{fmtDate(s(iv.due_date))}</td>
                  <td>{money(n(iv.amount_pkr), s(iv.currency))}</td>
                </tr>
              ))}
              {dueToday.length === 0 && <tr><td colSpan={4} style={{ color: "var(--fg-muted)" }}>Nothing due — clean board.</td></tr>}
            </tbody>
          </table>
        </section>
      </div>
      <section className="card p-5 flex flex-col gap-3">
        <h2 className="display text-[20px]">Proposals awaiting approval</h2>
        {pendingProposals.map(p => (
          <a key={String(p.id)} href={`/admin/proposals/${n(p.id)}`} className="flex items-center justify-between gap-3 py-2 text-[14.5px]" style={{ borderBottom: "1px solid var(--border)" }}>
            <span><strong>{s(p.company)}</strong> · {money(n(p.monthly_amount), s(p.currency))}/mo</span>
            <span className={"chip " + (s(p.status) === "viewed" ? "chip-saffron" : "chip-navy")}>{s(p.status).toUpperCase()}</span>
          </a>
        ))}
        {pendingProposals.length === 0 && <p className="text-[14px]" style={{ color: "var(--fg-muted)" }}>No proposals out for approval.</p>}
      </section>
    </div>
  );
}
