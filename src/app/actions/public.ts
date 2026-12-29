"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getRow, run, s, n } from "@/lib/db";
import { nextRef } from "@/lib/ids";
import { ValidationError, str, optStr, email, optEmail, phone, oneOf } from "@/lib/validate";

const LEAD_TYPES = ["orientation", "admission", "diploma_inquiry", "agency_audit", "white_label", "contact"] as const;
const LEAD_SOURCES = ["website", "instagram", "tiktok", "youtube", "google", "referral", "walk_in", "whatsapp"] as const;

export type ActionState = { ok: boolean; message: string; ref?: string; field?: string } | null;

function fail(e: unknown): ActionState {
  if (e instanceof ValidationError) return { ok: false, message: e.message, field: e.field };
  console.error("[action]", e);
  return { ok: false, message: "Something went wrong. Please try again or reach us on WhatsApp." };
}

/**
 * Unified lead capture (M1). Every public CTA funnels here: contact form,
 * audit request, admission application, diploma inquiry, white-label intake.
 * Source + UTM attribution are stored with the lead; a reference number is
 * returned so WhatsApp click-throughs carry it.
 */
export async function submitLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const type = oneOf(formData.get("type"), LEAD_TYPES, "type");
    const name = str(formData.get("name"), "name", 120);
    const mail = optEmail(formData.get("email")) ?? "";
    const tel = phone(formData.get("phone"));
    const interest = optStr(formData.get("interest"), "interest", 80);
    const message = optStr(formData.get("message"), "message", 2000);
    const source = oneOf(formData.get("source") ?? "website", LEAD_SOURCES, "source", "website");
    const utm = {
      utm_source: optStr(formData.get("utm_source"), "utm_source", 120),
      utm_medium: optStr(formData.get("utm_medium"), "utm_medium", 120),
      utm_campaign: optStr(formData.get("utm_campaign"), "utm_campaign", 120),
      landing: optStr(formData.get("landing"), "landing", 300),
    };
    if (!mail && type === "agency_audit") throw new ValidationError("email", "Email is required for a free audit");

    const ref = await nextRef("LD", "leads", "ref");
    await run(
      `INSERT INTO leads (ref, name, email, phone, type, interest, source, utm, message, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
      [ref, name, mail, tel, type, interest, source, JSON.stringify(utm), message, Date.now(), Date.now()]
    );
    return { ok: true, message: "Lead captured.", ref };
  } catch (e) {
    return fail(e);
  }
}

/** Capture a lead then jump to WhatsApp with a prefilled message quoting the reference. */
export async function leadThenWhatsApp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const res = await submitLead(_prev, formData);
  if (!res?.ok) return res;
  const tel = String(formData.get("phone") || "");
  const digits = tel.replace(/\D/g, "").replace(/^0/, "92");
  const params = new URLSearchParams({ next: `wa:${digits}|${res.ref}` });
  redirect(`/thanks?${params.toString()}`);
}

/**
 * Orientation seat booking (M2). Enforces capacity, creates a lead + a
 * registration, and hands back the private joining link + WhatsApp group link
 * delivered on a confirmation page (no external services).
 */
export async function bookOrientation(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const name = str(formData.get("name"), "name", 120);
    const mail = email(formData.get("email"));
    const tel = phone(formData.get("phone"));
    const sessionId = Number(formData.get("session_id"));
    if (!Number.isInteger(sessionId) || sessionId <= 0) throw new ValidationError("session_id", "Pick a session");

    const session = await getRow("SELECT * FROM orientation_sessions WHERE id = ?", [sessionId]);
    if (!session) throw new ValidationError("session_id", "That session no longer exists");
    if (s(session.status) !== "open") throw new ValidationError("session_id", "That session is closed");

    const taken = await getRow("SELECT COUNT(*) AS c FROM registrations WHERE session_id = ?", [sessionId]);
    if (n(taken?.c) >= n(session.capacity)) {
      throw new ValidationError("session_id", "This session is full — please pick another date.");
    }

    const dup = await getRow("SELECT ref FROM registrations WHERE session_id = ? AND email = ?", [sessionId, mail]);
    if (dup) {
      return { ok: true, message: "You already have a seat for this session.", ref: s(dup.ref) };
    }

    const leadRef = await nextRef("LD", "leads", "ref");
    const leadId = await run(
      `INSERT INTO leads (ref, name, email, phone, type, interest, source, utm, message, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'orientation', 'orientation', ?, ?, 'Orientation booking', 'new', ?, ?)`,
      [leadRef, name, mail, tel, s(formData.get("source") ?? "website") || "website", JSON.stringify({ landing: "/orientation" }), Date.now(), Date.now()]
    );
    const regRef = await nextRef("REG", "registrations", "ref");
    await run(
      "INSERT INTO registrations (ref, lead_id, session_id, name, email, phone, attended, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)",
      [regRef, leadId, sessionId, name, mail, tel, Date.now()]
    );
    revalidatePath("/orientation");
    return { ok: true, message: "Seat reserved.", ref: regRef };
  } catch (e) {
    return fail(e);
  }
}
