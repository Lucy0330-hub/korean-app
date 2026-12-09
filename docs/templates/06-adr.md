# ADR-[number]: [Decision title]

| Field | Value |
|---|---|
| Status | Proposed / Accepted / Superseded by ADR-___ |
| Date | YYYY-MM-DD |
| Deciders | |

## Context
_What needs to be decided? What constraints apply (cost, time, skills)?_

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A | | |
| B | | |

## Decision
_What we chose and why._

## Consequences
- **Positive:**
- **Negative / trade-offs:**
- **Follow-up work:**

---

## Filled-in example: ADR-001 Use Supabase as the database

| Field | Value |
|---|---|
| Status | Accepted |
| Date | 2026-12-10 |

**Context**
We need a database for users, vocabulary, the SRS review schedule and AI chat history. This is a learning project, so cost must be close to zero, and we want to spend most of our time on AI and Playwright.

| Option | Pros | Cons |
|---|---|---|
| Supabase | Built-in Auth, Storage, pgvector; runs locally via CLI | Free projects pause after a period of inactivity |
| Neon + Auth.js | DB branch per PR | Auth must be built ourselves, more time |
| MongoDB Atlas | Popular | Data is relational; NoSQL is a poor fit |

**Decision:** Use Supabase, accessed through Drizzle ORM.

**Consequences**
- Positive: Auth out of the box; local environment mirrors production
- Negative: needs a scheduled ping job so the free project is not paused
- Drizzle keeps a future move to another Postgres provider easy
