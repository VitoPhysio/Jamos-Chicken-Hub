import { getCookie, setCookie, deleteCookie, getRequestHeader, setResponseHeader } from '@tanstack/react-start/server';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { publicClient } from '../catalog/catalog.server';
import { lineTotal } from '../catalog/pricing';
import { validateQuantity, type CheckoutInput } from './rules';
import type { Product } from '../catalog/catalog.functions';
const cookieName = 'jamos-cart';
export async function cartIdentity(create = false) {
  setResponseHeader('Cache-Control', 'private, no-store');
  let token = getCookie(cookieName);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    if (!create) return null;
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
    setCookie(cookieName, token, { httpOnly: true, secure: true, sameSite: 'none', path: '/', maxAge: 60 * 60 * 24 * 30 });
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
  const { data, error } = await supabaseAdmin.from('carts').select('id').eq('token_hash', hash).maybeSingle();
  if (error) throw new Error('Your cart could not load. Please try again.');
  if (data) return data.id;
  if (!create) return null;
  const result = await supabaseAdmin.from('carts').insert({ token_hash: hash }).select('id').single();
  if (result.error) throw new Error('Your cart could not be created.');
  return result.data.id;
}
export async function verifiedUser() {
  const header = getRequestHeader('authorization');
  if (!header) return null;
  if (!header.startsWith('Bearer ')) throw new Error('Please sign in again.');
  const { data, error } = await publicClient().auth.getUser(header.slice(7));
  if (error || !data.user) throw new Error('Please sign in again.');
  return data.user;
}
export async function readCart() {
  const id = await cartIdentity();
  if (!id) return [];
  const { data, error } = await supabaseAdmin.from('cart_items').select('product_id,quantity,products(*)').eq('cart_id', id).order('created_at');
  if (error) throw new Error('Your cart could not load.');
  return data.map(row => ({ product: row.products as unknown as Product & { is_active: boolean }, quantity: row.quantity }));
}
export async function changeCart(productId: string, quantity: number, add: boolean) {
  const id = await cartIdentity(true);
  if (!id) throw new Error('Your cart is unavailable.');
  const p = await supabaseAdmin.from('products').select('*').eq('id', productId).eq('is_active', true).single();
  if (p.error) throw new Error('This product is no longer available.');
  if (add) {
    const old = await supabaseAdmin.from('cart_items').select('quantity').eq('cart_id', id).eq('product_id', productId).maybeSingle();
    if (old.error) throw new Error('Your cart could not update.');
    quantity += old.data?.quantity ?? 0;
  }
  validateQuantity(p.data, quantity);
  const { error } = await supabaseAdmin.from('cart_items').upsert({ cart_id: id, product_id: productId, quantity }, { onConflict: 'cart_id,product_id' });
  if (error) throw new Error('Your cart could not update.');
  return { success: true };
}
export async function removeCartItem(productId: string) {
  const id = await cartIdentity();
  if (id) {
    const { error } = await supabaseAdmin.from('cart_items').delete().eq('cart_id', id).eq('product_id', productId);
    if (error) throw new Error('This item could not be removed.');
  }
  return { success: true };
}
export function forgetCart() { deleteCookie(cookieName, { path: '/', secure: true, sameSite: 'none' }); return { success: true }; }
export async function checkout(details: CheckoutInput) {
  const id = await cartIdentity();
  if (!id) throw new Error('Your cart is empty.');
  const user = await verifiedUser();
  const cart = await readCart();
  if (!cart.length) throw new Error('Your cart is empty.');
  const items = cart.map(({ product: p, quantity }) => {
    if (!p.is_active) throw new Error(`${p.name} is no longer available. Remove it before checkout.`);
    validateQuantity(p, quantity);
    return { product_id: p.id, quantity, unit_price: p.price, line_total: lineTotal(p.sale_type, p.price, quantity) };
  });
  const { data, error } = await supabaseAdmin.rpc('submit_cart_order', { p_cart: id, ...(user ? { p_user: user.id } : {}), p_details: details, p_items: items });
  if (error) throw new Error('Your order could not be submitted. Review stock and quantities, then try again.');
  return { id: data };
}
export async function readOrder(id: string) {
  const cartId = await cartIdentity();
  const user = await verifiedUser();
  const { data, error } = await supabaseAdmin.from('orders').select('id,order_number,status,payment_status,subtotal,delivery_fee,total,fulfilment,customer_name,phone,delivery_address,preferred_time,instructions,created_at,user_id,cart_id,order_items(product_name,sale_type,unit_label,quantity,unit_price,line_total)').eq('id', id).maybeSingle();
  if (error || !data || !(user && data.user_id === user.id) && !(cartId && data.cart_id === cartId)) throw new Error('Order not found or access unavailable. Sign in to view your own orders.');
  const { user_id, cart_id, ...safe } = data;
  return safe;
}
