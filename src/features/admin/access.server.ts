import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { canViewOrders } from './rules';
export async function requireAdmin(client: SupabaseClient<Database>, userId: string) {
  const roles = await client.from('user_roles').select('role').eq('user_id', userId);
  if (roles.error || !canViewOrders((roles.data ?? []).map(r => r.role))) throw new Error('Admin access required.');
  return (roles.data ?? []).map(r => r.role);
}
