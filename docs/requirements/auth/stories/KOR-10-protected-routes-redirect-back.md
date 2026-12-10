# KOR-10: [Learner] is sent to sign-in for protected pages and returned afterwards

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-15, FR-16, FR-17) |
| Depends on | KOR-6 |

---

## User Story
**As a** signed-out learner who opens a page that needs an account
**I want to** be taken to sign-in and then returned to that same page
**So that** I do not lose my place or have to find the page again

## Context
- Protected routes are listed in one configuration (initially `/profile`). Future learning pages are added to that list.
- This story delivers a minimal `/profile` shell (shows the display name only) so there is a real protected page to test; KOR-11 adds editing.
- The redirect-back target is carried in `?next=` and must be validated (open-redirect protection).
- Applies to every sign-in method (email, Google) and to email verification.

## Acceptance Criteria

**AC1: Signed-out user is redirected**
- **Given** I am signed out
- **When** I open `/profile`
- **Then** I am redirected to `/sign-in?next=%2Fprofile` and no protected content is rendered, not even briefly

**AC2: Returned after email sign-in**
- **Given** I was redirected to `/sign-in?next=%2Fprofile`
- **When** I sign in with valid email and password
- **Then** I land on `/profile`

**AC3: Query string preserved**
- **Given** I am signed out
- **When** I open a protected path with a query string, such as `/profile?tab=level`
- **Then** after signing in I return to `/profile?tab=level`

**AC4: Returned after Google sign-in**
- **Given** I was redirected to sign-in with `next=/profile`
- **When** I sign in with Google (the OAuth round trip is simulated: callback invoked with a valid test code or pre-created session)
- **Then** I land on `/profile`; the `next` value survives the OAuth round trip (carried in the callback URL, not in client-only state)

**AC5: Signed-in user opens a protected page**
- **Given** I am signed in
- **When** I open `/profile`
- **Then** the page renders without a redirect

**AC6: Signed-in user opens auth pages**
- **Given** I am signed in
- **When** I open `/sign-in` or `/sign-up`
- **Then** I am redirected to `next` if valid, otherwise to the default page

**AC7: Open redirect blocked (negative, security)**
- **Given** I am signed out
- **When** I open `/sign-in?next=https://evil.example`, `/sign-in?next=//evil.example`, `/sign-in?next=/\evil.example` or `/sign-in?next=javascript:alert(1)`
- **Then** after signing in I land on the default page, never on the external or malformed target

**AC8: Auth routes are not valid targets (edge case)**
- **Given** `next` points to `/sign-in`, `/sign-up` or `/auth/callback`
- **When** I sign in
- **Then** I land on the default page (no redirect loop)

**AC9: Expired session (edge case)**
- **Given** I was signed in but my session has expired or was revoked
- **When** I open `/profile`
- **Then** I am redirected to `/sign-in?next=%2Fprofile`, and see "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."

**AC10: Public pages stay public (negative)**
- **Given** I am signed out
- **When** I open the home page and static learning content that is not on the protected list
- **Then** they load without redirect

**AC11: Session is verified server-side**
- **Given** I tamper with or delete the session cookie
- **When** I open `/profile`
- **Then** I am treated as signed out (access decision uses a verified user, not just the presence of a cookie)

**AC12: Performance and keyboard**
- **Given** the redirect check runs on every protected request
- **When** I measure the app-side check on localhost
- **Then** it adds no noticeable delay (p95 under 500 ms for the protected page route at 50 concurrent users)
- **And** after the redirect, keyboard focus is on the first sign-in field or the page heading

## Technical notes
- Related APIs: request-interception layer (middleware or its renamed equivalent in this Next.js version, read `node_modules/next/dist/docs/` first, see `AGENTS.md`) plus a server-side `getUser()` check in protected layouts as defense in depth; `@supabase/ssr` cookie refresh.
- Shared helper `sanitizeNextPath(raw): string` (accepts only strings starting with a single `/`, not `//`, no backslash, no scheme, not an auth route; otherwise returns `/`). Unit tested.
- Tables: none new.
- New environment variables: none.
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-060 | Signed-out user opening `/profile` is redirected and returned after email sign-in | E2E | @smoke |
| TC-AUTH-061 | `sanitizeNextPath` accepts safe paths and rejects external, `//`, backslash, `javascript:` and auth routes | Unit | @smoke |
| TC-AUTH-062 | Open-redirect attempts land on the default page | E2E | @system |
| TC-AUTH-063 | `next` survives the Google (simulated) flow; query string preserved | E2E | @system |
| TC-AUTH-064 | Expired session and tampered cookie are redirected; public pages stay public | E2E | @system |

- [ ] Unit tests (Vitest): `sanitizeNextPath`, protected-route matcher
- [ ] E2E tests (Playwright), tagged `@smoke` / `@system`
- [ ] Test cases in Qase/Confluence: TC-AUTH-060 to TC-AUTH-064
- [ ] Performance test (JMeter): protected route smoke on localhost

## Definition of Ready (before pulling into a sprint)
- [ ] Clear Acceptance Criteria
- [ ] Story points estimated
- [ ] No blocking open questions (default landing page is `/`, decided)
- [ ] Design available (for UI stories; minimal)

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green (lint, unit, Playwright, JMeter smoke, Lighthouse)
- [ ] Every AC covered by an automated test or a manual test case
- [ ] Verified on the Preview URL
- [ ] Related docs updated (how to mark a new route as protected)

**Story points:** ___
