# PRD: Account sign-up / sign-in

| Field | Value |
|---|---|
| Jira Epic | KOR-3 (Accounts & Learning Progress) |
| Author | ba-writer (agent) |
| Status | Draft |
| Version | v0.2 |
| Last updated | 2026-12-10 |

---

## 1. Background and problem

The app currently has no concept of a user. Learners cannot save anything, so every future feature that needs personal data (learning progress, review schedules, quiz history, AI conversation history) is blocked. Learners need a quick, low-friction way to create an account on a phone, and the project needs a secure identity layer that all later features can rely on.

Many Vietnamese learners already have a Google account, while others prefer a classic email and password. Version 1 therefore supports two sign-up and sign-in methods: **email + password** and **Google**. Phone number sign-in (SMS OTP) was considered and removed from v1 because SMS costs money per message (see non-goals).

This PRD covers identity only: sign up, sign in, sign out, email verification, password reset, a minimal `profiles` table, protected pages, and the consent and privacy policy needed to collect accounts. It does not cover learning progress itself (other stories under Epic KOR-3).

## 2. Goals and success metrics

v1 has no analytics tooling. Metrics that can be checked from code, CI or the Supabase dashboard are tracked now; funnel metrics are measured only after analytics is added (a later story will add PostHog; analytics is out of scope here).

| Goal | Metric | Target | How measured |
|---|---|---|---|
| Identity layer is secure | Tables with user data without RLS | 0 | Integration test and migration review (KOR-4) |
| Identity layer is secure | Secrets (service role key, Google client secret) in the client bundle | 0 | Code review and a build check for `NEXT_PUBLIC_` names |
| Auth does not slow the app | Sign-in and sign-up pages: Lighthouse Performance; LCP | >= 85; < 2.5 s (localhost) | Lighthouse CI |
| Auth is regression-safe | Auth `@smoke` suite in CI on every PR | 100% green, < 3 min | GitHub Actions |
| Accounts are being created | Number of registered users and confirmed emails | Tracked, no target | Counted manually from the Supabase dashboard |
| Learners can create an account easily | Sign-up completion rate (form started to first signed-in session) | Measured after analytics is added | Needs analytics (post-v1) |
| Sign-in is reliable | First-attempt sign-in success rate (excluding wrong credentials) | Measured after analytics is added | Needs analytics (post-v1) |
| Returning learners recover access | Password reset completion rate (request to new sign-in) | Measured after analytics is added | Needs analytics (post-v1) |

## 3. Target users

- **Primary persona, "Linh":** Vietnamese beginner (TOPIK 0 to 1), 22 years old, studies 15 minutes a day on an Android phone, already has a Google account and wants to start immediately without remembering another password.
- **Secondary persona, "Hùng":** Vietnamese working adult preparing for TOPIK 2 to 3, uses a laptop and phone, prefers email and password, and forgets passwords.
- **Internal persona, tester/developer:** needs deterministic accounts locally (Mailpit for emails) and a way to simulate a signed-in session without real Google.

## 4. Scope

**In scope**
- Sign up, sign in, sign out with two methods: email + password and Google.
- Email verification for email sign-ups (local Supabase delivers to Mailpit).
- Forgot password and reset password for email accounts.
- Terms and privacy consent at sign-up, and a simple public privacy policy page (Vietnamese) at `/privacy`.
- `profiles` table: unique username, display name, current Korean level; RLS enabled; created automatically on first sign-up (either method).
- Basic profile page to edit display name, username and level.
- Protected pages: signed-out users are redirected to sign-in and returned to the original page afterwards.
- Vietnamese UI for all auth screens and messages.

**Out of scope (non-goals)**
- Phone number sign-up / sign-in (SMS OTP). Reason: SMS costs money per message. May be revisited later.
- Username-based login (username is display-only; sign-in is by email).
- Other OAuth providers (Facebook, Apple, Zalo, etc.).
- 2FA / MFA.
- Account deletion and data export.
- Admin user management (no admin UI, no roles).
- A UI for manually linking or unlinking sign-in methods (automatic linking by Supabase still applies, see FR-12 notes).
- Changing email after sign-up.
- Avatar upload; social features; public profile pages.
- English or other UI languages.
- Product analytics and funnel metrics (a later story will add PostHog).
- A "remember me" checkbox (Supabase default session behavior is used).
- Google sign-in on Vercel preview deployments (tested on staging only).

## 5. Functional requirements

| ID | Description | Priority (MoSCoW) | Jira Story |
|---|---|---|---|
| FR-01 | A `profiles` table exists with `id` (FK to `auth.users`), `username` (unique), `display_name`, `level`, timestamps. | Must | KOR-4 |
| FR-02 | A profile row is created automatically (database trigger) the first time any user is created, by either method, with a generated unique username and default display name. Trigger failure must never block sign-up. | Must | KOR-4 |
| FR-03 | RLS on `profiles`: an authenticated user can select and update only their own row; no client insert or delete. | Must | KOR-4 |
| FR-04 | A learner can sign up with email + password. Sign-up collects only email, password and the consent checkbox (FR-13). Password rules are validated on the client and enforced by Supabase. | Must | KOR-5 |
| FR-05 | After email sign-up the learner must verify the email via a link before first sign-in; the page confirms that a mail was sent and offers "resend". | Must | KOR-5 |
| FR-06 | Clicking a valid verification link signs the learner in and lands them on the app; an invalid or expired link shows an error with a way to request a new one. Signing up with an already-registered email shows the same neutral confirmation as a new email, and the existing user receives a "you already have an account" email (anti-enumeration). | Must | KOR-5 |
| FR-07 | A learner can sign in with email + password. Sign-in by username is not supported. | Must | KOR-6 |
| FR-08 | A signed-in learner can sign out from any page; the session is cleared and protected pages are no longer accessible. | Must | KOR-6 |
| FR-09 | The session persists across page reloads and browser restarts until sign-out or expiry (Supabase default session, no "remember me" option). | Must | KOR-6 |
| FR-10 | A learner can request a password reset email by entering their email; the response is the same whether or not the email is registered. | Must | KOR-7 |
| FR-11 | A learner can set a new password through the emailed link; the same password rules apply; the link works once and expires. After a successful reset the learner is signed in automatically and all other sessions of that account are signed out. | Must | KOR-7 |
| FR-12 | A learner can sign in or sign up with Google through Supabase OAuth; the button "Đăng nhập với Google" redirects to the provider. Supabase default automatic identity linking applies: Google and email + password with the same verified email become one account. On Vercel preview deployments the Google button is hidden (see KOR-8). | Must | KOR-8 |
| FR-13 | Email sign-up requires ticking a terms and privacy consent checkbox that links to `/privacy`. Google sign-up shows a consent notice with the same link before the redirect to Google. | Must | KOR-5, KOR-8 |
| FR-14 | A public Vietnamese privacy policy page exists at `/privacy`, reachable without signing in. | Must | KOR-12 |
| FR-15 | Pages marked as protected redirect signed-out users to `/sign-in?next=<original path>`; after successful sign-in the learner is returned to that path. Without `next`, the default landing page is `/`. | Must | KOR-10 |
| FR-16 | The `next` parameter accepts only same-origin relative paths (open-redirect protection). | Must | KOR-10 |
| FR-17 | Signed-in users who open `/sign-in` or `/sign-up` are redirected to `next` if valid, otherwise to `/`. | Should | KOR-10 |
| FR-18 | A signed-in learner can view and edit display name, username and level on a profile page; username uniqueness and format are validated. | Must | KOR-11 |
| FR-19 | All auth screens and messages are in Vietnamese and show clear, specific error messages for the cases in section 7. | Must | all |

### Field rules (shared by all stories)

| Field | Rule |
|---|---|
| Email | Valid format, trimmed, case-insensitive. |
| Password | Minimum 8 characters, at least one letter and one digit. Configured in Supabase (`minimum_password_length`, `password_requirements`) and mirrored in client validation. Show/hide toggle on the input. |
| Username | 3 to 20 characters, lowercase letters, digits and underscore, unique (case-insensitive). Auto-generated at account creation in the format `hoc_` + 8 random alphanumerics; editable on the profile page. |
| Display name | 1 to 50 characters after trimming, any Unicode letters (Vietnamese diacritics and Hangul allowed). Default: name from Google, else the part of the email before `@`, else "Học viên". |
| Level | Stored code and Vietnamese UI label: `beginner` = "Mới bắt đầu", `topik1` = "TOPIK 1", `topik2` = "TOPIK 2", `topik3` = "TOPIK 3", `topik4` = "TOPIK 4", `topik5` = "TOPIK 5", `topik6` = "TOPIK 6". Default `beginner`. |
| Consent | Checkbox "Tôi đồng ý với Điều khoản và Chính sách quyền riêng tư" with a link to `/privacy`; required for email sign-up. |

## 6. Non-functional requirements

| Type | Requirement |
|---|---|
| Security: passwords | Passwords are never stored or logged by the app; handled only by Supabase Auth (bcrypt). Rules in "Field rules". Password fields use `autocomplete="new-password"` / `current-password`. |
| Security: brute force and rate limits | Rely on Supabase Auth rate limits (sign-in, sign-up, email send, password recovery) configured in `supabase/config.toml` and the hosted dashboard. The UI must handle HTTP 429 with a friendly message and must not retry automatically. No custom rate limiter in v1. |
| Security: account enumeration | Forgot-password always shows the same confirmation. Sign-in shows one generic "wrong email or password" message. Sign-up shows the same confirmation for new and already-registered emails. |
| Security: secrets | Only `NEXT_PUBLIC_SUPABASE_URL` and the anon/publishable key are exposed to the browser. The service role key and Google client secret are server-only, never prefixed `NEXT_PUBLIC_`, never committed, never used in client code. |
| Security: RLS | RLS enabled on `profiles` in the same migration that creates it. Policies as in FR-03. A test proves user A cannot read or update user B's row. |
| Security: trigger | Profile-creation function is `SECURITY DEFINER` with `search_path` fixed, so it cannot be hijacked. |
| Security: redirects | `next` parameter validated as a relative path starting with a single `/`. Supabase redirect URL allowlist lists only the known origins per environment. |
| Security: sessions | Cookie-based session via `@supabase/ssr`; server-side checks use `getUser()` (verified), not unverified session data. Supabase default session lifetime. |
| Privacy | Only data needed for the account is collected (email, password hash handled by Supabase, optional Google name, profile fields). The privacy policy page states what is collected and why. |
| Accessibility | All auth forms fully operable by keyboard; visible focus; every input has a `<label>` (including the consent checkbox); errors associated with inputs (`aria-describedby`) and announced (`role="alert"` or `aria-live`); not colour-only; submit buttons show a loading state and are disabled while pending; WCAG 2.1 AA contrast. |
| Frontend performance | Sign-in and sign-up pages: Lighthouse Performance >= 85, LCP < 2.5 s, no layout shift on error messages (reserved space). |
| API performance | p95 < 500 ms for app-side auth endpoints/route handlers (callback, sign-out) at 50 concurrent users, localhost only. Supabase Auth itself is not load tested (ground rule: never load test Supabase cloud). |
| Browsers | Latest Chrome, Safari, Firefox; 375 px mobile viewport. |
| Cost | Zero AI cost and zero SMS cost (no SMS in v1). Email uses Mailpit locally; staging and production use Resend free tier as the SMTP provider (details decided when staging is set up). |
| Localization | All strings in Vietnamese, kept in one message file so copy can be changed without touching components. |
| Observability | Auth failures are logged server-side without PII (no passwords, no tokens). |

## 7. Error states and Vietnamese copy

Copy below is the proposed starting text; final wording is subject to product-owner review.

| Situation | Where | Vietnamese message (example) | Behavior |
|---|---|---|---|
| Wrong email or password | Sign-in | "Email hoặc mật khẩu không đúng." | Same message for unknown email and wrong password. Password cleared and focused. |
| Email not verified | Sign-in | "Email của bạn chưa được xác nhận. Vui lòng kiểm tra hộp thư hoặc gửi lại email xác nhận." | Shows button "Gửi lại email xác nhận". |
| Sign-up confirmation (new or already-registered email) | Sign-up | "Chúng tôi đã gửi email xác nhận đến {email}. Vui lòng kiểm tra hộp thư (kể cả thư rác)." | Identical for both cases. An already-registered user instead receives an email saying they already have an account. |
| Consent not ticked | Sign-up | "Vui lòng đồng ý với Điều khoản và Chính sách quyền riêng tư để tiếp tục." | Inline; no request sent. |
| Invalid email format | Sign-up, sign-in, forgot | "Email không hợp lệ." | Inline, on blur and submit. |
| Weak password | Sign-up, reset | "Mật khẩu cần ít nhất 8 ký tự, gồm cả chữ và số." | Inline. |
| Passwords do not match | Reset | "Mật khẩu nhập lại không khớp." | Inline. |
| Reset or verification link invalid/expired | Callback pages | "Liên kết đã hết hạn hoặc không hợp lệ. Hãy yêu cầu liên kết mới." | Link/button to request a new one. |
| Forgot-password confirmation | Forgot | "Nếu email này đã đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu." | Same text for registered and unknown emails. |
| Too many attempts (HTTP 429) | Any | "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút." | No auto-retry. |
| Google failed or cancelled | Sign-in | "Không thể đăng nhập với Google. Vui lòng thử lại." | Returns to sign-in page, form still usable. |
| Session expired | Protected page | "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." | Redirect to sign-in with `next`. |
| Username taken | Profile | "Tên người dùng đã được sử dụng." | Inline. |
| Username invalid | Profile | "Tên người dùng gồm 3 đến 20 ký tự: chữ thường, số và dấu gạch dưới." | Inline. |
| Network error / Supabase unreachable | Any | "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại." | Form data kept; button re-enabled. |
| Unexpected error | Any | "Đã có lỗi xảy ra. Vui lòng thử lại sau." | Details only in server logs. |

## 8. User flow

**Email sign-up**
1. Learner opens `/sign-up`, enters email and password, ticks the consent checkbox, submits.
2. App shows the "check your email" confirmation with a resend option.
3. Learner opens the email (Mailpit locally), clicks the link.
4. App confirms the email and signs the learner in; lands on `/`. Profile row already exists.

**Email sign-in**
1. Learner opens `/sign-in` (or is redirected there from a protected page with `?next=`).
2. Enters email and password, submits.
3. Learner is taken to `next` if present, otherwise `/`.

**Google**
1. Learner sees the consent notice with a link to `/privacy` and clicks "Đăng nhập với Google".
2. Redirect to Google, consent, redirect back to `/auth/callback`.
3. First time: account and profile are created. Learner lands on `next` or `/`.

**Forgot password**
1. From sign-in, learner clicks "Quên mật khẩu?", enters email, sees the neutral confirmation.
2. Opens the emailed link, enters and confirms a new password.
3. App confirms success, signs the learner in, and signs out all other sessions.

**Protected page**
1. Signed-out learner opens `/profile`.
2. Redirected to `/sign-in?next=%2Fprofile`.
3. After signing in, returned to `/profile`.

## 9. Design

- Mockup link: none yet (to be provided before KOR-5 enters a sprint; Definition of Ready requires design for UI stories).
- UI notes:
  - Routes: `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/profile`, `/privacy`.
  - Mobile first. Google button above the email form, separated by "hoặc".
  - Navigation shows "Đăng nhập" when signed out, display name and "Đăng xuất" when signed in.
  - Labels (examples): "Email", "Mật khẩu", "Đăng nhập", "Đăng ký", "Quên mật khẩu?", "Đăng nhập với Google".

## 10. AI requirements

Not applicable. No AI is used by this feature, so no AI Prompt Spec is needed.

## 11. Dependencies and risks

| Risk / dependency | Impact | Mitigation |
|---|---|---|
| Google OAuth requires a Google Cloud project, consent screen and per-environment redirect URIs; preview URLs are dynamic | Blocks KOR-8 on previews | Google tested on staging only; Google button hidden on Vercel preview deployments (KOR-8) |
| Real email delivery on hosted environments (Supabase built-in SMTP is heavily rate limited) | Verification and reset mails delayed or dropped | Use Resend free tier as SMTP for staging and production; set up when staging is created; Mailpit locally |
| Resend free tier limits (daily/monthly quota, domain verification) | Mails stop if quota exceeded | Check quota when setting up staging; monitor; verify sender domain |
| Profile trigger bug blocks sign-up | Nobody can register | Trigger never raises (fallbacks, exception handler); integration test creating users by each method |
| Username collisions and race conditions | Unique violation on profile edit or on creation | Unique index on `lower(username)`; creation retries with a new random suffix; edit maps error 23505 to the "taken" message |
| E2E tests cannot use real Google | Gaps in coverage | Assert redirect to provider; simulate signed-in state with a pre-created session (helper creates a user via admin API on local Supabase only, writes the session cookie); manual real-Google check on staging |
| Playwright must not write to production | Data pollution | Tests run only against local or staging; helper refuses to run when the Supabase URL is not local/staging |
| Next.js in this repo differs from standard (see `AGENTS.md`) | Wrong assumptions about middleware/route conventions | Developers read `node_modules/next/dist/docs/` before implementing KOR-10 and the auth callback |
| Test-only session helper uses the service role key | Key leak | Local-only, in `.env.local`, never `NEXT_PUBLIC_`, never in CI secrets for production |
| Automatic identity linking (Google + email with the same email) | Possible account takeover if an unverified email were trusted | Rely on Supabase default linking, which links only verified emails; test it (KOR-8) |
| Privacy policy text is legal content | Wrong or missing wording | v1 is a simple page; product owner reviews the text; revisit before public launch |

## 12. Test plan

- Test Plan link: to be created from `docs/templates/03-test-plan.md` (suggested `docs/test-plans/auth.md`); TC IDs `TC-AUTH-NNN` are proposed in each story.
- Performance Test Plan link: no dedicated plan in v1 beyond a JMeter smoke on the app-side auth callback and sign-out endpoints (localhost). Lighthouse CI runs on `/sign-in` and `/sign-up`.

### Test strategy summary

| Level | What | Notes |
|---|---|---|
| Unit (Vitest) | Password/email/username validators; `next` redirect sanitizer; Vietnamese error mapping from Supabase error codes; level enum and labels; consent validation | Pure functions, no network |
| Database / integration | `profiles` migration: RLS (own row yes, other row no, anonymous no), unique username, trigger creates profile for email and Google users, trigger fallback on collision | Against local Supabase; SQL or Vitest with two real users |
| E2E `@smoke` (Playwright) | Email sign-up reaching the "check your email" screen; email sign-in and sign-out; protected page redirect and return; Google button redirects to the provider; `/privacy` loads | Fast, run on every PR |
| E2E `@system` (Playwright) | Full email verification via Mailpit API; forgot/reset password via Mailpit (including other sessions signed out); wrong password, unverified email, weak password, missing consent, expired link; already-registered email gets the neutral message and the "already have an account" mail; profile edit and username conflict; keyboard-only completion of each form; network failure simulated with route interception | Run on PR to main / nightly |
| Mocked / simulated | Google: never real login; pre-created session simulates post-login. Email: Mailpit locally. AI: not used. | Never log in to real Google |
| Not tested automatically | Real Google consent flow, real email deliverability (Resend) | Manual check on staging before release |
| Environment safety | Tests refuse to run against production Supabase | Guard in test setup |

Test data: deterministic users created per test with unique emails (`e2e+<uuid>@example.test`), cleaned up on local only.

## 13. Environments

| Aspect | Local | Vercel preview | Staging (Supabase staging) | Production |
|---|---|---|---|---|
| Supabase | Local stack (`supabase start`) | Staging project | Staging project | Production project |
| Email + password | On; confirmation on; mail goes to Mailpit | On; confirmation on; Resend SMTP | On; confirmation on; Resend SMTP | On; confirmation on; Resend SMTP |
| Google | On with a local OAuth client; E2E asserts redirect only | Not supported: button hidden | On with staging OAuth client; manual real-Google check | On with production OAuth client |
| Password reset | On; Mailpit | On; real email | On; real email | On; real email |
| Playwright | Runs here | Read-only smoke at most | Read-only smoke at most; no destructive data | Never writes or deletes |
| Rate limits | Relaxed in `config.toml` where needed | Supabase defaults | Supabase defaults | Supabase defaults |
| Site URL / redirect allowlist | `http://localhost:3000` | Not used for auth redirects | Staging domain | Production domain only |

## 14. Milestones

| Milestone | Target date |
|---|---|
| PRD approved | TBD |
| Dev complete | TBD |
| Testing complete | TBD |
| Release | TBD |

Suggested delivery order: KOR-4, KOR-12, KOR-5, KOR-6, KOR-10, KOR-7, KOR-8, KOR-11.

## 15. Story map

| Story | Title | FR | Depends on |
|---|---|---|---|
| KOR-4 | Profiles table with RLS and automatic creation | FR-01, 02, 03 | none |
| KOR-12 | Public privacy policy page (`/privacy`) | FR-14 | none |
| KOR-5 | Sign up with email, consent and verification | FR-04, 05, 06, 13 | KOR-4, KOR-12 |
| KOR-6 | Sign in and sign out with email | FR-07, 08, 09 | KOR-5 |
| KOR-7 | Reset a forgotten password | FR-10, 11 | KOR-5 |
| KOR-8 | Sign in with Google | FR-12, 13 | KOR-4, KOR-6, KOR-12 |
| KOR-10 | Protected pages with redirect back | FR-15, 16, 17 | KOR-6 |
| KOR-11 | Edit basic profile | FR-18 | KOR-4, KOR-10 |

The privacy page is its own small story (KOR-12) because both KOR-5 and KOR-8 link to it and it can ship independently. FR-19 (Vietnamese UI) applies to all stories.

## 16. Open questions

None open. New questions will be added here as they arise.

### Resolved decisions

| Was | Decision |
|---|---|
| Q1 Email already registered | Show the same neutral confirmation as for a new email (anti-enumeration); the existing user receives a "you already have an account" email. (FR-06, KOR-5) |
| Q2 Username at sign-up | Auto-generated at sign-up and editable on the profile page; sign-up collects only email, password and the consent checkbox. (FR-04, KOR-5, KOR-11) |
| Q3 Same email via different methods | Supabase default automatic identity linking for the same verified email; Google and email + password become one account. (FR-12, KOR-8) |
| Q4 Google on previews | Google sign-in is tested on staging only. On Vercel preview deployments the Google button is hidden. (KOR-8) |
| Q5 Levels | Stored as `beginner`, `topik1` to `topik6`; labels "Mới bắt đầu", "TOPIK 1" to "TOPIK 6". (KOR-4, KOR-11) |
| Q6 (phone numbers) | Withdrawn: phone auth removed from v1. |
| Q7 Email delivery | Resend free tier as SMTP for staging and production; details decided when staging is set up. |
| Q8 After password reset | Learner is signed in automatically and all other sessions are signed out. (FR-11, KOR-7) |
| Q9 Metrics | v1 metrics counted manually from the Supabase dashboard; funnel metrics measured after analytics (PostHog, later story) is added. (Section 2) |
| Q10 Default landing page | `/`. (FR-15) |
| Q12 Password rules | Minimum 8 characters, at least one letter and one digit. |
| Q13 Session | Supabase default session; no "remember me" checkbox. (FR-09) |
| Q14 Consent and privacy | Sign-up requires a terms/privacy consent checkbox; Google sign-up shows a consent notice before redirect; v1 includes a simple Vietnamese privacy policy at `/privacy`. (FR-13, FR-14, KOR-5, KOR-8, KOR-12) |

## Change history

| Version | Date | Author | Changes |
|---|---|---|---|
| v0.1 | 2026-12-10 | ba-writer (agent) | Initial draft |
| v0.2 | 2026-12-10 | ba-writer (agent) | Removed phone number sign-in (SMS OTP) from v1 and moved it to non-goals; deleted story KOR-9; resolved all open questions (anti-enumeration sign-up, auto-generated username, identity linking, Google on staging only, level labels, Resend SMTP, reset signs out other sessions, manual metrics, `/` landing page, password rules, default session, consent checkbox); added FR-13 (consent) and FR-14 (privacy page); added story KOR-12; renumbered FRs; rewrote the metrics table |
