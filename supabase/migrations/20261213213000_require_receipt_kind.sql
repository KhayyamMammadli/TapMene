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
  IF p_receipt IS NULL OR p_receipt NOT IN ('delivered', 'read') THEN
    RAISE EXCEPTION 'Invalid receipt' USING ERRCODE = '22023';
  END IF;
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

REVOKE ALL ON FUNCTION public.acknowledge_conversation_messages(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.acknowledge_conversation_messages(uuid, uuid, text) TO authenticated;
