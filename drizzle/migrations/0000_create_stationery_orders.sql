CREATE TABLE public.stationery_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code text NOT NULL UNIQUE,
  student_name text NOT NULL,
  contact_phone text NOT NULL,
  delivery_address text NOT NULL,
  school_level text NOT NULL,
  requested_items jsonb NOT NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'packing', 'dispatched', 'delivered')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.stationery_orders TO service_role;

ALTER TABLE public.stationery_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX stationery_orders_tracking_code_idx ON public.stationery_orders (tracking_code);
CREATE INDEX stationery_orders_status_created_at_idx ON public.stationery_orders (status, created_at DESC);