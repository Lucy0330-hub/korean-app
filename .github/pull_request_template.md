## Jira
KOR-___

## What changed
_Short description of what this PR does and why._

## Type of change
- [ ] ✨ New feature
- [ ] 🐛 Bug fix
- [ ] ♻️ Refactor (no behavior change)
- [ ] 🧪 Tests added / updated
- [ ] 🛠 CI/CD, configuration
- [ ] 📝 Documentation

## How to test
1.
2.

## Checklist
**Code**
- [ ] Self-reviewed the diff
- [ ] No secrets, `.env.local` or API keys committed
- [ ] New environment variables added to `.env.example` and Vercel

**Tests**
- [ ] Unit tests added / updated and passing (`pnpm test`) — **required**
- [ ] Functional Playwright tests added / updated (`tests/e2e/`) — **required** for user-facing changes
- [ ] Smoke and system suites passing locally (`pnpm test:smoke`, `pnpm test:system`)
- [ ] New tests have a `[TC-...]` ID and the `@smoke` / `@system` tag
- [ ] API changes: JMeter smoke run locally

**Database**
- [ ] Migration included: tested on local Supabase
- [ ] New tables have Row Level Security enabled

**AI**
- [ ] Prompt / model changed: AI Prompt Spec updated and evaluation cases run
- [ ] Mock files in `tests/fixtures/ai/` added / updated

**Docs**
- [ ] Related docs updated (README, Confluence)

## Screenshots (for UI changes)
| Before | After |
|---|---|
| | |
