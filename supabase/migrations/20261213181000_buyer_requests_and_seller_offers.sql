CREATE TYPE public.request_status AS ENUM (
  'draft', 'moderation', 'active', 'paused', 'closed', 'expired', 'rejected'
);

CREATE TYPE public.request_condition AS ENUM ('new', 'used', 'any', 'service');
CREATE TYPE public.offer_status AS ENUM ('pending', 'accepted', 'rejected', 'withdrawn', 'expired');

CREATE TABLE public.buyer_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories(id),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 5 AND 100),
  description text NOT NULL CHECK (char_length(btrim(description)) BETWEEN 20 AND 2000),
  min_price numeric(12, 2) CHECK (min_price IS NULL OR min_price >= 0),
  max_price numeric(12, 2) CHECK (max_price IS NULL OR max_price >= 0),
  condition public.request_condition NOT NULL DEFAULT 'any',
  city_id uuid NOT NULL REFERENCES public.cities(id),
  district_id uuid,
  delivery_required boolean NOT NULL DEFAULT false,
  status public.request_status NOT NULL DEFAULT 'active',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT buyer_requests_price_order CHECK (
    min_price IS NULL OR max_price IS NULL OR min_price <= max_price
  ),
  CONSTRAINT buyer_requests_district_city_fkey
    FOREIGN KEY (district_id, city_id) REFERENCES public.districts(id, city_id),
  CONSTRAINT buyer_requests_expiry CHECK (expires_at > created_at)
);

CREATE TABLE public.seller_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.buyer_requests(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  price numeric(12, 2) NOT NULL CHECK (price > 0),
  explanation text NOT NULL CHECK (char_length(btrim(explanation)) BETWEEN 10 AND 1500),
  condition public.request_condition,
  delivery_available boolean NOT NULL DEFAULT false,
  delivery_fee numeric(12, 2) CHECK (delivery_fee IS NULL OR delivery_fee >= 0),
  status public.offer_status NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT seller_offers_expiry CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX seller_offers_one_pending_per_seller_request
  ON public.seller_offers (request_id, seller_id) WHERE status = 'pending';
CREATE UNIQUE INDEX seller_offers_one_accepted_per_request
  ON public.seller_offers (request_id) WHERE status = 'accepted';
CREATE INDEX buyer_requests_active_feed_idx
  ON public.buyer_requests (category_id, city_id, expires_at)
  WHERE status = 'active';
CREATE INDEX buyer_requests_owner_idx ON public.buyer_requests (buyer_id, created_at DESC);
CREATE INDEX seller_offers_owner_idx ON public.seller_offers (seller_id, created_at DESC);
CREATE INDEX seller_offers_request_idx ON public.seller_offers (request_id, created_at DESC);

CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL UNIQUE REFERENCES public.buyer_requests(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL UNIQUE REFERENCES public.seller_offers(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT conversations_distinct_participants CHECK (buyer_id <> seller_id)
);
CREATE INDEX conversations_buyer_created_idx ON public.conversations (buyer_id, created_at DESC);
CREATE INDEX conversations_seller_created_idx ON public.conversations (seller_id, created_at DESC);

CREATE TRIGGER buyer_requests_set_updated_at
  BEFORE UPDATE ON public.buyer_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER seller_offers_set_updated_at
  BEFORE UPDATE ON public.seller_offers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.buyer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY buyer_requests_select_owner_or_active ON public.buyer_requests
  FOR SELECT TO authenticated
  USING (
    buyer_id = (SELECT auth.uid())
    OR (status = 'active' AND expires_at > now())
  );
CREATE POLICY seller_offers_select_participants ON public.seller_offers
  FOR SELECT TO authenticated
  USING (
    seller_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.buyer_requests r
      WHERE r.id = seller_offers.request_id AND r.buyer_id = (SELECT auth.uid())
    )
  );
CREATE POLICY conversations_select_participants ON public.conversations
  FOR SELECT TO authenticated
  USING (buyer_id = (SELECT auth.uid()) OR seller_id = (SELECT auth.uid()));

REVOKE ALL ON public.buyer_requests, public.seller_offers, public.conversations FROM anon, authenticated;
GRANT SELECT ON public.buyer_requests, public.seller_offers, public.conversations TO authenticated;

CREATE OR REPLACE FUNCTION public.create_buyer_request(
  p_category_id uuid,
  p_title text,
  p_description text,
  p_min_price numeric,
  p_max_price numeric,
  p_condition public.request_condition,
  p_city_id uuid,
  p_district_id uuid,
  p_delivery_required boolean,
  p_expires_in_days integer
)
RETURNS public.buyer_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  created public.buyer_requests;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  IF p_expires_in_days NOT IN (1, 3, 7, 14, 30) THEN
    RAISE EXCEPTION 'Expiry must be 1, 3, 7, 14, or 30 days' USING ERRCODE = '22023';
  END IF;
  IF p_min_price IS NOT NULL AND p_max_price IS NOT NULL AND p_min_price > p_max_price THEN
    RAISE EXCEPTION 'Minimum price cannot exceed maximum price' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category_id AND c.active) THEN
    RAISE EXCEPTION 'Active category required' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.cities c WHERE c.id = p_city_id AND c.active) THEN
    RAISE EXCEPTION 'Active city required' USING ERRCODE = '22023';
  END IF;
  IF p_district_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.districts d WHERE d.id = p_district_id AND d.city_id = p_city_id AND d.active
  ) THEN
    RAISE EXCEPTION 'District must be active and belong to the selected city' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.buyer_requests (
    buyer_id, category_id, title, description, min_price, max_price, condition,
    city_id, district_id, delivery_required, expires_at
  ) VALUES (
    actor, p_category_id, btrim(p_title), btrim(p_description), p_min_price, p_max_price,
    p_condition, p_city_id, p_district_id, coalesce(p_delivery_required, false),
    now() + make_interval(days => p_expires_in_days)
  ) RETURNING * INTO created;
  RETURN created;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_buyer_request(
  p_request_id uuid,
  p_title text,
  p_description text,
  p_min_price numeric,
  p_max_price numeric,
  p_condition public.request_condition,
  p_district_id uuid,
  p_delivery_required boolean
)
RETURNS public.buyer_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  current_request public.buyer_requests;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_request FROM public.buyer_requests
  WHERE id = p_request_id AND buyer_id = actor FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Request unavailable' USING ERRCODE = 'P0002'; END IF;
  IF current_request.status NOT IN ('active', 'paused') OR current_request.expires_at <= now() THEN
    RAISE EXCEPTION 'Request cannot be edited in its current state' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.seller_offers o WHERE o.request_id = p_request_id) THEN
    RAISE EXCEPTION 'Request cannot be edited after the first offer' USING ERRCODE = '22023';
  END IF;
  IF p_min_price IS NOT NULL AND p_max_price IS NOT NULL AND p_min_price > p_max_price THEN
    RAISE EXCEPTION 'Minimum price cannot exceed maximum price' USING ERRCODE = '22023';
  END IF;
  IF p_district_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.districts d WHERE d.id = p_district_id
      AND d.city_id = current_request.city_id AND d.active
  ) THEN
    RAISE EXCEPTION 'District must belong to the request city' USING ERRCODE = '22023';
  END IF;

  UPDATE public.buyer_requests SET
    title = btrim(p_title), description = btrim(p_description), min_price = p_min_price,
    max_price = p_max_price, condition = p_condition, district_id = p_district_id,
    delivery_required = coalesce(p_delivery_required, false)
  WHERE id = p_request_id RETURNING * INTO current_request;
  RETURN current_request;
END;
$function$;

CREATE OR REPLACE FUNCTION public.transition_buyer_request(p_request_id uuid, p_action text)
RETURNS public.buyer_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  current_request public.buyer_requests;
  next_status public.request_status;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_request FROM public.buyer_requests
  WHERE id = p_request_id AND buyer_id = actor FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Request unavailable' USING ERRCODE = 'P0002'; END IF;

  next_status := CASE
    WHEN p_action = 'pause' AND current_request.status = 'active' THEN 'paused'::public.request_status
    WHEN p_action = 'resume' AND current_request.status = 'paused' AND current_request.expires_at > now() THEN 'active'::public.request_status
    WHEN p_action = 'close' AND current_request.status IN ('active', 'paused') THEN 'closed'::public.request_status
    ELSE NULL
  END;
  IF next_status IS NULL THEN RAISE EXCEPTION 'Invalid request state transition' USING ERRCODE = '22023'; END IF;
  UPDATE public.buyer_requests SET status = next_status WHERE id = p_request_id RETURNING * INTO current_request;
  RETURN current_request;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_seller_offer(
  p_request_id uuid,
  p_price numeric,
  p_explanation text,
  p_condition public.request_condition,
  p_delivery_available boolean,
  p_delivery_fee numeric,
  p_expires_in_days integer
)
RETURNS public.seller_offers
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  requested public.buyer_requests;
  created public.seller_offers;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  SELECT * INTO requested FROM public.buyer_requests r
  WHERE r.id = p_request_id AND r.status = 'active' AND r.expires_at > now() FOR UPDATE;
  IF NOT FOUND OR requested.buyer_id = actor THEN
    RAISE EXCEPTION 'Request unavailable for offers' USING ERRCODE = 'P0002';
  END IF;
  IF p_expires_in_days NOT BETWEEN 1 AND 14 THEN
    RAISE EXCEPTION 'Offer expiry must be from 1 to 14 days' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.seller_profiles sp
    JOIN public.seller_categories sc ON sc.seller_id = sp.user_id
    WHERE sp.user_id = actor AND sc.category_id = requested.category_id
  ) THEN
    RAISE EXCEPTION 'Seller is not configured for this category' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.seller_areas sa
    WHERE sa.seller_id = actor AND sa.city_id = requested.city_id
      AND (sa.district_id IS NULL OR sa.district_id = requested.district_id OR requested.district_id IS NULL)
  ) THEN
    RAISE EXCEPTION 'Seller does not serve the request location' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.seller_offers (
    request_id, seller_id, price, explanation, condition, delivery_available, delivery_fee, expires_at
  ) VALUES (
    p_request_id, actor, p_price, btrim(p_explanation), p_condition,
    coalesce(p_delivery_available, false), p_delivery_fee,
    least(now() + make_interval(days => p_expires_in_days), requested.expires_at)
  ) RETURNING * INTO created;
  RETURN created;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_seller_offer(
  p_offer_id uuid,
  p_price numeric,
  p_explanation text,
  p_condition public.request_condition,
  p_delivery_available boolean,
  p_delivery_fee numeric,
  p_expires_in_days integer
)
RETURNS public.seller_offers
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  current_offer public.seller_offers;
  requested public.buyer_requests;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_offer FROM public.seller_offers
  WHERE id = p_offer_id AND seller_id = actor AND status = 'pending' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Offer unavailable' USING ERRCODE = 'P0002'; END IF;
  SELECT * INTO requested FROM public.buyer_requests
  WHERE id = current_offer.request_id AND status = 'active' AND expires_at > now() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Request is no longer active' USING ERRCODE = '22023'; END IF;
  IF p_expires_in_days NOT BETWEEN 1 AND 14 THEN
    RAISE EXCEPTION 'Offer expiry must be from 1 to 14 days' USING ERRCODE = '22023';
  END IF;
  UPDATE public.seller_offers SET
    price = p_price, explanation = btrim(p_explanation), condition = p_condition,
    delivery_available = coalesce(p_delivery_available, false), delivery_fee = p_delivery_fee,
    expires_at = least(now() + make_interval(days => p_expires_in_days), requested.expires_at)
  WHERE id = p_offer_id RETURNING * INTO current_offer;
  RETURN current_offer;
END;
$function$;

CREATE OR REPLACE FUNCTION public.transition_seller_offer(p_offer_id uuid, p_action text)
RETURNS public.seller_offers
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  current_offer public.seller_offers;
  next_status public.offer_status;
  owns_request boolean;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_offer FROM public.seller_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Offer unavailable' USING ERRCODE = 'P0002'; END IF;
  SELECT EXISTS (SELECT 1 FROM public.buyer_requests r
    WHERE r.id = current_offer.request_id AND r.buyer_id = actor) INTO owns_request;
  next_status := CASE
    WHEN p_action = 'withdraw' AND current_offer.seller_id = actor AND current_offer.status = 'pending' THEN 'withdrawn'::public.offer_status
    WHEN p_action = 'reject' AND owns_request AND current_offer.status = 'pending' THEN 'rejected'::public.offer_status
    ELSE NULL
  END;
  IF next_status IS NULL THEN RAISE EXCEPTION 'Invalid offer state transition' USING ERRCODE = '22023'; END IF;
  UPDATE public.seller_offers SET status = next_status WHERE id = p_offer_id RETURNING * INTO current_offer;
  RETURN current_offer;
END;
$function$;

CREATE OR REPLACE FUNCTION public.accept_seller_offer(p_offer_id uuid)
RETURNS public.conversations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  current_offer public.seller_offers;
  requested public.buyer_requests;
  created_conversation public.conversations;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_offer FROM public.seller_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Offer unavailable' USING ERRCODE = 'P0002'; END IF;
  SELECT * INTO requested FROM public.buyer_requests
  WHERE id = current_offer.request_id AND buyer_id = actor FOR UPDATE;
  IF NOT FOUND OR requested.status <> 'active' OR requested.expires_at <= now() THEN
    RAISE EXCEPTION 'Request unavailable for acceptance' USING ERRCODE = 'P0002';
  END IF;
  IF current_offer.status <> 'pending' OR current_offer.expires_at <= now() THEN
    RAISE EXCEPTION 'Offer unavailable for acceptance' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.seller_offers o
    WHERE o.request_id = current_offer.request_id AND o.status = 'accepted') THEN
    RAISE EXCEPTION 'Another offer has already been accepted' USING ERRCODE = '23505';
  END IF;

  UPDATE public.seller_offers SET status = 'accepted' WHERE id = p_offer_id;
  INSERT INTO public.conversations (request_id, offer_id, buyer_id, seller_id)
  VALUES (requested.id, current_offer.id, actor, current_offer.seller_id)
  RETURNING * INTO created_conversation;
  RETURN created_conversation;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_buyer_request(uuid, text, text, numeric, numeric, public.request_condition, uuid, uuid, boolean, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_buyer_request(uuid, text, text, numeric, numeric, public.request_condition, uuid, boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.transition_buyer_request(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_seller_offer(uuid, numeric, text, public.request_condition, boolean, numeric, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_seller_offer(uuid, numeric, text, public.request_condition, boolean, numeric, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.transition_seller_offer(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.accept_seller_offer(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_buyer_request(uuid, text, text, numeric, numeric, public.request_condition, uuid, uuid, boolean, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_buyer_request(uuid, text, text, numeric, numeric, public.request_condition, uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_buyer_request(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_seller_offer(uuid, numeric, text, public.request_condition, boolean, numeric, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_seller_offer(uuid, numeric, text, public.request_condition, boolean, numeric, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_seller_offer(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_seller_offer(uuid) TO authenticated;
