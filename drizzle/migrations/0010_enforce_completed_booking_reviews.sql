CREATE OR REPLACE FUNCTION public.validate_skillora_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  booking_customer_id uuid;
  booking_provider_profile_id uuid;
  booking_status public.skillora_booking_status;
BEGIN
  SELECT customer_id, provider_profile_id, status
    INTO booking_customer_id, booking_provider_profile_id, booking_status
    FROM public.skillora_bookings
   WHERE id = NEW.booking_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'A review must be connected to an existing booking.';
  END IF;

  IF booking_status <> 'completed' THEN
    RAISE EXCEPTION 'Only completed bookings can be reviewed.';
  END IF;

  IF NEW.customer_id <> booking_customer_id THEN
    RAISE EXCEPTION 'A review customer must match the booking customer.';
  END IF;

  IF NEW.provider_profile_id <> booking_provider_profile_id THEN
    RAISE EXCEPTION 'A review professional must match the booking professional.';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_skillora_review() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS validate_skillora_review_before_write ON public.skillora_reviews;
CREATE TRIGGER validate_skillora_review_before_write
BEFORE INSERT OR UPDATE ON public.skillora_reviews
FOR EACH ROW
EXECUTE FUNCTION public.validate_skillora_review();

CREATE INDEX IF NOT EXISTS skillora_reviews_provider_profile_created_at_idx
ON public.skillora_reviews (provider_profile_id, created_at DESC);