# KOR-11: [Learner] can edit my display name, username and Korean level

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-18, FR-19) |
| Depends on | KOR-4, KOR-10 |

---

## User Story
**As a** signed-in learner
**I want to** view and change my display name, username and current Korean level
**So that** the app greets me properly and can later tailor content to my level

## Context
- Route `/profile` (protected, shell created in KOR-10).
- Username is for display only; it cannot be used to sign in.
- Field rules: PRD section 5 "Field rules". Levels (decided): stored as `beginner`, `topik1` to `topik6`; UI labels "Mới bắt đầu", "TOPIK 1" to "TOPIK 6".
- Email is shown read-only; changing it is out of scope.

## Acceptance Criteria

**AC1: View profile**
- **Given** I am signed in
- **When** I open `/profile`
- **Then** I see my current display name, username and level in editable fields, and my email as read-only text

**AC2: Update successfully**
- **Given** I am on `/profile`
- **When** I change the display name to "Nguyễn Thị Linh", the username to `linh_01`, the level to "TOPIK 2" and press "Lưu thay đổi"
- **Then** I see "Đã lưu thay đổi."
- **And** after reloading the page the new values are shown
- **And** the navigation shows the new display name

**AC3: Username already taken (negative)**
- **Given** another learner already uses `linh_01` (any letter case)
- **When** I try to save the username `linh_01`
- **Then** I see "Tên người dùng đã được sử dụng." next to the field, nothing is saved, and my other edits remain in the form

**AC4: Username format (negative)**
- **Given** I am on `/profile`
- **When** I enter a username with 2 characters, 21 characters, capital letters, spaces, Vietnamese diacritics or symbols (for example `ab`, `Linh Nguyen`, `linh@01`)
- **Then** I see "Tên người dùng gồm 3 đến 20 ký tự: chữ thường, số và dấu gạch dưới." and nothing is saved
- **And** unchanged usernames never trigger the "taken" error on my own current value

**AC5: Display name validation (negative)**
- **Given** I am on `/profile`
- **When** I clear the display name, enter only spaces, or enter more than 50 characters
- **Then** I see "Tên hiển thị gồm 1 đến 50 ký tự." and nothing is saved
- **And** Vietnamese diacritics and Hangul characters are accepted

**AC6: Level choices**
- **Given** I am on `/profile`
- **When** I open the level selector
- **Then** I see exactly seven options: "Mới bắt đầu", "TOPIK 1", "TOPIK 2", "TOPIK 3", "TOPIK 4", "TOPIK 5", "TOPIK 6"
- **And** the saved value is the matching code (`beginner`, `topik1` to `topik6`)

**AC7: Another user's profile cannot be changed (security)**
- **Given** I am signed in as A
- **When** I send an update for B's profile id by editing the request
- **Then** B's data is unchanged (RLS) and I see no success message

**AC8: Signed-out access**
- **Given** I am signed out
- **When** I open `/profile`
- **Then** I am redirected to sign-in (KOR-10 behavior)

**AC9: Network or server error (edge case)**
- **Given** the network is down when I press "Lưu thay đổi"
- **When** the request fails
- **Then** I see "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại.", my edits stay in the form, and the button is enabled again

**AC10: Concurrent edit (edge case)**
- **Given** I changed my username in tab 1 and tab 2 still shows the old value
- **When** I save in tab 2 with a different display name
- **Then** the save succeeds without error and the page does not crash (last write wins in v1)

**AC11: Unchanged form**
- **Given** I have not changed anything
- **When** I look at the "Lưu thay đổi" button
- **Then** it is disabled (or saving is a no-op without an error)

**AC12: Keyboard and accessibility**
- **Given** I use only the keyboard
- **When** I edit and save
- **Then** every control has a label, errors are linked with `aria-describedby` and announced, the success message is announced (`role="status"`), and focus moves to the first invalid field on error

## Technical notes
- Related APIs / DB tables: `public.profiles` (KOR-4) via server action or route handler with the user's session (RLS enforced; never the service role key). Map Postgres error `23505` on the `lower(username)` index to the "taken" message. `updated_at` set by trigger.
- Validation shared between client and server (single schema, for example Zod); server validation is authoritative.
- New environment variables: none.
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-070 | Signed-in user edits profile and values persist after reload | E2E | @smoke |
| TC-AUTH-071 | Username and display-name validators | Unit | @smoke |
| TC-AUTH-072 | Duplicate username (case-insensitive) is rejected with the message | E2E | @system |
| TC-AUTH-073 | Invalid username formats and empty/too-long display name rejected | E2E | @system |
| TC-AUTH-074 | Forged update for another user's id changes nothing (RLS) | Integration | @system |
| TC-AUTH-075 | Network error keeps form data; unchanged form disables save | E2E | @system |
| TC-AUTH-076 | Keyboard-only edit and screen-reader announcements | E2E | @system |

- [ ] Unit tests (Vitest): profile validation schema
- [ ] E2E tests (Playwright), tagged `@smoke` / `@system`; sign in with the pre-created session helper, not through the UI, to keep tests fast
- [ ] Test cases in Qase/Confluence: TC-AUTH-070 to TC-AUTH-076
- [ ] Performance test (JMeter): profile update endpoint smoke on localhost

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
