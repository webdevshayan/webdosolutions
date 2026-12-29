import Link from "next/link";
import { SITE, NAV } from "@/lib/content";

export function ThemeInit() {
  const code = `(function(){try{var t=localStorage.getItem('webdo-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}if(t==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

export function ThemeToggle() {
  const code = `(function(){function t(){var d=document.documentElement.classList.toggle('dark');localStorage.setItem('webdo-theme',d?'dark':'light');}document.addEventListener('click',function(e){var b=e.target.closest('#theme-toggle');if(b){t();}});})();`;
  return (
    <>
      <button id="theme-toggle" className="theme-toggle" aria-label="Toggle light/dark theme" title="Toggle theme">
        <span aria-hidden>◐</span>
      </button>
      <script dangerouslySetInnerHTML={{ __html: code }} />
    </>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Webdo Solutions home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/webdo-logo.png" alt="" width={34} height={34} className="rounded-full" />
      <span className="display text-[19px]" style={{ color: light ? "#fff" : "var(--fg)" }}>
        Webdo<span style={{ color: light ? "var(--color-saffron)" : "var(--color-coral)" }}>.</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40" style={{ background: "color-mix(in srgb, var(--bg) 88%, transparent)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--border)" }}>
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="px-3.5 py-2 rounded-full text-[14.5px] font-medium hover:bg-[var(--surface-2)] transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href="/apply" className="pill-btn btn-primary hidden sm:inline-flex !py-2 !px-4 text-[14px]">Apply now</a>
          <details className="lg:hidden relative">
            <summary className="pill !py-2 !px-3.5 cursor-pointer list-none" aria-label="Open menu">☰</summary>
            <div className="absolute right-0 mt-2 w-56 card-float p-2 flex flex-col z-50">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="px-3 py-2.5 rounded-xl hover:bg-[var(--surface-2)] text-[15px]">
                  {item.label}
                </Link>
              ))}
              <hr className="my-1 border-[var(--border)]" />
              <Link href="/portal/login" className="px-3 py-2.5 rounded-xl hover:bg-[var(--surface-2)] text-[15px]">Student portal</Link>
              <Link href="/client/login" className="px-3 py-2.5 rounded-xl hover:bg-[var(--surface-2)] text-[15px]">Client portal</Link>
              <Link href="/apply" className="px-3 py-2.5 rounded-xl text-[15px] font-semibold text-[var(--color-coral)]">Apply now</Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)" }} className="mt-16">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 flex flex-col gap-3">
          <Logo />
          <p className="text-[14.5px] leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            AI Digital Marketing Institute &amp; SEO/AEO/GEO agency, Lahore. Training Pakistan&apos;s next marketers and running growth retainers for US, UK, CA &amp; UAE businesses.
          </p>
          <span className="mono-label">FBR REGISTERED · NTN {SITE.ntn}</span>
        </div>
        <div className="md:col-span-3 flex flex-col gap-2.5 text-[14.5px]">
          <span className="mono-label">Institute</span>
          <Link href="/courses" className="hover:underline">All courses</Link>
          <Link href="/ai-diploma" className="hover:underline">4-Month AI Diploma</Link>
          <Link href="/orientation" className="hover:underline">Free orientation</Link>
          <Link href="/apply" className="hover:underline">Apply for admission</Link>
          <Link href="/verify-certificate" className="hover:underline">Verify a certificate</Link>
        </div>
        <div className="md:col-span-2 flex flex-col gap-2.5 text-[14.5px]">
          <span className="mono-label">Agency</span>
          <Link href="/agency" className="hover:underline">SEO/AEO/GEO packages</Link>
          <Link href="/agency#audit" className="hover:underline">Free audit</Link>
          <Link href="/client/login" className="hover:underline">Client portal</Link>
        </div>
        <div className="md:col-span-2 flex flex-col gap-2.5 text-[14.5px]">
          <span className="mono-label">Contact</span>
          <a href={`https://wa.me/${SITE.whatsapp}`} className="hover:underline">WhatsApp</a>
          <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:underline">{SITE.phone}</a>
          <a href={`mailto:${SITE.email}`} className="hover:underline">{SITE.email}</a>
          <span style={{ color: "var(--fg-muted)" }}>{SITE.hours}</span>
          <Link href="/policies" className="hover:underline mt-1">Policies</Link>
        </div>
      </div>
      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 pb-8 flex flex-wrap items-center justify-between gap-3">
        <span className="mono-label">© {new Date().getFullYear()} WEBDO SOLUTIONS · LAHORE, PK</span>
        <div className="flex gap-4 text-[13.5px]">
          <Link href="/portal/login">Student portal</Link>
          <Link href="/admin/login" className="opacity-60">Admin</Link>
        </div>
      </div>
    </footer>
  );
}

export function JsonLd() {
  const org = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${SITE.url}/#institute`,
    name: SITE.name,
    url: `${SITE.url}/`,
    description:
      "AI digital marketing institute and live agency in Lahore. FBR-registered (NTN 3520141929089), 4.9★ across 120+ Google & video reviews, 100+ international agency projects.",
    telephone: "+923055245594",
    email: SITE.email,
    address: { "@type": "PostalAddress", streetAddress: "Harbanspura Road", addressLocality: "Lahore", addressCountry: "PK" },
    areaServed: ["Lahore", "Pakistan"],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([org]) }} />;
}

/** Marketing shell — header/footer for public pages. Portals render their own chrome. */
export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
