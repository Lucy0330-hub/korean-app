# Solution Design: [Epic / feature name]

_Lives in Confluence (space "Software Development" `SD`, folder "Solution Design"); add its link to `docs/design/README.md`. One page per Epic or major feature. Written before the first PRP of the Epic; `/generate-prp` reads it. Keep it at the system level: how the parts fit together and why. Per-story file-by-file detail belongs in the PRP, single decisions in an ADR._

| Field | Value |
|---|---|
| Status | Draft / In review / Approved / Superseded |
| Epic | KOR-___ |
| PRD | _link_ |
| Stories | KOR-___, KOR-___ |
| Related ADRs | ADR-___ |
| Author | |
| Last updated | YYYY-MM-DD |

## 1. Summary
_Three to five sentences: what is being built and the shape of the solution._

## 2. Context and constraints
- **Requirements driving the design:** _FR-xx / NFR-xx from the PRD that shape the architecture_
- **Constraints:** _cost (near zero), stack (Next.js App Router, Supabase, Vercel), skills, time_
- **Assumptions:**

## 3. Architecture overview
_A diagram (Mermaid or a Confluence whiteboard) of the components involved and how requests flow between browser, Next.js (server components, route handlers, proxy/middleware), Supabase (Auth, Postgres, Storage) and third parties._

```mermaid
flowchart LR
  Browser --> NextJS[Next.js on Vercel]
  NextJS --> Supabase[(Supabase)]
```

## 4. Components
| Component | Responsibility | Location in repo |
|---|---|---|
| | | `src/...` |

## 5. Key flows
_One sequence diagram or numbered list per important flow (happy path plus the main failure path)._

### 5.1 [Flow name]
1.

## 6. Data model
_Tables, columns, constraints, indexes, triggers. Every table: Row Level Security enabled and its policies listed._

| Table | Column | Type | Notes |
|---|---|---|---|
| | | | |

**RLS policies**
| Table | Policy | Operation | Rule |
|---|---|---|---|
| | | | |

**Migrations:** _how they are created and applied (tool, folder)_

## 7. API and interfaces
_Route handlers, server actions, RPCs, external APIs: inputs, outputs, errors._

| Interface | Type | Input | Output | Errors |
|---|---|---|---|---|
| | | | | |

## 8. Security
- Authentication and session handling:
- Authorization (RLS, server-side checks):
- Secrets and environment variables (what is public, what is server-only):
- Abuse cases and mitigations (rate limits, open redirects, enumeration):

## 9. Environments and configuration
| Setting | Local | Vercel preview | Staging | Production |
|---|---|---|---|---|
| | | | | |

New environment variables (also added to `.env.example`):

## 10. Testing strategy
| Level | What is covered | Tooling | Mocked / real |
|---|---|---|---|
| Unit | | Vitest | |
| E2E `@smoke` | | Playwright | |
| E2E `@system` | | Playwright | |
| Performance | | JMeter / Lighthouse (localhost only) | |

Test data and fixtures:

## 11. Alternatives considered
| Option | Why not chosen |
|---|---|
| | |

## 12. Risks and open questions
| Risk / question | Impact | Mitigation / owner |
|---|---|---|
| | | |

## 13. Rollout
_Order of stories, feature flags, migrations to run per environment, manual setup steps (dashboards, OAuth clients, DNS)._

## Change history
| Version | Date | Author | Changes |
|---|---|---|---|
| v0.1 | | | Initial draft |
