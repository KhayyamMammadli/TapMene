BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(12);

INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-4000-8000-000000000021', 'setup-seller@example.invalid');
INSERT INTO public.cities (id, name_az) VALUES
  ('10000000-0000-4000-8000-000000000021', 'Setup City A'),
  ('10000000-0000-4000-8000-000000000022', 'Setup City B');
INSERT INTO public.districts (id, city_id, name_az) VALUES
  ('20000000-0000-4000-8000-000000000021', '10000000-0000-4000-8000-000000000021', 'Setup District A'),
  ('20000000-0000-4000-8000-000000000022', '10000000-0000-4000-8000-000000000022', 'Setup District B');
INSERT INTO public.categories (id, slug, name_az, active) VALUES
  ('30000000-0000-4000-8000-000000000021', 'setup-active', 'Setup Active', true),
  ('30000000-0000-4000-8000-000000000022', 'setup-inactive', 'Setup Inactive', false);

SET LOCAL ROLE anon;
SELECT throws_ok(
  $$SELECT public.save_seller_setup('individual', NULL, ARRAY[]::uuid[], '[]'::jsonb)$$,
  '42501', NULL, 'anonymous role cannot execute seller setup'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000021","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.save_seller_setup(
    'individual', 'Initial bio', ARRAY['30000000-0000-4000-8000-000000000021']::uuid[],
    '[{"city_id":"10000000-0000-4000-8000-000000000021","district_id":"20000000-0000-4000-8000-000000000021"}]'::jsonb
  )$$,
  'seller setup can be saved for the authenticated user'
);
SELECT is((SELECT count(*) FROM public.seller_profiles WHERE user_id = auth.uid()), 1::bigint, 'seller profile created');
SELECT is((SELECT count(*) FROM public.seller_categories WHERE seller_id = auth.uid()), 1::bigint, 'seller category saved');
SELECT is((SELECT count(*) FROM public.seller_areas WHERE seller_id = auth.uid()), 1::bigint, 'seller area saved');
SELECT throws_ok($$UPDATE public.seller_profiles SET verification_status = 'verified'$$, '42501', NULL, 'seller setup does not permit self-verification');
SELECT throws_ok(
  $$SELECT public.save_seller_setup(
    'business', 'Changed bio', ARRAY['30000000-0000-4000-8000-000000000022']::uuid[],
    '[{"city_id":"10000000-0000-4000-8000-000000000022"}]'::jsonb
  )$$,
  '42501', NULL, 'inactive categories are rejected by RLS'
);
SELECT is((SELECT count(*) FROM public.seller_categories WHERE seller_id = auth.uid() AND category_id = '30000000-0000-4000-8000-000000000021'), 1::bigint, 'failed category replacement is rolled back atomically');
SELECT throws_ok(
  $$SELECT public.save_seller_setup(
    'business', 'Changed bio', ARRAY['30000000-0000-4000-8000-000000000021']::uuid[],
    '[{"city_id":"10000000-0000-4000-8000-000000000021","district_id":"20000000-0000-4000-8000-000000000022"}]'::jsonb
  )$$,
  '42501', NULL, 'district from another city is rejected by RLS'
);
SELECT is((SELECT count(*) FROM public.seller_areas WHERE seller_id = auth.uid() AND district_id = '20000000-0000-4000-8000-000000000021'), 1::bigint, 'failed area replacement is rolled back atomically');
SELECT lives_ok($$SELECT public.save_seller_setup('business', NULL, ARRAY[]::uuid[], '[]'::jsonb)$$, 'setup supports clearing optional selections');
SELECT is((SELECT count(*) FROM public.seller_categories WHERE seller_id = auth.uid()), 0::bigint, 'cleared categories are removed');

SELECT * FROM finish();
ROLLBACK;
