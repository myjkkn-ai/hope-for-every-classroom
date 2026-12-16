DROP POLICY IF EXISTS "Skillora customers create bookings" ON public.skillora_bookings;
DROP POLICY IF EXISTS "Skillora participants update bookings" ON public.skillora_bookings;

CREATE POLICY "Skillora customers create requested bookings"
  ON public.skillora_bookings
  FOR INSERT TO authenticated
  WITH CHECK (
    customer_id = (select auth.uid())
    AND status = 'requested'
  );

CREATE POLICY "Skillora customers update noncompleted bookings"
  ON public.skillora_bookings
  FOR UPDATE TO authenticated
  USING (customer_id = (select auth.uid()))
  WITH CHECK (
    customer_id = (select auth.uid())
    AND status IN ('requested', 'cancelled')
  );

CREATE POLICY "Skillora providers update assigned bookings"
  ON public.skillora_bookings
  FOR UPDATE TO authenticated
  USING (
    provider_profile_id IN (
      SELECT id FROM public.skillora_provider_profiles
      WHERE user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    provider_profile_id IN (
      SELECT id FROM public.skillora_provider_profiles
      WHERE user_id = (select auth.uid())
    )
  );

CREATE POLICY "Skillora admins update bookings"
  ON public.skillora_bookings
  FOR UPDATE TO authenticated
  USING ((select public.is_skillora_admin((select auth.uid()))))
  WITH CHECK ((select public.is_skillora_admin((select auth.uid()))));