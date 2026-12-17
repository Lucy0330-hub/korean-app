# ADR-001: SQL migrations in `supabase/migrations` are the source of truth

| Field | Value |
|---|---|
| Status | Accepted |
| Date | 2026-12-10 |
| Deciders | Product owner, Claude |

## Context
KOR-4 adds the first table (`public.profiles`). It needs things an ORM schema cannot express cleanly: a foreign key to `auth.users`, a `SECURITY DEFINER` trigger on `auth.users`, Row Level Security policies, column-level grants and an expression index on `lower(username)`. The stack lists Drizzle ORM as "planned", and Drizzle can also generate migrations. We need exactly one place that defines the database schema, or local, CI, staging and production will drift.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. Hand-written SQL in `supabase/migrations`, applied by the Supabase CLI | Full Postgres (triggers, RLS, grants); the standard Supabase workflow (`migration new`, `db reset`, `db push`); pgTAP tests run against it with `supabase test db` | No TypeScript schema for free; types come from introspection later |
| B. Drizzle schema + `drizzle-kit generate` migrations | Typed schema in TypeScript; migrations generated from code | Triggers, RLS and `auth` references end up as custom SQL anyway; two tools apply migrations; easy to drift from `supabase/migrations` |
| C. Both (Drizzle for tables, SQL for the rest) | Typed tables | Two sources of truth; order of application is fragile |

## Decision
Option A. Every schema change is a SQL file created with `supabase migration new <name>` and committed under `supabase/migrations`. It is applied locally with `pnpm db:reset` and to hosted projects with `supabase db push`. If Drizzle is added later for typed queries, it only introspects (`drizzle-kit pull`) and never generates or applies migrations. Supabase generated types (`supabase gen types typescript`) are an equal alternative; the choice is made by the first story that queries the database from TypeScript.

## Consequences
- **Positive:** one migration history for every environment; RLS and triggers live next to the tables they protect; database behaviour is tested with pgTAP in CI ("DB tests" job).
- **Negative / trade-offs:** contributors write SQL; TypeScript types are a separate generation step.
- **Follow-up work:** pick Drizzle introspection or Supabase generated types in KOR-5/KOR-11; add `supabase db push` to the release process when staging exists.
