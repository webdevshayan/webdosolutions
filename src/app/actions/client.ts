"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getRow, run, s, n } from "@/lib/db";
import { email, str } from "@/lib/validate";
import { createSession, destroySession, requireRole } from "@/lib/auth";
import { verifyPassword } from "@/lib/ids";
import type { ActionState } from "./public";

function fail(_e: unknown): ActionState {
  return { ok: false, message: "Sign-in failed — check your details." };
}

export async function clientLogin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const mail = email(formData.get("email"));
    const password = str(formData.get("password"), "password", 200);
    const row = await getRow("SELECT * FROM users WHERE email = ? AND role = 'client'", [mail]);
    if (!row || !verifyPassword(password, s(row.password_hash))) return { ok: false, message: "Invalid email or password" };
    await createSession(n(row.id), "client");
  } catch (e) {
    return fail(e);
  }
  redirect("/client");
}

export async function clientLogout(): Promise<void> {
  await destroySession();
  redirect("/client/login");
}

export async function postMessage(formData: FormData): Promise<void> {
  const me = await requireRole("client");
  const body = str(formData.get("body"), "body", 3000);
  const client = await getRow("SELECT id FROM agency_clients WHERE user_id = ?", [me.userId]);
  if (!client) return;
  await run("INSERT INTO messages (scope, client_id, author, body, created_at) VALUES ('client', ?, 'client', ?, ?)", [n(client.id), body, Date.now()]);
  revalidatePath("/client/messages");
}
