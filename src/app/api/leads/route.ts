import { NextRequest, NextResponse } from "next/server";
import { submitLead } from "@/app/actions/public";
const LEAD_TYPES = ["orientation", "admission", "diploma_inquiry", "agency_audit", "white_label", "contact"];
import { ValidationError } from "@/lib/validate";

export const dynamic = "force-dynamic";

/**
 * POST /api/leads — the public lead capture endpoint (M1).
 * Accepts JSON or form-encoded bodies. Server-side validation, parameterized
 * writes, basic in-memory rate limiting. No secrets, no config exposure.
 */
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    return false;
  }
  h.count += 1;
  return h.count > 10;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  const ct = req.headers.get("content-type") || "";
  try {
    if (ct.includes("application/json")) {
      body = (await req.json()) as Record<string, unknown>;
    } else {
      const fd = await req.formData();
      body = Object.fromEntries(fd.entries()) as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }

  const fd = new FormData();
  for (const [k, v] of Object.entries(body)) fd.set(k, v == null ? "" : String(v));
  if (!fd.get("type")) fd.set("type", "contact");

  try {
    const res = await submitLead(null, fd);
    if (!res?.ok) {
      return NextResponse.json({ ok: false, error: res?.message || "Validation failed", field: res?.field }, { status: 400 });
    }
    return NextResponse.json({ ok: true, ref: res.ref, message: "Lead captured" }, { status: 201 });
  } catch (e) {
    if (e instanceof ValidationError) {
      return NextResponse.json({ ok: false, error: e.message, field: e.field }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "POST /api/leads",
    types: LEAD_TYPES,
  });
}
