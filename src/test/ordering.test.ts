import { describe, it, expect } from 'vitest';
import { checkoutSchema, validateQuantity, orderTotals, profileSchema } from '../features/ordering/rules';
import { lineTotal } from '../features/catalog/pricing';
const p = { min_quantity: 250, quantity_step: 250, stock_quantity: 30000, sale_type: 'weight' as const };
describe('Ordering rules', () => {
  it('uses configured weight increments', () => { expect(() => validateQuantity(p, 1500)).not.toThrow(); expect(() => validateQuantity(p, 300)).toThrow(); });
  it('rejects quantities above stock', () => { expect(() => validateQuantity(p, 30250)).toThrow(); });
  it('rejects quantities below the minimum', () => { expect(() => validateQuantity(p, 0)).toThrow(); expect(() => validateQuantity(p, 100)).toThrow(); });
  it('requires whole units and packs', () => { for (const sale_type of ['unit', 'package'] as const) expect(() => validateQuantity({ min_quantity: 1, quantity_step: 0.5, stock_quantity: 20, sale_type }, 1.5)).toThrow(); });
  it('prices all sale types with the shared rule', () => { expect(lineTotal('weight', 18000, 1500)).toBe(27000); expect(lineTotal('unit', 22000, 2)).toBe(44000); expect(lineTotal('package', 14000, 2)).toBe(28000); });
  it('keeps delivery fee and final total unconfirmed', () => { expect(orderTotals(27000, 'delivery')).toEqual({ subtotal: 27000, delivery_fee: null, total: null, status: 'pending', payment_status: 'unpaid' }); });
  it('adds no delivery fee to collection and leaves status pending', () => { expect(orderTotals(27000, 'collection')).toEqual({ subtotal: 27000, delivery_fee: 0, total: 27000, status: 'pending', payment_status: 'unpaid' }); });
  it('requires a delivery address only for delivery', () => { const d = { customer_name: 'Test Customer', phone: '+256700000000', email: '', fulfilment: 'delivery', delivery_address: '', instructions: '', preferred_time: '' }; expect(checkoutSchema.safeParse(d).success).toBe(false); expect(checkoutSchema.safeParse({ ...d, fulfilment: 'collection' }).success).toBe(true); });
  it('validates saved customer phone and length limits', () => { expect(profileSchema.safeParse({ display_name: 'Customer', phone: 'not a phone', delivery_address: '' }).success).toBe(false); expect(profileSchema.safeParse({ display_name: 'Customer', phone: '+256700000000', delivery_address: 'Nabusugwe' }).success).toBe(true); });
});
