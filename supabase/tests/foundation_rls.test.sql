begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users(id, email) values
  ('00000000-0000-4000-8000-000000000001', 'user-a@example.invalid'),
  ('00000000-0000-4000-8000-000000000002', 'user-b@example.invalid');
update public.profiles set full_name = case id
  when '00000000-0000-4000-8000-000000000001' then 'User A'
  else 'User B' end
where id in ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002');
insert into public.categories(slug, name_az, active) values
  ('active-test', 'Active', true), ('inactive-test', 'Inactive', false);

set local role anon;
select throws_ok('select * from public.profiles', '42501', null, 'anonymous cannot read profiles');
select throws_ok('select * from public.categories', '42501', null, 'anonymous categories remain closed');
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select is((select count(*) from public.profiles), 1::bigint, 'user A sees only own profile');
select is((select full_name from public.profiles), 'User A', 'visible profile is user A');
select is((select count(*) from public.categories), 1::bigint, 'only active categories visible');
select lives_ok($$update public.profiles set active_mode = 'seller' where id = '00000000-0000-4000-8000-000000000001'$$, 'owner can switch mode');
select is((select active_mode::text from public.profiles), 'seller', 'mode is persisted');
select is_empty($$update public.profiles set full_name = 'Intruder' where id = '00000000-0000-4000-8000-000000000002' returning id$$, 'user A cannot update user B');
select throws_ok($$update public.profiles set id = '00000000-0000-4000-8000-000000000002'$$, '42501', null, 'owner cannot change identity');
select throws_ok($$insert into public.categories(slug, name_az) values ('bad', 'Bad')$$, '42501', null, 'user cannot create categories');
reset role;
select * from finish();
rollback;
