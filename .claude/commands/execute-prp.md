---
description: Implement a PRP and loop on its validation commands until they pass
argument-hint: <path-to-prp>
---

Implement the PRP at: $ARGUMENTS

## Steps

1. **Load context.** Read the whole PRP, then every file and doc it lists under "Context the agent must read". Read the linked story's acceptance criteria.
2. **Check readiness.** If the PRP's status is not "Ready" or it has unanswered open questions that block the work, stop and report them instead of guessing.
3. **Branch.** Make sure you are on a branch named `<type>/KOR-<number>-<short-description>`, not `main`.
4. **Plan.** Turn the blueprint's tasks into a task list and work through them in order.
5. **Implement.** Follow the patterns the PRP names. Stay inside its scope; anything in "Out of scope" stays untouched.
6. **Validate.** Run each level of the PRP's validation loop in order. When a command fails, read the error, fix the cause (not the test, unless the test is wrong), and rerun. Move to the next level only when the current one passes.
7. **Check acceptance.** Confirm every row of "Done when" has a passing test, then go through the final checklist.
8. **Update the PRP.** Set its status to "Done" and note any deviation from the blueprint under "Open questions and risks".
9. **Review.** Run the `code-reviewer` agent on the diff and fix what it finds.
10. **Learning note.** Run the `learning-notes` agent with the Jira key and a short brief of what happened: steps taken, validation failures and their causes, review findings and fixes, deviations from the PRP. It publishes the note to Confluence.

## Rules
- Follow `CLAUDE.md` ground rules: no secrets committed, AI mocked in E2E tests, Row Level Security on new tables.
- Do not commit or push unless asked. When asked, use `<type>(KOR-<number>): <description>`.

Finish with what was built, the result of each validation level, and anything left undone.
