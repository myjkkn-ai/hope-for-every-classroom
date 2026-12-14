CREATE TYPE public.skillora_role AS ENUM ('customer', 'provider', 'admin');
CREATE TYPE public.skillora_verification_status AS ENUM ('draft', 'pending', 'approved', 'rejected', 'suspended');
CREATE TYPE public.skillora_service_status AS ENUM ('draft', 'published', 'paused', 'archived');
CREATE TYPE public.skillora_booking_status AS ENUM ('requested', 'accepted', 'declined', 'scheduled', 'in_progress', 'completed', 'cancelled', 'refunded');
CREATE TYPE public.skillora_payment_status AS ENUM ('pending', 'authorised', 'paid', 'refunded', 'failed');
CREATE TYPE public.skillora_report_status AS ENUM ('open', 'reviewing', 'resolved', 'dismissed');
CREATE TYPE public.skillora_payout_status AS ENUM ('pending', 'processing', 'paid', 'failed', 'reversed');

CREATE TABLE public.skillora_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Skillora member' CHECK (char_length(display_name) BETWEEN 2 AND 80),
  phone TEXT,
  city TEXT,
  avatar_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.skillora_profiles TO authenticated;
GRANT ALL ON public.skillora_profiles TO service_role;
ALTER TABLE public.skillora_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.skillora_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.skillora_user_roles TO authenticated;
GRANT ALL ON public.skillora_user_roles TO service_role;
ALTER TABLE public.skillora_user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_skillora_admin(check_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.skillora_user_roles WHERE user_id = check_user_id AND role = 'admin') $$;
REVOKE EXECUTE ON FUNCTION public.is_skillora_admin(UUID) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_skillora_admin(UUID) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.skillora_handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.skillora_profiles (id, display_name) VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NULLIF(NEW.raw_user_meta_data->>'name', ''), 'Skillora member')) ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.skillora_user_roles (user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER skillora_create_user_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.skillora_handle_new_user();

CREATE TABLE public.skillora_provider_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.skillora_profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL CHECK (char_length(business_name) BETWEEN 2 AND 120),
  headline TEXT NOT NULL CHECK (char_length(headline) BETWEEN 2 AND 140),
  bio TEXT,
  service_area TEXT,
  verification_status public.skillora_verification_status NOT NULL DEFAULT 'draft',
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.skillora_provider_profiles TO authenticated;
GRANT ALL ON public.skillora_provider_profiles TO service_role;
ALTER TABLE public.skillora_provider_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 2 AND 80),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skillora_categories TO authenticated;
GRANT ALL ON public.skillora_categories TO service_role;
ALTER TABLE public.skillora_categories ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.skillora_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 20 AND 4000),
  pricing_model TEXT NOT NULL CHECK (pricing_model IN ('fixed', 'hourly', 'quote')),
  price_amount INTEGER CHECK (price_amount IS NULL OR price_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  status public.skillora_service_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skillora_services TO authenticated;
GRANT ALL ON public.skillora_services TO service_role;
ALTER TABLE public.skillora_services ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_provider_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (char_length(document_type) BETWEEN 2 AND 80),
  storage_path TEXT NOT NULL UNIQUE,
  verification_status public.skillora_verification_status NOT NULL DEFAULT 'pending',
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.skillora_provider_documents TO authenticated;
GRANT ALL ON public.skillora_provider_documents TO service_role;
ALTER TABLE public.skillora_provider_documents ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Saved address' CHECK (char_length(label) BETWEEN 2 AND 60),
  line_one TEXT NOT NULL CHECK (char_length(line_one) BETWEEN 5 AND 160),
  line_two TEXT,
  city TEXT NOT NULL CHECK (char_length(city) BETWEEN 2 AND 80),
  state TEXT,
  postal_code TEXT,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skillora_addresses TO authenticated;
GRANT ALL ON public.skillora_addresses TO service_role;
ALTER TABLE public.skillora_addresses ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skillora_availability TO authenticated;
GRANT ALL ON public.skillora_availability TO service_role;
ALTER TABLE public.skillora_availability ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE RESTRICT,
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE RESTRICT,
  service_id UUID NOT NULL REFERENCES public.skillora_services(id) ON DELETE RESTRICT,
  address_id UUID REFERENCES public.skillora_addresses(id) ON DELETE SET NULL,
  scheduled_for TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes BETWEEN 15 AND 1440),
  customer_note TEXT CHECK (customer_note IS NULL OR char_length(customer_note) <= 1000),
  status public.skillora_booking_status NOT NULL DEFAULT 'requested',
  quoted_amount INTEGER CHECK (quoted_amount IS NULL OR quoted_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.skillora_bookings TO authenticated;
GRANT ALL ON public.skillora_bookings TO service_role;
ALTER TABLE public.skillora_bookings ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.skillora_bookings(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE RESTRICT,
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE RESTRICT,
  gateway TEXT NOT NULL,
  gateway_reference TEXT UNIQUE,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  status public.skillora_payment_status NOT NULL DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.skillora_payments TO authenticated;
GRANT ALL ON public.skillora_payments TO service_role;
ALTER TABLE public.skillora_payments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.skillora_bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE RESTRICT,
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE RESTRICT,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT CHECK (comment IS NULL OR char_length(comment) <= 1500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skillora_reviews TO authenticated;
GRANT ALL ON public.skillora_reviews TO service_role;
ALTER TABLE public.skillora_reviews ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE REFERENCES public.skillora_bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE RESTRICT,
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.skillora_conversations TO authenticated;
GRANT ALL ON public.skillora_conversations TO service_role;
ALTER TABLE public.skillora_conversations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.skillora_conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE RESTRICT,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  attachment_path TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.skillora_messages TO authenticated;
GRANT ALL ON public.skillora_messages TO service_role;
ALTER TABLE public.skillora_messages ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (char_length(notification_type) BETWEEN 2 AND 80),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.skillora_notifications TO authenticated;
GRANT ALL ON public.skillora_notifications TO service_role;
ALTER TABLE public.skillora_notifications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.skillora_profiles(id) ON DELETE RESTRICT,
  reported_user_id UUID REFERENCES public.skillora_profiles(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.skillora_bookings(id) ON DELETE SET NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 3 AND 160),
  details TEXT CHECK (details IS NULL OR char_length(details) <= 3000),
  status public.skillora_report_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.skillora_reports TO authenticated;
GRANT ALL ON public.skillora_reports TO service_role;
ALTER TABLE public.skillora_reports ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE RESTRICT,
  payment_id UUID REFERENCES public.skillora_payments(id) ON DELETE SET NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  status public.skillora_payout_status NOT NULL DEFAULT 'pending',
  gateway_reference TEXT UNIQUE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.skillora_payouts TO authenticated;
GRANT ALL ON public.skillora_payouts TO service_role;
ALTER TABLE public.skillora_payouts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_commission_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.skillora_bookings(id) ON DELETE RESTRICT,
  payment_id UUID REFERENCES public.skillora_payments(id) ON DELETE SET NULL,
  provider_profile_id UUID NOT NULL REFERENCES public.skillora_provider_profiles(id) ON DELETE RESTRICT,
  gross_amount INTEGER NOT NULL CHECK (gross_amount >= 0),
  commission_amount INTEGER NOT NULL CHECK (commission_amount >= 0 AND commission_amount <= gross_amount),
  provider_amount INTEGER NOT NULL CHECK (provider_amount >= 0 AND provider_amount <= gross_amount),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (commission_amount + provider_amount = gross_amount)
);
GRANT SELECT ON public.skillora_commission_records TO authenticated;
GRANT ALL ON public.skillora_commission_records TO service_role;
ALTER TABLE public.skillora_commission_records ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.skillora_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.skillora_profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (char_length(action) BETWEEN 2 AND 120),
  entity_type TEXT NOT NULL CHECK (char_length(entity_type) BETWEEN 2 AND 80),
  entity_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.skillora_audit_logs TO service_role;
ALTER TABLE public.skillora_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX skillora_user_roles_user_id_idx ON public.skillora_user_roles (user_id);
CREATE INDEX skillora_provider_profiles_user_id_idx ON public.skillora_provider_profiles (user_id);
CREATE INDEX skillora_services_provider_status_idx ON public.skillora_services (provider_profile_id, status, created_at DESC);
CREATE INDEX skillora_services_category_status_idx ON public.skillora_services (category_id, status, created_at DESC);
CREATE INDEX skillora_provider_documents_provider_idx ON public.skillora_provider_documents (provider_profile_id, created_at DESC);
CREATE INDEX skillora_addresses_user_id_idx ON public.skillora_addresses (user_id, created_at DESC);
CREATE INDEX skillora_availability_provider_idx ON public.skillora_availability (provider_profile_id, day_of_week);
CREATE INDEX skillora_bookings_customer_idx ON public.skillora_bookings (customer_id, scheduled_for DESC);
CREATE INDEX skillora_bookings_provider_idx ON public.skillora_bookings (provider_profile_id, scheduled_for DESC);
CREATE INDEX skillora_payments_customer_idx ON public.skillora_payments (customer_id, created_at DESC);
CREATE INDEX skillora_payments_provider_idx ON public.skillora_payments (provider_profile_id, created_at DESC);
CREATE INDEX skillora_reviews_provider_idx ON public.skillora_reviews (provider_profile_id, created_at DESC);
CREATE INDEX skillora_conversations_customer_idx ON public.skillora_conversations (customer_id, updated_at DESC);
CREATE INDEX skillora_conversations_provider_idx ON public.skillora_conversations (provider_profile_id, updated_at DESC);
CREATE INDEX skillora_messages_conversation_idx ON public.skillora_messages (conversation_id, created_at ASC);
CREATE INDEX skillora_notifications_user_idx ON public.skillora_notifications (user_id, created_at DESC);
CREATE INDEX skillora_reports_reporter_idx ON public.skillora_reports (reporter_id, created_at DESC);
CREATE INDEX skillora_payouts_provider_idx ON public.skillora_payouts (provider_profile_id, created_at DESC);
CREATE INDEX skillora_commissions_provider_idx ON public.skillora_commission_records (provider_profile_id, created_at DESC);
CREATE INDEX skillora_audit_logs_entity_idx ON public.skillora_audit_logs (entity_type, entity_id, created_at DESC);

CREATE POLICY "Skillora users read own profile" ON public.skillora_profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Skillora users update own profile" ON public.skillora_profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Skillora users read own roles" ON public.skillora_user_roles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Skillora providers read approved profiles" ON public.skillora_provider_profiles FOR SELECT TO authenticated USING (verification_status = 'approved' OR user_id = (select auth.uid()) OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora users create own provider profile" ON public.skillora_provider_profiles FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Skillora users update own provider profile" ON public.skillora_provider_profiles FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Skillora users read categories" ON public.skillora_categories FOR SELECT TO authenticated USING (is_active OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora admins manage categories" ON public.skillora_categories FOR ALL TO authenticated USING ((select public.is_skillora_admin((select auth.uid()))) ) WITH CHECK ((select public.is_skillora_admin((select auth.uid()))) );
CREATE POLICY "Skillora users read published services" ON public.skillora_services FOR SELECT TO authenticated USING (status = 'published' OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())) OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora providers create own services" ON public.skillora_services FOR INSERT TO authenticated WITH CHECK (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora providers update own services" ON public.skillora_services FOR UPDATE TO authenticated USING (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))) WITH CHECK (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora providers delete own services" ON public.skillora_services FOR DELETE TO authenticated USING (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora providers manage own documents" ON public.skillora_provider_documents FOR ALL TO authenticated USING (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))) WITH CHECK (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora users manage own addresses" ON public.skillora_addresses FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Skillora providers manage own availability" ON public.skillora_availability FOR ALL TO authenticated USING (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))) WITH CHECK (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora participants read bookings" ON public.skillora_bookings FOR SELECT TO authenticated USING (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())) OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora customers create bookings" ON public.skillora_bookings FOR INSERT TO authenticated WITH CHECK (customer_id = (select auth.uid()));
CREATE POLICY "Skillora participants update bookings" ON public.skillora_bookings FOR UPDATE TO authenticated USING (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))) WITH CHECK (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora participants read payments" ON public.skillora_payments FOR SELECT TO authenticated USING (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())) OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora users read reviews" ON public.skillora_reviews FOR SELECT TO authenticated USING (true);
CREATE POLICY "Skillora customers create own reviews" ON public.skillora_reviews FOR INSERT TO authenticated WITH CHECK (customer_id = (select auth.uid()));
CREATE POLICY "Skillora customers update own reviews" ON public.skillora_reviews FOR UPDATE TO authenticated USING (customer_id = (select auth.uid())) WITH CHECK (customer_id = (select auth.uid()));
CREATE POLICY "Skillora customers delete own reviews" ON public.skillora_reviews FOR DELETE TO authenticated USING (customer_id = (select auth.uid()));
CREATE POLICY "Skillora participants read conversations" ON public.skillora_conversations FOR SELECT TO authenticated USING (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora participants create conversations" ON public.skillora_conversations FOR INSERT TO authenticated WITH CHECK (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora participants update conversations" ON public.skillora_conversations FOR UPDATE TO authenticated USING (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))) WITH CHECK (customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())));
CREATE POLICY "Skillora participants read messages" ON public.skillora_messages FOR SELECT TO authenticated USING (conversation_id IN (SELECT id FROM public.skillora_conversations WHERE customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))));
CREATE POLICY "Skillora participants create messages" ON public.skillora_messages FOR INSERT TO authenticated WITH CHECK (sender_id = (select auth.uid()) AND conversation_id IN (SELECT id FROM public.skillora_conversations WHERE customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))));
CREATE POLICY "Skillora recipients update messages" ON public.skillora_messages FOR UPDATE TO authenticated USING (conversation_id IN (SELECT id FROM public.skillora_conversations WHERE customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())))) WITH CHECK (conversation_id IN (SELECT id FROM public.skillora_conversations WHERE customer_id = (select auth.uid()) OR provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid()))));
CREATE POLICY "Skillora users read own notifications" ON public.skillora_notifications FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Skillora users update own notifications" ON public.skillora_notifications FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Skillora users read own reports" ON public.skillora_reports FOR SELECT TO authenticated USING (reporter_id = (select auth.uid()) OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora users create reports" ON public.skillora_reports FOR INSERT TO authenticated WITH CHECK (reporter_id = (select auth.uid()));
CREATE POLICY "Skillora admins update reports" ON public.skillora_reports FOR UPDATE TO authenticated USING ((select public.is_skillora_admin((select auth.uid())))) WITH CHECK ((select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora providers read own payouts" ON public.skillora_payouts FOR SELECT TO authenticated USING (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())) OR (select public.is_skillora_admin((select auth.uid()))));
CREATE POLICY "Skillora providers read own commissions" ON public.skillora_commission_records FOR SELECT TO authenticated USING (provider_profile_id IN (SELECT id FROM public.skillora_provider_profiles WHERE user_id = (select auth.uid())) OR (select public.is_skillora_admin((select auth.uid()))));