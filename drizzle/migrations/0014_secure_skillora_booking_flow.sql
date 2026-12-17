CREATE OR REPLACE FUNCTION public.validate_skillora_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id uuid := auth.uid();
  current_provider_id uuid;
  service_record public.skillora_services%ROWTYPE;
  calculated_amount integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT * INTO service_record FROM public.skillora_services WHERE id = NEW.service_id;

    IF NOT FOUND OR service_record.status <> 'published' THEN
      RAISE EXCEPTION 'Bookings can only be created for published services';
    END IF;

    IF NEW.provider_profile_id <> service_record.provider_profile_id THEN
      RAISE EXCEPTION 'The booked professional must match the selected service';
    END IF;

    IF NEW.customer_id <> current_user_id THEN
      RAISE EXCEPTION 'Customers can only create their own bookings';
    END IF;

    IF service_record.price_amount IS NULL THEN
      RAISE EXCEPTION 'This service needs a price before it can be booked';
    END IF;

    IF service_record.pricing_model = 'hourly' THEN
      IF NEW.duration_minutes IS NULL OR NEW.duration_minutes < 60 OR NEW.duration_minutes % 60 <> 0 THEN
        RAISE EXCEPTION 'Hourly bookings must use whole-hour durations';
      END IF;
      calculated_amount := service_record.price_amount * (NEW.duration_minutes / 60);
    ELSE
      calculated_amount := service_record.price_amount;
    END IF;

    IF NEW.quoted_amount <> calculated_amount OR NEW.currency <> service_record.currency THEN
      RAISE EXCEPTION 'Booking price must match the selected service';
    END IF;

    IF NEW.scheduled_for <= now() THEN
      RAISE EXCEPTION 'Bookings must be scheduled in the future';
    END IF;

    RETURN NEW;
  END IF;

  IF NEW.customer_id <> OLD.customer_id
    OR NEW.provider_profile_id <> OLD.provider_profile_id
    OR NEW.service_id <> OLD.service_id
    OR NEW.scheduled_for <> OLD.scheduled_for
    OR NEW.duration_minutes IS DISTINCT FROM OLD.duration_minutes
    OR NEW.customer_note IS DISTINCT FROM OLD.customer_note
    OR NEW.quoted_amount IS DISTINCT FROM OLD.quoted_amount
    OR NEW.currency <> OLD.currency THEN
    RAISE EXCEPTION 'Booking details cannot be changed after requesting a service';
  END IF;

  IF NEW.status = OLD.status THEN
    RETURN NEW;
  END IF;

  IF OLD.customer_id = current_user_id THEN
    IF NEW.status <> 'cancelled' OR OLD.status NOT IN ('requested', 'accepted', 'scheduled') THEN
      RAISE EXCEPTION 'Customers can only cancel an upcoming booking';
    END IF;
    RETURN NEW;
  END IF;

  SELECT id INTO current_provider_id
  FROM public.skillora_provider_profiles
  WHERE user_id = current_user_id;

  IF current_provider_id = OLD.provider_profile_id THEN
    IF (OLD.status = 'requested' AND NEW.status IN ('accepted', 'declined'))
      OR (OLD.status IN ('accepted', 'scheduled', 'in_progress') AND NEW.status = 'completed')
      OR (OLD.status = 'accepted' AND NEW.status IN ('scheduled', 'in_progress'))
      OR (OLD.status = 'scheduled' AND NEW.status = 'in_progress') THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'This booking status cannot be changed from its current state';
  END IF;

  IF public.is_skillora_admin(current_user_id) THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Only the booking customer or assigned professional can update this booking';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_skillora_booking() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS validate_skillora_booking_before_write ON public.skillora_bookings;
CREATE TRIGGER validate_skillora_booking_before_write
  BEFORE INSERT OR UPDATE ON public.skillora_bookings
  FOR EACH ROW EXECUTE FUNCTION public.validate_skillora_booking();

CREATE INDEX IF NOT EXISTS skillora_bookings_customer_scheduled_for_idx
  ON public.skillora_bookings (customer_id, scheduled_for DESC);

CREATE INDEX IF NOT EXISTS skillora_bookings_provider_profile_scheduled_for_idx
  ON public.skillora_bookings (provider_profile_id, scheduled_for DESC);