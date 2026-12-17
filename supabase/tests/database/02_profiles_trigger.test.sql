-- KOR-4 AC3, AC4: a profile is created for every new auth user.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

-- Email user
insert into auth.users (id, email, aud, role, raw_app_meta_data, raw_user_meta_data)
values ('00000000-0000-0000-0000-00000000000a', 'a@example.test', 'authenticated', 'authenticated',
        '{"provider":"email","providers":["email"]}', '{}');

select is(
  (select count(*)::int from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  1, '[TC-AUTH-001] exactly one profile for the new email user'
);
select matches(
  (select username from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  '^hoc_[a-z0-9]{8}$', '[TC-AUTH-001] username is hoc_ + 8 lowercase letters or digits'
);
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'a', '[TC-AUTH-001] display name is the email local part'
);
select is(
  (select level from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'beginner', '[TC-AUTH-001] level is beginner'
);

-- Google user with full_name
insert into auth.users (id, email, aud, role, raw_app_meta_data, raw_user_meta_data)
values ('00000000-0000-0000-0000-00000000000b', 'linh@example.test', 'authenticated', 'authenticated',
        '{"provider":"google","providers":["google"]}', '{"full_name":"Nguyễn Linh","name":"Nguyễn Linh"}');

select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  'Nguyễn Linh', '[TC-AUTH-003] display name comes from the Google name'
);
select matches(
  (select username from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  '^hoc_[a-z0-9]{8}$', '[TC-AUTH-003] Google user gets a valid generated username'
);

-- Google user with only "name"
insert into auth.users (id, email, aud, role, raw_app_meta_data, raw_user_meta_data)
values ('00000000-0000-0000-0000-00000000000c', 'minh@example.test', 'authenticated', 'authenticated',
        '{"provider":"google"}', '{"name":"Trần Minh"}');
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000c'),
  'Trần Minh', '[TC-AUTH-003] "name" is used when "full_name" is missing'
);

-- No name and no usable email
insert into auth.users (id, email, aud, role, raw_app_meta_data, raw_user_meta_data)
values ('00000000-0000-0000-0000-00000000000d', '', 'authenticated', 'authenticated', '{"provider":"google"}', '{}'),
       ('00000000-0000-0000-0000-00000000000e', null, 'authenticated', 'authenticated', '{"provider":"google"}', '{}');
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000d'),
  'Học viên', '[TC-AUTH-003] empty email and no name fall back to "Học viên"'
);
select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000e'),
  'Học viên', '[TC-AUTH-003] missing email and no name fall back to "Học viên"'
);

select * from finish();
rollback;
