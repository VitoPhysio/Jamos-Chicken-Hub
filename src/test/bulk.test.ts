import { describe, expect, it } from 'vitest';
import { bulkRequestSchema } from '../features/bulk/rules';

const request = {
  businessName: 'Nabusugwe Events', contactName: 'Sarah', phone: '+256700000000', email: 'events@example.com',
  chickenType: 'Broiler chicken', quantity: 20, quantityUnit: 'kg', preferredDate: '2026-12-20', instructions: '',
};

describe('Bulk order requests', () => {
  it('accepts a complete quotation request', () => { expect(bulkRequestSchema.safeParse(request).success).toBe(true); });
  it('requires a positive requested quantity', () => { expect(bulkRequestSchema.safeParse({ ...request, quantity: 0 }).success).toBe(false); });
  it('requires a reachable telephone number and email', () => { expect(bulkRequestSchema.safeParse({ ...request, phone: 'abc' }).success).toBe(false); expect(bulkRequestSchema.safeParse({ ...request, email: 'abc' }).success).toBe(false); });
  it('requires a valid preferred delivery date', () => { expect(bulkRequestSchema.safeParse({ ...request, preferredDate: '20/12/2026' }).success).toBe(false); });
});
