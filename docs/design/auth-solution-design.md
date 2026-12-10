# Solution Design: Account sign-up / sign-in (v1)

> **Draft location.** Solution designs live in Confluence (template `docs/templates/10-solution-design.md`). Confluence is not enabled on the Atlassian site yet, so this draft is kept in the repo. When Confluence is available, publish this page there and replace this file with a link.

| Field | Value |
|---|---|
| Status | Draft |
| Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (v0.2) |
| Stories | KOR-4, KOR-5, KOR-6, KOR-7, KOR-8, KOR-10, KOR-11, KOR-12 |
| Related ADRs | ADR-001 Migration source of truth (to be written in KOR-4) |
| Author | Claude (main session) |
| Last updated | 2026-12-10 |

## 1. Summary
Authentication uses **Supabase Auth** with **cookie-based sessions** through `@supabase/ssr`, so the session is readable in Server Components, Server Functions, Route Handlers and `proxy.ts`. Two methods ship in v1: **email + password** (with email verification and password reset) and **Google OAuth** (PKCE). A `public.profiles` row is created by a database trigger on `auth.users` insert and protected by Row Level Security. Route protection is layered: `proxy.ts` refreshes the session and does an *optimistic* redirect for protected paths, and a server-side **Data Access Layer** (`verifySession()`) re-checks the user on every protected page and Server Function, following the Next.js authentication guide.

## 2. Context and constraints
- **Driving requirements:** FR-01..FR-19 in the PRD; NFRs for security (no secrets in the client, RLS, rate limits, no account enumeration, no open redirects), accessibility and performance.
- **Constraints:** near-zero cost (Supabase free tier, no SMS, Resend free tier later); Next.js 16 App Router (`proxy.ts` replaces `middleware.ts`, `cookies()` is async); Vercel hosting; E2E tests must not touch real Google or production data.
- **Assumptions:** one Supabase project per environment (local via CLI/Docker, staging, production); learners use modern browsers with cookies enabled.

## 3. Architecture overview

```mermaid
flowchart LR
  B[Browser] -->|every request| P[proxy.ts<br/>refresh session cookie<br/>optimistic redirect]
  P --> RSC[Server Components<br/>pages + DAL verifySession]
  B -->|form submit| SF[Server Functions<br/>sign-up / sign-in / sign-out /<br/>reset / update profile]
  B -->|email link / OAuth return| RH[Route Handlers<br/>/auth/confirm, /auth/callback]
  RSC --> SA[(Supabase Auth)]
  SF --> SA
  RH --> SA
  RSC --> DB[(Postgres<br/>public.profiles + RLS)]
  SF --> DB
  SA -->|on insert auth.users<br/>trigger| DB
  SA -->|emails| M[Mailpit local /<br/>Resend staging+prod]
  SA <-->|OAuth| G[Google]
```

## 4. Components
| Component | Responsibility | Location |
|---|---|---|
| Supabase server client | `createServerClient` bound to `cookies()`; used in RSC, Server Functions, Route Handlers | `src/lib/supabase/server.ts` |
| Supabase browser client | `createBrowserClient`; only where client-side auth state is needed (sign-out in other tab, Google button) | `src/lib/supabase/client.ts` |
| Proxy session helper | `updateSession(request)`: refreshes tokens, copies cookies onto the response, returns the user claims | `src/lib/supabase/proxy.ts` |
| Proxy | Calls `updateSession`; redirects signed-out users away from protected paths and signed-in users away from auth pages | `src/proxy.ts` |
| Data Access Layer | `verifySession()` (cached per request with React `cache`) calls `supabase.auth.getUser()` and redirects to `/sign-in?next=…` when absent; `getProfile()` returns a DTO | `src/lib/auth/dal.ts` |
| Redirect guard | `safeNext(value)`: allow only same-origin relative paths, reject `//`, schemes, and auth routes | `src/lib/auth/safe-next.ts` |
| Validation | zod schemas for email, password, username, display name, level | `src/lib/auth/schemas.ts` |
| Server Functions | `signUp`, `signIn`, `signOut`, `requestPasswordReset`, `updatePassword`, `updateProfile` | `src/app/(auth)/actions.ts`, `src/app/profile/actions.ts` |
| Route Handlers | `/auth/confirm` verifies `token_hash` + `type` (signup, recovery); `/auth/callback` exchanges the OAuth `code` | `src/app/auth/confirm/route.ts`, `src/app/auth/callback/route.ts` |
| Pages | `/sign-up`, `/sign-in`, `/forgot-password`, `/reset-password`, `/profile`, `/privacy` | `src/app/(auth)/…`, `src/app/profile`, `src/app/privacy` |
| Feature helper | `isGoogleAuthAvailable()` hides the Google button on Vercel previews | `src/lib/auth/features.ts` |
| Database | `profiles` table, trigger, RLS policies | `supabase/migrations/*.sql` |

## 5. Key flows

### 5.1 Email sign-up and verification (KOR-5)
1. `/sign-up` form (email, password, consent) posts to the `signUp` Server Function.
2. Server validates with zod, then `supabase.auth.signUp({ email, password, options: { emailRedirectTo: SITE_URL + '/auth/confirm' } })`.
3. The response is the same neutral message whether or not the email exists (anti-enumeration; Supabase returns an obfuscated user for existing emails when confirmation is on).
4. Supabase inserts into `auth.users`; trigger creates the `profiles` row.
5. The email template links to `/auth/confirm?token_hash=…&type=signup&next=/`. The handler calls `verifyOtp({ token_hash, type })`, which sets the session cookie, then redirects to `safeNext(next)`.
6. Failure: invalid or expired token → redirect to `/sign-in?error=link_invalid` with a resend option.

### 5.2 Email sign-in and sign-out (KOR-6)
1. `signIn` Server Function → `signInWithPassword`. Errors are mapped to the PRD's Vietnamese messages; "invalid credentials" is one message for both wrong password and unknown email.
2. `email_not_confirmed` → message plus "resend verification" action.
3. On success, `redirect(safeNext(next) ?? '/')`.
4. `signOut` Server Function → `auth.signOut()` (local scope), redirect to `/`. Other tabs pick up the change through the browser client's `onAuthStateChange` and refresh.

### 5.3 Password reset (KOR-7)
1. `requestPasswordReset` → `resetPasswordForEmail(email, { redirectTo: SITE_URL + '/auth/confirm?next=/reset-password' })`. Same response for known and unknown emails.
2. The link hits `/auth/confirm` with `type=recovery`, which establishes a recovery session and redirects to `/reset-password`.
3. `/reset-password` requires a session (DAL); `updatePassword` → `auth.updateUser({ password })`, then `auth.signOut({ scope: 'others' })`. The learner stays signed in.
4. Note: access tokens already issued to other devices stay valid until expiry (default 1 h); the refresh fails afterwards. Tests use a short local JWT expiry or force a refresh.

### 5.4 Google sign-in (KOR-8)
1. The Google button (client component) calls `signInWithOAuth({ provider: 'google', options: { redirectTo: SITE_URL + '/auth/callback?next=…' } })` (PKCE).
2. Google → Supabase → `/auth/callback?code=…`. The handler calls `exchangeCodeForSession(code)` and redirects to `safeNext(next)`.
3. First login inserts `auth.users` → trigger creates the profile. Same verified email as an existing email account → Supabase links the identity to the same user.
4. Cancel or error → `/sign-in?error=oauth_failed`.
5. Hidden when `NEXT_PUBLIC_VERCEL_ENV === 'preview'`; Google is exercised on staging only.

### 5.5 Protected route and redirect back (KOR-10)
1. Signed-out request to `/profile?tab=x` → `proxy.ts` sees no user claims → redirect to `/sign-in?next=%2Fprofile%3Ftab%3Dx`.
2. After sign-in (either method) → `safeNext` → back to `/profile?tab=x`.
3. The page still calls `verifySession()`; the proxy check is only optimistic. Every Server Function that mutates data also calls `verifySession()` (proxy matchers can miss Server Function POSTs).

## 6. Data model

| Table | Column | Type | Notes |
|---|---|---|---|
| `public.profiles` | `id` | `uuid` PK | references `auth.users(id)` on delete cascade |
| | `username` | `citext` unique not null | `^[a-z0-9_]{3,20}$`; auto-generated `hoc_` + 8 random chars, retried on conflict |
| | `display_name` | `text` | 1–50 chars after trim; default from Google name or email local part |
| | `level` | `text` not null default `'beginner'` | check in (`beginner`, `topik1` … `topik6`) |
| | `created_at`, `updated_at` | `timestamptz` | `updated_at` maintained by trigger |

- **Trigger** `on_auth_user_created` → `public.handle_new_user()`: `security definer`, `set search_path = ''`, wrapped in an exception block so a profile failure is logged and never blocks sign-up (KOR-4 AC8); a missing profile is created lazily by `getProfile()`.

**RLS policies** (RLS enabled, no policy for anon)
| Table | Policy | Operation | Rule |
|---|---|---|---|
| profiles | Read own profile | SELECT | `auth.uid() = id` |
| profiles | Update own profile | UPDATE | `auth.uid() = id` (using + with check); `id` not updatable |
| profiles | — | INSERT / DELETE | no policy: only the trigger (security definer) inserts; deletes cascade from `auth.users` |

**Migrations:** SQL files in `supabase/migrations`, created with `supabase migration new` and applied with `supabase db reset` (local) and `supabase db push` (staging, production). SQL is needed anyway for triggers and RLS. Drizzle, if kept, only introspects the schema for typed queries (`drizzle-kit pull`) and never generates migrations. To be recorded as **ADR-001** in KOR-4.

## 7. API and interfaces
| Interface | Type | Input | Output | Errors |
|---|---|---|---|---|
| `signUp` | Server Function | email, password, consent | neutral confirmation state | validation, rate limit, network |
| `signIn` | Server Function | email, password, next | redirect | invalid credentials, unconfirmed email, rate limit |
| `signOut` | Server Function | — | redirect `/` | — |
| `requestPasswordReset` | Server Function | email | neutral confirmation | validation, rate limit |
| `updatePassword` | Server Function | password, confirm | redirect `/` | weak, mismatch, no recovery session |
| `updateProfile` | Server Function | username, display name, level | updated profile DTO | username taken (unique violation 23505), validation |
| `GET /auth/confirm` | Route Handler | token_hash, type, next | redirect | invalid/expired link |
| `GET /auth/callback` | Route Handler | code, next, error | redirect | OAuth error, invalid code |

## 8. Security
- **Sessions:** httpOnly cookies managed by `@supabase/ssr`; refreshed in `proxy.ts`. Server code trusts `getUser()` (validated with Supabase), never the raw cookie.
- **Authorization:** RLS on `profiles`; DAL check in every protected page and Server Function.
- **Secrets:** only `NEXT_PUBLIC_SUPABASE_URL` and the publishable (anon) key reach the browser. `SUPABASE_SERVICE_ROLE_KEY` is used only by local/CI test helpers and is never set on Vercel; the helper refuses to run when the URL is not localhost.
- **Abuse:** Supabase Auth rate limits (sign-up, sign-in, email sends); neutral messages for sign-up and reset; `safeNext` blocks open redirects; consent required at sign-up.
- **Passwords:** min 8 chars with a letter and a digit (zod + Supabase password policy configured to match).

## 9. Environments and configuration
| Setting | Local | Vercel preview | Staging | Production |
|---|---|---|---|---|
| Supabase | CLI + Docker (`supabase start`) | staging project | staging project | production project |
| Email delivery | Mailpit (`localhost:54324`) | Resend | Resend | Resend |
| Google sign-in | optional (own OAuth client in `config.toml` via env) | hidden | enabled | enabled |
| Site URL / redirect allowlist | `http://localhost:3000` | `https://*-<team>.vercel.app/**` | staging URL | production URL |
| E2E | full auth suite | smoke only (no writes to shared data) | manual + Google check | never writes data |

New environment variables (added to `.env.example`):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (local and CI tests only)
- `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` (read by `supabase/config.toml`; secrets on staging/production live in the Supabase dashboard)

## 10. Testing strategy
| Level | What is covered | Tooling | Mocked / real |
|---|---|---|---|
| Unit | zod schemas, `safeNext`, error-message mapping, `isGoogleAuthAvailable` | Vitest | pure functions |
| DB | RLS policies, trigger, constraints | SQL tests run against local Supabase (pgTAP via `supabase test db`) | real local Postgres |
| E2E `@smoke` | sign-up form renders, sign-in happy path, protected redirect | Playwright | real local Supabase |
| E2E `@system` | every AC in KOR-4..12: verification via Mailpit API, reset flow, profile edit, open-redirect cases | Playwright | real local Supabase; Google mocked |
| Google | button redirect URL asserted; signed-in Google state seeded with the admin API + `storageState` | Playwright | no real Google |
| Performance | Lighthouse on `/sign-in` | Lighthouse CI (localhost) | — |

**CI change (KOR-4):** the `smoke` and `system` jobs start local Supabase (`supabase start` with unused services excluded) before Playwright, and `supabase db reset` applies migrations. Test users are created per test with unique emails, so tests stay parallel-safe.

## 11. Alternatives considered
| Option | Why not chosen |
|---|---|
| Auth.js (NextAuth) + own user tables | More code to own (sessions, email flows); Supabase Auth is already in the stack and free |
| Stateless JWT sessions written by hand (Next.js guide) | Re-implements what Supabase Auth provides |
| Client-side only auth (`supabase-js` in the browser) | Server Components could not read the session; weaker security |
| Drizzle-generated migrations | Cannot express the `auth.users` trigger and RLS cleanly; two sources of truth |
| Username login | Needs a username→email lookup and leaves accounts without recovery (PRD non-goal) |

## 12. Risks and open questions
| Risk / question | Impact | Mitigation / owner |
|---|---|---|
| CI time grows when Supabase starts in E2E jobs | Slower PRs | Exclude unused services, cache Docker images; measure in KOR-4 |
| Other-device sessions survive a password reset until token expiry | Short exposure window | Accepted; documented in KOR-7 |
| Vercel preview redirect allowlist needs wildcard | Auth emails from previews may fail | Previews use staging; allowlist wildcard pattern |
| Privacy policy text not written | Blocks KOR-12 → KOR-5, KOR-8 | Product owner supplies or approves text |
| Resend sender domain not verified | Staging emails land in spam or fail | Verify domain when staging is set up |

## 13. Rollout
1. **KOR-4:** Supabase CLI init, `profiles` migration + trigger + RLS + DB tests, ADR-001, CI starts local Supabase.
2. **KOR-12:** `/privacy` page.
3. **KOR-5 → KOR-6 → KOR-10 → KOR-7:** email flows, proxy, DAL, reset.
4. **KOR-8:** Google (product owner creates the Google Cloud OAuth client; configure staging and production in the Supabase dashboard).
5. **KOR-11:** profile editing.
6. Before production: create the production Supabase project, set Site URL and redirect allowlist, configure Resend SMTP, run `supabase db push`.

## Change history
| Version | Date | Author | Changes |
|---|---|---|---|
| v0.1 | 2026-12-10 | Claude | Initial draft |
