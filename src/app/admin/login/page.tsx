import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { adminLogin } from "@/app/actions/admin";
import { LoginForm } from "@/components/login";
import { ThemeToggle } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in", robots: { index: false } };

export default async function AdminLoginPage() {
  const me = await getSession();
  if (me?.role === "admin") redirect("/admin");
  const totp = Boolean(process.env.ADMIN_TOTP_SECRET);
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4" style={{ background: "var(--surface-2)" }}>
      <div className="flex items-center gap-3">
        <span className="mono-label">STAFF ACCESS · 2FA {totp ? "ENABLED" : "PASSWORD-ONLY (SET ADMIN_TOTP_SECRET)"}</span>
        <ThemeToggle />
      </div>
      <LoginForm action={adminLogin} totp={totp} title="Admin sign in" hint="Env-seeded credentials. Every admin action is audit-logged." />
    </div>
  );
}
