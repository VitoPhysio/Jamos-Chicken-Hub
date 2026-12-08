import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canManageAdmins } from './rules';
import { orderUpdateSchema, bulkUpdateSchema, productUpdateSchema, validateOrderUpdate } from './management';
export const adminOrders = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { setResponseHeader } = await import('@tanstack/react-start/server');
  setResponseHeader('Cache-Control', 'private, no-store');
  const { requireAdmin } = await import('./access.server');
  const roles = await requireAdmin(context.supabase, context.userId);
  const [orders, bulkRequests, products] = await Promise.all([
    context.supabase.from('orders').select('id,order_number,customer_name,phone,fulfilment,delivery_address,instructions,preferred_time,email,status,payment_status,subtotal,delivery_fee,total,created_at,updated_at,order_items(product_name,quantity,unit_label,sale_type,line_total)').order('created_at', { ascending: false }).limit(101),
    context.supabase.from('bulk_order_requests').select('id,business_name,contact_name,phone,email,chicken_type,quantity,quantity_unit,preferred_date,instructions,status,created_at,updated_at').order('created_at', { ascending: false }).limit(101),
    context.supabase.from('products').select('id,name,slug,short_description,sale_type,unit_label,price,stock_quantity,is_active,is_featured,updated_at,images').order('name').limit(101),
  ]);
  if (orders.error || bulkRequests.error || products.error) throw new Error('Orders could not load.');
  return { orders: orders.data, bulkRequests: bulkRequests.data, products: products.data, superAdmin: canManageAdmins(roles) };
});
export const addAdmin = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => z.object({ email: z.email().max(255) }).parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'super_admin' });
  if (role.error || !role.data) throw new Error('Only the super admin can add admins.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.rpc('add_jamos_admin', { p_email: data.email, p_actor: context.userId });
  if (result.error) throw new Error('Could not add admin. They must register and confirm their email first.');
  return { success: true };
});

export const updateOrder = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => orderUpdateSchema.parse(d)).handler(async ({ context, data }) => {
  const { requireAdmin } = await import('./access.server');
  await requireAdmin(context.supabase, context.userId);
  const order = await context.supabase.from('orders').select('fulfilment').eq('id', data.id).single();
  if (order.error) throw new Error('Order not found.');
  validateOrderUpdate(order.data.fulfilment, data);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.rpc('update_jamos_order', { p_actor: context.userId, p_id: data.id, p_status: data.status, p_payment_status: data.payment_status, ...(data.delivery_fee === null ? {} : { p_delivery_fee: data.delivery_fee }), p_updated_at: data.updated_at });
  if (result.error) throw new Error('Order could not save. Refresh to check for another admin’s changes, then try again.');
  return { success: true };
});
export const updateBulkRequest = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => bulkUpdateSchema.parse(d)).handler(async ({ context, data }) => {
  const { requireAdmin } = await import('./access.server');
  await requireAdmin(context.supabase, context.userId);
  const result = await context.supabase.from('bulk_order_requests').update({ status: data.status }).eq('id', data.id).eq('updated_at', data.updated_at).select('id').maybeSingle();
  if (result.error || !result.data) throw new Error('Request could not save. Refresh to check for another admin’s changes.');
  return { success: true };
});
export const updateProduct = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => productUpdateSchema.parse(d)).handler(async ({ context, data }) => {
  const { requireAdmin } = await import('./access.server');
  await requireAdmin(context.supabase, context.userId);
  const { id, updated_at, ...changes } = data;
  const result = await context.supabase.from('products').update(changes).eq('id', id).eq('updated_at', updated_at).select('id').maybeSingle();
  if (result.error || !result.data) throw new Error('Product could not save. Refresh to check for another admin’s changes.');
  return { success: true };
});
