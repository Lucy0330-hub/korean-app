-- KOR-4 AC5, AC6: users see and change only their own row; anon sees nothing; forbidden writes fail.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email, aud, role, raw_user_meta_data)
values ('00000000-0000-0000-0000-0000000000a1', 'user-a@example.test', 'authenticated', 'authenticated', '{}'),
       ('00000000-0000-0000-0000-0000000000b1', 'user-b@example.test', 'authenticated', 'authenticated', '{}');

-- Backdate updated_at with triggers off (the updated_at trigger would overwrite it otherwise),
-- so the change made by A's update below is visible inside one transaction.
set local session_replication_role = replica;
update public.profiles set updated_at = now() - interval '1 day';
set local session_replication_role = origin;
select ok(
  (select updated_at < now() - interval '1 hour' from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  '[TC-AUTH-002] setup: updated_at starts in the past'
);

-- ---------- anon ----------
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is((select count(*)::int from public.profiles), 0, '[TC-AUTH-002] anon selects zero rows');
select throws_ok(
  $$insert into public.profiles (id, username, display_name) values ('00000000-0000-0000-0000-0000000000a1', 'anon_x', 'X')$$,
  '42501', null, '[TC-AUTH-005] anon insert is rejected');
select throws_ok(
  $$update public.profiles set display_name = 'X' where id = '00000000-0000-0000-0000-0000000000a1'$$,
  '42501', null, '[TC-AUTH-005] anon update is rejected');
select throws_ok(
  $$delete from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'$$,
  '42501', null, '[TC-AUTH-005] anon delete is rejected');
reset role;

-- ---------- authenticated as A ----------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';

select results_eq(
  'select id from public.profiles',
  $$values ('00000000-0000-0000-0000-0000000000a1'::uuid)$$,
  '[TC-AUTH-002] A selects only their own row'
);

select is_empty(
  $$update public.profiles set display_name = 'hacked'
    where id = '00000000-0000-0000-0000-0000000000b1' returning id$$,
  '[TC-AUTH-002] updating B''s row affects zero rows'
);

select lives_ok(
  $$update public.profiles set display_name = 'Linh A' where id = '00000000-0000-0000-0000-0000000000a1'$$,
  '[TC-AUTH-002] A updates their own display name'
);

select throws_ok(
  $$insert into public.profiles (id, username, display_name)
    values ('00000000-0000-0000-0000-0000000000a1', 'new_user', 'X')$$,
  '42501', null, '[TC-AUTH-005] insert is rejected'
);

select throws_ok(
  $$delete from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'$$,
  '42501', null, '[TC-AUTH-005] delete is rejected'
);

select throws_ok(
  $$update public.profiles set id = '00000000-0000-0000-0000-0000000000c1'
    where id = '00000000-0000-0000-0000-0000000000a1'$$,
  '42501', null, '[TC-AUTH-005] changing id is rejected'
);

select throws_ok(
  $$update public.profiles set updated_at = now() where id = '00000000-0000-0000-0000-0000000000a1'$$,
  '42501', null, '[TC-AUTH-005] timestamps are not directly editable'
);

reset role;

-- ---------- check as superuser ----------
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  'Linh A', '[TC-AUTH-002] A''s display name was saved'
);
select is(
  (select updated_at from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  now(), '[TC-AUTH-002] updated_at was set by the update trigger'
);
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000b1'),
  'user-b', '[TC-AUTH-002] B''s row is untouched'
);

select * from finish();
rollback;
