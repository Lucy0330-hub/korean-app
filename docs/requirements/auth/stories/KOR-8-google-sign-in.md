# KOR-8: [Learner] can sign in with Google

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-12, FR-13, FR-19) |
| Depends on | KOR-4, KOR-6, KOR-12 (privacy page linked from the consent notice) |

---

## User Story
**As a** learner with a Google account
**I want to** sign in or sign up with one click using Google
**So that** I can start learning without creating and remembering a password

## Context
- The same button works for new and returning users (Supabase creates the user on first login; the KOR-4 trigger creates the profile).
- Button label: "Đăng nhập với Google", shown on `/sign-in` and `/sign-up`.
- E2E tests never log in to real Google. They assert the redirect to the provider; the post-login state is simulated with a pre-created session.
- Account linking (decided): Supabase default automatic linking of identities with the same verified email, so Google and email + password become one account.
- Google sign-in is tested on staging only (decided). On Vercel preview deployments the Google button is hidden, because Google accepts only fixed redirect URIs and preview URLs are dynamic. Decision: hide, not disable, so previews never show a button that cannot work.
- Consent (decided): the sign-in and sign-up pages show a notice near the Google button: "Bằng việc tiếp tục với Google, bạn đồng ý với Điều khoản và Chính sách quyền riêng tư." with a link to `/privacy`.

## Acceptance Criteria

**AC1: Button redirects to Google**
- **Given** I am signed out and on `/sign-in`
- **When** I press "Đăng nhập với Google"
- **Then** the browser is redirected to the Google authorization URL (host `accounts.google.com`, with the Supabase callback as `redirect_uri`)

**AC2: First-time Google login creates account and profile**
- **Given** I complete Google consent and return to `/auth/callback` with a valid code, and no account exists for my Google email
- **When** the callback runs
- **Then** I am signed in and land on `next` or the default page
- **And** a profile exists with `display_name` from my Google name and a generated username

**AC3: Returning Google user**
- **Given** I already have an account created through Google
- **When** I sign in with Google again
- **Then** I am signed in to the same account and no second profile is created

**AC4: Cancelled consent (negative)**
- **Given** I am on the Google consent screen
- **When** I cancel or deny access
- **Then** I return to `/sign-in` and see "Không thể đăng nhập với Google. Vui lòng thử lại.", still signed out, and the form remains usable

**AC5: Callback error or invalid code (negative)**
- **Given** `/auth/callback` receives an invalid, expired or missing code, or an `error` parameter
- **When** the page loads
- **Then** I see the same Google error message on `/sign-in` and no session is created

**AC6: Existing email account with the same email (edge case)**
- **Given** an email account with a verified `linh@example.test` exists
- **When** I sign in with Google using the same email
- **Then** the Google identity is linked to the existing account and I enter that same account (one `auth.users` row, one profile, both identities listed)
- **And** I can still sign in with my email and password afterwards
- **And** an unverified email account is never silently taken over

**AC7: Provider unavailable / network error (edge case)**
- **Given** the network is down
- **When** I press the Google button
- **Then** I see "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại." and the button is enabled again

**AC8: Simulated signed-in state for tests**
- **Given** a test helper has created a user and written a valid session cookie on local Supabase
- **When** I open the app
- **Then** the app shows me as signed in (display name and "Đăng xuất") exactly as after a real login

**AC9: Consent notice before redirect**
- **Given** I am signed out and on `/sign-in` or `/sign-up`
- **When** I look at the Google button area
- **Then** I see "Bằng việc tiếp tục với Google, bạn đồng ý với Điều khoản và Chính sách quyền riêng tư." with a working link to `/privacy` shown before I press the button
- **And** pressing the button needs no extra checkbox, and the notice link opens `/privacy` without starting the OAuth redirect

**AC10: Hidden on Vercel preview deployments**
- **Given** the app runs on a Vercel preview deployment (`VERCEL_ENV=preview`)
- **When** I open `/sign-in` or `/sign-up`
- **Then** the Google button and the consent notice for Google are not rendered, and email sign-in works as normal
- **And** on local, staging and production the button is rendered

**AC11: Keyboard and accessibility**
- **Given** I use only the keyboard
- **When** I tab to the Google button and press Enter or Space
- **Then** the redirect starts; the button has a visible focus ring and an accessible name "Đăng nhập với Google"; the Google logo has empty `alt`

## Technical notes
- Related APIs: Supabase Auth `signInWithOAuth({ provider: 'google', options: { redirectTo } })`; callback handled by `/auth/callback` (shared with KOR-5). Tables: `auth.users`, `auth.identities`, `public.profiles`.
- Supabase config: `[auth.external.google]` enabled, `client_id = "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID)"`, `secret = "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET)"`; redirect allowlist per environment.
- New environment variables (update `.env.example`, no real values): `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=` (server and Supabase config only, never `NEXT_PUBLIC_`). For the test helper (local only): `SUPABASE_SERVICE_ROLE_KEY=` (never `NEXT_PUBLIC_`; helper refuses to run if the Supabase URL is not local or staging).
- Test helper: creates the user through the admin API, signs in to get a session, and sets the `@supabase/ssr` cookie in the Playwright context (`storageState`).
- Preview detection: use the `VERCEL_ENV` value (server side) to decide whether to render the Google button; a single helper `isGoogleAuthAvailable()` is the only place that checks it.
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-040 | Google button redirects to the Google authorization URL | E2E (assert redirect only, request not followed) | @smoke |
| TC-AUTH-041 | Pre-created session shows the signed-in state | E2E | @smoke |
| TC-AUTH-042 | Callback with error, invalid code or cancelled consent shows the message | E2E | @system |
| TC-AUTH-043 | First-time OAuth user gets a profile (simulated via admin-created user with Google identity metadata) | Integration | @system |
| TC-AUTH-044 | Consent notice with `/privacy` link is shown next to the Google button | E2E | @system |
| TC-AUTH-045 | Google button is hidden when the app runs as a Vercel preview (`VERCEL_ENV=preview`) and shown otherwise | Unit (visibility helper) + E2E | @system |
| TC-AUTH-046 | Verified email account and Google identity with the same email are linked into one account (simulated at the database/admin API level) | Integration | @system |

- [ ] Unit tests (Vitest): callback error-param mapper
- [ ] E2E tests (Playwright), tagged `@smoke` / `@system`
- [ ] Test cases in Qase/Confluence: TC-AUTH-040 to TC-AUTH-046
- [ ] Manual test case: real Google login on staging before release (not automated)
- [ ] Performance test (JMeter): not needed

## Definition of Ready (before pulling into a sprint)
- [ ] Clear Acceptance Criteria
- [ ] Story points estimated
- [ ] No blocking open questions
- [ ] Design available (for UI stories)
- [ ] Google Cloud OAuth client created for local and staging

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green (lint, unit, Playwright, JMeter smoke, Lighthouse)
- [ ] Every AC covered by an automated test or a manual test case
- [ ] Verified on the Preview URL or staging
- [ ] Related docs updated (`.env.example`, setup notes for the Google OAuth client)

**Story points:** ___
