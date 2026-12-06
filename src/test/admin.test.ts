import { describe, it, expect } from 'vitest';
import { canManageAdmins, canViewOrders } from '../features/admin/rules';
describe('admin permissions', () => {
  it('only super admins can grant admins', () => { expect(canManageAdmins(['super_admin'])).toBe(true); expect(canManageAdmins(['admin'])).toBe(false); expect(canManageAdmins(['customer'])).toBe(false); });
  it('admins can view business orders but customers cannot', () => { expect(canViewOrders(['admin'])).toBe(true); expect(canViewOrders(['super_admin'])).toBe(true); expect(canViewOrders(['customer'])).toBe(false); expect(canViewOrders([])).toBe(false); });
});
