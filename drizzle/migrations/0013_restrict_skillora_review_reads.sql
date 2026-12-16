DROP POLICY IF EXISTS "Skillora users read reviews" ON public.skillora_reviews;

CREATE POLICY "Skillora users read permitted reviews"
  ON public.skillora_reviews
  FOR SELECT
  TO authenticated
  USING (
    customer_id = (SELECT auth.uid())
    OR provider_profile_id IN (
      SELECT id
      FROM public.skillora_provider_profiles
      WHERE user_id = (SELECT auth.uid())
    )
    OR (SELECT public.is_skillora_admin((SELECT auth.uid())))
  );