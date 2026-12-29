import { requireRole } from "@/lib/auth";
import { adminLogout } from "@/app/actions/admin";
import { ThemeToggle } from "@/components/site";

export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Inbox"],
  ["/admin/today", "Today"],
  ["/admin/students", "Students"],
  ["/admin/money", "Money"],
  ["/admin/clients", "Clients"],
  ["/admin/publish", "Publish"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="max-w-[1200px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <span className="display text-[17px]">Webdo Admin</span>
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(([href, label]) => (
              <a key={href} href={href} className="px-3 py-1.5 rounded-full text-[13.5px] font-medium hover:bg-[var(--surface-2)]">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={adminLogout}><button className="pill !py-1.5 !px-3 text-[13px]">Sign out</button></form>
          </div>
        </div>
        <div className="md:hidden flex gap-1 overflow-x-auto px-4 pb-2">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className="chip shrink-0">{label}</a>
          ))}
        </div>
      </header>
      <main className="flex-1 max-w-[1200px] mx-auto w-full px-4 py-8">{children}</main>
    </div>
  );
}
