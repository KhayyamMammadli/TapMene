CREATE TABLE public.conversation_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_message_id uuid NOT NULL,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  delivered_at timestamptz,
  read_at timestamptz,
  CONSTRAINT conversation_messages_client_id_unique UNIQUE (conversation_id, sender_id, client_message_id),
  CONSTRAINT conversation_messages_receipt_order CHECK (read_at IS NULL OR delivered_at IS NOT NULL)
);

CREATE INDEX conversation_messages_history_idx
  ON public.conversation_messages (conversation_id, created_at DESC, id DESC);

ALTER TABLE public.conversation_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.conversation_messages FROM anon, authenticated;
GRANT SELECT ON public.conversation_messages TO authenticated;

CREATE POLICY conversation_messages_select_participants ON public.conversation_messages
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_messages.conversation_id
      AND (c.buyer_id = (SELECT auth.uid()) OR c.seller_id = (SELECT auth.uid()))
  ));

CREATE OR REPLACE FUNCTION public.list_my_conversation_summaries()
RETURNS TABLE (
  id uuid,
  request_id uuid,
  offer_id uuid,
  buyer_id uuid,
  seller_id uuid,
  created_at timestamptz,
  request_title text,
  offer_price numeric,
  partner_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT c.id, c.request_id, c.offer_id, c.buyer_id, c.seller_id, c.created_at,
    r.title, o.price,
    CASE WHEN c.buyer_id = auth.uid() THEN seller.full_name ELSE buyer.full_name END
  FROM public.conversations c
  JOIN public.buyer_requests r ON r.id = c.request_id
  JOIN public.seller_offers o ON o.id = c.offer_id
  JOIN public.profiles buyer ON buyer.id = c.buyer_id
  JOIN public.profiles seller ON seller.id = c.seller_id
  WHERE auth.uid() IS NOT NULL AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
  ORDER BY c.created_at DESC
  LIMIT 100;
$function$;

CREATE OR REPLACE FUNCTION public.send_conversation_message(
  p_conversation_id uuid,
  p_client_message_id uuid,
  p_body text
)
RETURNS public.conversation_messages
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  sent public.conversation_messages;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  IF p_client_message_id IS NULL OR p_body IS NULL OR char_length(btrim(p_body)) NOT BETWEEN 1 AND 4000 THEN
    RAISE EXCEPTION 'Invalid message' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = p_conversation_id AND (c.buyer_id = actor OR c.seller_id = actor)
  ) THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE = 'P0002'; END IF;

  INSERT INTO public.conversation_messages (conversation_id, sender_id, client_message_id, body)
  VALUES (p_conversation_id, actor, p_client_message_id, btrim(p_body))
  ON CONFLICT (conversation_id, sender_id, client_message_id) DO NOTHING
  RETURNING * INTO sent;
  IF sent.id IS NULL THEN
    SELECT * INTO sent FROM public.conversation_messages
    WHERE conversation_id = p_conversation_id AND sender_id = actor AND client_message_id = p_client_message_id;
    IF sent.body <> btrim(p_body) THEN RAISE EXCEPTION 'Idempotency key reused with different body' USING ERRCODE = '22023'; END IF;
  END IF;
  RETURN sent;
END;
$function$;

CREATE OR REPLACE FUNCTION public.acknowledge_conversation_messages(
  p_conversation_id uuid,
  p_through_message_id uuid,
  p_receipt text
)
RETURNS SETOF public.conversation_messages
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  target public.conversation_messages;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  IF p_receipt NOT IN ('delivered', 'read') THEN RAISE EXCEPTION 'Invalid receipt' USING ERRCODE = '22023'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = p_conversation_id AND (c.buyer_id = actor OR c.seller_id = actor)
  ) THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE = 'P0002'; END IF;
  SELECT * INTO target FROM public.conversation_messages
  WHERE id = p_through_message_id AND conversation_id = p_conversation_id AND sender_id <> actor;
  IF NOT FOUND THEN RAISE EXCEPTION 'Message unavailable' USING ERRCODE = 'P0002'; END IF;

  RETURN QUERY
  UPDATE public.conversation_messages m
  SET delivered_at = coalesce(m.delivered_at, now()),
      read_at = CASE WHEN p_receipt = 'read' THEN coalesce(m.read_at, now()) ELSE m.read_at END
  WHERE m.conversation_id = p_conversation_id AND m.sender_id <> actor
    AND (m.created_at, m.id) <= (target.created_at, target.id)
    AND (m.delivered_at IS NULL OR (p_receipt = 'read' AND m.read_at IS NULL))
  RETURNING m.*;
END;
$function$;

REVOKE ALL ON FUNCTION public.send_conversation_message(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.acknowledge_conversation_messages(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.list_my_conversation_summaries() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.send_conversation_message(uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.acknowledge_conversation_messages(uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_my_conversation_summaries() TO authenticated;

DO $publication$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
    AND NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'conversation_messages'
    ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_messages;
  END IF;
END;
$publication$;
