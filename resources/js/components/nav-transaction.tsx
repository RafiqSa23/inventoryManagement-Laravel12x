import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { ArrowDownToLine, ArrowUpToLine } from 'lucide-react';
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
        title: 'Stock In',
        href: '/stock-in',
        icon: ArrowDownToLine,
        roles: ['admin', 'staff'],
    },
    {
        title: 'Stock Out',
        href: '/stock-out',
        icon: ArrowUpToLine,
        roles: ['admin', 'staff'],
    },
];

export function NavTransaction() {
    const { props } = usePage();
    const user = props.auth.user;
    const { isCurrentUrl } = useCurrentUrl();

    const allowedRoles = ['admin', 'staff'];
    if (!allowedRoles.includes(user.role)) return null;

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Transaction</SidebarGroupLabel>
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
