"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getRow, run, s, n } from "@/lib/db";
import { email, str, optStr } from "@/lib/validate";
import { createSession, destroySession, audit, requireRole } from "@/lib/auth";
import { verifyPassword } from "@/lib/ids";
import type { ActionState } from "./public";

function fail(e: unknown): ActionState {
  console.error("[portal]", e);
  return { ok: false, message: "Sign-in failed — check your details." };
}

export async function portalLogin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const mail = email(formData.get("email"));
    const password = str(formData.get("password"), "password", 200);
    const row = await getRow("SELECT * FROM users WHERE email = ? AND role = 'student'", [mail]);
    if (!row || !verifyPassword(password, s(row.password_hash))) return { ok: false, message: "Invalid email or password" };
    await createSession(n(row.id), "student");
  } catch (e) {
    return fail(e);
  }
  redirect("/portal");
}

export async function portalLogout(): Promise<void> {
  await destroySession();
  redirect("/portal/login");
}

export async function toggleLesson(formData: FormData): Promise<void> {
  const me = await requireRole("student");
  const enrollmentId = Number(formData.get("enrollment_id"));
  const lessonKey = str(formData.get("lesson_key"), "lesson_key", 120);
  const own = await getRow("SELECT id FROM enrollments WHERE id = ? AND user_id = ?", [enrollmentId, me.userId]);
  if (!own) return; // IDOR guard
  const existing = await getRow("SELECT id FROM lesson_progress WHERE enrollment_id = ? AND lesson_key = ?", [enrollmentId, lessonKey]);
  if (existing) {
    await run("DELETE FROM lesson_progress WHERE id = ?", [n(existing.id)]);
  } else {
    await run("INSERT INTO lesson_progress (enrollment_id, lesson_key, done_at) VALUES (?, ?, ?)", [enrollmentId, lessonKey, Date.now()]);
  }
  revalidatePath("/portal");
}

export async function submitPaymentRef(formData: FormData): Promise<void> {
  const me = await requireRole("student");
  const invoiceId = Number(formData.get("invoice_id"));
  const refCode = str(formData.get("ref_code"), "ref_code", 60);
  const inv = await getRow("SELECT * FROM fee_invoices WHERE id = ? AND user_id = ?", [invoiceId, me.userId]);
  if (!inv) return; // IDOR guard
  await run(
    `INSERT INTO payments (invoice_id, user_id, amount_pkr, method, ref_code, slip_url, status, receipt_no, paid_at, recorded_by, created_at)
     VALUES (?, ?, ?, 'jazzcash', ?, NULL, 'pending_verify', NULL, ?, 'student', ?)`,
    [invoiceId, me.userId, n(inv.amount_pkr), refCode, Date.now(), Date.now()]
  );
  revalidatePath("/portal/fees");
}

export async function portalActionGuard(): Promise<void> {
  await requireRole("student");
}
export { optStr };
