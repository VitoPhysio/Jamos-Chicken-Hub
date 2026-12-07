CREATE TABLE public.bulk_order_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  contact_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  chicken_type text NOT NULL,
  quantity numeric NOT NULL CHECK (quantity > 0),
  quantity_unit text NOT NULL CHECK (quantity_unit IN ('kg', 'birds', 'packs')),
  preferred_date date NOT NULL,
  instructions text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'quoted', 'accepted', 'rejected', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.bulk_order_requests TO authenticated;
GRANT ALL ON public.bulk_order_requests TO service_role;
ALTER TABLE public.bulk_order_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read bulk order requests" ON public.bulk_order_requests
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER update_bulk_order_requests_updated_at
  BEFORE UPDATE ON public.bulk_order_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();