# PRP: Profiles table created automatically on sign-up

| Field | Value |
|---|---|
| Jira Story | [KOR-4](https://vantt0330.atlassian.net/browse/KOR-4) |
| User story | `docs/requirements/auth/stories/KOR-4-profiles-table-auto-creation.md` |
| PRD | `docs/requirements/auth/prd-auth.md` (FR-01, FR-02, FR-03; section 5 "Field rules"; NFR Security: RLS, trigger) |
| Solution Design | [Solution Design: Account sign-up / sign-in (v1)](https://vantt0330.atlassian.net/wiki/spaces/SD/pages/360450), sections 6 (Data model), 8 (Security), 10 (Testing), 13 (Rollout step 1) |
| AI Prompt Spec | none |
| Status | Done |
| Confidence (1–10) | 7 |
| Last updated | 2026-12-10 |

---

## 1. Goal
Local Supabase runs from the repo (`supabase/`), and one SQL migration creates `public.profiles` with RLS, column grants and a trigger. The trigger gives every new `auth.users` row a profile and never blocks sign-up. pgTAP tests prove every AC, a new CI job runs them on every PR that touches the database, and ADR-001 records that SQL migrations in `supabase/migrations` are the source of truth.

## 2. Done when

All database tests are pgTAP files run by `supabase test db` (see the note under section 8 on why this replaces the story's "Vitest integration"). Each `ok`/`is`/`throws_ok` description starts with the TC ID.

| AC | Proof | Test file / ID |
|---|---|---|
| AC1: Table structure (columns, types, FK cascade, level default + check, unique index on `lower(username)`) | pgTAP `has_column`, `col_type_is`, `col_not_null`, `col_default_is`, `fk_ok`, index check | `supabase/tests/database/01_profiles_schema.test.sql` · `[TC-AUTH-001]` |
| AC2: RLS enabled in the same migration | pgTAP: `relrowsecurity` is true; review: `alter table … enable row level security` sits in the same migration file as `create table` | `01_profiles_schema.test.sql` · `[TC-AUTH-002]` |
| AC3: Profile for an email user (`hoc_` + 8, display name = email local part, `beginner`) | Insert into `auth.users`, assert exactly one row, regex, defaults | `02_profiles_trigger.test.sql` · `[TC-AUTH-001]` |
| AC4: Profile for a Google user ("Nguyễn Linh"); fallback "Học viên" | Insert with `raw_user_meta_data` `full_name` / `name`; insert with no name and empty email | `02_profiles_trigger.test.sql` · `[TC-AUTH-003]` |
| AC5: Read and update only own row; `updated_at` changes | As user A (role `authenticated` + JWT claims): select returns 1 row; update B affects 0 rows; update own `display_name` succeeds and `updated_at` advances | `03_profiles_rls.test.sql` · `[TC-AUTH-002]` |
| AC6: Anon sees 0 rows; insert, delete, `id` change rejected or 0 rows | As `anon`: select count = 0. As A: insert throws `42501`, delete affects 0 rows or throws, update of `id` throws `42501` | `03_profiles_rls.test.sql` · `[TC-AUTH-002]`, `[TC-AUTH-005]` |
| AC7: `LINH_01` vs `linh_01` unique violation | As B: update username to `LINH_01` throws `23505` | `04_profiles_constraints.test.sql` · `[TC-AUTH-004]` |
| AC8: Trigger survives username collision and bad display name | Collision: redefine `public.generate_username()` inside the test transaction to return an existing username first, then a fresh one; user insert succeeds with the fresh one. Bad metadata (`""`, 51 chars): user insert succeeds, display name falls back | `04_profiles_constraints.test.sql` · `[TC-AUTH-004]` |
| AC9: `expert` / `topik7` rejected | As A: update `level` throws `23514` | `04_profiles_constraints.test.sql` · `[TC-AUTH-005]` |

No Vitest or Playwright tests: this story adds no TypeScript and no UI (story "Required tests"; E2E coverage comes in KOR-5).

## 3. Out of scope
- No code under `src/`: no Supabase clients (`src/lib/supabase/*`), no `proxy.ts`, no DAL, no pages. They arrive in KOR-5/KOR-6/KOR-10.
- No Drizzle: do not install `drizzle-orm` / `drizzle-kit` or add a Drizzle schema (see section 8, Q1).
- No `@supabase/supabase-js` / `@supabase/ssr` dependencies.
- No auth settings in `supabase/config.toml` beyond what `supabase init` generates plus `project_id` (password policy, email templates, Google provider belong to KOR-5/KOR-7/KOR-8).
- Do not change the `smoke` or `system` CI jobs (they start using Supabase in KOR-5; see Q3).
- No staging or production Supabase project, no `supabase link`, no `supabase db push`.
- No lazy profile creation in `getProfile()` (Solution Design section 6 mentions it; it is TypeScript and belongs to KOR-5/KOR-11).
- Do not edit branch protection; the main session adds the "DB tests" required check after merge.

## 4. Context the agent must read

**Docs**
| Source | Why |
|---|---|
| Solution Design, section 6 "Data model" and 8 "Security" | Table, trigger, RLS and migration decisions this PRP implements |
| PRD section 5 "Field rules" | Username, display name and level rules |
| https://supabase.com/docs/guides/local-development/cli/getting-started | `supabase init`, `start`, `db reset`, `migration new` |
| https://supabase.com/docs/guides/local-development/testing/overview and https://supabase.com/docs/guides/database/extensions/pgtap | `supabase test db`, pgTAP file layout under `supabase/tests/database/` |
| https://supabase.com/docs/guides/auth/managing-user-data | Official `handle_new_user` trigger pattern (`security definer`, `set search_path = ''`) |
| https://supabase.com/docs/guides/database/postgres/row-level-security | Policy syntax, `(select auth.uid())` performance tip |
| https://github.com/supabase/setup-cli | CI action to install the CLI |
| `docs/templates/06-adr.md` | ADR format for ADR-001 |
| `node_modules/next/dist/docs/` | Not needed: this story touches no Next.js API |

**Existing code to follow**
| File | Pattern to copy |
|---|---|
| `.github/workflows/ci.yml` | Job layout, `changes` job outputs and the `if:` gating that lets skipped jobs count as passed |
| `.github/actions/setup/action.yml` | Composite action style, if you factor Supabase start-up into `.github/actions/supabase/` |
| `CLAUDE.md` "Commands" block, `CONTRIBUTING.md` line ~47 | Where to document new commands (CONTRIBUTING already mentions `supabase start`) |

**Gotchas**
- Database: every new table has Row Level Security enabled, in the same migration that creates it.
- `.gitignore` has `.env*`, which also ignores `.env.example`. Add `!.env.example` below it or the file will never be committed.
- Supabase grants `anon` and `authenticated` all table privileges by default, and execute on new functions in `public`. So:
  - `revoke insert, update, delete on public.profiles from anon, authenticated;` then `grant update (username, display_name, level) on public.profiles to authenticated;`. This blocks `id`, `created_at`, `updated_at` changes with `42501` (AC6).
  - Keep the default `select` grant: AC6 expects anon to get **zero rows**, not a permission error. RLS with no anon policy gives zero rows.
  - `revoke execute on function public.handle_new_user(), public.generate_username() from public, anon, authenticated;`. Otherwise PostgREST exposes `generate_username` as `/rpc/generate_username`.
- `set search_path = ''` in a function means every object must be schema-qualified (`public.profiles`, `pg_catalog.random()` is fine unqualified because `pg_catalog` is always searched). Do not depend on `pgcrypto` (lives in `extensions` on Supabase); generate the username with `random()`.
- `insert … on conflict` cannot target an expression index without repeating the expression; use a loop with `begin … exception when unique_violation` instead.
- The outer `exception when others then raise warning …; return new;` is what makes AC8 hold. Never re-raise from the trigger.
- `display_name` is `not null` (story AC1), so the trigger must always produce a value: metadata name (trimmed, 1–50 chars) → email local part (trimmed, `left(…, 50)`, non-empty) → `'Học viên'`.
- AC7 expects a **unique** violation for `LINH_01`. If you add a username format check, it must allow uppercase (`'^[A-Za-z0-9_]{3,20}$'`), or the update fails with `23514` instead of `23505`. Lowercasing is the app's job (KOR-11).
- pgTAP: start each test file with `begin; create extension if not exists pgtap with schema extensions; select plan(n);` and end with `select * from finish(); rollback;`. Anything created inside (users, function overrides) is rolled back.
- Impersonation in pgTAP: `set local role authenticated; set local request.jwt.claims = '{"sub":"<uuid>","role":"authenticated"}';` and `reset role;` before acting as superuser again. `auth.uid()` reads `request.jwt.claims`.
- Test users: insert directly into `auth.users (id, email, raw_user_meta_data, raw_app_meta_data, aud, role)` as the test superuser; the trigger fires the same way as for GoTrue.
- Supabase CLI locally: Docker runs through OrbStack. If `docker` is not on PATH, prefix `export PATH="$HOME/.orbstack/bin:$PATH"`. Homebrew needs `eval "$(/opt/homebrew/bin/brew shellenv zsh)"`.
- Pin the CLI version in CI to the local one (`3.5.0`) so migrations behave the same.

## 5. Implementation blueprint

**Files**
| Action | Path | Purpose |
|---|---|---|
| Create | `supabase/config.toml` | From `supabase init`; set `project_id = "korean-app"` |
| Create | `supabase/.gitignore` | From `supabase init` (keep as generated) |
| Create | `supabase/migrations/<timestamp>_create_profiles.sql` | Table, index, RLS, policies, grants, functions, triggers (one file) |
| Create | `supabase/tests/database/01_profiles_schema.test.sql` | AC1, AC2 |
| Create | `supabase/tests/database/02_profiles_trigger.test.sql` | AC3, AC4 |
| Create | `supabase/tests/database/03_profiles_rls.test.sql` | AC5, AC6 |
| Create | `supabase/tests/database/04_profiles_constraints.test.sql` | AC7, AC8, AC9 |
| Create | `docs/adr/ADR-001-migration-source-of-truth.md` | Decision: SQL migrations in `supabase/migrations`; Drizzle (if ever added) only introspects |
| Create | `.env.example` | `NEXT_PUBLIC_SUPABASE_URL=`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=` with comments saying `supabase status` prints the local values; no real values |
| Modify | `.gitignore` | Add `!.env.example` |
| Modify | `package.json` | Scripts: `"db:start": "supabase start"`, `"db:stop": "supabase stop"`, `"db:reset": "supabase db reset"`, `"test:db": "supabase test db"` |
| Modify | `.github/workflows/ci.yml` | `changes` gets a `db` output; new `db` job "DB tests" |
| Modify | `CLAUDE.md` | Commands block (new scripts, prerequisites: Docker/OrbStack + Supabase CLI); Stack row "Database + Auth" no longer "planned" for the DB part, note SQL migrations |
| Modify | `CONTRIBUTING.md` | Local database section: `pnpm db:start`, `pnpm db:reset`, `pnpm test:db`, how to add a migration (`supabase migration new <name>`) |

**Data model**
```sql
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 50),
  level        text not null default 'beginner'
               check (level in ('beginner','topik1','topik2','topik3','topik4','topik5','topik6')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create unique index profiles_username_lower_key on public.profiles (lower(username));
alter table public.profiles enable row level security;

create policy "Read own profile"   on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- no insert / delete policies; grants as in Gotchas
```

**Tasks, in order**
1. **Init Supabase**: files `supabase/config.toml`, `supabase/.gitignore`.
   - Run `supabase init` and set `project_id`.
   - Run `pnpm db:start` (add the scripts first) and confirm `supabase status` works.
2. **Migration**: file `supabase/migrations/<ts>_create_profiles.sql`, created with `supabase migration new create_profiles`.
   - Contents, in this order: table, index, RLS, policies, grants and revokes, `public.set_updated_at()` plus a `before update` trigger, `public.generate_username()`, `public.handle_new_user()` plus the `on_auth_user_created` trigger, revoke execute.
   - Apply with `pnpm db:reset`.
3. **Tests**: files `supabase/tests/database/0*.test.sql`.
   - One file per group in section 2. Prefix every assertion description with its TC ID.
   - Run `pnpm test:db` until all pass.
   - Also run `supabase db lint --level warning` and fix what it reports for the new functions.
4. **CI**: file `.github/workflows/ci.yml`.
   - In `changes`, add output `db`: true for non-PR events, or when the diff matches `^(supabase/|\.github/workflows/ci\.yml$)`.
   - New job `db`, named `DB tests`:
     - Settings: `needs: [changes]`, `if: needs.changes.outputs.db == 'true'`, `runs-on: ubuntu-latest`.
     - Steps: `actions/checkout@v4`, then `supabase/setup-cli@v1` with `version: 3.5.0`, then `supabase db start`, then `supabase test db`.
   - If `auth.users` is missing with `db start` alone, use `supabase start -x studio,imgproxy,inbucket,edge-runtime,logflare,vector,supavisor,realtime,storage-api,postgres-meta` instead.
5. **ADR-001**: file `docs/adr/ADR-001-migration-source-of-truth.md`. Use the format of template 06, filled from Solution Design section 6 "Migrations" and alternatives row "Drizzle-generated migrations".
6. **Env and docs**: files `.env.example`, `.gitignore`, `CLAUDE.md`, `CONTRIBUTING.md`.
7. **Validation loop**: run section 6 end to end.

**Pseudocode**
```
function public.generate_username() returns text   -- security definer not needed; plain sql/plpgsql
  return 'hoc_' || 8 chars, each substr('abcdefghijklmnopqrstuvwxyz0123456789', floor(random()*36)+1, 1)

function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = ''
  begin
    name := btrim(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''))
    if char_length(name) not between 1 and 50:
      name := left(btrim(split_part(coalesce(new.email, ''), '@', 1)), 50)
    if name = '': name := 'Học viên'
    for attempt in 1..10 loop
      begin
        insert into public.profiles (id, username, display_name) values (new.id, public.generate_username(), name);
        return new;
      exception when unique_violation then
        -- if the conflict is on id (profile already exists), stop retrying
        if exists (select 1 from public.profiles where id = new.id) then return new; end if;
      end;
    end loop;
    raise warning 'handle_new_user: no unique username for %', new.id;
    return new;
  exception when others then
    raise warning 'handle_new_user failed for %: %', new.id, sqlerrm;
    return new;
  end

trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user()
```

## 6. Validation loop
The agent runs each level, fixes failures, and reruns until all pass. Do not move to the next level while the current one fails. Levels 1–4 mirror the CI pipeline (`.github/workflows/ci.yml`). Level 0 is new and mirrors the new "DB tests" job.

```bash
# Level 0: database (needs Docker running; `pnpm db:start` once)
pnpm db:reset
pnpm test:db
supabase db lint --level warning

# Level 1: syntax, style and types
pnpm lint
pnpm typecheck

# Level 2: unit tests
pnpm test

# Level 3: build
pnpm build

# Level 4: end-to-end against the production build
pnpm test:smoke
pnpm test:system
```

**Manual check**
1. Run `pnpm db:reset`, then open Studio (URL from `supabase status`). In Authentication, add a user `a@example.test`. In Table Editor, `profiles` shows one row with `hoc_…`, `a` and `beginner`.
2. Table Editor shows the RLS badge as enabled on `profiles`.
3. Run `git status`: no `.env` file is staged, and `.env.example` is tracked.

## 7. Final checklist
- [ ] Every AC in section 2 has a passing test
- [ ] All validation levels pass
- [ ] Nothing in section 3 was changed
- [ ] New environment variables added to `.env.example` with no real values
- [ ] AI prompt changed → AI Prompt Spec updated (n/a)
- [ ] `CLAUDE.md` commands updated if new scripts were added
- [ ] ADR-001 written
- [ ] After merge (main session, not the agent): add "DB tests" to the required status checks on `main`

## 8. Open questions and risks

**Implementation notes (deviations from the blueprint)**
- Supabase CLI 3.5.0 generates `supabase/config.jsonc`, not `config.toml`; `project_id` is already `korean-app`, so the file is kept as generated.
- AC8 collision test: the replacement `generate_username()` uses a temporary sequence, not a queue table, because the trigger's `exception` block rolls back a `delete` from the queue together with the failed insert (`nextval` is not rolled back).
- `set_updated_at()` is also revoked from `anon`/`authenticated`; triggers do not need EXECUTE for the caller.
- The CI job's Postgres-only start (`supabase db start`) was verified locally: migrations apply and all 50 pgTAP assertions pass, so the `supabase start -x …` fallback is not needed.
- Code review fixes: `revoke all` + explicit `grant select` on `profiles`; tests for EXECUTE revokes, `security definer` and empty `search_path`; anon writes rejected; a valid level accepted; all retries colliding still lets sign-up succeed (no profile); the `updated_at` test now backdates with triggers off so it really proves the trigger. CI job has `timeout-minutes: 15`.
- **Follow-up (KOR-5/KOR-11):** when every username retry fails, or the trigger errors, the user exists without a profile. `getProfile()` must create a missing profile lazily (Solution Design section 6).
- Validation run on 2026-12-10: Level 0 to Level 4 all pass (`test:db` 65/65, `db lint` clean, lint, typecheck, unit, build, smoke 1/1, system 3/3).


Decisions taken where the story and the Solution Design differ (the Solution Design wins on architecture, the story file wins on acceptance criteria):

- **Q1 Drizzle.** The story's technical notes say "define the table in the Drizzle schema" and list `DATABASE_URL`. The Solution Design says SQL migrations are the source of truth and "Drizzle, if kept, only introspects".
  - This PRP adds no Drizzle and no `DATABASE_URL`, since there is no query code yet.
  - Revisit in the first story that queries `profiles` from TypeScript (KOR-5/KOR-11): Drizzle via `drizzle-kit pull`, or Supabase generated types.
- **Q2 Username column type.** AC1 says `text` plus a unique index on `lower(username)`; the Solution Design says `citext`. This PRP follows AC1 (`text` + index).
  - Update the Solution Design's data model table after merge.
- **Q3 CI scope.** Solution Design step 13.1 says "CI starts local Supabase" for the smoke and system jobs. No E2E test needs a database yet, so this PRP adds only the "DB tests" job; smoke and system start Supabase in KOR-5.
  - Recommend updating Solution Design section 10 to match.
- **Q4 Test tooling.** The story lists TC-AUTH-001..005 as "Integration (Vitest + local Supabase)" tagged `@smoke`/`@system`. The Solution Design testing table specifies pgTAP via `supabase test db`. This PRP uses pgTAP, which needs no JS client and no running API, so it is faster in CI.
  - Tags do not apply: the whole DB suite runs in one job on every database change.
  - Update the story's "Required tests" table after merge.
- **Q5 Env variable name.** The story says `NEXT_PUBLIC_SUPABASE_ANON_KEY`; the Solution Design and current Supabase docs use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. This PRP uses the Solution Design name.

Risks:
- **`supabase db start` may not include the `auth` schema** that GoTrue normally migrates. The fallback `supabase start -x …` is in task 4, and costs about 1–2 more minutes of CI time.
- **CI time:** pulling the Postgres image takes about 1 minute; there is no Docker layer cache on GitHub-hosted runners. This is acceptable for now; measure it on the first PR.
- **Required check:** until "DB tests" is added to branch protection, a failing DB job would not block merge. Add it right after this PR merges.
- **Story DoD "Verified on the Preview URL (staging database migrated)"** cannot be met: no staging Supabase project exists yet. Mark it N/A for KOR-4 and carry it to the staging setup task.
- **Story points** are not set in the story (DoR item). This does not block the build.

Confidence 7: the SQL is standard Supabase practice. The uncertain parts are the CI start-up mode (the fallback is given) and pgTAP impersonation details, which are well documented.
