REVOKE INSERT, UPDATE ON public.skillora_provider_profiles FROM authenticated;
GRANT INSERT (user_id, business_name, headline, bio, service_area) ON public.skillora_provider_profiles TO authenticated;
GRANT UPDATE (business_name, headline, bio, service_area) ON public.skillora_provider_profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_skillora_provider_profile_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF TG_OP = 'INSERT' AND (NEW.verification_status <> 'draft' OR NEW.verified_at IS NOT NULL) THEN
      RAISE EXCEPTION 'Only administrators can set professional verification details';
    END IF;

    IF TG_OP = 'UPDATE' AND (
      NEW.verification_status IS DISTINCT FROM OLD.verification_status
      OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
    ) THEN
      RAISE EXCEPTION 'Only administrators can change professional verification details';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER skillora_protect_provider_verification
BEFORE INSERT OR UPDATE ON public.skillora_provider_profiles
FOR EACH ROW EXECUTE FUNCTION public.validate_skillora_provider_profile_verification();