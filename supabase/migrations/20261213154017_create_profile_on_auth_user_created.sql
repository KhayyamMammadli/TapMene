CREATE SCHEMA IF NOT EXISTS private AUTHORIZATION postgres;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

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

  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, left(display_name, 120));
  RETURN new;
END;
$function$;

REVOKE ALL ON FUNCTION private.handle_new_auth_user() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION private.handle_new_auth_user();
