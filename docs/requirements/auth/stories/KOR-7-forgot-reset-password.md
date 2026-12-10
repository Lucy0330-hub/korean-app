# KOR-7: [Learner] can reset a forgotten password

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-10, FR-11, FR-19) |
| Depends on | KOR-5 |

---

## User Story
**As a** learner with an email account who forgot my password
**I want to** receive an email link and set a new password
**So that** I can get back into my account without contacting anyone

## Context
- Routes `/forgot-password` and `/reset-password`; link target goes through `/auth/callback`.
- Only email accounts. Google-only accounts have no password to reset (the neutral message is still shown).
- After reset, the learner is signed in automatically and all other sessions of the account are signed out (decided).
- Entry point: "Quên mật khẩu?" link on `/sign-in`.

## Acceptance Criteria

**AC1: Request a reset link**
- **Given** I have a verified account and am on `/forgot-password`
- **When** I enter my email and press "Gửi liên kết đặt lại mật khẩu"
- **Then** I see "Nếu email này đã đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu."
- **And** a reset email arrives in Mailpit

**AC2: Unknown email gives the same response (negative, security)**
- **Given** no account exists for `nobody@example.test`
- **When** I submit that email
- **Then** I see exactly the same message as AC1 and no email is sent

**AC3: Set a new password**
- **Given** I opened the reset link from the email
- **When** I enter a valid new password twice and press "Đặt mật khẩu mới"
- **Then** the password is changed, I see "Đã đổi mật khẩu thành công.", and I am signed in and sent to the default page
- **And** the old password no longer works
- **And** the new password works for a fresh sign-in

**AC3a: Other sessions are signed out**
- **Given** I am signed in to the same account in a second browser (session B) and I reset my password in session A
- **When** session B performs its next request that needs authentication (for example reloading `/profile`, or after its access token refresh)
- **Then** session B is treated as signed out and redirected to `/sign-in`
- **And** session A remains signed in

**AC4: Weak or mismatched password (negative)**
- **Given** I am on `/reset-password` with a valid link
- **When** I enter `abc` or two different passwords
- **Then** I see "Mật khẩu cần ít nhất 8 ký tự, gồm cả chữ và số." or "Mật khẩu nhập lại không khớp." and the password is not changed

**AC5: Expired, used or altered link (negative)**
- **Given** the reset link is expired, was already used, or was altered
- **When** I open it
- **Then** I see "Liên kết đã hết hạn hoặc không hợp lệ. Hãy yêu cầu liên kết mới." with a link to `/forgot-password`
- **And** the reset form is not shown

**AC6: Direct access without a link (negative)**
- **Given** I am signed out and have no recovery session
- **When** I open `/reset-password` directly
- **Then** I am sent to `/forgot-password` or see the invalid-link message; I cannot change any password

**AC7: Invalid or empty email (negative)**
- **Given** I am on `/forgot-password`
- **When** I submit an empty field or `abc@`
- **Then** I see "Vui lòng nhập email." or "Email không hợp lệ." and no request is sent

**AC8: Rate limit and network error (edge case)**
- **Given** I request resets repeatedly (Supabase returns 429), or the network is down
- **When** I submit
- **Then** I see "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút." or "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại."

**AC9: Keyboard and accessibility**
- **Given** I use only the keyboard
- **When** I complete both forms
- **Then** all fields have labels, errors are announced, and the new-password inputs use `autocomplete="new-password"`

## Technical notes
- Related APIs: Supabase Auth `resetPasswordForEmail(email, { redirectTo })`, then `updateUser({ password })` within the recovery session. `redirectTo` = `${NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password`; `next` must pass the KOR-10 sanitizer.
- Tables: `auth.users` only.
- After `updateUser({ password })`, call `signOut({ scope: 'others' })` so every other session is revoked while the current one stays. Note that existing access tokens stay valid until they expire (default up to 1 hour), so session B is guaranteed to be signed out once its token is refreshed; the test for AC3a must force a refresh or use a short JWT expiry locally.
- New environment variables: none beyond KOR-5. Reset email template text (Vietnamese) configured in `supabase/config.toml` `[auth.email.template.recovery]` with a template file under `supabase/templates/`.
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-030 | Request reset shows neutral message and sends mail to Mailpit | E2E | @smoke |
| TC-AUTH-031 | Full reset: link, new password, auto sign-in, sign in with new password, old fails | E2E | @system |
| TC-AUTH-036 | After reset, a second session of the same account is signed out; the current one stays | E2E | @system |
| TC-AUTH-032 | Unknown email gets the same message, no mail | E2E | @system |
| TC-AUTH-033 | Weak and mismatched passwords rejected | Unit + E2E | @system |
| TC-AUTH-034 | Expired or reused link and direct access to `/reset-password` | E2E | @system |
| TC-AUTH-035 | Rate limit, network error, keyboard-only flow | E2E | @system |

- [ ] Unit tests (Vitest): password validator, match check
- [ ] E2E tests (Playwright), tagged `@smoke` / `@system`
- [ ] Test cases in Qase/Confluence: TC-AUTH-030 to TC-AUTH-036
- [ ] Performance test (JMeter): not needed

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
