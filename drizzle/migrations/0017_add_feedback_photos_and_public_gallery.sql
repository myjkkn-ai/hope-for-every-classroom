ALTER TABLE public.user_feedback
  ADD COLUMN photo_path TEXT,
  ADD COLUMN user_id UUID;

CREATE INDEX user_feedback_user_id_created_at_idx
  ON public.user_feedback (user_id, created_at DESC);

CREATE POLICY "Skillora users upload own feedback photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'skillora-feedback-images'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Skillora users delete own feedback photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'skillora-feedback-images'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );