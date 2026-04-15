import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { Bell, Shield, Activity } from 'lucide-react';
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
    { title: 'Users', href: '/users', icon: Shield, roles: ['admin'] },
    {
        title: 'Audit Logs',
        href: '/audit-logs',
        icon: Activity,
        roles: ['admin', 'manager'],
    },
    {
        title: 'Notifications',
        href: '/notifications',
        icon: Bell,
        roles: ['admin', 'staff', 'manager'],
    },
];

export function NavSystem() {
    const { props } = usePage();
    const user = props.auth.user;
    const { isCurrentUrl } = useCurrentUrl();

    if (user.role !== 'admin') return null;

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>System</SidebarGroupLabel>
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
