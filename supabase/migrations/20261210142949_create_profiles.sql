-- KOR-4: learner profiles, created automatically for every new auth user.
-- Design: Solution Design "Account sign-up / sign-in (v1)", section 6. Decision record: docs/adr/ADR-001.

-- ---------- Table ----------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null
               constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  display_name text not null
               constraint profiles_display_name_length check (char_length(btrim(display_name)) between 1 and 50),
  level        text not null default 'beginner'
               constraint profiles_level_check
               check (level in ('beginner', 'topik1', 'topik2', 'topik3', 'topik4', 'topik5', 'topik6')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.profiles is 'One row per auth user: public-facing profile data. Created by the on_auth_user_created trigger.';

-- Usernames are unique regardless of case (linh_01 and LINH_01 clash).
create unique index profiles_username_lower_key on public.profiles (lower(username));

-- ---------- Row Level Security (same migration as the table, never without it) ----------
alter table public.profiles enable row level security;

create policy "Read own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No insert or delete policy: only the trigger inserts; rows are deleted by cascade from auth.users.

-- ---------- Privileges ----------
-- Supabase grants anon/authenticated everything by default. Start from nothing, give back SELECT
-- (RLS filters it to zero rows for anon), and let authenticated users update only editable columns.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (username, display_name, level) on public.profiles to authenticated;

-- ---------- updated_at ----------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- Profile creation on sign-up ----------
-- 'hoc_' + 8 random lowercase letters/digits. Separate function so tests can replace it.
create function public.generate_username()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'abcdefghijklmnopqrstuvwxyz0123456789';
  result text := 'hoc_';
begin
  for i in 1..8 loop
    result := result || substr(alphabet, floor(random() * 36)::int + 1, 1);
  end loop;
  return result;
end;
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  -- Display name: provider name -> email local part -> 'Học viên'.
  v_name := btrim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''));
  if char_length(v_name) not between 1 and 50 then
    v_name := btrim(left(btrim(split_part(coalesce(new.email, ''), '@', 1)), 50));
  end if;
  if v_name = '' then
    v_name := 'Học viên';
  end if;

  -- Retry on username collision.
  for attempt in 1..10 loop
    begin
      insert into public.profiles (id, username, display_name)
      values (new.id, public.generate_username(), v_name);
      return new;
    exception when unique_violation then
      -- A profile for this user already exists: nothing more to do.
      if exists (select 1 from public.profiles where id = new.id) then
        return new;
      end if;
    end;
  end loop;

  raise warning 'handle_new_user: no unique username found for user %', new.id;
  return new;
exception when others then
  -- Never block sign-up because of the profile.
  raise warning 'handle_new_user failed for user %: %', new.id, sqlerrm;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Not callable through the API (/rpc). Trigger execution does not need EXECUTE for the caller.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.generate_username() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
