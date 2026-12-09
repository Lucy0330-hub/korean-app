# User Story Template (paste into the Jira issue description)

**Issue title:** [Learner] can [action]

---

## User Story
**As a** [new learner / signed-in learner / ...]
**I want to** [action]
**So that** [value]

## Context
_Extra information, PRD link (FR-xx), design link._

## Acceptance Criteria

**AC1: [short name]**
- **Given** [initial state]
- **When** [action]
- **Then** [expected result]

**AC2: [short name]**
- **Given**
- **When**
- **Then**

## Technical notes
- Related APIs / DB tables:
- New environment variables (remember to update `.env.example`):
- Calls the AI? → AI Prompt Spec link:

## Required tests
- [ ] Unit tests (Vitest)
- [ ] E2E tests (Playwright), tagged `@smoke` / `@regression`
- [ ] Test cases in Qase/Confluence: TC-___
- [ ] Performance test (JMeter), if the story adds or changes an API

## Definition of Ready (before pulling into a sprint)
- [ ] Clear Acceptance Criteria
- [ ] Story points estimated
- [ ] No blocking open questions
- [ ] Design available (for UI stories)

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green (lint, unit, Playwright, JMeter smoke, Lighthouse)
- [ ] Every AC covered by an automated test or a manual test case
- [ ] Verified on the Preview URL
- [ ] Related docs updated

**Story points:** ___

---

## Filled-in example

**Title:** [Learner] can flip a Hangul flashcard to see the romanization

**As a** beginner Korean learner
**I want to** click a Hangul card to see its Latin romanization
**So that** I can check whether I remember how to read it

**AC1: Flip card**
- **Given** I am on the Hangul basics page and the card shows "ㄱ"
- **When** I click the card
- **Then** the card flips and shows "g/k"

**AC2: Next card**
- **Given** the card is showing its back side
- **When** I click "Next"
- **Then** the next card appears on its front side

**AC3: Keyboard support**
- **Given** the card has focus
- **When** I press Space
- **Then** the card flips, same as a mouse click
