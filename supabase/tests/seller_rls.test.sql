begin;
create extension if not exists pgtap with schema extensions;
select plan(13);
insert into auth.users(id, email) values
 ('00000000-0000-4000-8000-000000000011', 'seller-a@example.invalid'),
 ('00000000-0000-4000-8000-000000000012', 'seller-b@example.invalid');
update public.profiles set full_name = case id
 when '00000000-0000-4000-8000-000000000011' then 'Seller A'
 else 'Seller B' end
where id in ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000012');
insert into public.cities(id, name_az, active) values
 ('10000000-0000-4000-8000-000000000001', 'City A', true),
 ('10000000-0000-4000-8000-000000000002', 'City B', false);
insert into public.districts(id, city_id, name_az) values
 ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'District A'),
 ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'District B');
insert into public.categories(id, slug, name_az, active) values
 ('30000000-0000-4000-8000-000000000001', 'test-active', 'Active', true),
 ('30000000-0000-4000-8000-000000000002', 'test-inactive', 'Inactive', false);
set local role anon;
select throws_ok('select * from public.cities', '42501', null, 'anonymous city access closed');
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated"}', true);
select is((select count(*) from public.cities), 1::bigint, 'only active city visible');
select is((select count(*) from public.districts), 1::bigint, 'district of inactive city hidden');
select lives_ok($$insert into public.seller_profiles(user_id, seller_type) values ('00000000-0000-4000-8000-000000000011', 'individual')$$, 'own seller profile can be created');
select throws_ok($$update public.seller_profiles set verification_status = 'verified'$$, '42501', null, 'seller cannot self-verify');
select throws_ok($$insert into public.user_roles(user_id, role) values ('00000000-0000-4000-8000-000000000011', 'super_admin')$$, '42501', null, 'seller cannot grant admin role');
select lives_ok($$insert into public.seller_categories(seller_id, category_id) values ('00000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000001')$$, 'active category selectable');
select throws_ok($$insert into public.seller_categories(seller_id, category_id) values ('00000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000002')$$, '42501', null, 'inactive category denied');
select lives_ok($$insert into public.seller_areas(seller_id, city_id, district_id) values ('00000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001')$$, 'active district selectable');
select throws_ok($$insert into public.seller_areas(seller_id, city_id, district_id) values ('00000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002')$$, '42501', null, 'district from another city denied');
select throws_ok($$insert into public.seller_areas(seller_id, city_id, district_id) values ('00000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001')$$, '23505', null, 'duplicate district denied');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000012","role":"authenticated"}', true);
select is((select count(*) from public.seller_profiles), 0::bigint, 'other seller cannot read profile');
select is((select count(*) from public.seller_areas), 0::bigint, 'other seller cannot read areas');
reset role;
select * from finish();
rollback;
