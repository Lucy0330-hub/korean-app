# Contributing Guide

## Workflow
1. Pick up a Jira issue (e.g. `KOR-12`) and move it to **In Progress**
2. Create a branch from `main`
3. Write code + tests
4. Push and open a PR using the template, including the Jira key
5. CI green → self-review on the Preview URL → squash merge
6. Move the Jira issue to **Done**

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
supabase start           # start local Supabase (Docker)
pnpm db:migrate          # run migrations
pnpm db:seed             # load sample data
pnpm test                # unit tests (Vitest)
pnpm test:e2e            # Playwright
pnpm test:e2e --grep @smoke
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

## Ground rules
- **Never** commit `.env.local`, API keys or passwords
- **Never** load test Vercel, Supabase cloud or the AI API
- **Never** let Playwright write / delete data in Production
- Every new table must have Row Level Security enabled
- Changing an AI prompt means updating its AI Prompt Spec

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green
- [ ] Every Acceptance Criterion has a test
- [ ] Verified on the Preview URL
- [ ] Docs updated
