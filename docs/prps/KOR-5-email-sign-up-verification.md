# PRP: Email sign-up with verification

| Field | Value |
|---|---|
| Jira Story | [KOR-5](https://vantt0330.atlassian.net/browse/KOR-5) |
| User story | `docs/requirements/auth/stories/KOR-5-email-sign-up-verification.md` |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-04, FR-05, FR-06, FR-13, FR-19; section 7 copy) |
| Solution Design | [Solution Design: Account sign-up / sign-in (v1)](https://vantt0330.atlassian.net/wiki/spaces/SD/pages/360450), sections 4, 5.1, 7, 8, 9, 10 |
| AI Prompt Spec | none |
| Status | Ready (decisions in section 8 approved 2026-12-31) |
| Confidence (1–10) | 8 |
| Last updated | 2026-12-31 |

---

## 1. Goal
A visitor can create an account at `/sign-up`, receives a Vietnamese verification email, and is signed in after opening its link. Signing up with an existing email looks the same on screen and sends that person a "you already have an account" email instead.

Delivered as **two PRs**, in this order:
- **PR 1, foundation:** Supabase clients, auth config, email templates, `/auth/confirm`, Supabase in the CI E2E jobs.
- **PR 2, sign-up:** `/sign-up` page, `signUp` and `resendVerification` Server Functions, all form behavior.

## 2. Done when

E2E tests live in `tests/e2e/auth/sign-up.spec.ts` unless stated.

| AC | Proof | Test file / ID | PR |
|---|---|---|---|
| AC1: Successful sign-up | Playwright `@smoke`: confirmation text with the email, no session cookie, one email in Mailpit | `[TC-AUTH-010]` | 2 |
| AC2: Verification link | Playwright `@system`: open the link, land on `/`, `getUser()` with the browser's cookies returns the confirmed user, and their `profiles` row is readable | `tests/e2e/auth/confirm.spec.ts` · `[TC-AUTH-011]` | 1 (user created through the Auth API), extended in 2 to start from the form |
| AC3: Resend | Playwright `@system`: second email arrives, button disabled with a 60 s countdown, enabled after 60 s (`page.clock`) | `[TC-AUTH-011]` | 2 |
| AC4, AC5, AC6, AC6a: Client validation | Vitest on schemas and form; Playwright `@system`: message, focus on the first invalid field, no POST sent | `src/lib/auth/schemas.test.ts`, `tests/unit/sign-up-form.test.tsx`, `[TC-AUTH-012]` | 2 |
| AC6b: Privacy link | Playwright `@system`: `/privacy` opens in a new tab, form values unchanged, Space toggles the checkbox. Also covers KOR-12 AC4 | `[TC-AUTH-012]`, `[TC-AUTH-082]` | 2 |
| AC7: Email already registered | Playwright `@system`: same confirmation text; notice email with `/sign-in` and `/forgot-password` links; no verification email; original password still works, the new one does not | `[TC-AUTH-013]` | 2 |
| AC8: Invalid, expired or reused link | Playwright `@system`: redirect and no session (PR 1); message and resend form (PR 2) | `confirm.spec.ts` · `[TC-AUTH-014]` | 1 + 2 |
| AC9: Network error | Playwright `@system`: abort the form POST with `page.route`; message shown, email kept, button enabled. Vitest: unreachable Supabase maps to the same message | `[TC-AUTH-015]`, `src/lib/auth/errors.test.ts` | 2 |
| AC10: Rate limited | Playwright `@system`: a real 429 (same email twice within `max_frequency`); exactly one POST per click. Vitest: 429 mapping | `[TC-AUTH-015]`, `src/lib/auth/errors.test.ts` | 2 |
| AC11: Keyboard and accessibility | Playwright `@system`: full sign-up by keyboard, labels, `aria-describedby`, `role="alert"`, show/hide toggle | `[TC-AUTH-016]` | 2 |
| AC12: Double submit | Playwright `@system`: `dblclick()` sends one POST | `[TC-AUTH-016]` | 2 |

## 3. Out of scope
- `/sign-in`, sign-out, navigation showing the auth state (KOR-6); `/forgot-password`, `/reset-password` (KOR-7).
- Google, `/auth/callback`, the "hoặc" separator (KOR-8).
- `src/proxy.ts`, `src/lib/supabase/proxy.ts`, `verifySession()`, protected routes, redirecting signed-in users away from `/sign-up` (KOR-6/KOR-10). Until then an expired access token is not refreshed.
- `src/lib/supabase/client.ts`: nothing in this story needs the browser client.
- Changes to the `profiles` migration.
- Staging or production Supabase, Resend, JMeter and Lighthouse CI setup.
- A link to `/sign-up` from the home page (see section 8).

## 4. Context the agent must read

**Docs** (paths under `node_modules/next/dist/docs/app/`)

| Source | Why |
|---|---|
| `guides/forms.md`, `guides/server-actions.md` | `useActionState` signature, pending state, Server Functions are public POST endpoints |
| `getting-started/route-handlers.md`, `api-reference/file-conventions/route.md` | `/auth/confirm`; `dynamic` export is not supported with `cacheComponents` |
| `api-reference/functions/cookies.md` | Async `cookies()`; where cookies can be written |
| `api-reference/functions/redirect.md` | `redirect()` throws: never call it inside `try/catch` |
| `api-reference/file-conventions/page.md` (`searchParams`) and `../messages/blocking-prerender-runtime.md` | `searchParams` is a promise and must be read inside `<Suspense>` |
| `guides/environment-variables.md` | `NEXT_PUBLIC_*` is inlined at build time; dynamic lookups are not |
| `guides/data-security.md` | Validate input and constrain return values in every Server Function |

**Existing code to follow**

| File | Pattern to copy |
|---|---|
| `src/app/privacy/page.tsx` | Server Component page, metadata, layout classes, dark mode |
| `src/lib/ui/styles.ts` | Shared class constants and focus ring; add input and button styles here |
| `src/lib/privacy/policy.ts` + `policy.test.ts` | Pure logic in `src/lib/<area>` with a test beside it |
| `tests/e2e/pages/privacy-page.ts`, `tests/e2e/privacy/privacy.spec.ts` | Page Object, TC IDs, tags |
| `tests/unit/privacy-page.test.tsx` | Testing Library with explicit `cleanup` |
| `supabase/migrations/20261210142949_create_profiles.sql` | The trigger that creates the profile |

**Gotchas**

*Supabase Auth.* Checked on 2026-12-31 against a throwaway local stack (CLI 3.5.0, `@supabase/ssr` 0.12.7, `supabase-js` 2.121.0):
- **An existing email is not always obfuscated.** With email confirmation on but `auth.sms.enable_confirmations` off, `signUp` for a confirmed user returns **422 `user_already_exists`**. With both on, it returns no error and `data.user.identities` is `[]`. Set the SMS flag to `true` (the phone provider stays disabled) and still handle both responses.
- An unconfirmed email signing up again gets a new verification email and a non-empty `identities`.
- `resend({ type: "signup" })` returns no error for confirmed or unknown emails and sends nothing. Resending invalidates the previous link.
- Invalid, reused and superseded links all return 403 `otp_expired`.
- `verifyOtp({ token_hash, type: "email" })` works in a different browser from the one that signed up.
- A second email to the same user within `max_frequency` returns 429 `over_email_send_rate_limit`. This applies to `signUp`, `resend` and `signInWithOtp`.
- An unreachable Supabase returns `AuthRetryableFetchError` with status `0`; it does not throw. A missing URL **does** throw, from `createServerClient`.
- **Email templates load late.** For about 10 s after `supabase start`, emails use the English default template, whose link skips `/auth/confirm`. Container health checks do not catch this. Tests must wait for the custom template (task 6).
- `setAll(cookies, headers)` has a second argument with no-store cache headers. They must reach the `/auth/confirm` response so no cache stores a session cookie.
- The local publishable key is the same fixed value on every machine, so CI can hold it in plain text. It is not a secret.

*Next.js and React*
- `cacheComponents` is on. Keep `/sign-up` static and read `searchParams` in a small component inside `<Suspense>`.
- A Server Function called through `useActionState` throws to the error boundary when the network fails. Wrap the call in a client function with `try/catch` that returns the network message (AC9).
- React 19 resets uncontrolled fields after a form action. Control the email and checkbox state so they survive an error.
- The browser never calls Supabase in this design, so Playwright cannot intercept a Supabase 429; use a real one.
- A `"use server"` file may export only async functions. Keep types, schemas and constants elsewhere.
- Zod 4: use `z.email()` and `z.flattenError()`; the Next.js guide still shows the older form.

*Environment*
- Use `http://localhost:3000` everywhere. The current `site_url` is `127.0.0.1`, and cookies are not shared between the two hosts.
- The repo uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `supabase/config.jsonc`. The story's `..._ANON_KEY` and `config.toml` are outdated names.
- `NEXT_PUBLIC_*` values must be present in the CI **build** job, not only in the test jobs.

## 5. Implementation blueprint

**Files**

| PR | Action | Path | Purpose |
|---|---|---|---|
| 1 | Modify | `package.json`, `pnpm-lock.yaml` | `@supabase/ssr`, `@supabase/supabase-js`, exact versions |
| 1 | Create | `src/lib/supabase/server.ts` | `createClient()` bound to `cookies()`; reads env when called, not at import |
| 1 | Create | `src/lib/auth/paths.ts` | `AUTH_CONFIRM_PATH`, `LINK_ERROR_PATH` |
| 1 | Create | `src/lib/auth/safe-next.ts` (+ test) | Same-origin relative paths only |
| 1 | Create | `src/app/auth/confirm/route.ts` | Verify `token_hash`, set the session, redirect |
| 1 | Modify | `supabase/config.jsonc` | Settings below |
| 1 | Create | `supabase/templates/confirmation.html`, `supabase/templates/already-registered.html` | Vietnamese emails |
| 1 | Modify | `.github/workflows/ci.yml` | Env for `build`; start Supabase in `smoke` and `system` |
| 1 | Modify | `playwright.config.ts` | Setup project that waits for the email template |
| 1 | Create | `tests/e2e/auth/auth.setup.ts`, `tests/e2e/helpers/mailpit.ts`, `tests/e2e/helpers/auth.ts` | Template wait, inbox reader, local-only guard, unique emails, session check |
| 1 | Create | `tests/e2e/auth/confirm.spec.ts` | TC-AUTH-011, TC-AUTH-014 |
| 1 | Modify | `.env.example` | `NEXT_PUBLIC_SITE_URL`, `MAILPIT_URL` (tests only) |
| 2 | Modify | `package.json`, `pnpm-lock.yaml` | `zod`, exact version |
| 2 | Create | `src/lib/auth/messages.ts` | All Vietnamese auth copy in one file (PRD, Localization) |
| 2 | Create | `src/lib/auth/schemas.ts` (+ test) | `emailSchema`, `passwordSchema`, `signUpSchema` |
| 2 | Create | `src/lib/auth/errors.ts` (+ test) | Supabase error → message key |
| 2 | Create | `src/app/(auth)/actions.ts` | `signUp`, `resendVerification` |
| 2 | Create | `src/app/(auth)/sign-up/page.tsx`, `sign-up-form.tsx`, `resend-form.tsx`, `link-error.tsx` | UI |
| 2 | Modify | `src/lib/ui/styles.ts` | Input, button and error styles |
| 2 | Create | `tests/unit/sign-up-form.test.tsx`, `tests/unit/auth-actions.test.ts`, `tests/e2e/auth/sign-up.spec.ts`, `tests/e2e/pages/sign-up-page.ts` | Tests |

**`supabase/config.jsonc` changes**

| Key | Value | Why |
|---|---|---|
| `auth.site_url` | `http://localhost:3000` | Same host as the app and Playwright |
| `auth.additional_redirect_urls` | `["http://localhost:3000/**"]` | Allows `/auth/confirm` |
| `auth.minimum_password_length` | `8` | PRD field rules |
| `auth.password_requirements` | `letters_digits` | PRD field rules |
| `auth.email.enable_confirmations` | `true` | FR-05 |
| `auth.email.max_frequency` | `5s` | Long enough for a reliable 429 test, short enough for the resend test. Hosted projects use 60 s |
| `auth.sms.enable_confirmations` | `true` | Hides existing emails; `auth.sms.enabled` stays `false` |
| `auth.email.template.confirmation` | subject + `./supabase/templates/confirmation.html` | Vietnamese; link goes to `/auth/confirm` |
| `auth.email.template.magic_link` | subject + `./supabase/templates/already-registered.html` | The "already have an account" notice |

**Types**
```ts
// src/lib/auth/errors.ts
export type AuthErrorKey = "invalidEmail" | "weakPassword" | "rateLimited" | "network" | "unexpected";

// Returned by both Server Functions. Never return Supabase errors or user objects.
export type AuthFormState =
  | { status: "idle" }
  | { status: "invalid"; fieldErrors: Partial<Record<"email" | "password" | "consent", string>> }
  | { status: "error"; message: string }
  | { status: "sent"; email: string };
```

**Tasks, in order**

*PR 1, branch `feat/KOR-5-auth-foundation`*
1. Add the Supabase packages. Fill the two Supabase values in the git-ignored `.env.local` from `supabase status`.
2. Update `config.jsonc` and write both templates, then restart local Supabase. The confirmation link is `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email`. The notice links to `{{ .SiteURL }}/sign-in` and `{{ .SiteURL }}/forgot-password` and must contain **no** token or sign-in link.
3. Write `server.ts`, `paths.ts` and `safe-next.ts` with unit tests: `//evil.test`, `/\evil.test`, `https:`, encoded variants, auth routes, empty.
4. Write `/auth/confirm` (pseudocode below).
5. Write the E2E helpers. The guard throws unless both the app URL and the Supabase URL are localhost. Emails are `e2e+<uuid>@example.test`.
6. Add the Playwright setup project: every 2 s, sign up a new address and check the email subject, until the Vietnamese one arrives (60 s limit). Only auth specs depend on it.
7. CI: add the public env values to `build`; in `smoke` and `system`, install CLI 3.5.0 and run `supabase start` without the unused services (`studio`, `storage-api`, `realtime`, `edge-runtime`, `logflare`, `vector`, `imgproxy`, `postgres-meta`, `supavisor`).
8. Write `confirm.spec.ts`, creating users through the public Auth API.

*PR 2, branch `feat/KOR-5-sign-up-form`*

9. Write `messages.ts`, `schemas.ts` and `errors.ts` with unit tests. Trim and lowercase the email. Copy the wording exactly from the story and PRD section 7.
10. Write the Server Functions (pseudocode below) with unit tests using a mocked Supabase client.
11. Build the form: `noValidate`, schema check before sending, focus on the first invalid field, email check on blur, `autocomplete="email"` / `"new-password"`, reserved space for errors, loading state. The privacy link opens a new tab with `rel="noopener noreferrer"`.
12. Build the confirmation view: neutral text, resend button, 60 s countdown. Announce the result, but not every second of the countdown.
13. Build the link error view for `?error=link_invalid`: message plus a resend form that asks for the email.
14. Write the remaining tests in section 2.

**Pseudocode**
```
GET /auth/confirm
  read token_hash, type, next
  if token_hash is missing or type is not "email"  -> redirect LINK_ERROR_PATH
  { error } = verifyOtp({ token_hash, type })
  if error -> log error.code only; redirect LINK_ERROR_PATH
  redirect safeNext(next) ?? "/"      # response carries the session cookies and no-store headers

signUp(prevState, formData)
  parse with signUpSchema, consent included       -> "invalid" with field errors
  { data, error } = auth.signUp({ email, password, options: {
      emailRedirectTo: SITE_URL + AUTH_CONFIRM_PATH, data: { consented_at: now } } })
  exists = error?.code == "user_already_exists" or (no error and data.user.identities is empty)
  if exists:
    { error } = auth.signInWithOtp({ email, options: { shouldCreateUser: false } })   # sends the notice
  if error -> log error.code only; return mapped message
  return { status: "sent", email }
```
A 429 from the notice is returned like any other 429. A new email submitted twice quickly also gets a 429, so hiding it only for existing emails would reveal which ones exist.

## 6. Validation loop

Run for each PR. Local Supabase must be running.

```bash
# Level 1
pnpm lint
pnpm typecheck

# Level 2
pnpm test
pnpm test:db        # config changed; the trigger must still pass

# Level 3
pnpm build          # expect /sign-up static or partially prerendered, /auth/confirm dynamic

# Level 4
pnpm test:smoke
pnpm test:system
```

**Manual check**
1. `pnpm dev`: sign up at 375 px and desktop, light and dark. Read both emails in Mailpit (http://localhost:54324).
2. Complete the form with the keyboard only; error messages do not move the layout.
3. Lighthouse on `/sign-up`, localhost: Performance >= 85, LCP < 2.5 s, Accessibility 100.
4. Search `.next/static` for `sb_secret` and `service_role`: no match.

## 7. Final checklist
- [ ] Every AC in section 2 has a passing test
- [ ] All validation levels pass for both PRs
- [ ] Nothing in section 3 was changed
- [ ] New environment variables added to `.env.example` with no real values
- [ ] No password, token or email address in server logs
- [ ] AI prompt changed → not applicable
- [ ] `CLAUDE.md` updated: E2E auth tests need `pnpm db:start`

## 8. Open questions and risks

**Decisions approved by the product owner (2026-12-31), to be revisited later:** option A for the notice email, no mockup, no home page link yet.

1. **How to send the "you already have an account" email.** Recommended: **A**.

   | Option | How | For | Against |
   |---|---|---|---|
   | **A. Supabase magic-link template** | `signInWithOtp({ shouldCreateUser: false })` with that template rewritten as the notice | No new package or secret; same sender and rate limits; tested locally | The magic-link template is taken, so passwordless login would need another solution later |
   | B. Own SMTP from the app | `nodemailer` to Mailpit or Resend | Full control of the email | New package, SMTP password on Vercel, second place that sends mail |
   | C. Supabase Send Email hook | Own function sends every auth email | Most flexible | Most code and setup for one email |

2. **No mockup.** The story's Definition of Ready asks for one. Proposed: build with the existing app style and review it on localhost.
3. **`/sign-up` is not linked from the home page yet.** There is no sign-in page until KOR-6 and no production Supabase project. Merging PR 2 still makes the URL reachable in production, where it shows the "unexpected error" message until the project is configured.

**Differences between documents**
- **Verification route:** the story and PRD say `/auth/callback`; the Solution Design says `/auth/confirm` with `token_hash`. This PRP follows the design. Update the KOR-5 and KOR-7 stories.
- **Link error page:** the design redirects to `/sign-in?error=link_invalid`, which does not exist until KOR-6. KOR-5 uses `/sign-up?error=link_invalid`; KOR-6 changes `LINK_ERROR_PATH`.
- **Link type:** the design uses `type=signup`; this PRP uses `type=email`. Both worked in the check.
- **Existing emails:** the design assumes Supabase always hides them. It does so only with the SMS setting in section 5. Update design sections 5.1 and 9, and apply the setting to hosted projects.
- **CI:** the design planned Supabase in the E2E jobs for KOR-4. It was not done, so PR 1 does it.

**PR 1 results and deviations (2026-12-31)**
- Built as planned, except: `smoke` gets Supabase in PR 2, when its first auth test arrives; `system` also runs on `supabase/`-only changes, because it now covers the auth config and emails.
- Session cookies are `httpOnly`, as the design says. `@supabase/ssr` defaults to readable cookies, and the design's sign-out-in-other-tabs flow (KOR-6) reads them in the browser, so KOR-6 must settle that conflict.
- Added after code review: `HEAD /auth/confirm` does not use up the token; cookies are `Secure` unless the site URL is `http://localhost`; TC-AUTH-017 covers redirects to other sites.
- For PR 2: consider a separate message when Supabase is unreachable during confirmation; today it shows as an invalid link.

**Risks**
- **Mail scanners that open links with GET** can use up the token before the learner clicks. The email is then confirmed, but the learner sees the invalid link page and has to sign in. The usual fix is a confirm page with a button; revisit if it happens.
- **Links in the notice email** return 404 until KOR-6 (`/sign-in`) and KOR-7 (`/forgot-password`) ship. Do not open sign-up to real users before both.
- **Remaining enumeration paths:** someone calling Supabase directly can see empty `identities`, and a fast repeated resend gets a 429 only for unconfirmed accounts. Accepted for v1; the UI does not expose either.
- **Resend right after sign-up:** hosted projects allow one email per 60 s, so an immediate resend shows the 429 message. The AC starts the countdown only after a resend. Consider starting it when the confirmation appears.
- **Shared IP limits in production:** Supabase sees the Vercel server's IP for every sign-up. Review the limits before launch.
- **Slower CI:** two jobs start Supabase. Measure it in PR 1.
- **Not automated yet:** JMeter for the confirm route and Lighthouse CI are not set up. Lighthouse is manual here; JMeter needs its own story.
