# Test Case Template

## Conventions
- **Test case ID:** `TC-<MODULE>-<3 digits>`, e.g. `TC-HANGUL-001`, `TC-AUTH-004`, `TC-AI-002`
- **Modules:** HANGUL, VOCAB, SRS, AUTH, AI, PROFILE
- **Link to Playwright:** start the test title with the test case ID for traceability
  ```ts
  test('[TC-HANGUL-001] Flipping a flashcard shows the romanization @smoke', async ({ page }) => { ... });
  ```
- **Tags:** `@smoke` (critical path, every PR and after every deploy), `@system` (full functional suite, PRs that change app/UI code), `@ai-live` (calls the real AI, run manually)

---

## Blank template

| Field | Value |
|---|---|
| ID | TC-____-___ |
| Title | |
| Jira Story | KOR-___ (AC_) |
| Priority | High / Medium / Low |
| Type | Functional / UI / Security / Accessibility / AI |
| Automation | Manual / Automated / Planned |
| Test file | `tests/e2e/...spec.ts` |
| Tags | |

**Preconditions**
-

**Test data**
-

**Steps and expected results**

| # | Step | Expected result |
|---|---|---|
| 1 | | |
| 2 | | |

**Execution results**

| Date | Environment | Browser | Result | Bug | Executed by |
|---|---|---|---|---|---|
| | | | Pass / Fail / Blocked | | |

---

## Filled-in example

| Field | Value |
|---|---|
| ID | TC-HANGUL-001 |
| Title | Flipping a flashcard shows the romanization |
| Jira Story | KOR-12 (AC1) |
| Priority | High |
| Type | Functional |
| Automation | Automated |
| Test file | `tests/e2e/hangul/flashcard.spec.ts` |
| Tags | `@smoke` `@system` |

**Preconditions**
- Basic consonant set is seeded
- No sign-in required

**Test data**
- First card: "ㄱ", romanization "g/k"

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/hangul/consonants` | First card shows "ㄱ" on the front |
| 2 | Click the card | Card flips and shows "g/k" |
| 3 | Click the card again | Card returns to the front and shows "ㄱ" |

---

## AI feature example (mocked)

| Field | Value |
|---|---|
| ID | TC-AI-001 |
| Title | Show a correction when the learner writes an incorrect sentence |
| Automation | Automated (mocked with `page.route`) |
| Mock file | `tests/fixtures/ai/correction-wrong-particle.json` |

| # | Step | Expected result |
|---|---|---|
| 1 | Enter "저는 학생이 입니다" and click "Check" | Loading state is shown |
| 2 | Wait for the (mocked) response | Corrected sentence "저는 학생입니다" and an explanation are shown |
| 3 | Mock returns a 500 error | "AI is busy, please try again" message and a Retry button are shown |
