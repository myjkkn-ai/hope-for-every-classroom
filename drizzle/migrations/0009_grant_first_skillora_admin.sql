CREATE TABLE public.skillora_admin_allowlist (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT skillora_admin_allowlist_email_lowercase CHECK (email = lower(email))
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.skillora_admin_allowlist TO service_role;

ALTER TABLE public.skillora_admin_allowlist ENABLE ROW LEVEL SECURITY;

INSERT INTO public.skillora_admin_allowlist (email)
VALUES ('jeraldfabiop26bds@jkkn.ac.in');

CREATE OR REPLACE FUNCTION public.skillora_handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.skillora_profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
      NULLIF(NEW.raw_user_meta_data->>'name', ''),
      'Skillora member'
    )
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.skillora_user_roles (user_id, role)
  VALUES (NEW.id, 'customer')
  ON CONFLICT (user_id, role) DO NOTHING;

  IF EXISTS (
    SELECT 1
    FROM public.skillora_admin_allowlist
    WHERE email = lower(NEW.email)
  ) THEN
    INSERT INTO public.skillora_user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;