BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(20);

INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-4000-8000-000000000071', 'chat-buyer@example.invalid'),
  ('00000000-0000-4000-8000-000000000072', 'chat-seller@example.invalid'),
  ('00000000-0000-4000-8000-000000000073', 'chat-outsider@example.invalid');
INSERT INTO public.cities (id, name_az) VALUES ('10000000-0000-4000-8000-000000000071', 'Chat Test City');
INSERT INTO public.categories (id, slug, name_az) VALUES ('30000000-0000-4000-8000-000000000071', 'chat-test', 'Chat Test');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000072","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.save_seller_setup('individual', NULL, ARRAY['30000000-0000-4000-8000-000000000071']::uuid[], '[{"city_id":"10000000-0000-4000-8000-000000000071"}]'::jsonb)$$,
  'seller can configure matching category and city'
);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000071","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.create_buyer_request(
    '30000000-0000-4000-8000-000000000071', 'Chat request', 'A sufficiently long request description.',
    NULL, NULL, 'any', '10000000-0000-4000-8000-000000000071', NULL, false, 7
  )$$,
  'buyer can create a request'
);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000072","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.create_seller_offer(
    (SELECT id FROM public.buyer_requests LIMIT 1), 25, 'A sufficiently long offer explanation.', 'new', false, NULL, 3
  )$$,
  'seller can submit an offer'
);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000071","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.accept_seller_offer((SELECT id FROM public.seller_offers LIMIT 1))$$,
  'buyer acceptance creates the conversation before messages are enabled'
);
SELECT set_config('test.conversation_id', (SELECT id::text FROM public.conversations LIMIT 1), true);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000072","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.send_conversation_message(
    (SELECT id FROM public.conversations LIMIT 1),
    '40000000-0000-4000-8000-000000000071', 'Salam, məhsul mövcuddur.'
  )$$,
  'conversation participant can send a message'
);
SELECT lives_ok(
  $$SELECT public.send_conversation_message(
    (SELECT id FROM public.conversations LIMIT 1),
    '40000000-0000-4000-8000-000000000071', 'Salam, məhsul mövcuddur.'
  )$$,
  'retry with the same client ID is idempotent'
);
SELECT is((SELECT count(*) FROM public.conversation_messages), 1::bigint, 'idempotent retry creates one message');
SELECT throws_ok(
  $$SELECT public.send_conversation_message(
    (SELECT id FROM public.conversations LIMIT 1),
    '40000000-0000-4000-8000-000000000071', 'Different body'
  )$$,
  '22023', NULL, 'client ID cannot be reused with a different body'
);
SELECT throws_ok(
  $$INSERT INTO public.conversation_messages (conversation_id, sender_id, client_message_id, body)
  SELECT id, auth.uid(), '40000000-0000-4000-8000-000000000072', 'Direct writes are blocked'
  FROM public.conversations$$,
  '42501', NULL, 'clients cannot bypass send-message RPC'
);
SELECT lives_ok(
  $$INSERT INTO storage.objects (bucket_id, name)
    SELECT 'conversation-media', c.id::text || '/00000000-0000-4000-8000-000000000072/50000000-0000-4000-8000-000000000071.png'
    FROM public.conversations c$$,
  'participant can upload into their private conversation folder'
);
SELECT lives_ok(
  $$SELECT public.send_conversation_image(
    (SELECT id FROM public.conversations LIMIT 1),
    '40000000-0000-4000-8000-000000000073',
    (SELECT id::text || '/00000000-0000-4000-8000-000000000072/50000000-0000-4000-8000-000000000071.png' FROM public.conversations LIMIT 1),
    'Şəkil qeydi'
  )$$,
  'participant can create an image message from an uploaded private object'
);
SELECT lives_ok(
  $$SELECT public.send_conversation_image(
    (SELECT id FROM public.conversations LIMIT 1),
    '40000000-0000-4000-8000-000000000073',
    (SELECT id::text || '/00000000-0000-4000-8000-000000000072/50000000-0000-4000-8000-000000000071.png' FROM public.conversations LIMIT 1),
    'Şəkil qeydi'
  )$$,
  'image message retry is idempotent'
);
SELECT is((SELECT count(*) FROM public.conversation_messages WHERE message_type = 'image'), 1::bigint, 'idempotent image retry creates one record');
SELECT throws_ok(
  $$SELECT public.send_conversation_image(
    (SELECT id FROM public.conversations LIMIT 1),
    '40000000-0000-4000-8000-000000000074',
    (SELECT id::text || '/00000000-0000-4000-8000-000000000072/50000000-0000-4000-8000-000000000074.png' FROM public.conversations LIMIT 1),
    NULL
  )$$,
  '22023', NULL, 'image message cannot reference an object that was not uploaded'
);

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000071","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.acknowledge_conversation_messages(
    (SELECT id FROM public.conversations LIMIT 1),
    (SELECT id FROM public.conversation_messages LIMIT 1), 'read'
  )$$,
  'recipient can acknowledge read status for incoming messages'
);
SELECT throws_ok(
  $$SELECT public.acknowledge_conversation_messages(
    (SELECT id FROM public.conversations LIMIT 1),
    (SELECT id FROM public.conversation_messages LIMIT 1), NULL
  )$$,
  '22023', NULL, 'receipt kind must be provided'
);
SELECT is((SELECT count(*) FROM public.conversation_messages WHERE message_type = 'text' AND read_at IS NOT NULL), 1::bigint, 'read receipt persists for participant text message');

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000073","role":"authenticated"}', true);
SELECT is((SELECT count(*) FROM public.conversation_messages), 0::bigint, 'outsider cannot read conversation messages');
SELECT is((SELECT count(*) FROM storage.objects WHERE bucket_id = 'conversation-media'), 0::bigint, 'outsider cannot read private conversation images');
SELECT throws_ok(
  $$INSERT INTO storage.objects (bucket_id, name)
    VALUES ('conversation-media', current_setting('test.conversation_id') || '/00000000-0000-4000-8000-000000000073/50000000-0000-4000-8000-000000000073.png')$$,
  '42501', NULL, 'outsider cannot upload into a conversation they do not participate in'
);

SELECT * FROM finish();
ROLLBACK;
