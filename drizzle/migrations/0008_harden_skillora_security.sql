CREATE INDEX skillora_payouts_payment_idx ON public.skillora_payouts (payment_id);
CREATE INDEX skillora_reports_booking_idx ON public.skillora_reports (booking_id);
CREATE INDEX skillora_reports_reported_user_idx ON public.skillora_reports (reported_user_id);
CREATE INDEX skillora_reviews_customer_idx ON public.skillora_reviews (customer_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.is_skillora_admin(check_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$ SELECT check_user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.skillora_user_roles WHERE user_id = (select auth.uid()) AND role = 'admin') $$;
REVOKE EXECUTE ON FUNCTION public.is_skillora_admin(UUID) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_skillora_admin(UUID) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.skillora_handle_new_user() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.skillora_handle_new_user() TO service_role;
REVOKE EXECUTE ON FUNCTION public.handle_new_profile() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_profile() TO service_role;

GRANT SELECT ON public.skillora_audit_logs TO authenticated;
CREATE POLICY "Skillora admins read audit logs" ON public.skillora_audit_logs FOR SELECT TO authenticated USING ((select public.is_skillora_admin((select auth.uid()))));