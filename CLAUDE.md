@AGENTS.md

# Korean Learning App

A web app for Vietnamese learners of Korean. It is also a practice project for AI features, Playwright testing, performance testing and CI/CD, so prefer approaches that teach the standard way of doing things and keep running costs close to zero.

## Stack

| Area | Choice |
|---|---|
| Frontend + API | Next.js (App Router, TypeScript, Tailwind CSS), `src/` layout |
| Database + Auth | Supabase (Postgres + Auth); SQL migrations in `supabase/migrations` (ADR-001), DB tests with pgTAP |
| AI | `aiProvider` abstraction: Ollama locally, Claude Haiku in production, `mock` in tests — planned |
| Unit tests | Vitest + React Testing Library |
| E2E tests | Playwright (smoke + system suites) |
| Performance tests | JMeter (API, non-GUI mode) + Lighthouse CI (frontend) — planned |
| CI/CD | GitHub Actions on every PR (required to merge) + Vercel; Jenkins locally for learning — planned |
| Project management | Jira (project key `KOR`) + Confluence |

## Commands

```bash
pnpm dev      # run locally at http://localhost:3000
pnpm build    # production build
pnpm lint     # ESLint
pnpm typecheck        # TypeScript, no emit
pnpm test             # unit tests (Vitest), single run
pnpm test:watch       # unit tests in watch mode
pnpm test:e2e         # all Playwright tests (builds and starts the app)
pnpm test:smoke       # Playwright tests tagged @smoke
pnpm test:system      # Playwright tests tagged @system; auth tests need db:start and .env.local (see .env.example)
pnpm db:start         # start local Supabase (needs Docker, e.g. OrbStack, and the Supabase CLI)
pnpm db:stop          # stop local Supabase
pnpm db:reset         # recreate the local database and apply all migrations
pnpm test:db          # database tests (pgTAP in supabase/tests/database), needs db:start
supabase migration new <name>   # create a new SQL migration
```

Add new commands here as they are introduced (tests, migrations, seeding).

## Conventions

- **Language:** all code, comments, docs, templates and commit messages are written in English.
- **Branches:** `<type>/KOR-<number>-<short-description>`, e.g. `feat/KOR-12-flashcard-flip`.
- **Commits:** Conventional Commits with the Jira key, e.g. `feat(KOR-12): add flashcard flip animation`.
- **Tests:** Playwright test titles start with the test case ID, e.g. `[TC-HANGUL-001] ...`, and use the tags `@smoke`, `@system`, `@ai-live`.
- Full workflow: `CONTRIBUTING.md`. Document templates: `docs/templates/`.

## Ground rules

- Never commit `.env*` files, API keys or passwords. New environment variables go into `.env.example` with no real values.
- Never load test Vercel, Supabase cloud or the AI API — performance tests run against localhost only.
- Never let Playwright write or delete data in Production.
- Mock the AI in E2E tests; real AI calls only in tests tagged `@ai-live`.
- Every new database table has Row Level Security enabled.
- Changing an AI prompt means updating its AI Prompt Spec (`docs/templates/07-ai-prompt-spec.md`).

## Pull request rules

Every PR must meet these rules. Branch protection on `main` enforces the last one.

1. **Unit tests**: new or changed logic in `src/` comes with Vitest tests (`*.test.ts(x)` next to the code or in `tests/unit/`).
2. **Functional tests**: new or changed user-facing behavior comes with Playwright tests in `tests/e2e/`, tagged `@smoke` and/or `@system`.
3. **Pipeline**: opening or updating a PR runs `.github/workflows/ci.yml`: lint, typecheck, build and the smoke suite always run; unit tests run only when the PR changes app/UI code (`src/`, `public/`, `tests/`, dependencies or build/test config); the system suite runs on those changes and on `supabase/` changes; DB tests (pgTAP) run only when the PR changes `supabase/` or the workflow. Skipped jobs count as passed.
4. **Merge gate**: a PR can be merged into `main` only when every pipeline job passes and every review conversation is resolved. No direct pushes to `main`.

The `test-presence` job fails a PR that changes `src/` without touching any test file. Docs-only or config-only PRs are not affected.

The PR title must have the Jira key, `<type>(KOR-<number>): <description>`; `.github/workflows/pr-title.yml` checks it.

`.github/workflows/ai-review.yml` also has Claude review each PR when it opens (label `ai-review` to rerun), using the checklist in `.claude/agents/code-reviewer.md`. The job is not a required check, but its comments must be resolved before a merge. `.github/workflows/ai-fix.yml` then has Claude fix and resolve the open review comments.

## Agents

Project subagents live in `.claude/agents/`:

- `ba-writer` — PRDs, user stories and acceptance criteria from the templates
- `qa-automation` — test cases and Playwright tests
- `code-reviewer` — read-only review of the current diff
- `review-fixer` — fixes unresolved review comments on a PR; also runs in CI after each review
- `learning-notes` — after a story is implemented, writes a Vietnamese study note (steps, tools, outputs, gotchas, alternatives) and updates the project overview page in Confluence

## PRP workflow

For features that touch several files, hand the work to an agent through a PRP (Product Requirement Prompt): PRD and user story (`ba-writer`) → Solution Design for the Epic → `/generate-prp KOR-<n>` → `/execute-prp docs/prps/<file>.md` → `code-reviewer` → `learning-notes`. Template: `docs/templates/09-prp.md`. Small fixes and UI tweaks need no PRP.

Where documents live:

| Document | Answers | Location |
|---|---|---|
| PRD | What and why | `docs/requirements/<feature>/` |
| User story | One shippable slice + acceptance criteria | Jira (tracking) + `docs/requirements/<feature>/stories/` (source of truth) |
| Solution Design | How the system is designed for an Epic | Confluence space `SD`, folder "Solution Design" (template `docs/templates/10-solution-design.md`); index of links in `docs/design/README.md` |
| ADR | One technical decision and why | `docs/adr/` |
| PRP | Implementation brief for an agent, one per story | `docs/prps/` |
| Learning note | How a story was built and why, for learning (Vietnamese) | Confluence space `SD`, folder "Learning Notes" (template `docs/templates/11-learning-note.md`); index in `docs/learning/README.md` |
| Project overview | The whole project today: architecture, components, protocols, stack, workflow (Vietnamese; source of truth for the big picture) | Confluence space `SD`, folder "Learning Notes" (template `docs/templates/12-project-overview.md`); link in `docs/learning/README.md`; updated by `learning-notes` after every story |

Jira site: `vantt0330.atlassian.net`, project `KOR`.
