import { z } from 'zod';
export const orderStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'] as const;
export const paymentStatuses = ['unpaid', 'paid', 'refunded'] as const;
export const bulkStatuses = ['new', 'contacted', 'quoted', 'confirmed', 'completed', 'cancelled'] as const;
export const orderUpdateSchema = z.object({ id: z.uuid(), updated_at: z.string().datetime({ offset: true }), status: z.enum(orderStatuses), payment_status: z.enum(paymentStatuses), delivery_fee: z.number().int().min(0).max(10000000).nullable() });
export const bulkUpdateSchema = z.object({ id: z.uuid(), updated_at: z.string().datetime({ offset: true }), status: z.enum(bulkStatuses) });
export const productUpdateSchema = z.object({ id: z.uuid(), updated_at: z.string().datetime({ offset: true }), name: z.string().trim().min(1).max(150), short_description: z.string().trim().max(500), price: z.number().int().min(0).max(100000000), stock_quantity: z.number().min(0).max(100000000), is_active: z.boolean(), is_featured: z.boolean() });
export function confirmedTotal(subtotal: number, fulfilment: string, fee: number | null) { return fulfilment === 'collection' ? subtotal : fee === null ? null : subtotal + fee; }
export function validateOrderUpdate(fulfilment: string, input: z.infer<typeof orderUpdateSchema>) {
  if (fulfilment === 'collection' && input.status === 'out_for_delivery') throw new Error('Collection orders cannot be out for delivery.');
  if (fulfilment === 'delivery' && input.delivery_fee === null && (['out_for_delivery', 'completed'].includes(input.status) || input.payment_status === 'paid')) throw new Error('Confirm the delivery fee before recording payment or dispatching this order.');
}
export function statusLabel(value: string) { return value.replaceAll('_', ' ').replace(/^./, s => s.toUpperCase()); }
