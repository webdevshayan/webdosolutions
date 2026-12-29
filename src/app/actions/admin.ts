"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getRow, run, s, n } from "@/lib/db";
import { nextRef, hashPassword, signCertificate, randToken } from "@/lib/ids";
import { ValidationError, str, optStr, email, phone, money, dateStr } from "@/lib/validate";
import { audit, createSession, destroySession, requireRole, verifyTotp } from "@/lib/auth";
import type { ActionState } from "./public";

function fail(e: unknown): ActionState {
  if (e instanceof ValidationError) return { ok: false, message: e.message, field: e.field };
  console.error("[admin]", e);
  return { ok: false, message: "Server error — try again." };
}

/* ---------------- auth ---------------- */

export async function adminLogin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const mail = email(formData.get("email"));
    const password = str(formData.get("password"), "password", 200);
    const row = await getRow("SELECT * FROM users WHERE email = ? AND role = 'admin'", [mail]);
    if (!row || !(await hashVerify(password, s(row.password_hash)))) return { ok: false, message: "Invalid email or password" };
    const totpSecret = process.env.ADMIN_TOTP_SECRET;
    if (totpSecret) {
      const code = optStr(formData.get("totp"), "totp", 10) || "";
      if (!verifyTotp(totpSecret, code)) return { ok: false, message: "Invalid 2FA code" };
    }
    await createSession(n(row.id), "admin");
    await audit(mail, "login", "admin", null, "admin signed in");
  } catch (e) {
    return fail(e);
  }
  redirect("/admin");
}

export async function adminLogout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

async function hashVerify(password: string, stored: string): Promise<boolean> {
  const { verifyPassword } = await import("@/lib/ids");
  return verifyPassword(password, stored);
}

/* ---------------- leads ---------------- */

export async function setLeadStatus(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (!["new", "contacted", "converted", "lost"].includes(status) || !Number.isInteger(id)) return;
  await run("UPDATE leads SET status = ?, updated_at = ? WHERE id = ?", [status, Date.now(), id]);
  await audit(me.email, "lead.status", "lead", id, `→ ${status}`);
  revalidatePath("/admin");
}

/* ---------------- enrollments + invoices ---------------- */

export async function createEnrollment(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const programKey = str(formData.get("program_key"), "program_key", 60);
  const mode = String(formData.get("mode")) === "physical" ? "physical" : "online";
  const program = await getRow("SELECT * FROM programs WHERE key = ?", [programKey]);
  if (!program) throw new Error("Unknown program");
  const leadId = optStr(formData.get("lead_id"), "lead_id", 12);
  let userId = Number(formData.get("user_id") || 0);
  const coupon = optStr(formData.get("coupon_code"), "coupon_code", 40)?.toUpperCase() || null;

  // Resolve or create the student user.
  if (!userId) {
    const mail = email(formData.get("email"));
    const existing = await getRow("SELECT id FROM users WHERE email = ?", [mail]);
    userId = existing ? n(existing.id) : await run(
      "INSERT INTO users (name, email, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'student', ?)",
      [str(formData.get("name"), "name", 120), mail, optStr(formData.get("phone"), "phone", 40), hashPassword(randToken(16)), Date.now()]
    );
  }

  const isDiploma = s(program.cat) === "diploma";
  const monthly = isDiploma ? (mode === "physical" ? 12000 : 8000) : 0;
  const batch = optStr(formData.get("batch"), "batch", 40) || `B${new Date().getFullYear()}`;
  let discount = 0;
  if (coupon) {
    const c = await getRow("SELECT * FROM coupons WHERE code = ?", [coupon]);
    if (!c) throw new ValidationError("coupon_code", "Unknown coupon");
    const until = s(c.valid_until);
    if (until && new Date(until + "T23:59:59").getTime() < Date.now()) throw new ValidationError("coupon_code", "Coupon expired");
    if (n(c.max_uses) > 0 && n(c.used_count) >= n(c.max_uses)) throw new ValidationError("coupon_code", "Coupon fully used");
    discount = n(c.value);
    await run("UPDATE coupons SET used_count = used_count + 1 WHERE id = ?", [n(c.id)]);
  }

  const ref = await nextRef("EN", "enrollments", "ref");
  const enrollmentId = await run(
    `INSERT INTO enrollments (ref, user_id, lead_id, program_key, mode, batch, status, coupon_code, discount_pkr, start_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`,
    [ref, userId, leadId ? Number(leadId) : null, programKey, mode, batch, coupon, discount, new Date().toISOString().slice(0, 10), Date.now()]
  );

  // Invoices: diploma → 4 monthly; standalone/b2b → one_time.
  const months = isDiploma ? 4 : 1;
  for (let i = 1; i <= months; i++) {
    const due = new Date(); due.setMonth(due.getMonth() + (i - 1)); due.setDate(10);
    const amount = isDiploma ? monthly : n(program.fee) === 0 ? parseFee(s(program.fee)) : standaloneFee(program);
    const invRef = await nextRef("INV", "fee_invoices", "ref");
    await run(
      `INSERT INTO fee_invoices (ref, enrollment_id, user_id, kind, amount_pkr, currency, due_date, status, seq, created_at)
       VALUES (?, ?, ?, ?, ?, 'PKR', ?, ?, ?, ?)`,
      [invRef, enrollmentId, userId, isDiploma ? "monthly" : "one_time", i === 1 ? Math.max(0, amount - discount) : amount, due.toISOString().slice(0, 10), "due", i, Date.now()]
    );
  }
  if (leadId) {
    await run("UPDATE leads SET status = 'converted', updated_at = ? WHERE id = ?", [Date.now(), Number(leadId)]);
  }
  await audit(me.email, "enrollment.create", "enrollment", ref, `${programKey} ${mode}${coupon ? ` coupon ${coupon} −${discount}` : ""}`);
  revalidatePath("/admin");
  revalidatePath("/admin/students");
  redirect(`/admin/students/${userId}`);
}

function parseFee(fee: string): number {
  const m = /([\d,]+)/.exec(fee);
  return m ? parseInt(m[1].replace(/,/g, ""), 10) : 0;
}
function standaloneFee(p: Record<string, unknown>): number {
  const f = s(p.fee);
  if (/mo/.test(f)) return mode0(p);
  return parseFee(f);
}
function mode0(_p: Record<string, unknown>): number { return 0; }

export async function recordPayment(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const invoiceId = Number(formData.get("invoice_id"));
  const inv = await getRow("SELECT * FROM fee_invoices WHERE id = ?", [invoiceId]);
  if (!inv) return;
  const amount = money(formData.get("amount"), "amount", 1, 1_000_000);
  const method = String(formData.get("method"));
  if (!["bank", "jazzcash", "easypaisa", "cash", "card"].includes(method)) return;
  const refCode = optStr(formData.get("ref_code"), "ref_code", 60);
  const receiptNo = await nextRef("RC", "payments", "receipt_no");
  await run(
    `INSERT INTO payments (invoice_id, user_id, amount_pkr, method, ref_code, slip_url, status, receipt_no, paid_at, recorded_by, created_at)
     VALUES (?, ?, ?, ?, ?, NULL, 'confirmed', ?, ?, ?, ?)`,
    [invoiceId, n(inv.user_id), amount, method, refCode, receiptNo, Date.now(), me.email, Date.now()]
  );
  await run("UPDATE fee_invoices SET status = 'paid' WHERE id = ?", [invoiceId]);
  await audit(me.email, "payment.record", "payment", receiptNo, `invoice ${s(inv.ref)} ${amount} via ${method}${refCode ? ` ref ${refCode}` : ""}`);
  revalidatePath("/admin/money");
  revalidatePath("/admin/students");
  redirect(`/receipt/${receiptNo}`);
}

export async function waiveInvoice(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const id = Number(formData.get("invoice_id"));
  await run("UPDATE fee_invoices SET status = 'waived' WHERE id = ?", [id]);
  await audit(me.email, "invoice.waive", "fee_invoice", id, "");
  revalidatePath("/admin/money");
}

export async function issueCertificate(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const enrollmentId = Number(formData.get("enrollment_id"));
  const row = await getRow(
    `SELECT e.*, u.name, u.id AS uid, p.title AS program_title FROM enrollments e
       JOIN users u ON u.id = e.user_id JOIN programs p ON p.key = e.program_key
      WHERE e.id = ?`, [enrollmentId]);
  if (!row) return;
  const certId = await nextRef("WDS", "certificates", "cert_id").then(r => r.replace("WDS-", "WDS-"));
  const issuedOn = new Date().toISOString().slice(0, 10);
  const sig = signCertificate(certId, s(row.name), s(row.program_title), issuedOn);
  await run(
    `INSERT INTO certificates (cert_id, student_name, program_title, user_id, enrollment_id, signed_by, hmac_signature, issued_on, status)
     VALUES (?, ?, ?, ?, ?, 'Sir Ozair Sharif', ?, ?, 'active')`,
    [certId, s(row.name), s(row.program_title) + (s(row.program_key) === "diploma" ? " + 3-Month Live Agency Internship" : ""), n(row.uid), enrollmentId, sig, issuedOn]
  );
  await audit(me.email, "certificate.issue", "certificate", certId, `student ${s(row.name)}`);
  revalidatePath(`/admin/students/${n(row.uid)}`);
  revalidatePath("/admin/students");
}

/* ---------------- orientation ---------------- */

export async function createOrientationSession(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const date = dateStr(formData.get("date"), "date");
  const time = str(formData.get("time"), "time", 12);
  const mode = String(formData.get("mode")) === "on_campus" ? "on_campus" : "online";
  const capacity = money(formData.get("capacity"), "capacity", 1, 10000);
  const meetingUrl = optStr(formData.get("meeting_url"), "meeting_url", 300);
  const groupUrl = optStr(formData.get("whatsapp_group_url"), "whatsapp_group_url", 300);
  await run(
    "INSERT INTO orientation_sessions (date, time, mode, capacity, meeting_url, whatsapp_group_url, status) VALUES (?, ?, ?, ?, ?, ?, 'open')",
    [date, time, mode, capacity, meetingUrl, groupUrl]
  );
  await audit(me.email, "orientation.create", "orientation_session", date, `${time} ${mode} cap ${capacity}`);
  revalidatePath("/admin/today");
  revalidatePath("/orientation");
}

export async function toggleAttendance(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = Number(formData.get("id"));
  const r = await getRow("SELECT attended FROM registrations WHERE id = ?", [id]);
  if (!r) return;
  await run("UPDATE registrations SET attended = ? WHERE id = ?", [n(r.attended) ? 0 : 1, id]);
  revalidatePath("/admin/today");
}

/* ---------------- publish ---------------- */

export async function createAnnouncement(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const title = str(formData.get("title"), "title", 160);
  const body = str(formData.get("body"), "body", 4000);
  const audience = ["students", "batch", "all"].includes(String(formData.get("audience"))) ? String(formData.get("audience")) : "students";
  await run("INSERT INTO announcements (audience, title, body, created_by, created_at) VALUES (?, ?, ?, ?, ?)", [audience, title, body, me.email, Date.now()]);
  await audit(me.email, "announcement.create", "announcement", title, audience);
  revalidatePath("/admin/publish");
  revalidatePath("/portal/announcements");
}

export async function upsertProgram(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const id = Number(formData.get("id") || 0);
  const key = str(formData.get("key"), "key", 40).toLowerCase();
  const title = str(formData.get("title"), "title", 160);
  const descr = optStr(formData.get("descr"), "descr", 1000) || "";
  const lessons = optStr(formData.get("lessons"), "lessons", 40) || "10 Lessons";
  const fee = optStr(formData.get("fee"), "fee", 40) || "PKR 0";
  const originalFee = optStr(formData.get("original_fee"), "original_fee", 40);
  const weeks = optStr(formData.get("weeks"), "weeks", 40) || "4 Weeks";
  const cat = ["standalone", "diploma", "b2b"].includes(String(formData.get("cat"))) ? String(formData.get("cat")) : "standalone";
  const published = formData.get("published") ? 1 : 0;
  const sortOrder = Number(formData.get("sort_order") || 99);
  const slug = str(formData.get("slug"), "slug", 120).toLowerCase();
  const modules = optStr(formData.get("modules"), "modules", 4000) || "[]";
  if (id) {
    await run("UPDATE programs SET key=?, slug=?, title=?, descr=?, lessons=?, fee=?, original_fee=?, weeks=?, cat=?, modules=?, published=?, sort_order=? WHERE id=?",
      [key, slug, title, descr, lessons, fee, originalFee, weeks, cat, modules, published, sortOrder, id]);
  } else {
    await run("INSERT INTO programs (key, slug, title, descr, lessons, fee, original_fee, weeks, cat, included_in_diploma, diploma_month, modules, published, sort_order, updated_at) VALUES (?,?,?,?,?,?,?,?,?,1,0,?,?,?,?)",
      [key, slug, title, descr, lessons, fee, originalFee, weeks, cat, modules, published, sortOrder, Date.now()]);
  }
  await audit(me.email, "program.upsert", "program", key, title);
  revalidatePath("/admin/publish");
  revalidatePath("/courses");
}

export async function upsertCaseStudy(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const clientName = str(formData.get("client_name"), "client_name", 120);
  const industry = str(formData.get("industry"), "industry", 60);
  const country = str(formData.get("country"), "country", 60);
  const services = (optStr(formData.get("services"), "services", 300) || "").split(",").map(x => x.trim()).filter(Boolean);
  const tiles = [0, 1, 2].map(i => ({
    label: optStr(formData.get(`label${i}`), `label${i}`, 60),
    before: optStr(formData.get(`before${i}`), `before${i}`, 40),
    after: optStr(formData.get(`after${i}`), `after${i}`, 40),
  })).filter(t => t.label && t.before && t.after);
  await run(
    "INSERT INTO case_studies (client_name, industry, country, services, metric_tiles, assets, featured, published) VALUES (?, ?, ?, ?, ?, '[]', ?, 1)",
    [clientName, industry, country, JSON.stringify(services), JSON.stringify(tiles), formData.get("featured") ? 1 : 0]
  );
  await audit(me.email, "case_study.create", "case_study", clientName, industry);
  revalidatePath("/admin/publish");
  revalidatePath("/agency");
}

export async function togglePostPublished(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = Number(formData.get("id"));
  const p = await getRow("SELECT published FROM posts WHERE id = ?", [id]);
  if (!p) return;
  await run("UPDATE posts SET published = ? WHERE id = ?", [n(p.published) ? 0 : 1, id]);
  revalidatePath("/admin/publish");
}

/* ---------------- agency clients ---------------- */

export async function createClientReport(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const clientId = Number(formData.get("client_id"));
  const month = str(formData.get("month"), "month", 20);
  const kpis = {
    impressions: optStr(formData.get("impressions"), "impressions", 40) || "—",
    clicks: optStr(formData.get("clicks"), "clicks", 40) || "—",
    rankings: optStr(formData.get("rankings"), "rankings", 200) || "—",
    ai_citations: optStr(formData.get("ai_citations"), "ai_citations", 200) || "—",
  };
  const workItems = (optStr(formData.get("work_items"), "work_items", 3000) || "").split("\n").map(x => x.trim()).filter(Boolean);
  await run(
    "INSERT INTO client_reports (client_id, month, kpis, work_items, narrative, next_plan, published_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [clientId, month, JSON.stringify(kpis), JSON.stringify(workItems), optStr(formData.get("narrative"), "narrative", 4000), optStr(formData.get("next_plan"), "next_plan", 4000), Date.now()]
  );
  await audit(me.email, "report.publish", "client_report", clientId, month);
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/client");
}

export async function postClientMessage(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const clientId = Number(formData.get("client_id"));
  const body = str(formData.get("body"), "body", 3000);
  await run("INSERT INTO messages (scope, client_id, author, body, created_at) VALUES ('client', ?, 'staff', ?, ?)", [clientId, body, Date.now()]);
  await audit(me.email, "message.send", "message", clientId, "");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/client/messages");
}

export async function createClientInvoice(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const clientId = Number(formData.get("client_id"));
  const amount = money(formData.get("amount"), "amount", 1, 1_000_000);
  const currency = String(formData.get("currency")) === "PKR" ? "PKR" : "USD";
  const period = str(formData.get("period"), "period", 20);
  const ref = await nextRef("INV", "client_invoices", "ref");
  await run(
    "INSERT INTO client_invoices (ref, client_id, amount, currency, period, status, due_date, created_at) VALUES (?, ?, ?, ?, ?, 'due', ?, ?)",
    [ref, clientId, amount, currency, period, new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), Date.now()]
  );
  await audit(me.email, "client_invoice.create", "client_invoice", ref, `${amount} ${currency} ${period}`);
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/client/invoices");
}

export async function markClientInvoicePaid(formData: FormData): Promise<void> {
  const me = await requireRole("admin");
  const id = Number(formData.get("invoice_id"));
  await run("UPDATE client_invoices SET status = 'paid', paid_at = ? WHERE id = ?", [Date.now(), id]);
  await audit(me.email, "client_invoice.paid", "client_invoice", id, "");
  revalidatePath("/admin/clients");
  revalidatePath("/client/invoices");
}
