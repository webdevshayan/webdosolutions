import { requireRole } from "@/lib/auth";
import { clientLogout } from "@/app/actions/client";
import { ThemeToggle } from "@/components/site";

export const dynamic = "force-dynamic";

const NAV = [["/client", "Reports"], ["/client/invoices", "Invoices"], ["/client/messages", "Messages & Files"]] as const;

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const me = await requireRole("client");
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="max-w-[1100px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <span className="display text-[17px]">Webdo Client Portal</span>
          <nav className="hidden sm:flex items-center gap-1">
            {NAV.map(([href, label]) => <a key={href} href={href} className="px-3 py-1.5 rounded-full text-[13.5px] font-medium hover:bg-[var(--surface-2)]">{label}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={clientLogout}><button className="pill !py-1.5 !px-3 text-[13px]">Sign out</button></form>
          </div>
        </div>
        <div className="sm:hidden flex gap-1 overflow-x-auto px-4 pb-2">{NAV.map(([href, label]) => <a key={href} href={href} className="chip shrink-0">{label}</a>)}</div>
      </header>
      <main className="flex-1 max-w-[1100px] mx-auto w-full px-4 py-8">
        <p className="mono-label mb-4">SIGNED IN AS {me.email.toUpperCase()} · ALL TIMES SHOWN IN YOUR LOCAL TIMEZONE</p>
        {children}
      </main>
    </div>
  );
}
