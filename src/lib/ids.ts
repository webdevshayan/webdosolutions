import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getRow, run } from "./db";

/* ------------------------------------------------------------------ */
/* Reference numbers                                                   */
/* ------------------------------------------------------------------ */

function yy(): string {
  return String(new Date().getFullYear());
}

/** Next sequential reference number for a prefix, e.g. LD-2026-0142. */
export async function nextRef(prefix: string, table: string, col: string): Promise<string> {
  const year = yy();
  const like = `${prefix}-${year}-%`;
  const row = await getRow(
    `SELECT ${col} AS last FROM ${table} WHERE ${col} LIKE ? ORDER BY id DESC LIMIT 1`,
    [like]
  );
  let seq = 0;
  if (row && typeof row.last === "string") {
    const parsed = parseInt(row.last.split("-").pop() || "0", 10);
    if (!Number.isNaN(parsed)) seq = parsed;
  }
  return `${prefix}-${year}-${String(seq + 1).padStart(4, "0")}`;
}

export function randToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

/* ------------------------------------------------------------------ */
/* Passwords (scrypt, matching the original repo's auth scheme)        */
/* ------------------------------------------------------------------ */

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expected] = parts;
  const actual = scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expected, "hex");
  return actual.length === expectedBuf.length && timingSafeEqual(actual, expectedBuf);
}

/* ------------------------------------------------------------------ */
/* Secrets                                                             */
/* ------------------------------------------------------------------ */

function secret(name: string, devFallback: string): string {
  const v = process.env[name];
  if (v) return v;
  // Dev-only fallback so the app boots without env setup; production must
  // set these (see .env.example). We surface the risk in logs.
  console.warn(`[webdo] ${name} is not set — using a development fallback. Set it before production.`);
  return devFallback;
}

export const sessionSecret = () => secret("SESSION_SECRET", "webdo-dev-session-secret-change-me");
export const certSecret = () => secret("CERT_SECRET", "webdo-dev-cert-secret-change-me");

/* ------------------------------------------------------------------ */
/* Certificates (HMAC-signed, publicly verifiable)                     */
/* ------------------------------------------------------------------ */

export function signCertificate(certId: string, studentName: string, programTitle: string, issuedOn: string): string {
  return createHmac("sha256", certSecret())
    .update(`${certId}|${studentName}|${programTitle}|${issuedOn}`)
    .digest("hex");
}

export function verifyCertificateSignature(
  certId: string,
  studentName: string,
  programTitle: string,
  issuedOn: string,
  signature: string
): boolean {
  const expected = signCertificate(certId, studentName, programTitle, issuedOn);
  if (expected.length !== signature.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

/* ------------------------------------------------------------------ */
/* Session cookie signing                                              */
/* ------------------------------------------------------------------ */

export function signSession(payload: string): string {
  const sig = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function readSessionCookie(raw: string | undefined): { sid: string; role: string } | null {
  if (!raw) return null;
  const idx = raw.lastIndexOf(".");
  if (idx < 0) return null;
  const payload = raw.slice(0, idx);
  const sig = raw.slice(idx + 1);
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  if (expected.length !== sig.length) return null;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  const [sid, role] = payload.split("|");
  if (!sid || !role) return null;
  return { sid, role };
}
