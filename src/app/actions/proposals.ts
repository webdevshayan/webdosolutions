"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getRow, getRows, run, s, n } from "@/lib/db";
import { nextRef, signCertificate, randToken } from "@/lib/ids";
import { hashPassword } from "@/lib/ids";
import { ValidationError, str, optStr, email, oneOf, money, dateStr } from "@/lib/validate";
import { audit } from "@/lib/auth";
import type { ActionState } from "./public";

function fail(e: unknown): ActionState {
  if (e instanceof ValidationError) return { ok: false, message: e.message, field: e.field };
  console.error("[proposal]", e);
  return { ok: false, message: "Something went wrong. Please try again." };
}

const PACKAGE_ITEMS: Record<string, { label: string; qty: string }[]> = {
  Starter: [
    { label: "Technical SEO audit + Core Web Vitals fixes", qty: "monthly" },
    { label: "Google Business Profile & Maps optimization", qty: "monthly" },
    { label: "Answer-first content briefs", qty: "4 / month" },
    { label: "Search Console monthly report", qty: "1 / month" },
  ],
  Standard: [
    { label: "Everything in Starter", qty: "" },
    { label: "AEO/GEO citations (ChatGPT, Perplexity, AI Overviews)", qty: "monthly" },
    { label: "Content pieces published", qty: "8 / month" },
    { label: "Authority guest posts", qty: "2 / month" },
    { label: "Entity & JSON-LD schema engineering", qty: "monthly" },
    { label: "Strategy calls", qty: "2 / month" },
  ],
  Premium: [
    { label: "Everything in Standard", qty: "" },
    { label: "WordPress / WooCommerce engineering hours", qty: "8 h / month" },
    { label: "Digital PR & authority link building", qty: "monthly" },
    { label: "AI citation tracking dashboard", qty: "monthly" },
    { label: "Monthly roadmap workshop", qty: "1 / month" },
  ],
};

/** Create a draft proposal (admin, M4). */
export async function createProposal(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const tier = oneOf(formData.get("package_tier"), ["Starter", "Standard", "Premium", "Custom"], "package_tier", "Standard");
    const title = str(formData.get("title"), "title", 160);
    const contact = str(formData.get("contact_name"), "contact_name", 120);
    const mail = email(formData.get("email"));
    const company = optStr(formData.get("company"), "company", 160) || contact;
    const industry = optStr(formData.get("industry"), "industry", 60) || "general";
    const currency = oneOf(formData.get("currency"), ["USD", "PKR"], "currency", "USD");
    const amount = money(formData.get("monthly_amount"), "monthly_amount", 1, 1000000);
    const validUntil = optStr(formData.get("valid_until"), "valid_until", 10) || new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    const leadIdRaw = optStr(formData.get("lead_id"), "lead_id", 12);
    const leadId = leadIdRaw ? Number(leadIdRaw) : null;

    const ref = await nextRef("PR", "proposals", "ref");
    const token = randToken(18);
    const items = PACKAGE_ITEMS[tier] || [{ label: str(formData.get("custom_items") || "Custom scope", "custom_items", 2000), qty: "" }];
    const id = await run(
      `INSERT INTO proposals (ref, token, lead_id, title, contact_name, company, email, package_tier, currency, monthly_amount, items, industry, status, valid_until, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)`,
      [ref, token, leadId, title, contact, company, mail, tier, currency, amount, JSON.stringify(items), industry, validUntil, Date.now()]
    );
    await audit("admin", "proposal.create", "proposal", ref, `${tier} ${currency} ${amount} for ${company}`);
    revalidatePath("/admin/clients");
    redirect(`/admin/proposals/${id}`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e; // NEXT_REDIRECT
    return fail(e);
  }
}

/** Mark proposal sent (admin). */
export async function sendProposal(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  const p = await getRow("SELECT ref, token FROM proposals WHERE id = ?", [id]);
  if (!p) return;
  await run("UPDATE proposals SET status = 'sent' WHERE id = ? AND status IN ('draft','sent')", [id]);
  await audit("admin", "proposal.send", "proposal", s(p.ref), "link issued");
  revalidatePath(`/admin/proposals/${id}`);
  redirect(`/admin/proposals/${id}`);
}

/** Client e-approval (public, token-gated): creates client + first invoice (M4). */
export async function approveProposal(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const token = str(formData.get("token"), "token", 64);
    const sigName = str(formData.get("signature_name"), "signature_name", 120);
    const sigTitle = optStr(formData.get("signature_title"), "signature_title", 120);
    const comment = optStr(formData.get("comment"), "comment", 1000);
    const decision = oneOf(formData.get("decision"), ["approved", "declined"], "decision", "approved");

    const p = await getRow("SELECT * FROM proposals WHERE token = ?", [token]);
    if (!p) throw new ValidationError("token", "Invalid or expired proposal link");
    if (s(p.status) === "approved") return { ok: true, message: "Already approved.", ref: s(p.ref) };
    if (["declined"].includes(s(p.status)) && decision === "approved") throw new ValidationError("token", "This proposal was declined");

    await run(
      `UPDATE proposals SET status = ?, approved_at = ?, signature_name = ?, signature_title = ?, signature_comment = ? WHERE id = ?`,
      [decision, Date.now(), sigName, sigTitle, comment, n(p.id)]
    );

    if (decision === "approved") {
      // Create agency client + portal user + first invoice automatically.
      let userId: number | bigint | null = null;
      const existing = await getRow("SELECT id FROM users WHERE email = ?", [s(p.email)]);
      if (existing) {
        userId = n(existing.id);
      } else {
        userId = await run(
          "INSERT INTO users (name, email, phone, password_hash, role, created_at) VALUES (?, ?, '', ?, 'client', ?)",
          [s(p.contact_name), s(p.email), hashPassword(randToken(16)), Date.now()]
        );
      }
      const clientId = await run(
        `INSERT INTO agency_clients (user_id, company, contact_name, email, country, timezone, industry, services, monthly_fee, currency, status, started_on)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'onboarding', ?)`,
        [userId, s(p.company), s(p.contact_name), s(p.email), "—", "UTC", s(p.industry), JSON.stringify([s(p.package_tier)]), n(p.monthly_amount), s(p.currency), new Date().toISOString().slice(0, 10)]
      );
      await run("UPDATE proposals SET client_id = ? WHERE id = ?", [clientId, n(p.id)]);
      const invRef = await nextRef("INV", "client_invoices", "ref");
      await run(
        `INSERT INTO client_invoices (ref, client_id, amount, currency, period, status, due_date, created_at)
         VALUES (?, ?, ?, ?, ?, 'due', ?, ?)`,
        [invRef, clientId, n(p.monthly_amount), s(p.currency), new Date().toISOString().slice(0, 7), new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), Date.now()]
      );
      await audit("public:" + sigName, "proposal.approve", "proposal", s(p.ref), `client ${s(p.company)} + first invoice ${invRef} auto-created`);
    } else {
      await audit("public:" + sigName, "proposal.decline", "proposal", s(p.ref), comment || "");
    }
    revalidatePath("/p/" + token);
    return { ok: true, message: decision === "approved" ? "Proposal approved — your onboarding starts now." : "Response recorded — the agency will follow up.", ref: s(p.ref) };
  } catch (e) {
    return fail(e);
  }
}

/** Mark a proposal as viewed when the public page opens (called from the page). */
export async function markViewed(token: string): Promise<void> {
  await run("UPDATE proposals SET viewed_at = ?, status = CASE WHEN status = 'sent' THEN 'viewed' ELSE status END WHERE token = ? AND viewed_at IS NULL", [Date.now(), token]);
}

export async function getProposalByToken(token: string) {
  return getRow("SELECT * FROM proposals WHERE token = ?", [token.slice(0, 64)]);
}

export async function listProposals() {
  return getRows("SELECT * FROM proposals ORDER BY id DESC LIMIT 100");
}
