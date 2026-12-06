import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canManageAdmins, canViewOrders } from './rules';
export const adminOrders = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { setResponseHeader } = await import('@tanstack/react-start/server');
  setResponseHeader('Cache-Control', 'private, no-store');
  const roles = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
  if (roles.error || !canViewOrders((roles.data ?? []).map(r => r.role))) throw new Error('Admin access required.');
  const orders = await context.supabase.from('orders').select('id,order_number,customer_name,phone,fulfilment,delivery_address,instructions,status,subtotal,total,created_at,order_items(product_name,quantity,unit_label,sale_type)').order('created_at', { ascending: false }).limit(100);
  if (orders.error) throw new Error('Orders could not load.');
  return { orders: orders.data, superAdmin: canManageAdmins((roles.data ?? []).map(r => r.role)) };
});
export const addAdmin = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => z.object({ email: z.email().max(255) }).parse(d)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'super_admin' });
  if (role.error || !role.data) throw new Error('Only the super admin can add admins.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.rpc('add_jamos_admin', { p_email: data.email, p_actor: context.userId });
  if (result.error) throw new Error('Could not add admin. They must register and confirm their email first.');
  return { success: true };
});
