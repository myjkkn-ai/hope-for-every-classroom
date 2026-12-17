CREATE POLICY "Skillora users read own feedback photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'skillora-feedback-images'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );