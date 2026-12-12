CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE TABLE public.support_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  support_type text NOT NULL CHECK (support_type IN ('career', 'finance', 'materials')),
  support_option text NOT NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'reviewing', 'approved', 'completed', 'unavailable')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.support_requests TO service_role;

ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.career_planner_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interests text NOT NULL,
  goals text NOT NULL,
  recommendation text NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'unavailable')),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.career_planner_queries TO service_role;

ALTER TABLE public.career_planner_queries ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_request_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER support_requests_set_updated_at
  BEFORE UPDATE ON public.support_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_request_updated_at();

CREATE TRIGGER stationery_orders_set_updated_at
  BEFORE UPDATE ON public.stationery_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_request_updated_at();

CREATE INDEX support_requests_status_created_at_idx ON public.support_requests (status, created_at DESC);
CREATE INDEX career_planner_queries_created_at_idx ON public.career_planner_queries (created_at DESC);
CREATE INDEX user_roles_user_id_idx ON public.user_roles (user_id);