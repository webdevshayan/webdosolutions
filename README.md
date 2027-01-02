# Webdo Solutions — webdosolutions.net

The Webdo Solutions site as a **Next.js (App Router) full-stack product**: the marketing
site for the AI Digital Marketing Institute (Lahore) and the SEO/AEO/GEO agency, plus the
operating system behind it — leads pipeline, orientation booking with capacity + WhatsApp
group delivery, enrollments → monthly fee invoices → payments → receipts, agency proposal
builder with client e-approval, a client portal (reports / invoices / messages), and a
student portal (courses / fees / certificates / announcements). 6-screen minimal admin.

## Stack

- Next.js 15 App Router + React 19, TypeScript, Tailwind CSS v4
- DB: `@libsql/client` — works unchanged against a local SQLite file and remote Turso
- Auth: scrypt password hashing, HMAC-signed httpOnly session cookies, optional TOTP 2FA for admin
- No paid APIs: WhatsApp touchpoints are `wa.me` deep links; calendar invites are generated `.ics` files

## Run locally

```bash
npm install
npm run db:seed     # creates/migrates + seeds DATABASE_URL (default file:local.db)
npm run dev         # http://localhost:3000
```

Demo accounts (from seed):
- Admin: `admin@webdosolutions.pk` / `admin1234` (override with `ADMIN_EMAIL`/`ADMIN_PASSWORD` before seeding)
- Student: `demo@webdosolutions.pk` / `demo1234`
- Client: `melissa@lopezlaw.example` / `demo1234`

## Environment

Copy `.env.example` to `.env` and fill it in. **Never commit real secrets** — `.env*` is
gitignored. For production:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | `libsql://…` Turso URL (or `file:` path in dev) |
| `DATABASE_AUTH_TOKEN` | Turso auth token |
| `SESSION_SECRET` | HMAC key for session cookies — set a long random string |
| `CERT_SECRET` | HMAC key for certificate verification — set a long random string |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded into `users` by `npm run db:seed` |
| `ADMIN_TOTP_SECRET` | Base32 TOTP secret; when set, admin login requires a 2FA code |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata/sitemap |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | wa.me target for CTAs |

## Deployment (Vercel)

The repo has no deploy workflow by design. To deploy: import the repo into the existing
Vercel project (framework auto-detects Next.js), set the env vars above in the project
settings, run `npm run db:seed` once against the Turso URL, then deploy.

## Security posture

- All admin/portal routes and server actions re-check the session server-side; unauthenticated
  requests are redirected to login
- All queries parameterized via `@libsql/client` bound args; inputs validated in `src/lib/validate.ts`
- Certificates are HMAC-signed (`/verify-certificate`, `GET /api/verify`) and tamper-evident
- `audit_logs` records admin logins, lead edits, enrollments, payments, certificate issuance
- No public settings/debug endpoints; `/up` is the only health check

## Author

Shayan Ali (webdevshayan@gmail.com)

## Live

https://webdosolutions.vercel.app

## Behind the code

This project is built AI-assisted, and the git history shows it: some commits were written by coding agents working from a task plan, and the issue tracker mixes agent-opened plan items with human review findings. What stays human: the direction, the tradeoffs, and the sign-off on what ships.

## License

MIT
