import type { NavItem } from '@/types';

export interface RoleBasedNavItem extends NavItem {
    roles: string[];
}
