import type { AdminUser } from '../types';
export function pageDataScope(base: string, user: AdminUser): string {
  return JSON.stringify([base, user.id ?? user.email ?? null, user.sav_company?.id ?? null]);
}
