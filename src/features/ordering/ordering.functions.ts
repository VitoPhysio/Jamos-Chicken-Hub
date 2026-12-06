import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { checkoutSchema, profileSchema, quantitySchema } from './rules';
export const getCart = createServerFn({ method: 'GET' }).handler(async () => (await import('./ordering.server')).readCart());
export const addCartItem = createServerFn({ method: 'POST' }).inputValidator(d => quantitySchema.parse(d)).handler(async ({ data }) => (await import('./ordering.server')).changeCart(data.productId, data.quantity, true));
export const setCartItem = createServerFn({ method: 'POST' }).inputValidator(d => quantitySchema.parse(d)).handler(async ({ data }) => (await import('./ordering.server')).changeCart(data.productId, data.quantity, false));
export const deleteCartItem = createServerFn({ method: 'POST' }).inputValidator(d => z.object({ productId: z.uuid() }).parse(d)).handler(async ({ data }) => (await import('./ordering.server')).removeCartItem(data.productId));
export const clearCartIdentity = createServerFn({ method: 'POST' }).handler(async () => (await import('./ordering.server')).forgetCart());
export const submitOrder = createServerFn({ method: 'POST' }).inputValidator(d => checkoutSchema.parse(d)).handler(async ({ data }) => (await import('./ordering.server')).checkout(data));
export const getOrder = createServerFn({ method: 'GET' }).inputValidator(d => z.object({ id: z.uuid() }).parse(d)).handler(async ({ data }) => (await import('./ordering.server')).readOrder(data.id));
export const getCustomer = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { setResponseHeader } = await import('@tanstack/react-start/server');
  setResponseHeader('Cache-Control', 'private, no-store');
  const { data: auth, error: authError } = await context.supabase.auth.getUser();
  if (authError || !auth.user) throw new Error('Please sign in again.');
  const [profile, orders] = await Promise.all([
    context.supabase.from('profiles').select('display_name,phone,delivery_address').eq('id', auth.user.id).single(),
    context.supabase.from('orders').select('id,order_number,status,subtotal,total,fulfilment,created_at').order('created_at', { ascending: false }).limit(100),
  ]);
  if (profile.error || orders.error) throw new Error('Your account could not load.');
  return { profile: profile.data, orders: orders.data, email: auth.user.email ?? '' };
});
export const saveProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => profileSchema.parse(d)).handler(async ({ context, data }) => {
  const { data: auth, error: authError } = await context.supabase.auth.getUser();
  if (authError || !auth.user) throw new Error('Please sign in again.');
  const { error } = await context.supabase.from('profiles').update(data).eq('id', auth.user.id);
  if (error) throw new Error('Your details could not be saved.');
  return { success: true };
});
