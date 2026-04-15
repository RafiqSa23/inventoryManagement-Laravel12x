import { usePage } from '@inertiajs/react';
import {
    Package,
    TrendingUp,
    AlertTriangle,
    Box,
    Users,
    ShoppingBag,
    Truck,
    UserCheck,
    DollarSign,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Stats {
    total_items: number;
    total_stock: number;
    total_value: number;
    total_categories: number;
    total_suppliers: number;
    total_customers: number;
    total_users: number;
    low_stock_items: number;
    out_of_stock: number;
    active_items: number;
}

export function StatsCard() {
    const { props } = usePage();
    const stats = (props.stats as Stats) || {};

    const formatNumber = (value: number) => {
        return new Intl.NumberFormat('id-ID').format(value || 0);
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const statItems = [
        {
            title: 'Total Items',
            value: formatNumber(stats.total_items || 0),
            icon: Package,
            color: 'text-blue-600',
            bgColor: 'bg-blue-100',
        },
        {
            title: 'Total Stock',
            value: formatNumber(stats.total_stock || 0),
            icon: Box,
            color: 'text-purple-600',
            bgColor: 'bg-purple-100',
        },
        {
            title: 'Total Value',
            value: formatCurrency(stats.total_value || 0),
            icon: DollarSign,
            color: 'text-green-600',
            bgColor: 'bg-green-100',
        },
        {
            title: 'Low Stock',
            value: formatNumber(stats.low_stock_items || 0),
            icon: AlertTriangle,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-100',
        },
        {
            title: 'Out of Stock',
            value: formatNumber(stats.out_of_stock || 0),
            icon: TrendingUp,
            color: 'text-red-600',
            bgColor: 'bg-red-100',
        },
        {
            title: 'Categories',
            value: formatNumber(stats.total_categories || 0),
            icon: Package,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-100',
        },
        {
            title: 'Suppliers',
            value: formatNumber(stats.total_suppliers || 0),
            icon: Truck,
            color: 'text-orange-600',
            bgColor: 'bg-orange-100',
        },
        {
            title: 'Customers',
            value: formatNumber(stats.total_customers || 0),
            icon: Users,
            color: 'text-pink-600',
            bgColor: 'bg-pink-100',
        },
        {
            title: 'Active Items',
            value: formatNumber(stats.active_items || 0),
            icon: ShoppingBag,
            color: 'text-teal-600',
            bgColor: 'bg-teal-100',
        },
        {
            title: 'Users',
            value: formatNumber(stats.total_users || 0),
            icon: UserCheck,
            color: 'text-cyan-600',
            bgColor: 'bg-cyan-100',
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 xl:grid-cols-5">
            {statItems.map((item, index) => (
                <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    {item.title}
                                </p>
                                <p className="mt-1 text-lg font-bold">
                                    {item.value}
                                </p>
                            </div>
                            <div className={`rounded-full p-2 ${item.bgColor}`}>
                                <item.icon
                                    className={`h-4 w-4 ${item.color}`}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
