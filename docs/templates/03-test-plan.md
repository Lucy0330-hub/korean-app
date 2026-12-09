# Test Plan: [Release / feature name]

| Field | Value |
|---|---|
| Release / Epic | KOR-___ |
| Author | |
| Status | Draft / Approved |
| Last updated | YYYY-MM-DD |

---

## 1. Introduction
_Which part of the app this plan covers; PRD link._

## 2. Scope

**In scope**
-

**Out of scope**
- _Example: native mobile app, load testing against cloud environments_

## 3. Test strategy by layer

| Layer | Tool | Target | When |
|---|---|---|---|
| Unit | Vitest | Helpers, SRS algorithm, `aiProvider` | Every PR |
| E2E | Playwright (Chromium) | Main flows, AI mocked | Every PR |
| Cross-browser E2E | Playwright (Chromium, Firefox, WebKit) | Full regression | Nightly |
| Server smoke | Playwright `@smoke` | Preview URL, Production | After every deploy |
| API performance | JMeter (non-GUI) | Main APIs | Smoke on every PR, load test nightly |
| Frontend performance | Lighthouse CI | Main pages | Every PR |
| AI quality | Evaluation cases in the AI Prompt Spec | Prompts and outputs | When the prompt or model changes |
| Manual / exploratory | Tester | UX, edge cases | Before release |

## 4. Test environments

| Environment | URL | Database | AI | Allowed tests |
|---|---|---|---|---|
| Local | http://localhost:3000 | Supabase local (Docker) | Ollama / mock | All |
| Preview | Vercel Preview URL | Supabase staging | mock / Haiku with limits | E2E `@smoke` |
| Production | Main domain | Supabase prod | Claude Haiku | E2E `@smoke`, read-only |

## 5. Test data
- Source: `seed.ts` (Hangul set, sample vocabulary, test accounts)
- Test account credentials: kept in seed files / GitHub Secrets, **never** written in docs
- Mocked AI data: `tests/fixtures/ai/*.json`

## 6. Entry criteria
- [ ] Stories meet the Definition of Ready
- [ ] Code deployed to the test environment
- [ ] Test data ready

## 7. Exit criteria
- [ ] 100% of High-priority test cases executed and passed
- [ ] ≥ 95% of all test cases passed
- [ ] No open Critical / Major bugs
- [ ] Performance thresholds in the Performance Test Plan met

## 8. Defect severity

| Severity | Definition | Example |
|---|---|---|
| Critical | App crash or data loss, no workaround | Cannot sign in |
| Major | Core feature broken, difficult workaround | SRS progress not saved |
| Minor | Small issue, main flow unaffected | Wrong button color |
| Trivial | Typo, alignment | |

## 9. Risks

| Risk | Mitigation |
|---|---|
| Non-deterministic AI output makes tests flaky | Mock AI in E2E; run live AI tests separately |
| Free Supabase project gets paused | Scheduled ping job; check before test runs |
| | |

## 10. Schedule

| Activity | Start | End | Owner |
|---|---|---|---|
| Write test cases | | | |
| Write automation | | | |
| Regression run | | | |
| Performance test | | | |

## 11. Reporting
- Playwright HTML report: GitHub Actions artifact / GitHub Pages
- JMeter HTML report: `reports/perf` artifact
- Summary: added to the Release Note
