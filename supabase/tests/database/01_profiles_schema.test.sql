-- KOR-4 AC1, AC2: structure of public.profiles and RLS.
begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

select has_table('public', 'profiles', '[TC-AUTH-001] public.profiles exists');

select col_is_pk('public', 'profiles', 'id', '[TC-AUTH-001] id is the primary key');
select col_type_is('public', 'profiles', 'id', 'uuid', '[TC-AUTH-001] id is uuid');
select fk_ok('public', 'profiles', 'id', 'auth', 'users', 'id', '[TC-AUTH-001] id references auth.users(id)');
select is(
  (select confdeltype::text from pg_constraint
    where conrelid = 'public.profiles'::regclass and contype = 'f'),
  'c',
  '[TC-AUTH-001] foreign key deletes cascade'
);

select col_type_is('public', 'profiles', 'username', 'text', '[TC-AUTH-001] username is text');
select col_not_null('public', 'profiles', 'username', '[TC-AUTH-001] username is not null');
select col_type_is('public', 'profiles', 'display_name', 'text', '[TC-AUTH-001] display_name is text');
select col_not_null('public', 'profiles', 'display_name', '[TC-AUTH-001] display_name is not null');
select col_type_is('public', 'profiles', 'level', 'text', '[TC-AUTH-001] level is text');
select col_not_null('public', 'profiles', 'level', '[TC-AUTH-001] level is not null');
select col_default_is('public', 'profiles', 'level', 'beginner', '[TC-AUTH-001] level defaults to beginner');
select col_has_check('public', 'profiles', 'level', '[TC-AUTH-001] level has a check constraint');
select col_type_is('public', 'profiles', 'created_at', 'timestamp with time zone', '[TC-AUTH-001] created_at is timestamptz');
select col_not_null('public', 'profiles', 'created_at', '[TC-AUTH-001] created_at is not null');
select col_type_is('public', 'profiles', 'updated_at', 'timestamp with time zone', '[TC-AUTH-001] updated_at is timestamptz');
select col_not_null('public', 'profiles', 'updated_at', '[TC-AUTH-001] updated_at is not null');

select index_is_unique('public', 'profiles', 'profiles_username_lower_key', '[TC-AUTH-001] username index is unique');
select ok(
  pg_get_indexdef('public.profiles_username_lower_key'::regclass) ilike '%lower(username)%',
  '[TC-AUTH-001] username index is on lower(username)'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  '[TC-AUTH-002] row level security is enabled'
);
select policies_are('public', 'profiles', array['Read own profile', 'Update own profile'],
  '[TC-AUTH-002] only the select-own and update-own policies exist');

-- Functions are not callable through the API (/rpc) and the definer function is locked down.
select ok(not has_function_privilege('anon', 'public.generate_username()', 'execute'), '[TC-AUTH-002] anon cannot execute generate_username');
select ok(not has_function_privilege('authenticated', 'public.generate_username()', 'execute'), '[TC-AUTH-002] authenticated cannot execute generate_username');
select ok(not has_function_privilege('anon', 'public.handle_new_user()', 'execute'), '[TC-AUTH-002] anon cannot execute handle_new_user');
select ok(not has_function_privilege('authenticated', 'public.handle_new_user()', 'execute'), '[TC-AUTH-002] authenticated cannot execute handle_new_user');
select ok(not has_function_privilege('anon', 'public.set_updated_at()', 'execute'), '[TC-AUTH-002] anon cannot execute set_updated_at');
select ok(not has_function_privilege('authenticated', 'public.set_updated_at()', 'execute'), '[TC-AUTH-002] authenticated cannot execute set_updated_at');
select is_definer('public', 'handle_new_user', '[TC-AUTH-002] handle_new_user is security definer');
select ok(
  (select proconfig @> array['search_path=""'] from pg_proc where oid = 'public.handle_new_user()'::regprocedure),
  '[TC-AUTH-002] handle_new_user has an empty search_path'
);

select * from finish();
rollback;
