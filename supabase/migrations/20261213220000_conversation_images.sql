INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('conversation-media', 'conversation-media', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

CREATE POLICY conversation_media_insert_participant ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'conversation-media'
    AND (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    AND (storage.foldername(name))[2] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.buyer_id = (SELECT auth.uid()) OR c.seller_id = (SELECT auth.uid()))
    )
  );

CREATE POLICY conversation_media_select_participants ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'conversation-media'
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.buyer_id = (SELECT auth.uid()) OR c.seller_id = (SELECT auth.uid()))
    )
  );

CREATE POLICY conversation_media_delete_uploader ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'conversation-media'
    AND (storage.foldername(name))[2] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.buyer_id = (SELECT auth.uid()) OR c.seller_id = (SELECT auth.uid()))
    )
  );

ALTER TABLE public.conversation_messages
  ALTER COLUMN body DROP NOT NULL,
  ADD COLUMN message_type text NOT NULL DEFAULT 'text',
  ADD COLUMN attachment_path text,
  ADD CONSTRAINT conversation_messages_type_valid CHECK (
    (message_type = 'text' AND attachment_path IS NULL AND body IS NOT NULL AND char_length(btrim(body)) BETWEEN 1 AND 4000)
    OR (message_type = 'image' AND attachment_path IS NOT NULL AND (body IS NULL OR char_length(body) <= 500))
  );

CREATE OR REPLACE FUNCTION public.send_conversation_image(
  p_conversation_id uuid,
  p_client_message_id uuid,
  p_attachment_path text,
  p_caption text DEFAULT NULL
)
RETURNS public.conversation_messages
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  sent public.conversation_messages;
  clean_caption text := nullif(btrim(p_caption), '');
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  IF p_client_message_id IS NULL OR p_attachment_path IS NULL
    OR p_attachment_path !~ ('^' || p_conversation_id::text || '/' || actor::text || '/[^/]+\.(jpg|jpeg|png|webp)$')
    OR (clean_caption IS NOT NULL AND char_length(clean_caption) > 500) THEN
    RAISE EXCEPTION 'Invalid image message' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = p_conversation_id AND (c.buyer_id = actor OR c.seller_id = actor)
  ) THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE = 'P0002'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'conversation-media' AND o.name = p_attachment_path
  ) THEN RAISE EXCEPTION 'Image unavailable' USING ERRCODE = '22023'; END IF;

  INSERT INTO public.conversation_messages (conversation_id, sender_id, client_message_id, message_type, attachment_path, body)
  VALUES (p_conversation_id, actor, p_client_message_id, 'image', p_attachment_path, clean_caption)
  ON CONFLICT (conversation_id, sender_id, client_message_id) DO NOTHING
  RETURNING * INTO sent;
  IF sent.id IS NULL THEN
    SELECT * INTO sent FROM public.conversation_messages
    WHERE conversation_id = p_conversation_id AND sender_id = actor AND client_message_id = p_client_message_id;
    IF sent.message_type <> 'image' OR sent.attachment_path <> p_attachment_path OR sent.body IS DISTINCT FROM clean_caption THEN
      RAISE EXCEPTION 'Idempotency key reused with different image' USING ERRCODE = '22023';
    END IF;
  END IF;
  RETURN sent;
END;
$function$;

REVOKE ALL ON FUNCTION public.send_conversation_image(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.send_conversation_image(uuid, uuid, text, text) TO authenticated;
