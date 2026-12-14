BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(19);

INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-4000-8000-000000000051', 'request-buyer@example.invalid'),
  ('00000000-0000-4000-8000-000000000052', 'request-seller-a@example.invalid'),
  ('00000000-0000-4000-8000-000000000053', 'request-seller-b@example.invalid'),
  ('00000000-0000-4000-8000-000000000054', 'request-outsider@example.invalid');
INSERT INTO public.cities (id, name_az) VALUES
  ('10000000-0000-4000-8000-000000000051', 'Request Test City');
INSERT INTO public.districts (id, city_id, name_az) VALUES
  ('20000000-0000-4000-8000-000000000051', '10000000-0000-4000-8000-000000000051', 'Request Test District');
INSERT INTO public.categories (id, slug, name_az) VALUES
  ('30000000-0000-4000-8000-000000000051', 'request-test', 'Request Test Category');

SET LOCAL ROLE anon;
SELECT throws_ok(
  $$SELECT public.create_buyer_request(
    '30000000-0000-4000-8000-000000000051', 'Title here', 'Description long enough here',
    NULL, NULL, 'any', '10000000-0000-4000-8000-000000000051', NULL, false, 7
  )$$,
  '42501', NULL, 'anonymous cannot create requests'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000052","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.save_seller_setup('individual', NULL, ARRAY['30000000-0000-4000-8000-000000000051']::uuid[], '[{"city_id":"10000000-0000-4000-8000-000000000051"}]'::jsonb)$$,
  'seller A can configure its category and service city'
);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000053","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.save_seller_setup('business', NULL, ARRAY['30000000-0000-4000-8000-000000000051']::uuid[], '[{"city_id":"10000000-0000-4000-8000-000000000051","district_id":"20000000-0000-4000-8000-000000000051"}]'::jsonb)$$,
  'seller B can configure its category and service district'
);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000051","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.create_buyer_request(
    '30000000-0000-4000-8000-000000000051', 'Request title', 'This description is long enough for testing.',
    10, 20, 'used', '10000000-0000-4000-8000-000000000051', '20000000-0000-4000-8000-000000000051', true, 7
  )$$,
  'buyer can create a request with an allowed expiry'
);
SELECT is((SELECT count(*) FROM public.buyer_requests WHERE buyer_id = auth.uid()), 1::bigint, 'buyer can read their request');
SELECT throws_ok(
  $$SELECT public.create_buyer_request(
    '30000000-0000-4000-8000-000000000051', 'Request title', 'This description is long enough for testing.',
    20, 10, 'used', '10000000-0000-4000-8000-000000000051', NULL, false, 2
  )$$,
  '22023', NULL, 'invalid price range is rejected'
);
SELECT throws_ok(
  $$SELECT public.create_buyer_request(
    '30000000-0000-4000-8000-000000000051', 'Request title', 'This description is long enough for testing.',
    NULL, NULL, 'used', '10000000-0000-4000-8000-000000000051', NULL, false, 2
  )$$,
  '22023', NULL, 'unsupported request expiry is rejected'
);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000052","role":"authenticated"}', true);
SELECT is((SELECT count(*) FROM public.buyer_requests WHERE status = 'active'), 1::bigint, 'seller can read active general feed requests');
SELECT lives_ok(
  $$SELECT public.create_seller_offer(
    (SELECT id FROM public.buyer_requests LIMIT 1), 15, 'Offer explanation long enough.', 'used', true, 2, 7
  )$$,
  'matching seller can make an offer'
);
SELECT throws_ok(
  $$SELECT public.create_seller_offer(
    (SELECT id FROM public.buyer_requests LIMIT 1), 15, 'Offer explanation long enough.', 'used', true, 2, 7
  )$$,
  '23505', NULL, 'seller cannot create a second active offer for one request'
);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000053","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.create_seller_offer(
    (SELECT id FROM public.buyer_requests LIMIT 1), 16, 'Another offer explanation long enough.', 'used', false, NULL, 7
  )$$,
  'district-serving seller can also submit an offer'
);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000054","role":"authenticated"}', true);
SELECT is((SELECT count(*) FROM public.buyer_requests), 1::bigint, 'other signed-in users see only active request data');
SELECT is((SELECT count(*) FROM public.seller_offers), 0::bigint, 'outsider cannot see participant-only offers');
SELECT throws_ok(
  $$SELECT public.transition_buyer_request((SELECT id FROM public.buyer_requests LIMIT 1), 'close')$$,
  'P0002', NULL, 'outsider cannot transition another buyer request'
);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000051","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.accept_seller_offer((SELECT id FROM public.seller_offers WHERE seller_id = '00000000-0000-4000-8000-000000000052'))$$,
  'buyer atomically accepts one offer and creates a conversation'
);
SELECT is((SELECT count(*) FROM public.conversations WHERE buyer_id = auth.uid()), 1::bigint, 'accepted offer creates exactly one participant conversation');
SELECT is((SELECT status FROM public.seller_offers WHERE seller_id = '00000000-0000-4000-8000-000000000053'), 'pending'::public.offer_status, 'acceptance leaves other offers pending');
SELECT throws_ok(
  $$SELECT public.accept_seller_offer((SELECT id FROM public.seller_offers WHERE seller_id = '00000000-0000-4000-8000-000000000053'))$$,
  '23505', NULL, 'a second offer for the request cannot be accepted'
);
SELECT throws_ok(
  $$UPDATE public.buyer_requests SET status = 'closed'$$,
  '42501', NULL, 'clients cannot bypass server-side request transitions'
);

SELECT * FROM finish();
ROLLBACK;
