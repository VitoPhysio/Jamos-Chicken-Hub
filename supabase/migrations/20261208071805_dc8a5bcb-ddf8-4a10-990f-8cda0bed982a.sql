CREATE OR REPLACE FUNCTION public.update_jamos_order(p_id uuid, p_status text, p_payment_status text, p_delivery_fee numeric, p_updated_at timestamptz) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders%ROWTYPE;
BEGIN
IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')) THEN RAISE EXCEPTION 'Admin access required'; END IF;
IF p_status IS NULL OR p_status NOT IN ('pending','confirmed','preparing','ready','out_for_delivery','completed','cancelled') OR p_payment_status IS NULL OR p_payment_status NOT IN ('unpaid','paid','refunded') THEN RAISE EXCEPTION 'Invalid status'; END IF;
IF p_delivery_fee IS NOT NULL AND (p_delivery_fee < 0 OR p_delivery_fee > 10000000 OR p_delivery_fee <> trunc(p_delivery_fee)) THEN RAISE EXCEPTION 'Invalid delivery fee'; END IF;
SELECT * INTO o FROM public.orders WHERE id=p_id FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
IF p_updated_at IS NULL OR o.updated_at <> p_updated_at THEN RAISE EXCEPTION 'Record changed. Refresh and try again'; END IF;
IF o.fulfilment='collection' AND p_status='out_for_delivery' THEN RAISE EXCEPTION 'Collection orders cannot be out for delivery'; END IF;
IF o.fulfilment='delivery' AND p_delivery_fee IS NULL AND (p_status IN ('out_for_delivery','completed') OR p_payment_status='paid') THEN RAISE EXCEPTION 'Confirm delivery fee first'; END IF;
UPDATE public.orders SET status=p_status,payment_status=p_payment_status,delivery_fee=CASE WHEN o.fulfilment='collection' THEN 0 ELSE p_delivery_fee END,total=CASE WHEN o.fulfilment='collection' THEN o.subtotal WHEN p_delivery_fee IS NULL THEN NULL ELSE o.subtotal+p_delivery_fee END WHERE id=p_id;
END; $$;
REVOKE ALL ON FUNCTION public.update_jamos_order(uuid,text,text,numeric,timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_jamos_order(uuid,text,text,numeric,timestamptz) TO authenticated;
GRANT SELECT ON public.orders, public.order_items, public.bulk_order_requests TO authenticated;
GRANT ALL ON public.orders, public.order_items, public.bulk_order_requests, public.products, public.categories TO service_role;
GRANT UPDATE (status) ON public.bulk_order_requests TO authenticated;
CREATE POLICY "Admins update bulk request status" ON public.bulk_order_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin'));
ALTER TABLE public.bulk_order_requests ADD CONSTRAINT bulk_status_valid CHECK (status IN ('new','contacted','quoted','confirmed','completed','cancelled')) NOT VALID;
ALTER POLICY "Admins manage products" ON public.products TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin'));
ALTER POLICY "Admins manage categories" ON public.categories TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin'));
ALTER POLICY "Admins read all orders" ON public.orders TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin'));
ALTER POLICY "Admins read all order items" ON public.order_items TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin'));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.products,public.categories TO authenticated;