import { cookies } from "next/headers";
import { createHmac } from "node:crypto";
import { redirect } from "next/navigation";
import { getRow, run, s } from "./db";
import { readSessionCookie, randToken } from "./ids";
import { db } from "./db";

export const SESSION_COOKIE = "webdo_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export type SessionUser = {
  sid: string;
  userId: number;
  name: string;
  email: string;
  role: string;
};

export async function createSession(userId: number, role: string): Promise<void> {
  const sid = randToken(32);
  const expires = Date.now() + SESSION_TTL_MS;
  await run(
    "INSERT INTO sessions (id, user_id, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    [sid, userId, role, expires, Date.now()]
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `${sid}|${role}` /* signed below */, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  // Sign the cookie value server-side (HMAC) — ids.ts helpers.
  const { signSession } = await import("./ids");
  jar.set(SESSION_COOKIE, signSession(`${sid}|${role}`), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

/** Validate the session cookie against the DB; returns the user or null. */
export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const parsed = readSessionCookie(jar.get(SESSION_COOKIE)?.value);
  if (!parsed) return null;
  const row = await getRow(
    `SELECT se.id AS sid, se.expires_at, u.id AS user_id, u.name, u.email, u.role
       FROM sessions se JOIN users u ON u.id = se.user_id
      WHERE se.id = ?`,
    [parsed.sid]
  );
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    await run("DELETE FROM sessions WHERE id = ?", [parsed.sid]);
    return null;
  }
  if (parsed.role !== s(row.role)) return null;
  return {
    sid: parsed.sid,
    userId: Number(row.user_id),
    name: s(row.name),
    email: s(row.email),
    role: s(row.role),
  };
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const parsed = readSessionCookie(jar.get(SESSION_COOKIE)?.value);
  if (parsed) await run("DELETE FROM sessions WHERE id = ?", [parsed.sid]);
  jar.delete(SESSION_COOKIE);
}

/** Guard for server components/actions: redirect unauthenticated users. */
export async function requireRole(role: "admin" | "student" | "client"): Promise<SessionUser> {
  const user = await getSession();
  if (!user || user.role !== role) {
    const loginPath = role === "admin" ? "/admin/login" : role === "student" ? "/portal/login" : "/client/login";
    redirect(loginPath);
  }
  return user;
}

export async function audit(
  actorEmail: string,
  action: string,
  entity: string,
  entityId: string | number | null,
  detail: string
): Promise<void> {
  await run(
    "INSERT INTO audit_logs (actor_email, action, entity, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [actorEmail, action, entity, entityId === null ? null : String(entityId), detail.slice(0, 500), Date.now()]
  );
}

/** TOTP (RFC 6238, 6 digits / 30 s / SHA-1) for admin 2FA — hand-rolled, no deps. */
export function totpCode(secretBase32: string, timeStepOffset = 0): string | null {
  try {
    const key = base32Decode(secretBase32.replace(/\s+/g, "").toUpperCase());
    const counter = Math.floor(Date.now() / 30000) + timeStepOffset;
    const buf = Buffer.alloc(8);
    buf.writeUInt32BE(Math.floor(counter / 2 ** 32), 0);
    buf.writeUInt32BE(counter >>> 0, 4);
    const hmac = createHmac("sha1", key).update(buf).digest();
    const off = hmac[hmac.length - 1] & 0x0f;
    const code =
      ((hmac[off] & 0x7f) << 24) | ((hmac[off + 1] & 0xff) << 16) | ((hmac[off + 2] & 0xff) << 8) | (hmac[off + 3] & 0xff);
    return String(code % 1_000_000).padStart(6, "0");
  } catch {
    return null;
  }
}

export function verifyTotp(secretBase32: string, code: string): boolean {
  const c = code.trim();
  if (!/^\d{6}$/.test(c)) return false;
  // Accept the previous, current, and next 30s window for clock drift.
  for (const off of [-1, 0, 1]) {
    if (totpCode(secretBase32, off) === c) return true;
  }
  return false;
}

function base32Decode(input: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of input) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export { db };
