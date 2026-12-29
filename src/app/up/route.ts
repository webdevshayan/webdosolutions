import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** GET /up — health check (Laravel convention carried over). No internals exposed. */
export async function GET() {
  return NextResponse.json({ ok: true, service: "webdosolutions", time: new Date().toISOString() });
}
