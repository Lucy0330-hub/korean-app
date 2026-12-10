---
description: Generate a PRP (implementation brief for an AI agent) from a user story or PRD
argument-hint: <path-to-story-or-prd> [story ID]
---

Write a PRP for: $ARGUMENTS

A PRP turns an approved story into a brief an AI agent can build from in one pass. You research and write; you do not implement anything.

## Steps

1. **Read the requirements.** Open the file in the arguments and the story it names. If there is no story with Given/When/Then acceptance criteria yet, stop and suggest running the `ba-writer` agent first.
2. **Read the template:** `docs/templates/09-prp.md`. Follow its sections exactly.
3. **Research the codebase.**
   - Read `CLAUDE.md`, `AGENTS.md` and `CONTRIBUTING.md`.
   - Find existing files the change should copy patterns from (pages, components, API routes, tests). Name real paths; never invent one.
   - Check `package.json` for which scripts exist. Only list validation commands that exist today; put missing ones under "Open questions and risks".
4. **Research the framework.** For every Next.js API the change touches, find the matching guide in `node_modules/next/dist/docs/` and list it under "Context the agent must read". Note any deprecation or breaking change as a gotcha.
5. **AI features.** If the story calls an AI model, link the AI Prompt Spec (or note that one must be written from `docs/templates/07-ai-prompt-spec.md`) and plan mocks in `tests/fixtures/ai/`.
6. **Write the PRP** to `docs/prps/KOR-<number>-<short-description>.md` (use `KOR-___` if no Jira key is given). Map every acceptance criterion to a named test. Keep the task list ordered so each step builds on the previous one.
7. **Score confidence** from 1 to 10 for a one-pass build, and explain anything below 7 under "Open questions and risks".

## Rules
- Write in English.
- Link to the PRD and story; do not copy their text beyond the acceptance criteria.
- Do not modify code, tests or other docs.
- When the requirements are unclear, list the question instead of guessing.

Finish with the PRP's path, its confidence score and any open questions.
