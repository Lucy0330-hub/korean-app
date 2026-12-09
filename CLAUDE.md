@AGENTS.md

# Korean Learning App

A web app for Vietnamese learners of Korean. It is also a practice project for AI features, Playwright testing, performance testing and CI/CD, so prefer approaches that teach the standard way of doing things and keep running costs close to zero.

## Stack

| Area | Choice |
|---|---|
| Frontend + API | Next.js (App Router, TypeScript, Tailwind CSS), `src/` layout |
| Database + Auth | Supabase (Postgres) via Drizzle ORM — planned |
| AI | `aiProvider` abstraction: Ollama locally, Claude Haiku in production, `mock` in tests — planned |
| E2E tests | Playwright — planned |
| Performance tests | JMeter (API, non-GUI mode) + Lighthouse CI (frontend) — planned |
| CI/CD | GitHub Actions + Vercel; Jenkins locally for learning — planned |
| Project management | Jira (project key `KOR`) + Confluence |

## Commands

```bash
pnpm dev      # run locally at http://localhost:3000
pnpm build    # production build
pnpm lint     # ESLint
```

Add new commands here as they are introduced (tests, migrations, seeding).

## Conventions

- **Language:** all code, comments, docs, templates and commit messages are written in English.
- **Branches:** `<type>/KOR-<number>-<short-description>`, e.g. `feat/KOR-12-flashcard-flip`.
- **Commits:** Conventional Commits with the Jira key, e.g. `feat(KOR-12): add flashcard flip animation`.
- **Tests:** Playwright test titles start with the test case ID, e.g. `[TC-HANGUL-001] ...`, and use the tags `@smoke`, `@regression`, `@ai-live`.
- Full workflow: `CONTRIBUTING.md`. Document templates: `docs/templates/`.

## Ground rules

- Never commit `.env*` files, API keys or passwords. New environment variables go into `.env.example` with no real values.
- Never load test Vercel, Supabase cloud or the AI API — performance tests run against localhost only.
- Never let Playwright write or delete data in Production.
- Mock the AI in E2E tests; real AI calls only in tests tagged `@ai-live`.
- Every new database table has Row Level Security enabled.
- Changing an AI prompt means updating its AI Prompt Spec (`docs/templates/07-ai-prompt-spec.md`).

## Agents

Project subagents live in `.claude/agents/`:

- `ba-writer` — PRDs, user stories and acceptance criteria from the templates
- `qa-automation` — test cases and Playwright tests
- `code-reviewer` — read-only review of the current diff
