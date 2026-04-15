import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Pencil,
    Mail,
    Calendar,
    Activity,
    Package,
    TrendingDown,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff' | 'manager';
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    stock_ins_count?: number;
    stock_outs_count?: number;
}

interface Props {
    user: User;
}

export default function UsersShow({ user }: Props) {
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((word) => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getRoleBadge = () => {
        switch (user.role) {
            case 'admin':
                return (
                    <Badge className="bg-purple-100 text-purple-800">
                        Administrator
                    </Badge>
                );
            case 'staff':
                return (
                    <Badge className="bg-blue-100 text-blue-800">Staff</Badge>
                );
            case 'manager':
                return (
                    <Badge className="bg-green-100 text-green-800">
                        Manager
                    </Badge>
                );
            default:
                return <Badge variant="outline">{user.role}</Badge>;
        }
    };

    const getStatusBadge = () => {
        if (user.deleted_at) {
            return <Badge variant="destructive">Deleted</Badge>;
        }
        if (user.is_active) {
            return (
                <Badge className="bg-green-100 text-green-800">Active</Badge>
            );
        }
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
    };

    return (
        <AppLayout>
            <Head title={`User - ${user.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/users">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">User Details</h1>
                            <p className="text-muted-foreground">
                                View user information and activity
                            </p>
                        </div>
                    </div>
                    {!user.deleted_at && (
                        <Button asChild>
                            <Link href={`/users/${user.id}/edit`}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit User
                            </Link>
                        </Button>
                    )}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Info */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                                        {getInitials(user.name)}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            {user.name}
                                        </h2>
                                        <div className="mt-1 flex items-center gap-2">
                                            {getRoleBadge()}
                                            {getStatusBadge()}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-4 pt-4">
                                    <div className="flex items-center gap-3">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">
                                                Email
                                            </p>
                                            <p>{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">
                                                Member Since
                                            </p>
                                            <p>{formatDate(user.created_at)}</p>
                                        </div>
                                    </div>
                                    {user.updated_at !== user.created_at && (
                                        <div className="flex items-center gap-3">
                                            <Activity className="h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    Last Updated
                                                </p>
                                                <p>
                                                    {formatDate(
                                                        user.updated_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Activity Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Package className="h-4 w-4 text-green-600" />
                                        <span className="text-sm">
                                            Stock In Transactions
                                        </span>
                                    </div>
                                    <Badge variant="outline">
                                        {user.stock_ins_count || 0}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <TrendingDown className="h-4 w-4 text-red-600" />
                                        <span className="text-sm">
                                            Stock Out Transactions
                                        </span>
                                    </div>
                                    <Badge variant="outline">
                                        {user.stock_outs_count || 0}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Role Permissions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span>Manage Users</span>
                                    <Badge
                                        className={
                                            user.role === 'admin'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }
                                    >
                                        {user.role === 'admin' ? '✓' : '✗'}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span>Manage Master Data</span>
                                    <Badge
                                        className={
                                            user.role !== 'manager'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }
                                    >
                                        {user.role !== 'manager' ? '✓' : '✗'}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span>Manage Transactions</span>
                                    <Badge
                                        className={
                                            user.role !== 'manager'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }
                                    >
                                        {user.role !== 'manager' ? '✓' : '✗'}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span>View Reports</span>
                                    <Badge className="bg-green-100 text-green-800">
                                        ✓
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
