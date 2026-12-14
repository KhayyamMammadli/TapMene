CREATE OR REPLACE FUNCTION public.save_seller_setup(
  p_seller_type public.seller_type,
  p_bio text,
  p_category_ids uuid[],
  p_areas jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
  area_row record;
  area_city_id uuid;
  area_district_id uuid;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF p_seller_type IS NULL THEN
    RAISE EXCEPTION 'Seller type is required' USING ERRCODE = '22023';
  END IF;
  IF p_bio IS NOT NULL AND char_length(p_bio) > 1000 THEN
    RAISE EXCEPTION 'Seller bio is too long' USING ERRCODE = '22023';
  END IF;
  IF p_category_ids IS NULL OR cardinality(p_category_ids) > 100 THEN
    RAISE EXCEPTION 'Between zero and 100 category IDs are allowed' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(p_category_ids) AS ids(category_id) WHERE category_id IS NULL)
     OR cardinality(p_category_ids) <> (SELECT count(DISTINCT category_id) FROM unnest(p_category_ids) AS ids(category_id)) THEN
    RAISE EXCEPTION 'Category IDs must be unique and non-null' USING ERRCODE = '22023';
  END IF;
  IF p_areas IS NULL OR jsonb_typeof(p_areas) <> 'array' OR jsonb_array_length(p_areas) > 200 THEN
    RAISE EXCEPTION 'Between zero and 200 service areas are allowed' USING ERRCODE = '22023';
  END IF;

  FOR area_row IN SELECT value FROM jsonb_array_elements(p_areas) AS areas(value) LOOP
    IF jsonb_typeof(area_row.value) <> 'object' OR NOT (area_row.value ? 'city_id') THEN
      RAISE EXCEPTION 'Each service area must include a city_id' USING ERRCODE = '22023';
    END IF;
    BEGIN
      area_city_id := (area_row.value ->> 'city_id')::uuid;
      area_district_id := nullif(area_row.value ->> 'district_id', '')::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      RAISE EXCEPTION 'Service area IDs must be UUIDs' USING ERRCODE = '22023';
    END;
    IF area_city_id IS NULL THEN
      RAISE EXCEPTION 'Each service area must include a city_id' USING ERRCODE = '22023';
    END IF;
  END LOOP;

  INSERT INTO public.seller_profiles (user_id, seller_type, bio)
  VALUES (current_user_id, p_seller_type, p_bio)
  ON CONFLICT (user_id) DO UPDATE
    SET seller_type = EXCLUDED.seller_type,
        bio = EXCLUDED.bio;

  DELETE FROM public.seller_categories WHERE seller_id = current_user_id;
  INSERT INTO public.seller_categories (seller_id, category_id)
  SELECT current_user_id, category_id
  FROM unnest(p_category_ids) AS ids(category_id);

  DELETE FROM public.seller_areas WHERE seller_id = current_user_id;
  INSERT INTO public.seller_areas (seller_id, city_id, district_id)
  SELECT current_user_id, parsed.city_id, parsed.district_id
  FROM (
    SELECT DISTINCT
      (value ->> 'city_id')::uuid AS city_id,
      nullif(value ->> 'district_id', '')::uuid AS district_id
    FROM jsonb_array_elements(p_areas) AS areas(value)
  ) AS parsed;

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.save_seller_setup(public.seller_type, text, uuid[], jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_seller_setup(public.seller_type, text, uuid[], jsonb) TO authenticated;
