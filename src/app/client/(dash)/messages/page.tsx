import { getRows, getRow, s, n } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import { postMessage } from "@/app/actions/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages & files", robots: { index: false } };

export default async function ClientMessages() {
  const me = await requireRole("client");
  const client = await getRow("SELECT * FROM agency_clients WHERE user_id = ?", [me.userId]);
  const msgs = client ? await getRows("SELECT * FROM messages WHERE scope = 'client' AND client_id = ? ORDER BY id ASC LIMIT 100", [n(client.id)]) : [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Messages &amp; files</h1>
      <div className="card p-5 flex flex-col gap-2 min-h-[300px]">
        {msgs.map(m => (
          <div key={String(m.id)} className={"rounded-[16px] px-4 py-2.5 text-[14.5px] max-w-[85%] " + (s(m.author) === "client" ? "self-end" : "self-start")}
            style={{ background: s(m.author) === "client" ? "var(--color-navy)" : "var(--surface-2)", color: s(m.author) === "client" ? "#fff" : "var(--fg)" }}>
            {s(m.body)}
            <span className="block text-[11px] opacity-70 mt-1">{s(m.author) === "client" ? "You" : "Webdo team"} · {fmtDateTime(n(m.created_at))}</span>
          </div>
        ))}
        {msgs.length === 0 && <p className="text-[14.5px] m-auto" style={{ color: "var(--fg-muted)" }}>No messages yet — say hello, or drop a question for your account team.</p>}
      </div>
      <form action={postMessage} className="flex gap-2">
        <input name="body" required placeholder="Write a message…" className="field" aria-label="Message" />
        <button className="pill-btn btn-primary !px-5 shrink-0">Send</button>
      </form>
    </div>
  );
}
