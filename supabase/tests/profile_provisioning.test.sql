BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(4);

INSERT INTO auth.users(id, email, raw_user_meta_data)
VALUES ('00000000-0000-4000-8000-000000000099', 'profile-test@example.invalid', '{"full_name":"Test Person"}');

SELECT is((SELECT full_name FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000099'), 'Test Person', 'signup creates profile from display metadata');
SELECT is((SELECT active_mode::text FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000099'), 'buyer', 'new account starts in buyer mode');
SELECT is((SELECT count(*) FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000099'), 1::bigint, 'signup creates exactly one profile');
SELECT is((SELECT profile_completed FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000099'), false, 'new account must complete its profile');

SELECT * FROM finish();
ROLLBACK;
