# Webdo Solutions — webdosolutions.net

The Webdo Solutions marketing site (AI Digital Marketing Institute & live agency, Lahore) as a
**Laravel Rust** application — [laravel.com/rust](https://laravel.com/rust), the `laravel-rust` crate
(0.5, Axum/Tokio + minijinja) — deployed to Vercel through the Rust runtime's `api/index.rs`
serverless function.

## Pages

| Route | Design source (Stitch redesign) |
| --- | --- |
| `/` | `homepage_desktop.html` — 1280px flagship |
| `/` (phones, by user-agent) | `homepage_mobile.html` — 390px flagship |
| `/courses` | `all_courses_b2b_track_desktop.html` |
| `/ai-diploma` | `4_month_ai_diploma_desktop.html` |
| `/about` | `about_campus_verification_desktop.html` |
| `/orientation` | `free_orientation_funnel_mobile.html` |

The server paints the right homepage before any JavaScript runs: phones (user-agent sniffing)
get the mobile flagship, everything else the desktop one. No client redirect, no layout flash.

## Content model (Oxleaf convention)

Content types are defined in Rust — [`src/content.rs`](src/content.rs) — following the Oxleaf CMS
model ([laravel-news.com/oxleaf-laravel-rust-cms](https://laravel-news.com/oxleaf-laravel-rust-cms)):
programs, campus/trust facts, and the page registry are the single source of truth. The sitemap,
llms.txt, and JSON-LD all derive from those declarations, and the same types can later be attached
to a real Oxleaf admin (requires a persistent PostgreSQL/SQLite host — the serverless runtime has
none).

## SEO / AEO

- Canonical + Open Graph + Twitter cards + JSON-LD (`WebSite`, `EducationalOrganization`,
  `Course`, `BreadcrumbList`) on every page
- `robots.txt`, `sitemap.xml` (generated from the content registry), `llms.txt` for AI answer engines
- Branded OG image at `/og-image.png` (1200×630)

## Structure

```
api/index.rs            Vercel Rust runtime adapter (boots the app once, hands it every request)
src/app.rs              Application configuration (views namespace, routes, trusted hosts)
src/routes/web.rs       GET routes: pages, embedded public files, /up health check
src/http/handlers/      pages (UA-aware home), assets (allowlisted embedded files), health
src/content.rs          Oxleaf-style content types: programs, trust facts, page registry
resources/views/pages/  The six Stitch-designed views (minijinja, embedded via laravel::embed!)
public/                 favicon, logo, OG image (embedded at build time)
tests/pages.rs          Rendering, UA routing, allowlist, sitemap, and SEO meta tests
```

## Local development

```bash
cargo run            # http://localhost:8000 (PORT overrides)
cargo test           # 21 tests: rendering, UA routing, SEO meta, allowlist
cargo fmt --check && cargo clippy --all-targets -- -D warnings
```

## Deploy

Every push to `main` runs CI (fmt, clippy, tests) and the deploy workflow
(`cargo zigbuild` cross-compile → `vercel build` → `vercel deploy --prebuilt --prod`).
Credentials live in repo Settings > Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
— never echoed, never printed, referenced only through `${{ secrets.* }}`.

Production: https://webdosolutions.vercel.app
