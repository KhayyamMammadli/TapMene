ALTER TABLE public.profiles
  ADD COLUMN profile_completed boolean NOT NULL DEFAULT true;

REVOKE ALL (profile_completed) ON TABLE public.profiles FROM authenticated;
GRANT UPDATE (profile_completed) ON TABLE public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION private.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  display_name text;
BEGIN
  display_name := nullif(btrim(new.raw_user_meta_data ->> 'full_name'), '');
  IF display_name IS NULL THEN
    display_name := nullif(split_part(coalesce(new.email, ''), '@', 1), '');
  END IF;
  IF display_name IS NULL THEN
    display_name := 'TapMənə istifadəçisi';
  END IF;

  INSERT INTO public.profiles (id, full_name, profile_completed)
  VALUES (new.id, left(display_name, 120), false);
  RETURN new;
END;
$function$;

REVOKE ALL ON FUNCTION private.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
