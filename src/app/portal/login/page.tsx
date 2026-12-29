import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { portalLogin } from "@/app/actions/portal";
import { LoginForm } from "@/components/login";

export const dynamic = "force-dynamic";
export const metadata = { title: "Student portal sign in", robots: { index: false } };

export default async function PortalLoginPage() {
  const me = await getSession();
  if (me?.role === "student") redirect("/portal");
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-4" style={{ background: "var(--surface-2)" }}>
      <span className="mono-label">STUDENT PORTAL · COURSES · FEES · CERTIFICATES</span>
      <LoginForm action={portalLogin} title="Student sign in" hint="Use the email you enrolled with. Demo: demo@webdosolutions.pk / demo1234" />
    </div>
  );
}
