import { z } from 'zod';

export const bulkRequestSchema = z.object({
  businessName: z.string().trim().min(2, 'Enter your business or organisation name.').max(120),
  contactName: z.string().trim().min(2, 'Enter the contact person’s name.').max(100),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{7,19}$/, 'Enter a valid telephone number.').max(25),
  email: z.email('Enter a valid email address.').max(255),
  chickenType: z.enum(['Broiler chicken', 'Kuroiler chicken', 'Local chicken', 'Edible parts', 'Mixed chicken products']),
  quantity: z.number().positive('Requested quantity must be greater than zero.').max(100000),
  quantityUnit: z.enum(['kg', 'birds', 'packs']),
  preferredDate: z.iso.date('Choose your preferred delivery date.'),
  instructions: z.string().trim().max(1000),
});

export type BulkRequestInput = z.infer<typeof bulkRequestSchema>;
