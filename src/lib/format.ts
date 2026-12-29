export function pkr(n: number): string {
  return "PKR " + n.toLocaleString("en-PK");
}

export function usd(n: number): string {
  return "$" + n.toLocaleString("en-US");
}

export function money(amount: number, currency: string): string {
  return currency === "USD" ? usd(amount) : pkr(amount);
}

export function fmtDate(v: unknown): string {
  if (!v) return "—";
  const n = Number(v);
  const d = Number.isFinite(n) && String(v).length <= 13 && !/^\d{4}-/.test(String(v)) ? new Date(n) : new Date(String(v));
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function fmtDateTime(v: unknown, timeZone?: string): string {
  if (!v) return "—";
  const n = Number(v);
  const d = Number.isFinite(n) && String(v).length <= 13 && !/^\d{4}-/.test(String(v)) ? new Date(n) : new Date(String(v));
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...(timeZone ? { timeZone } : {}),
  });
}

/** wa.me deep link with prefilled text — no paid API involved. */
export function waLink(text: string, number?: string): string {
  const to = (number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923055245594").replace(/\D/g, "");
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

export function invoiceStatus(inv: { status: string; due_date: string | number }): "paid" | "waived" | "overdue" | "due" {
  if (inv.status === "paid" || inv.status === "waived") return inv.status as "paid" | "waived";
  const due = typeof inv.due_date === "string" ? new Date(inv.due_date + "T23:59:59").getTime() : Number(inv.due_date);
  return due < Date.now() ? "overdue" : "due";
}
