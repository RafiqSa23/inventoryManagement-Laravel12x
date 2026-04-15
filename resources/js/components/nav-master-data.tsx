import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { Building2, Package, Ruler, Tags, Users2 } from 'lucide-react';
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
        title: 'Items',
        href: '/items',
        icon: Package,
        roles: ['admin', 'staff'],
    },
    {
        title: 'Categories',
        href: '/categories',
        icon: Tags,
        roles: ['admin', 'staff'],
    },
    {
        title: 'Units',
        href: '/units',
        icon: Ruler,
        roles: ['admin', 'staff'],
    },
    {
        title: 'Suppliers',
        href: '/suppliers',
        icon: Building2,
        roles: ['admin', 'staff'],
    },
    {
        title: 'Customers',
        href: '/customers',
        icon: Users2,
        roles: ['admin', 'staff'],
    },
];

export function NavMasterData() {
    const { props } = usePage();
    const user = props.auth.user;
    const { isCurrentUrl } = useCurrentUrl();

    const allowedRoles = ['admin', 'staff'];
    if (!allowedRoles.includes(user.role)) return null;

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Master Data</SidebarGroupLabel>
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
