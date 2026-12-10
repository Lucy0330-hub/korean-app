---
description: Generate a PRP (implementation brief for an AI agent) from a user story or PRD
argument-hint: <Jira key like KOR-5, or path to a story / PRD>
---

Write a PRP for: $ARGUMENTS

A PRP turns an approved story into a brief an AI agent can build from in one pass. You research and write; you do not implement anything.

## Steps

1. **Read the requirements.**
   - If the argument is a Jira key (`KOR-<n>`), read the issue with the Atlassian connector (site `vantt0330.atlassian.net`): summary, status, parent Epic, links. The issue links to the story file in the repo; open it. If the connector is unavailable, find the story under `docs/requirements/**/stories/KOR-<n>-*.md`.
   - If the argument is a path, open that file.
   - The repo story file is the source of truth for acceptance criteria. If Jira and the file disagree, use the file and list the difference under "Open questions and risks".
   - If there is no story with Given/When/Then acceptance criteria yet, stop and suggest running the `ba-writer` agent first.
   - Read the PRD the story links to.
2. **Read the Solution Design** for the story's Epic. It is the architecture the PRP must follow (components, flows, data model, security, test strategy). Find its link in `docs/design/README.md` and read the page with the Atlassian connector (Confluence space `SD`, folder "Solution Design"). If the connector is unavailable, stop and ask for the page content instead of guessing. Do not contradict it; if the story cannot be built within it, stop and list the conflict. If no Solution Design exists for a multi-story Epic, say so and suggest writing one from `docs/templates/10-solution-design.md` first.
3. **Read the template:** `docs/templates/09-prp.md`. Follow its sections exactly.
4. **Research the codebase.**
   - Read `CLAUDE.md`, `AGENTS.md` and `CONTRIBUTING.md`.
   - Find existing files the change should copy patterns from (pages, components, API routes, tests). Name real paths; never invent one.
   - Check `package.json` for which scripts exist. Only list validation commands that exist today; put missing ones under "Open questions and risks".
5. **Research the framework.** For every Next.js API the change touches, find the matching guide in `node_modules/next/dist/docs/` and list it under "Context the agent must read". Note any deprecation or breaking change as a gotcha.
6. **AI features.** If the story calls an AI model, link the AI Prompt Spec (or note that one must be written from `docs/templates/07-ai-prompt-spec.md`) and plan mocks in `tests/fixtures/ai/`.
7. **Write the PRP** to `docs/prps/KOR-<number>-<short-description>.md` (use `KOR-___` if no Jira key is given). Map every acceptance criterion to a named test. Keep the task list ordered so each step builds on the previous one.
8. **Score confidence** from 1 to 10 for a one-pass build, and explain anything below 7 under "Open questions and risks".

## Rules
- Write in English.
- Link to the PRD, story, Jira issue and Solution Design; do not copy their text beyond the acceptance criteria and the design decisions this story depends on.
- Read Jira and Confluence only; do not create, edit or transition issues or pages.
- Do not modify code, tests or other docs.
- When the requirements are unclear, list the question instead of guessing.

Finish with the PRP's path, its confidence score and any open questions.
