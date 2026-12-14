CREATE INDEX skillora_audit_logs_actor_idx ON public.skillora_audit_logs (actor_id, created_at DESC);
CREATE INDEX skillora_bookings_address_idx ON public.skillora_bookings (address_id);
CREATE INDEX skillora_bookings_service_idx ON public.skillora_bookings (service_id);
CREATE INDEX skillora_commissions_payment_idx ON public.skillora_commission_records (payment_id);
CREATE INDEX skillora_messages_sender_idx ON public.skillora_messages (sender_id, created_at DESC);

DROP POLICY "Skillora users read categories" ON public.skillora_categories;
DROP POLICY "Skillora admins manage categories" ON public.skillora_categories;
CREATE POLICY "Skillora users read categories" ON public.skillora_categories FOR SELECT TO authenticated USING (is_active OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora admins create categories" ON public.skillora_categories FOR INSERT TO authenticated WITH CHECK ((select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora admins update categories" ON public.skillora_categories FOR UPDATE TO authenticated USING ((select public.is_skillora_admin((select auth.uid())))) WITH CHECK ((select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora admins delete categories" ON public.skillora_categories FOR DELETE TO authenticated USING ((select public.is_skillora_admin((select auth.uid()))));

CREATE POLICY "Skillora providers read own private documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'skillora-provider-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Skillora providers upload own private documents" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'skillora-provider-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Skillora providers update own private documents" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'skillora-provider-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text) WITH CHECK (bucket_id = 'skillora-provider-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Skillora providers delete own private documents" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'skillora-provider-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text);