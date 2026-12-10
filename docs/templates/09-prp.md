# PRP: [Feature or story name]

A PRP (Product Requirement Prompt) is the brief an AI coding agent works from. It does **not** repeat the PRD or user story: it links to them and adds what the agent needs to build the change in one pass — the codebase context, an ordered plan, and the commands that prove the work is done.

PRP = requirements (PRD + user story) + architecture (Solution Design) + curated codebase context + implementation blueprint + validation loop

Generate one with `/generate-prp KOR-<n>` (or a path to the story) and run it with `/execute-prp <path-to-prp>`. Save PRPs under `docs/prps/`, one file per story, named `KOR-<number>-<short-description>.md`.

| Field | Value |
|---|---|
| Jira Story | KOR-___ |
| User story | `docs/requirements/<feature>.md` (section / story ID) |
| PRD | `docs/requirements/<feature>.md` (FR-xx) |
| Solution Design | _Confluence link, or `docs/design/<feature>-solution-design.md`_ |
| AI Prompt Spec | _Link, or "none"_ |
| Status | Draft / Ready / Done |
| Confidence (1–10) | _How likely the agent succeeds in one pass_ |
| Last updated | YYYY-MM-DD |

---

## 1. Goal
_One or two sentences: the end state when this PRP is done._

## 2. Done when
Copy each Acceptance Criterion from the story and name the test that proves it.

| AC | Proof | Test file / ID |
|---|---|---|
| AC1: _short name_ | Playwright `@smoke` / `@system` | `tests/e2e/<module>/<name>.spec.ts` · `[TC-___-001]` |
| AC2: | Vitest | `tests/unit/<name>.test.ts` |

## 3. Out of scope
_What the agent must not build or change, even if it seems helpful._
-

## 4. Context the agent must read

**Docs**
| Source | Why |
|---|---|
| `node_modules/next/dist/docs/<guide>` | This Next.js version differs from training data (see `AGENTS.md`) |
| _URL or file_ | |

**Existing code to follow**
| File | Pattern to copy |
|---|---|
| `src/...` | _e.g. how pages fetch data, how components are styled_ |

**Gotchas**
_Known traps in this codebase or library. Be specific._
- Next.js: read the relevant guide in `node_modules/next/dist/docs/` before using any Next API; heed deprecation notices.
- Database: every new table has Row Level Security enabled.
- AI: call the model only through `aiProvider`; E2E tests use mocks from `tests/fixtures/ai/`.
-

## 5. Implementation blueprint

**Files**
| Action | Path | Purpose |
|---|---|---|
| Create | | |
| Modify | | |

**Data model / types** _(if any)_
```ts
// Types, Drizzle schema or API request/response shapes
```

**Tasks, in order**
1. _Task_ — files: `...` — notes: ...
2.
3. Write or update tests for every row in section 2.

**Pseudocode** _(only for non-obvious logic)_
```
```

## 6. Validation loop
The agent runs each level, fixes failures, and reruns until all pass. Do not move to the next level while the current one fails. The levels mirror the CI pipeline (`.github/workflows/ci.yml`), so a green loop here means a green PR.

```bash
# Level 1: syntax, style and types
pnpm lint
pnpm typecheck

# Level 2: unit tests
pnpm test

# Level 3: build
pnpm build

# Level 4: end-to-end against the production build (AI mocked)
pnpm test:smoke
pnpm test:system
```

**Manual check**
_Steps on `pnpm dev` at http://localhost:3000 for anything tests cannot see (layout, animation, keyboard use)._
1.

## 7. Final checklist
- [ ] Every AC in section 2 has a passing test
- [ ] All validation levels pass
- [ ] Nothing in section 3 was changed
- [ ] New environment variables added to `.env.example` with no real values
- [ ] AI prompt changed → AI Prompt Spec updated
- [ ] `CLAUDE.md` commands updated if new scripts were added

## 8. Open questions and risks
_Anything the agent should stop and ask about instead of guessing._
-
