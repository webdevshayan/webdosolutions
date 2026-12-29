import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { clientLogin } from "@/app/actions/client";
import { LoginForm } from "@/components/login";

export const dynamic = "force-dynamic";
export const metadata = { title: "Client portal sign in", robots: { index: false } };

export default async function ClientLoginPage() {
  const me = await getSession();
  if (me?.role === "client") redirect("/client");
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-4" style={{ background: "var(--surface-2)" }}>
      <span className="mono-label">CLIENT PORTAL · REPORTS · INVOICES · MESSAGES</span>
      <LoginForm action={clientLogin} title="Client sign in" hint="Sign in with the email on your retainer. Demo: melissa@lopezlaw.example / demo1234" />
    </div>
  );
}
