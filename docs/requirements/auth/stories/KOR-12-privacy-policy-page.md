# KOR-12: [Visitor] can read the privacy policy and terms

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-14, FR-19) |
| Depends on | none |

---

## User Story
**As a** visitor or new learner
**I want to** read what data the app collects and how it is used
**So that** I can decide whether to create an account and give my consent

## Context
- Public page at `/privacy`, in Vietnamese, reachable without signing in.
- Linked from the sign-up consent checkbox (KOR-5) and the Google consent notice (KOR-8).
- Kept as a separate story so it can ship before KOR-5 and KOR-8 and is reviewed by the product owner on its own.
- v1 is a simple static page. The wording is legal content: the product owner supplies or approves the text before release; this story provides the structure.

## Acceptance Criteria

**AC1: Page is public**
- **Given** I am signed out
- **When** I open `/privacy`
- **Then** the page loads (HTTP 200) with the heading "Điều khoản và Chính sách quyền riêng tư" and no redirect to sign-in

**AC2: Required content**
- **Given** I am on `/privacy`
- **When** I read the page
- **Then** it has sections covering: data collected (email, optional Google name, profile fields: username, display name, level), purpose of use (running the account and learning progress), sign-in providers (email and Google), storage (Supabase), how to contact the team, and the date of the last update

**AC3: Signed-in access**
- **Given** I am signed in
- **When** I open `/privacy`
- **Then** the page loads normally (it is not an auth-only or auth-hidden page)

**AC4: Reachable from consent points**
- **Given** I am on `/sign-up` or `/sign-in`
- **When** I follow the privacy link
- **Then** `/privacy` opens in a new tab with `rel="noopener noreferrer"` and the original page keeps its state

**AC5: Mobile and keyboard (edge case)**
- **Given** a 375 px viewport and keyboard-only use
- **When** I read and navigate the page
- **Then** there is no horizontal scroll, headings are in a logical order (single `h1`), text contrast meets WCAG 2.1 AA, and focus is visible on all links

**AC6: Unknown policy route (negative)**
- **Given** I open a wrong path such as `/privacy-policy`
- **When** the page loads
- **Then** the standard 404 page in Vietnamese is shown (no crash)

**AC7: Performance**
- **Given** the page is static
- **When** I run Lighthouse on localhost
- **Then** Performance is >= 85 and LCP < 2.5 s

## Technical notes
- Related APIs / DB tables: none. Static server-rendered page; route `/privacy` must not be on the protected route list (KOR-10).
- Text lives in one content file so the product owner can edit wording without touching components. Approved v0.1: [`src/content/privacy-policy.vi.md`](../../../../src/content/privacy-policy.vi.md) (moved from `docs/requirements/auth/` in the implementation PR; render it on `/privacy`; fill its `{{CONTACT_EMAIL}}`, `{{SUPABASE_REGION}}` and `{{LAST_UPDATED}}` placeholders from env/config at build time).
- New environment variables: `NEXT_PUBLIC_CONTACT_EMAIL` for the contact line (in `.env.example` with no real value). Required by every production build (Vercel Production, self-hosted or a local `pnpm build`), which fails without it so the page never ships without a contact address; CI test runs, Vercel preview/development deployments and `pnpm dev` show a neutral placeholder text.
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-080 | `/privacy` loads for a signed-out visitor with the expected heading | E2E | @smoke |
| TC-AUTH-081 | Page contains the required sections; works when signed in | E2E | @system |
| TC-AUTH-082 | Privacy link opens in a new tab and keeps the original form state | E2E | @system |
| TC-AUTH-083 | Unknown policy path shows 404; 375 px view has no horizontal scroll; keyboard focus visible | E2E | @system |

- [ ] Unit tests (Vitest): none needed
- [ ] E2E tests (Playwright), tagged `@smoke` / `@system`
- [ ] Test cases in Qase/Confluence: TC-AUTH-080 to TC-AUTH-083
- [ ] Performance test (JMeter): not needed; covered by Lighthouse CI

## Definition of Ready (before pulling into a sprint)
- [ ] Clear Acceptance Criteria
- [ ] Story points estimated
- [ ] No blocking open questions
- [x] Policy text drafted (v0.1, `src/content/privacy-policy.vi.md`)
- [x] Policy text approved by the product owner (2026-12-10)
- [ ] Design available (for UI stories; simple text layout)

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green (lint, unit, Playwright, JMeter smoke, Lighthouse)
- [ ] Every AC covered by an automated test or a manual test case
- [ ] Verified on the Preview URL
- [ ] Related docs updated

**Story points:** ___
