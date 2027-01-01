import type { Metadata } from "next";
import { MarketingShell } from "@/components/site";
import { VerifyForm } from "@/components/forms";
import { getRow, s } from "@/lib/db";
import { verifyCertificateSignature } from "@/lib/ids";
import { SITE } from "@/lib/content";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/verify-certificate" },
  title: "Verify a Certificate",
  description: "Validate any Webdo Solutions graduate certificate ID online — HMAC-signed, tamper-evident verification.",
};

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const certId = (id || "").trim().toUpperCase().slice(0, 40);

  let result: null | "invalid" | { studentName: string; programTitle: string; issuedOn: string; certId: string } = null;
  if (certId) {
    try {
      const r = await getRow("SELECT * FROM certificates WHERE cert_id = ?", [certId]);
      if (!r) {
        result = "invalid";
      } else {
        const studentName = s(r.student_name);
        const programTitle = s(r.program_title);
        const issuedOn = s(r.issued_on);
        const ok = verifyCertificateSignature(s(r.cert_id), studentName, programTitle, issuedOn, s(r.hmac_signature));
        result = ok ? { studentName, programTitle, issuedOn, certId: s(r.cert_id) } : "invalid";
      }
    } catch {
      result = "invalid";
    }
  }

  return (
    <MarketingShell>
      <section className="max-w-[820px] mx-auto w-full px-4 lg:px-6 pt-12 pb-20 flex flex-col gap-6">
        <span className="mono-label" style={{ color: "var(--accent-ink)" }}>CERTIFICATE VERIFICATION · FBR REGISTERED · NTN {SITE.ntn}</span>
        <h1 className="display text-[48px]">Verify a graduate&apos;s certificate.</h1>
        <p className="text-[16px]" style={{ color: "var(--fg-muted)" }}>
          Every Webdo certificate is HMAC-signed at issue time. If the ID checks out, you see the holder, program, and
          issue date below. Tampered or made-up IDs are rejected.
        </p>
        <div className="card-float p-6 flex flex-col gap-4">
          <VerifyForm />
          {result === "invalid" && (
            <div className="rounded-[14px] px-4 py-3" style={{ background: "#fde8e2" }} role="alert">
              <span className="mono-label !text-[#992d15]">NOT VERIFIED ✗</span>
              <p className="text-[14.5px] mt-1 text-[#992d15]">
                No valid certificate found for <strong className="font-mono">{certId}</strong>. Check the ID with the
                holder — or contact us to report a suspected forgery.
              </p>
            </div>
          )}
          {result && result !== "invalid" && (
            <div className="rounded-[14px] px-5 py-4 flex flex-col gap-2" style={{ background: "var(--color-green-tint)" }} role="status">
              <span className="mono-label !text-[#075540]">VERIFIED ✓ · SIGNED BY {SITE.principal.toUpperCase()}</span>
              <p className="display text-[22px] text-[#075540]">{result.studentName}</p>
              <p className="text-[15px] text-[#075540]">{result.programTitle}</p>
              <p className="text-[13.5px] text-[#075540]">
                Certificate <strong className="font-mono">{result.certId}</strong> · Issued {fmtDate(result.issuedOn)} ·
                Signature checksum verified.
              </p>
            </div>
          )}
        </div>
        <p className="mono-label">SAMPLE IDS: WDS-2026-8419 · WDS-2026-7302 · WDS-2026-0419</p>
      </section>
    </MarketingShell>
  );
}
