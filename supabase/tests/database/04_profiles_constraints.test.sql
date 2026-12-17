-- KOR-4 AC7, AC8, AC9: username uniqueness, trigger resilience, level check.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email, aud, role, raw_user_meta_data)
values ('00000000-0000-0000-0000-0000000000a2', 'user-a@example.test', 'authenticated', 'authenticated', '{}'),
       ('00000000-0000-0000-0000-0000000000b2', 'user-b@example.test', 'authenticated', 'authenticated', '{}');

update public.profiles set username = 'linh_01' where id = '00000000-0000-0000-0000-0000000000a2';

-- ---------- AC7: case-insensitive uniqueness ----------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';
select throws_ok(
  $$update public.profiles set username = 'LINH_01' where id = '00000000-0000-0000-0000-0000000000b2'$$,
  '23505', null, '[TC-AUTH-004] LINH_01 clashes with linh_01 (unique violation)'
);

-- ---------- AC9: invalid level ----------
select throws_ok(
  $$update public.profiles set level = 'expert' where id = '00000000-0000-0000-0000-0000000000b2'$$,
  '23514', null, '[TC-AUTH-005] level "expert" is rejected'
);
select throws_ok(
  $$update public.profiles set level = 'topik7' where id = '00000000-0000-0000-0000-0000000000b2'$$,
  '23514', null, '[TC-AUTH-005] level "topik7" is rejected'
);
select lives_ok(
  $$update public.profiles set level = 'topik6' where id = '00000000-0000-0000-0000-0000000000b2'$$,
  '[TC-AUTH-005] a valid level (topik6) is accepted'
);
reset role;

-- ---------- AC8: username collision ----------
-- Replace the generator inside this transaction: the first call returns a taken name, later calls
-- return hoc_00000002, hoc_00000003, ... A sequence is used because nextval() is not undone when the
-- trigger's exception block rolls back the failed insert.
create sequence pg_temp.username_calls;
grant usage on sequence pg_temp.username_calls to public;
create or replace function public.generate_username()
returns text language plpgsql set search_path = '' as $$
declare n bigint := nextval('pg_temp.username_calls');
begin
  if n = 1 then
    return 'linh_01';
  end if;
  return 'hoc_' || lpad(n::text, 8, '0');
end;
$$;

select lives_ok(
  $$insert into auth.users (id, email, aud, role, raw_user_meta_data)
    values ('00000000-0000-0000-0000-0000000000c2', 'collide@example.test', 'authenticated', 'authenticated', '{}')$$,
  '[TC-AUTH-004] user creation succeeds when the first username collides'
);
select is(
  (select username from public.profiles where id = '00000000-0000-0000-0000-0000000000c2'),
  'hoc_00000002', '[TC-AUTH-004] profile gets the regenerated username'
);

-- ---------- AC8: invalid display name in metadata ----------
select lives_ok(
  $$insert into auth.users (id, email, aud, role, raw_user_meta_data)
    values ('00000000-0000-0000-0000-0000000000d2', 'empty@example.test', 'authenticated', 'authenticated',
            '{"full_name":"   "}')$$,
  '[TC-AUTH-004] user creation succeeds with an empty name'
);
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000d2'),
  'empty', '[TC-AUTH-004] empty name falls back to the email local part'
);

select lives_ok(
  format($$insert into auth.users (id, email, aud, role, raw_user_meta_data)
    values ('00000000-0000-0000-0000-0000000000e2', 'long@example.test', 'authenticated', 'authenticated', %L)$$,
    jsonb_build_object('full_name', repeat('x', 51))),
  '[TC-AUTH-004] user creation succeeds with a 51-character name'
);
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000e2'),
  'long', '[TC-AUTH-004] too-long name falls back to the email local part'
);

-- ---------- AC8: every retry collides ----------
create or replace function public.generate_username()
returns text language sql set search_path = '' as $$ select 'linh_01' $$;

select lives_ok(
  $$insert into auth.users (id, email, aud, role, raw_user_meta_data)
    values ('00000000-0000-0000-0000-0000000000f2', 'always@example.test', 'authenticated', 'authenticated', '{}')$$,
  '[TC-AUTH-004] user creation succeeds even when all username retries collide'
);
select is(
  (select count(*)::int from public.profiles where id = '00000000-0000-0000-0000-0000000000f2'),
  0, '[TC-AUTH-004] no profile is created after the retries run out (created lazily later)'
);

select * from finish();
rollback;
