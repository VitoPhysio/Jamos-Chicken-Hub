CREATE OR REPLACE FUNCTION public.submit_cart_order(p_cart uuid, p_user uuid DEFAULT NULL, p_details jsonb DEFAULT '{}'::jsonb, p_items jsonb DEFAULT '[]'::jsonb)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_id uuid; v_subtotal numeric; r record; v_p public.products%rowtype;
BEGIN
PERFORM 1 FROM public.carts WHERE id=p_cart FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Cart unavailable'; END IF;
IF jsonb_array_length(p_items)=0 OR jsonb_array_length(p_items)>100 THEN RAISE EXCEPTION 'Cart is empty or too large'; END IF;
IF (SELECT count(*) FROM public.cart_items WHERE cart_id=p_cart)<>jsonb_array_length(p_items) THEN RAISE EXCEPTION 'Cart changed, please review'; END IF;
FOR r IN SELECT * FROM jsonb_to_recordset(p_items) AS x(product_id uuid,quantity numeric,unit_price numeric,line_total numeric) ORDER BY product_id LOOP
SELECT * INTO v_p FROM public.products WHERE id=r.product_id FOR SHARE;
IF NOT FOUND OR NOT v_p.is_active OR v_p.stock_quantity<r.quantity OR v_p.price<>r.unit_price THEN RAISE EXCEPTION 'Product availability or price changed, please review cart'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.cart_items WHERE cart_id=p_cart AND product_id=r.product_id AND quantity=r.quantity) THEN RAISE EXCEPTION 'Cart changed, please review'; END IF;
END LOOP;
SELECT sum(x.line_total) INTO v_subtotal FROM jsonb_to_recordset(p_items) AS x(line_total numeric);
INSERT INTO public.orders(cart_id,user_id,customer_name,phone,email,fulfilment,delivery_address,instructions,preferred_time,subtotal,delivery_fee,total) VALUES(p_cart,p_user,p_details->>'customer_name',p_details->>'phone',nullif(p_details->>'email',''),p_details->>'fulfilment',p_details->>'delivery_address',p_details->>'instructions',p_details->>'preferred_time',v_subtotal,CASE WHEN p_details->>'fulfilment'='collection' THEN 0 ELSE NULL END,CASE WHEN p_details->>'fulfilment'='collection' THEN v_subtotal ELSE NULL END) RETURNING id INTO v_id;
INSERT INTO public.order_items(order_id,product_id,product_name,sale_type,unit_label,unit_price,quantity,line_total) SELECT v_id,p.id,p.name,p.sale_type,p.unit_label,x.unit_price,x.quantity,x.line_total FROM jsonb_to_recordset(p_items) AS x(product_id uuid,quantity numeric,unit_price numeric,line_total numeric) JOIN public.products p ON p.id=x.product_id;
DELETE FROM public.cart_items WHERE cart_id=p_cart;
RETURN v_id;
END $function$;
REVOKE ALL ON FUNCTION public.submit_cart_order(uuid,uuid,jsonb,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_cart_order(uuid,uuid,jsonb,jsonb) TO service_role;