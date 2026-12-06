export function canManageAdmins(roles: readonly string[]) { return roles.includes('super_admin'); }
export function canViewOrders(roles: readonly string[]) { return roles.includes('admin') || canManageAdmins(roles); }
