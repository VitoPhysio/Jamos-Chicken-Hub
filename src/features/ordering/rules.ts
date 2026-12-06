import { z } from 'zod';
import type { Product } from '../catalog/catalog.functions';
export const quantitySchema = z.object({ productId: z.uuid(), quantity: z.number().finite().positive().max(1000000) });
export const checkoutSchema = z.object({
  customer_name: z.string().trim().min(1, 'Enter your name').max(100),
  phone: z.string().trim().regex(/^[+\d ()-]{7,25}$/, 'Enter a valid phone number'),
  email: z.union([z.email().max(255), z.literal('')]),
  fulfilment: z.enum(['collection', 'delivery']),
  delivery_address: z.string().trim().max(500),
  instructions: z.string().trim().max(1000),
  preferred_time: z.string().trim().max(100),
}).refine(d => d.fulfilment !== 'delivery' || d.delivery_address.length > 0, { message: 'Enter your delivery location', path: ['delivery_address'] });
export const profileSchema = z.object({ display_name: z.string().trim().max(100), phone: z.string().trim().max(25).refine(v => !v || /^[+\d ()-]{7,25}$/.test(v), 'Enter a valid phone number'), delivery_address: z.string().trim().max(500) });
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export function validateQuantity(p: Pick<Product, 'min_quantity' | 'quantity_step' | 'stock_quantity' | 'sale_type'>, q: number) {
  if (!Number.isFinite(q) || q < p.min_quantity || q > 1000000 || q > p.stock_quantity) throw new Error('Choose a quantity within available stock.');
  if (p.sale_type !== 'weight' && !Number.isInteger(q)) throw new Error('Choose a whole number of units or packs.');
  const steps = (q - p.min_quantity) / p.quantity_step;
  if (p.quantity_step <= 0 || Math.abs(steps - Math.round(steps)) > 0.000001) throw new Error(`Use quantity steps of ${p.quantity_step}${p.sale_type === 'weight' ? 'g' : ''}.`);
}
export function orderTotals(subtotal: number, fulfilment: 'collection' | 'delivery') {
  return { subtotal, delivery_fee: fulfilment === 'collection' ? 0 : null, total: fulfilment === 'collection' ? subtotal : null, status: 'pending' as const, payment_status: 'unpaid' as const };
}
