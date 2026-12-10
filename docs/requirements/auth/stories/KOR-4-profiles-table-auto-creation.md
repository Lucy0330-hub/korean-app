# KOR-4: [Learner] gets a profile automatically when an account is created

| Field | Value |
|---|---|
| Parent Epic | KOR-3 Accounts & Learning Progress |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-01, FR-02, FR-03) |
| Depends on | none |

---

## User Story
**As a** new learner
**I want** a profile (username, display name, level) to be created for me automatically when my account is created
**So that** the app can show my name and later attach my learning progress to me, without an extra setup step

## Context
- Applies to every sign-up method (email, Google); this story is the foundation for all other auth stories.
- Field rules (username format, display name defaults, level values) are in the PRD section 5, "Field rules".
- No UI in this story. It is database and security work, verified by integration tests.

## Acceptance Criteria

**AC1: Table structure**
- **Given** the migrations have been applied to a local Supabase database
- **When** I inspect the `public.profiles` table
- **Then** it has `id` (uuid, primary key, foreign key to `auth.users(id)` with `ON DELETE CASCADE`), `username` (text, not null), `display_name` (text, not null), `level` (text, not null, default `beginner`, restricted by a check constraint to `beginner`, `topik1`, `topik2`, `topik3`, `topik4`, `topik5`, `topik6`), `created_at` and `updated_at` (timestamptz, not null)
- **And** a unique index exists on `lower(username)`

**AC2: Row Level Security is enabled**
- **Given** the migration has been applied
- **When** I check `pg_class.relrowsecurity` for `public.profiles`
- **Then** RLS is enabled
- **And** the table was never present without RLS (RLS is enabled in the same migration that creates it)

**AC3: Profile created for an email user**
- **Given** no user exists with the email `a@example.test`
- **When** a user is created with that email (any method)
- **Then** exactly one `profiles` row exists with `id` equal to the new user id
- **And** `username` matches `^hoc_[a-z0-9]{8}$`, `display_name` is `a` (the part before `@`), and `level` is `beginner`

**AC4: Profile created for Google users**
- **Given** a user is created through Google with the name "Nguyễn Linh"
- **When** the user row is inserted into `auth.users`
- **Then** a profile exists with `display_name` "Nguyễn Linh" and a valid generated username
- **And** if the metadata has no name and the email is empty or unusable, `display_name` falls back to "Học viên"

**AC5: Users read and update only their own row**
- **Given** users A and B both exist and I am authenticated as A
- **When** I select from `profiles`
- **Then** I get only A's row
- **When** I try to update B's row
- **Then** zero rows are affected
- **When** I update my own `display_name`
- **Then** the update succeeds and `updated_at` changes

**AC6: Anonymous and forbidden operations are blocked**
- **Given** I am not authenticated (anon role)
- **When** I select from `profiles`
- **Then** I get zero rows
- **Given** I am authenticated as A
- **When** I try to insert a profile row, delete my row, or change my `id`
- **Then** each operation is rejected or affects zero rows

**AC7: Username uniqueness (edge case)**
- **Given** a profile with the username `linh_01` exists
- **When** another user tries to set their username to `LINH_01`
- **Then** the database rejects it with a unique violation (case-insensitive)

**AC8: Trigger never blocks sign-up (negative case)**
- **Given** a generated username collides with an existing one, or the metadata contains an invalid display name (empty or longer than 50 characters)
- **When** a new user is created
- **Then** user creation still succeeds
- **And** the profile is created with a regenerated unique username and a safe default display name

**AC9: Invalid level rejected (edge case)**
- **Given** I am authenticated as A
- **When** I update my `level` to `expert` or `topik7`
- **Then** the database rejects the update (check constraint)

## Technical notes
- Related DB objects: `public.profiles`; function `public.handle_new_user()` (`SECURITY DEFINER`, `SET search_path = ''`); trigger `on_auth_user_created` `AFTER INSERT ON auth.users`.
- Drizzle ORM cannot express the trigger or the `auth.users` FK cleanly: define the table in the Drizzle schema, and add the function, trigger, RLS policies and the `lower(username)` index in a hand-written SQL migration. Keep one source of truth for migrations (decide Drizzle migrations vs `supabase/migrations`; record the choice in an ADR from `docs/templates/06-adr.md`).
- RLS policies: `select` using `auth.uid() = id`; `update` using `auth.uid() = id` with check `auth.uid() = id`; no insert or delete policy for `authenticated`. `updated_at` maintained by trigger.
- Display name source order: `raw_user_meta_data->>'full_name'` or `'name'`, else email local part, else "Học viên". Username generation retries on collision.
- New environment variables (add to `.env.example`, no real values): `NEXT_PUBLIC_SUPABASE_URL=`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=`, `DATABASE_URL=` (migrations, server only).
- Calls the AI? No.

## Required tests

| TC ID | Title | Level | Tag |
|---|---|---|---|
| TC-AUTH-001 | Profile auto-created with defaults for an email user | Integration (Vitest + local Supabase) | @smoke |
| TC-AUTH-002 | RLS: user reads and updates only own row; anon sees nothing | Integration | @smoke |
| TC-AUTH-003 | Profile auto-created from Google metadata | Integration | @system |
| TC-AUTH-004 | Username unique case-insensitively; trigger survives collision and bad metadata | Integration | @system |
| TC-AUTH-005 | Insert, delete, id change and invalid level are rejected | Integration | @system |

- [ ] Unit tests (Vitest): display-name and username generation helpers if implemented in TypeScript
- [ ] Integration tests as above
- [ ] E2E tests (Playwright): none for this story (covered indirectly by KOR-5)
- [ ] Test cases in Qase/Confluence: TC-AUTH-001 to TC-AUTH-005
- [ ] Performance test (JMeter): not needed (no API)

## Definition of Ready (before pulling into a sprint)
- [ ] Clear Acceptance Criteria
- [ ] Story points estimated
- [ ] No blocking open questions (level values decided in PRD section 16)
- [ ] Design available (not applicable, no UI)

## Definition of Done
- [ ] Code merged into `main` via PR
- [ ] CI green (lint, unit, Playwright, JMeter smoke, Lighthouse)
- [ ] Every AC covered by an automated test or a manual test case
- [ ] Verified on the Preview URL (staging database migrated)
- [ ] Related docs updated (`CLAUDE.md` commands for migrations; `.env.example`)

**Story points:** ___
