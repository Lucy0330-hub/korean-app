# PRP: Public privacy policy and terms page

| Field | Value |
|---|---|
| Jira Story | [KOR-12](https://vantt0330.atlassian.net/browse/KOR-12) |
| User story | `docs/requirements/auth/stories/KOR-12-privacy-policy-page.md` |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-14, FR-19; NFR Privacy) |
| Solution Design | [Solution Design: Account sign-up / sign-in (v1)](https://vantt0330.atlassian.net/wiki/spaces/SD/pages/360450), sections 4 (Pages: `src/app/privacy`), 12 (risk "Privacy policy text not written", now resolved), 13 (Rollout step 2) |
| AI Prompt Spec | none |
| Status | Done |
| Confidence (1–10) | 9 |
| Last updated | 2026-12-17 |

---

## 1. Goal
`/privacy` is a public, prerendered page that renders the approved Vietnamese policy text from one content file, with its placeholders filled at build time. Unknown paths show a Vietnamese 404 page. Playwright and Vitest tests prove every AC that can be tested before the sign-up and sign-in pages exist.

## 2. Done when

| AC | Proof | Test file / ID |
|---|---|---|
| AC1: Page is public (200, heading, no redirect) | Playwright `@smoke` | `tests/e2e/privacy/privacy.spec.ts` · `[TC-AUTH-080]` |
| AC2: Required content (data collected, purpose, providers, storage, contact, last update) | Playwright `@system`; Vitest renders the page and checks sections and tables | `privacy.spec.ts` · `[TC-AUTH-081]`; `tests/unit/privacy-page.test.tsx` |
| AC3: Signed-in access | Deferred: no sign-in exists yet. The page has no auth logic and KOR-10 must keep `/privacy` off the protected list. Add the signed-in case to `[TC-AUTH-081]` in KOR-6 | — |
| AC4: Reachable from consent points (new tab, `rel="noopener noreferrer"`) | Deferred to KOR-5 (sign-up checkbox) and KOR-8 (Google notice), where the links are built | `[TC-AUTH-082]` |
| AC5: 375 px, keyboard, headings, contrast | Playwright `@system`: no horizontal scroll, one h1, no skipped heading level, visible focus ring. Contrast: Lighthouse accessibility 100 (manual) | `privacy.spec.ts` · `[TC-AUTH-083]` |
| AC6: Unknown policy route shows the Vietnamese 404 | Playwright `@system`; Vitest renders `not-found.tsx` | `privacy.spec.ts` · `[TC-AUTH-083]`; `tests/unit/privacy-page.test.tsx` |
| AC7: Lighthouse Performance >= 85, LCP < 2.5 s | Manual run on localhost until Lighthouse CI is set up | — |
| Placeholder filling (tech note) | Vitest | `src/lib/privacy/policy.test.ts` |

## 3. Out of scope
- `/sign-up`, `/sign-in`, the consent checkbox and the Google notice (KOR-5, KOR-6, KOR-8).
- `proxy.ts` and the protected route list (KOR-10).
- Lighthouse CI in the pipeline (planned separately).
- Any change to the approved policy wording.

## 4. Context the agent must read

**Docs**
| Source | Why |
|---|---|
| `node_modules/next/dist/docs/app/api-reference/turbopack.md` (`import.meta.glob`, `?raw`) and `config/next-config-js/turbopack.md` ("Module types") | Turbopack has no built-in `?raw`; a rule with `condition: { query: "?raw" }, type: "text"` bundles the markdown as a string |
| `node_modules/next/dist/docs/app/api-reference/file-conventions/not-found.md` | Root `app/not-found.tsx` handles unmatched URLs |
| `node_modules/next/dist/docs/app/guides/environment-variables.md` | `NEXT_PUBLIC_*` values are inlined at build time |
| `node_modules/next/dist/docs/app/guides/mdx.md` | Why not `@next/mdx`: the content file starts with an HTML comment, which MDX rejects |

**Existing code to follow**
| File | Pattern to copy |
|---|---|
| `src/app/page.tsx` | Server Component page, Tailwind classes, light and dark colors |
| `tests/e2e/home/home.spec.ts`, `tests/e2e/pages/home-page.ts` | Test titles with TC IDs and tags, Page Object |
| `tests/unit/home-page.test.tsx` | Rendering a page with Testing Library |

**Gotchas**
- `react-markdown` passes a `node` prop to custom components; strip it before spreading props onto DOM elements.
- Vitest runs without globals, so Testing Library does not clean up between tests: call `cleanup` in `afterEach` when a file renders more than once.
- "Địa chỉ email" appears in two tables; scope Playwright locators to a table.

## 5. Implementation blueprint

**Files**
| Action | Path | Purpose |
|---|---|---|
| Move | `docs/requirements/auth/privacy-policy.vi.md` → `src/content/privacy-policy.vi.md` | Content ships with the app and changes to it trigger the app CI jobs |
| Create | `src/lib/privacy/policy.ts` (+ test) | Config (`lastUpdated`, `supabaseRegion`) and `buildPolicyMarkdown()` |
| Create | `src/app/privacy/page.tsx`, `src/app/privacy/policy-markdown.tsx` | Page and markdown-to-Tailwind mapping |
| Create | `src/app/not-found.tsx` | Vietnamese 404 |
| Create | `src/lib/ui/styles.ts` | Shared link style with focus ring |
| Create | `src/types/raw.d.ts` | Types for `?raw` imports |
| Modify | `next.config.ts` | Turbopack rule: `*.md?raw` → text |
| Modify | `src/app/layout.tsx` | `lang="vi"`, real title template |
| Modify | `.env.example` | `NEXT_PUBLIC_CONTACT_EMAIL` |
| Create | `tests/e2e/privacy/privacy.spec.ts`, `tests/e2e/pages/privacy-page.ts`, `tests/unit/privacy-page.test.tsx` | Tests |

**Tasks, in order**
1. Add `react-markdown` and `remark-gfm` (tables need GFM).
2. Move the content file and update the story link.
3. Write `buildPolicyMarkdown()`: strip the leading comment, fill placeholders, fail on any leftover `{{...}}`, fail a production build (`VERCEL_ENV=production`) without a contact email, validate the email so it cannot inject markdown.
4. Build the page, importing the file with `?raw` so it is bundled at build time and never read from disk at runtime (`○ /privacy` in `next build`).
5. Add the Vietnamese 404 and `lang="vi"`.
6. Write the tests in section 2.

## 6. Validation loop

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build          # expect "○ /privacy" (static)
pnpm test:smoke
pnpm test:system
```

**Manual check**
1. `pnpm build && pnpm start`, open http://localhost:3000/privacy at 375 px and desktop, light and dark.
2. Tab through the page: the home link and each table region show a focus ring.
3. Lighthouse on localhost (Performance, Accessibility).

## 7. Final checklist
- [x] Every testable AC in section 2 has a passing test; AC3 and AC4 deferred with a named owner story
- [x] All validation levels pass
- [x] Nothing in section 3 was changed
- [x] New environment variable added to `.env.example` with no real value
- [ ] AI prompt changed → not applicable
- [x] `CLAUDE.md` commands: no new scripts

## 8. Open questions and risks
- **Supabase region (product owner):** the text says the main database is in `{{SUPABASE_REGION}}`. The production project does not exist yet, so the config uses **Singapore** (the closest region to Vietnam). Confirm it when the project is created, or change `PRIVACY_POLICY_CONFIG.supabaseRegion`.
- **Contact email (product owner):** set `NEXT_PUBLIC_CONTACT_EMAIL` on Vercel (Production, and Preview if wanted) before the first production deploy; production builds fail without it on purpose.
- **Last updated date:** set to the approval date, 2026-12-10. Change `PRIVACY_POLICY_CONFIG.lastUpdated` whenever the text changes.
- **Deviation from the story's tech note:** the content file moved from `docs/requirements/auth/` to `src/content/` so it is bundled with the app and edits to it run the app tests in CI.

- **AC7 follow-up:** Lighthouse CI is not in the pipeline yet; AC7 is checked by hand until the planned Lighthouse CI story adds it.

**Code review (code-reviewer agent), fixed:** each table region now has its own accessible name built from its header cells; the focus test tabs through every link and table region instead of the home link only; new dependencies pinned to exact versions like the others; the story's technical note now says `NEXT_PUBLIC_CONTACT_EMAIL` is required for production. Not done: `@axe-core/playwright` (contrast is covered by the manual Lighthouse run; worth adding with Lighthouse CI).

**Second review (approved by the product owner), fixed:**
1. The contact email is required by every production build (Vercel Production, self-hosted, local `pnpm build`), not only on Vercel. Only CI test runs, Vercel preview/development and `pnpm dev` may show the placeholder (`isContactEmailRequired()`). `VERCEL_ENV=production` is checked before `CI`, because Vercel sets `CI=1` in its own builds.
2. The email check accepts only letters, digits and `. _ % + -`, and `_` is escaped in the link text, so the address cannot turn into italics or other markdown.
3. The content file is imported with `?raw` and bundled at build time instead of `readFileSync` at runtime.
4. The focus test no longer depends on Tab order: it numbers every link and table region, tabs through the page and checks each one was reached with a visible focus ring.

**Results (2026-12-17):** lint, typecheck, 33 unit tests, build (`○ /privacy`) and 8 Playwright tests pass. Lighthouse on localhost: Performance 100, Accessibility 100, LCP 0.8 s.
