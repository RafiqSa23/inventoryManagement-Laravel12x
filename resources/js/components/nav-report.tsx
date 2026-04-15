import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { BarChart3, FileText } from 'lucide-react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';

import type { RoleBasedNavItem } from '@/types/inventory';

const items: RoleBasedNavItem[] = [
    {
        title: 'Stock Report',
        href: '/reports/stock',
        icon: BarChart3,
        roles: ['admin', 'staff', 'manager'],
    },
    {
        title: 'Transaction Report',
        href: '/reports/transaction',
        icon: FileText,
        roles: ['admin', 'staff', 'manager'],
    },
];

export function NavReport() {
    const { props } = usePage();
    const user = props.auth.user;
    const { isCurrentUrl } = useCurrentUrl();

    const allowedRoles = ['admin', 'staff', 'manager'];
    if (!allowedRoles.includes(user.role)) return null;

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Report</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href as string)}
                            tooltip={{ children: item.title }}
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
