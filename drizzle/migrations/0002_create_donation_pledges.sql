CREATE TABLE public.donation_pledges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name TEXT NOT NULL,
  donor_email TEXT NOT NULL,
  amount_inr INTEGER NOT NULL CHECK (amount_inr BETWEEN 100 AND 1000000),
  fund TEXT NOT NULL CHECK (fund IN ('grants', 'stationery')),
  status TEXT NOT NULL DEFAULT 'pledged' CHECK (status IN ('pledged', 'received', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.donation_pledges TO service_role;

ALTER TABLE public.donation_pledges ENABLE ROW LEVEL SECURITY;

CREATE INDEX donation_pledges_created_at_idx ON public.donation_pledges (created_at DESC);
CREATE INDEX donation_pledges_status_created_at_idx ON public.donation_pledges (status, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_donation_pledges_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER donation_pledges_updated_at
BEFORE UPDATE ON public.donation_pledges
FOR EACH ROW EXECUTE FUNCTION public.set_donation_pledges_updated_at();