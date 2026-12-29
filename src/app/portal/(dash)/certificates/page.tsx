import { headers } from "next/headers";
import { getRows, s } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Certificates", robots: { index: false } };

export default async function PortalCertificates() {
  const me = await requireRole("student");
  const certs = await getRows("SELECT * FROM certificates WHERE user_id = ? ORDER BY id DESC", [me.userId]);
  const h = await headers();
  const host = h.get("host") || "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";

  return (
    <div className="flex flex-col gap-6">
      <h1 className="display text-[30px]">Certificates</h1>
      {certs.map(c => {
        const verifyUrl = `${proto}://${host}/verify-certificate?id=${s(c.cert_id)}`;
        return (
          <div key={String(c.id)} className="card-float p-6 flex flex-col gap-2">
            <span className="mono-label">CERTIFICATE · SIGNED BY {s(c.signed_by).toUpperCase()} · {fmtDate(s(c.issued_on))}</span>
            <h2 className="display text-[24px]">{s(c.student_name)}</h2>
            <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>{s(c.program_title)}</p>
            <div className="flex flex-wrap gap-2 items-center mt-1">
              <span className="chip chip-navy font-mono">{s(c.cert_id)}</span>
              <a className="chip chip-green" href={verifyUrl}>Public verify link ↗</a>
              <a className="chip" href={`/verify-certificate?id=${encodeURIComponent(s(c.cert_id))}`}>Verify now</a>
            </div>
          </div>
        );
      })}
      {certs.length === 0 && (
        <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>
          No certificates yet — your certificate is issued when your program is completed and fees are cleared. It will appear here automatically.
        </p>
      )}
    </div>
  );
}
