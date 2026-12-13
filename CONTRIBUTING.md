# Contributing Guide

## Workflow
1. Pick up a Jira issue (e.g. `KOR-12`) and move it to **In Progress**
2. Create a branch from `main`
3. Write code + unit tests + functional (Playwright) tests. For a multi-file feature, generate a PRP first (`/generate-prp`, template `docs/templates/09-prp.md`) and build from it (`/execute-prp`)
4. Push and open a PR using the template, including the Jira key
5. The PR triggers the CI pipeline (see below)
6. Pipeline green → self-review on the Preview URL → squash merge
7. Move the Jira issue to **Done**

## Branch naming
```
<type>/KOR-<number>-<short-description>
```
Examples:
- `feat/KOR-12-flashcard-flip`
- `fix/KOR-30-srs-not-saved`
- `test/KOR-41-playwright-auth`
- `chore/KOR-50-jmeter-ci`

## Commit convention (Conventional Commits)
```
<type>(KOR-<number>): <imperative description>
```
Examples:
- `feat(KOR-12): add flashcard flip animation`
- `fix(KOR-30): save SRS review result after refresh`
- `test(KOR-12): add e2e test for flashcard flip`

| Type | Use for |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `test` | Adding / updating tests |
| `refactor` | Restructuring code without changing behavior |
| `perf` | Performance improvement |
| `docs` | Documentation |
| `ci` | GitHub Actions, Jenkins |
| `chore` | Config, dependency updates |

Including `KOR-xx` in branch names and commits lets Jira link them automatically.

## Common commands
```bash
pnpm dev                 # run the app locally
pnpm db:start            # start local Supabase (Docker + Supabase CLI)
pnpm db:reset            # recreate the local database and apply migrations
pnpm test:db             # database tests (pgTAP)
supabase migration new <name>   # new SQL migration in supabase/migrations (ADR-001)
pnpm lint                # ESLint
pnpm typecheck           # TypeScript
pnpm test                # unit tests (Vitest)
pnpm test:e2e            # all Playwright tests
pnpm test:smoke          # Playwright @smoke suite
pnpm test:system         # Playwright @system suite
jmeter -n -t tests/perf/api-smoke.jmx -JBASE_URL=http://localhost:3000 -l results.jtl
```

## Test folder structure
```
tests/
 ├─ unit/            # Vitest
 ├─ e2e/             # Playwright, grouped by module (hangul/, auth/, ai/)
 │   └─ pages/       # Page Object Model
 ├─ fixtures/ai/     # Mocked AI responses
 └─ perf/            # JMeter test plans (.jmx) and CSV data
```

## Pull request rules
Every PR must include:
- **Unit tests** (Vitest) for new or changed logic
- **Functional tests** (Playwright) for new or changed user-facing behavior, tagged `@smoke` and/or `@system`

Opening or updating a PR runs the **CI pipeline** (`.github/workflows/ci.yml`):

| Stage | Job | What it does | Runs |
|---|---|---|---|
| Setup | `changes` | Detects whether the PR changes app/UI code | Always |
| Basic checks | `lint` | ESLint | Always |
| | `typecheck` | `next typegen && tsc --noEmit` | Always |
| | `unit` | Vitest | Only on app/UI changes |
| | `build` | `next build` | Always |
| | `test-presence` | Fails if `src/` changed but no test file did | Always on PRs |
| Test suite | `smoke` | Playwright `@smoke` tests against the production build | Always |
| | `system` | Playwright `@system` tests, after smoke passes | Only on app/UI changes |

"App/UI changes" means any change under `src/`, `public/` or `tests/`, to `package.json` / `pnpm-lock.yaml`, to Next.js, TypeScript, PostCSS, Vitest or Playwright config, `.nvmrc`, or the CI workflow itself. A PR that only touches docs, templates or agent files skips unit and system tests. Skipped jobs count as passed, so such a PR can still merge.

`main` is protected: a PR can be merged only when **every job passes**, and nobody pushes to `main` directly.

### Test tags
| Tag | Meaning | When it runs |
|---|---|---|
| `@smoke` | Critical paths, fast | Every PR, after every deploy |
| `@system` | Full functional / system suite | PRs with app/UI changes |
| `@ai-live` | Calls the real AI | Manually only |

## Ground rules
- **Never** commit `.env.local`, API keys or passwords
- **Never** load test Vercel, Supabase cloud or the AI API
- **Never** let Playwright write / delete data in Production
- Every new table must have Row Level Security enabled
- Changing an AI prompt means updating its AI Prompt Spec

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] Unit tests and Playwright tests included
- [ ] CI pipeline green (required to merge)
- [ ] Every Acceptance Criterion has a test
- [ ] Verified on the Preview URL
- [ ] Docs updated
