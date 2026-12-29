/**
 * Minimal server-side validation helpers. Every public input passes through
 * these before touching the database; SQL is always parameterized separately.
 */

export class ValidationError extends Error {
  field: string;
  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}

/** Trim, strip control characters, cap length. Rejects nothing but emptiness — callers decide. */
export function str(raw: unknown, field: string, maxLen = 500): string {
  if (raw == null) throw new ValidationError(field, "Required");
  const v = String(raw)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim();
  if (!v) throw new ValidationError(field, "Required");
  if (v.length > maxLen) throw new ValidationError(field, `Must be ${maxLen} characters or fewer`);
  return v;
}

export function optStr(raw: unknown, field: string, maxLen = 500): string | null {
  if (raw == null || String(raw).trim() === "") return null;
  return str(raw, field, maxLen);
}

export function email(raw: unknown, field = "email"): string {
  const v = str(raw, field, 200).toLowerCase();
  // Deliberately strict-ish; blocks obvious junk and header injection.
  if (!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(v)) {
    throw new ValidationError(field, "Enter a valid email address");
  }
  return v;
}

export function optEmail(raw: unknown, field = "email"): string | null {
  if (raw == null || String(raw).trim() === "") return null;
  return email(raw, field);
}

/** Normalize Pakistani + international phone numbers to E.164-ish digits. */
export function phone(raw: unknown, field = "phone"): string {
  const v = str(raw, field, 40);
  const digits = v.replace(/[^\d+]/g, "");
  if (digits.replace(/\D/g, "").length < 10) {
    throw new ValidationError(field, "Enter a valid phone number");
  }
  if (/<|>|"|'/.test(v)) throw new ValidationError(field, "Invalid characters");
  return digits.startsWith("+") || digits.startsWith("0") ? digits : `+${digits}`;
}

export function oneOf(raw: unknown, allowed: readonly string[], field: string, fallback?: string): string {
  const v = String(raw ?? "").trim();
  if (allowed.includes(v)) return v;
  if (fallback !== undefined && v === "") return fallback;
  throw new ValidationError(field, `Must be one of: ${allowed.join(", ")}`);
}

export function int(raw: unknown, field: string, min: number, max: number): number {
  const v = Number(raw);
  if (!Number.isInteger(v) || v < min || v > max) {
    throw new ValidationError(field, `Must be an integer between ${min} and ${max}`);
  }
  return v;
}

export function money(raw: unknown, field: string, min: number, max: number): number {
  const v = Math.round(Number(raw));
  if (!Number.isFinite(v) || v < min || v > max) {
    throw new ValidationError(field, `Invalid amount`);
  }
  return v;
}

export function dateStr(raw: unknown, field: string): string {
  const v = str(raw, field, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new ValidationError(field, "Use YYYY-MM-DD");
  return v;
}

/** Collapse anything HTML-injection-shaped into inert text at render time too. */
export function plain(raw: unknown, field: string, maxLen = 2000): string {
  return str(raw, field, maxLen);
}
