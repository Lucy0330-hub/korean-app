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
pnpm test:system         # Playwright @system suite; auth tests need pnpm db:start and .env.local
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
| | `system` | Playwright `@system` tests against local Supabase, after smoke passes | Only on app/UI or `supabase/` changes |

"App/UI changes" means any change under `src/`, `public/` or `tests/`, to `package.json` / `pnpm-lock.yaml`, to Next.js, TypeScript, PostCSS, Vitest or Playwright config, `.nvmrc`, or the CI workflow itself. A PR that only touches docs, templates or agent files skips unit and system tests. Skipped jobs count as passed, so such a PR can still merge.

`main` is protected: a PR can be merged only when **every job passes** and every review conversation is resolved, and nobody pushes to `main` directly.

### PR title
The title follows the commit convention and has the Jira key, e.g. `feat(KOR-12): add flashcard flip animation`. `.github/workflows/pr-title.yml` checks this, and that the branch does not name another key. Jira uses the key to show the PR on the issue. A PR without an issue needs one first.

### AI review
Opening a PR (or marking a draft as ready) also runs `.github/workflows/ai-review.yml`: Claude reviews the change against `.claude/agents/code-reviewer.md` and comments on the PR.

- The review job is not a required check, but its comments must be resolved before a merge. It can be wrong: a comment can also be resolved with an explanation.
- New pushes do not trigger it again. Add the label `ai-review` to ask for another review.
- It uses the owner's Claude subscription through the repository secret `CLAUDE_CODE_OAUTH_TOKEN`. The token lasts one year; renew it with `claude setup-token`.

### AI fix
After each AI review, and whenever someone with write access submits a review, `.github/workflows/ai-fix.yml` has Claude work through the unresolved comments, following `.claude/agents/review-fixer.md`.

- It checks each comment, fixes the real problems, and pushes one commit if lint, typecheck and unit tests pass. CI then runs on that commit.
- It answers every thread and resolves the ones that are done. Threads marked "Needs a person" stay open; reply in the thread to have it try again.
- It cannot change `.github/`, `.claude/`, `CLAUDE.md` or `AGENTS.md`, and it never merges.
- It pushes with a deploy key (repository secret `AI_FIX_DEPLOY_KEY`), because a push with the workflow's own token does not start CI.

### Test tags
| Tag | Meaning | When it runs |
|---|---|---|
| `@smoke` | Critical paths, fast | Every PR, after every deploy |
| `@system` | Full functional / system suite | PRs with app/UI or `supabase/` changes |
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
