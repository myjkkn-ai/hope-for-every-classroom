DROP POLICY IF EXISTS "Skillora customers update noncompleted bookings" ON public.skillora_bookings;
DROP POLICY IF EXISTS "Skillora providers update assigned bookings" ON public.skillora_bookings;
DROP POLICY IF EXISTS "Skillora admins update bookings" ON public.skillora_bookings;

CREATE POLICY "Skillora authorized users update bookings"
  ON public.skillora_bookings
  FOR UPDATE TO authenticated
  USING (
    customer_id = (select auth.uid())
    OR provider_profile_id IN (
      SELECT id FROM public.skillora_provider_profiles
      WHERE user_id = (select auth.uid())
    )
    OR (select public.is_skillora_admin((select auth.uid())))
  )
  WITH CHECK (
    (customer_id = (select auth.uid()) AND status IN ('requested', 'cancelled'))
    OR provider_profile_id IN (
      SELECT id FROM public.skillora_provider_profiles
      WHERE user_id = (select auth.uid())
    )
    OR (select public.is_skillora_admin((select auth.uid())))
  );