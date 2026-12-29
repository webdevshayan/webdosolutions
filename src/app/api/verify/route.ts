import { NextRequest, NextResponse } from "next/server";
import { getRow, s } from "@/lib/db";
import { verifyCertificateSignature } from "@/lib/ids";

export const dynamic = "force-dynamic";

/** GET /api/verify?id=WDS-2026-8419 — public, read-only, HMAC-validated. */
export async function GET(req: NextRequest) {
  const certId = (req.nextUrl.searchParams.get("id") || "").trim().toUpperCase().slice(0, 40);
  if (!certId) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });

  const r = await getRow("SELECT * FROM certificates WHERE cert_id = ?", [certId]).catch(() => null);
  if (!r) return NextResponse.json({ ok: false, valid: false, error: "Unknown certificate id" }, { status: 404 });

  const studentName = s(r.student_name);
  const programTitle = s(r.program_title);
  const issuedOn = s(r.issued_on);
  const valid = verifyCertificateSignature(s(r.cert_id), studentName, programTitle, issuedOn, s(r.hmac_signature));
  if (!valid) return NextResponse.json({ ok: false, valid: false, error: "Signature mismatch — certificate may be tampered" }, { status: 400 });

  return NextResponse.json({
    ok: true,
    valid: true,
    cert_id: certId,
    student_name: studentName,
    program_title: programTitle,
    signed_by: s(r.signed_by),
    issued_on: issuedOn,
  });
}
