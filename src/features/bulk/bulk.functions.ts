import { createServerFn } from '@tanstack/react-start';
import { bulkRequestSchema } from './rules';

export const submitBulkRequest = createServerFn({ method: 'POST' })
  .inputValidator(data => bulkRequestSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: request, error } = await supabaseAdmin.from('bulk_order_requests').insert({
      business_name: data.businessName,
      contact_name: data.contactName,
      phone: data.phone,
      email: data.email,
      chicken_type: data.chickenType,
      quantity: data.quantity,
      quantity_unit: data.quantityUnit,
      preferred_date: data.preferredDate,
      instructions: data.instructions || null,
    }).select('id').single();
    if (error) {
      console.error('Bulk order request could not be saved', error.message);
      throw new Error('Your request could not be submitted. Please try again or contact JAMOS by phone.');
    }
    return { id: request.id };
  });
