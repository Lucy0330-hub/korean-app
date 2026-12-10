# KOR-6: [Learner] can sign in with email and password and sign out

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-07, FR-08, FR-09, FR-19) |
| Depends on | KOR-5 |

---

## User Story
**As a** registered learner
**I want to** sign in with my email and password and sign out when I am done
**So that** I can continue my learning and keep my account safe on shared devices

## Context
- Route `/sign-in`. Sign-in is by email only; username is not accepted (non-goal).
- Wrong email and wrong password produce the same message (anti-enumeration).
- Redirect back to `next` is delivered in KOR-10; this story redirects to the default page (`/`).
- Navigation shows "Đăng nhập" when signed out, and the display name with "Đăng xuất" when signed in.

## Acceptance Criteria

**AC1: Successful sign-in**
- **Given** I have a verified account and am on `/sign-in`
- **When** I enter my email and correct password and press "Đăng nhập"
- **Then** I am signed in and land on the default page
- **And** the navigation shows my display name and "Đăng xuất"

**AC2: Wrong password (negative)**
- **Given** I am on `/sign-in`
- **When** I enter a registered email with a wrong password
- **Then** I see "Email hoặc mật khẩu không đúng.", the password field is cleared and focused, and I stay signed out

**AC3: Unknown email (negative)**
- **Given** no account exists for `nobody@example.test`
- **When** I try to sign in with it
- **Then** I see exactly the same message as AC2

**AC4: Unverified email (negative)**
- **Given** I signed up but have not clicked the verification link
- **When** I sign in with the correct password
- **Then** I see "Email của bạn chưa được xác nhận. Vui lòng kiểm tra hộp thư hoặc gửi lại email xác nhận." with a "Gửi lại email xác nhận" button
- **And** pressing the button sends a new email (same 60-second cooldown as KOR-5)

**AC5: Empty or invalid input (negative)**
- **Given** I am on `/sign-in`
- **When** I submit empty fields, or an email like `abc@`
- **Then** I see field-level messages ("Vui lòng nhập email.", "Vui lòng nhập mật khẩu.", "Email không hợp lệ.") and no request is sent

**AC6: Username is not accepted (negative)**
- **Given** my username is `linh_01`
- **When** I type `linh_01` in the email field
- **Then** I see "Email không hợp lệ." and cannot sign in with it

**AC7: Session persists**
- **Given** I am signed in
- **When** I reload the page or close and reopen the browser tab
- **Then** I am still signed in

**AC8: Sign out**
- **Given** I am signed in on any page
- **When** I press "Đăng xuất"
- **Then** the session is cleared, I land on `/sign-in` (or the home page, signed out), and the navigation shows "Đăng nhập"
- **And** pressing the browser Back button does not show protected content for my account

**AC9: Sign out in another tab (edge case)**
- **Given** I am signed in in two tabs
- **When** I sign out in tab 1 and then perform an action in tab 2 that needs the session
- **Then** tab 2 treats me as signed out (redirect to sign-in for protected pages) with no crash

**AC10: Network error and rate limiting (edge case)**
- **Given** the network is down, or Supabase returns 429 after repeated failures
- **When** I submit the form
- **Then** I see "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại." or "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút." respectively, and the form stays usable

**AC11: Keyboard and accessibility**
- **Given** I use only the keyboard
- **When** I fill the form and press Enter
- **Then** I sign in; labels, focus order, `aria-describedby` errors and a password show/hide toggle work; the browser can offer password-manager autofill (`autocomplete="email"`, `current-password`)

**AC12: Signed-in user opens sign-in page (edge case)**
- **Given** I am already signed in
- **When** I open `/sign-in`
- **Then** I am redirected to the default page

## Technical notes
- Related APIs / DB tables: Supabase Auth `signInWithPassword`, `signOut`; `auth.users`, `public.profiles` (display name for navigation). Server components verify the session with `getUser()`.
- Sign-out must clear cookies on the server side (route handler or server action) so the cookie is removed even if JavaScript fails.
- Supabase brute-force and rate limits come from `[auth.rate_limit]` in `supabase/config.toml`; do not build a custom limiter.
- New environment variables: none beyond KOR-5 (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`).
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-020 | Verified user signs in with email and password | E2E | @smoke |
| TC-AUTH-021 | Signed-in user signs out and loses access | E2E | @smoke |
| TC-AUTH-022 | Wrong password and unknown email show the same message | E2E | @system |
| TC-AUTH-023 | Unverified email shows message and resend works | E2E | @system |
| TC-AUTH-024 | Empty, invalid email and username-as-email are rejected | Unit + E2E | @system |
| TC-AUTH-025 | Session persists across reload; sign-out in one tab affects the other | E2E | @system |
| TC-AUTH-026 | Network error, 429, keyboard-only sign-in | E2E | @system |

- [ ] Unit tests (Vitest): form validators, error mapper (`invalid_credentials`, `email_not_confirmed`, 429)
- [ ] E2E tests (Playwright), tagged `@smoke` / `@system`
- [ ] Test cases in Qase/Confluence: TC-AUTH-020 to TC-AUTH-026
- [ ] Performance test (JMeter): sign-out route smoke on localhost

## Definition of Ready (before pulling into a sprint)
- [ ] Clear Acceptance Criteria
- [ ] Story points estimated
- [ ] No blocking open questions
- [ ] Design available (for UI stories)

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green (lint, unit, Playwright, JMeter smoke, Lighthouse)
- [ ] Every AC covered by an automated test or a manual test case
- [ ] Verified on the Preview URL
- [ ] Related docs updated

**Story points:** ___
