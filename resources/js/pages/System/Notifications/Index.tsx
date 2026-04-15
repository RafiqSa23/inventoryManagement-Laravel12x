import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    Bell,
    CheckCircle,
    AlertTriangle,
    Package,
    Trash2,
    CheckCheck,
    Filter,
    Search,
    Eye,
    EyeOff,
    RefreshCw,
} from 'lucide-react';
import { useState, useCallback } from 'react';
import Swal from 'sweetalert2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type {
    NotificationsResponse,
    NotificationFilters,
} from '@/types/notification';

interface Props {
    notifications: NotificationsResponse;
    unreadCount: number;
    types: string[];
    filters: NotificationFilters;
}

export default function NotificationsIndex() {
    const { props } = usePage<Props>();

    const initialNotifications = props.notifications || {
        data: [],
        total: 0,
        current_page: 1,
        per_page: 20,
    };
    const unreadCount = props.unreadCount || 0;
    const types = props.types || [];
    const initialFilters = props.filters || {};

    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [typeFilter, setTypeFilter] = useState(initialFilters.type || '');
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.status || '',
    );
    const [showFilters, setShowFilters] = useState(false);
    const [isFiltering, setIsFiltering] = useState(false);

    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialNotifications.current_page || 1;
            const perPage = initialNotifications.per_page || 20;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialNotifications.current_page, initialNotifications.per_page],
    );

    const applyFilters = useCallback(() => {
        setIsFiltering(true);
        router.get(
            '/notifications',
            {
                search: searchTerm || undefined,
                type: typeFilter || undefined,
                status: statusFilter || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    }, [searchTerm, typeFilter, statusFilter]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setTypeFilter('');
        setStatusFilter('');
        router.get(
            '/notifications',
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    // SweetAlert untuk Mark as Read
    const handleMarkAsRead = (id: number, title: string) => {
        Swal.fire({
            title: 'Tandai sebagai Dibaca?',
            text: `Apakah Anda yakin ingin menandai "${title}" sebagai sudah dibaca?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#22c55e',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, tandai!',
            cancelButtonText: 'Batal',
            reverseButtons: true,
        }).then((result) => {
            if (result.isConfirmed) {
                router.patch(
                    `/notifications/${id}`,
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Berhasil!',
                                text: 'Notifikasi ditandai sebagai sudah dibaca.',
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                                timer: 1500,
                                showConfirmButton: false,
                            });
                            router.reload({
                                only: ['notifications', 'unreadCount'],
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Gagal menandai notifikasi.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    },
                );
            }
        });
    };

    // SweetAlert untuk Mark All Read
    const handleMarkAllRead = () => {
        if (unreadCount === 0) {
            Swal.fire({
                title: 'Informasi',
                text: 'Tidak ada notifikasi yang belum dibaca.',
                icon: 'info',
                confirmButtonColor: '#3b82f6',
            });
            return;
        }

        Swal.fire({
            title: 'Tandai Semua sebagai Dibaca?',
            text: `Anda memiliki ${unreadCount} notifikasi yang belum dibaca. Tandai semua sebagai sudah dibaca?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#22c55e',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, tandai semua!',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                router.patch(
                    '/notifications/mark-all-read',
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Berhasil!',
                                text: 'Semua notifikasi ditandai sebagai sudah dibaca.',
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                                timer: 1500,
                                showConfirmButton: false,
                            });
                            router.reload({
                                only: ['notifications', 'unreadCount'],
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Gagal menandai notifikasi.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    },
                );
            }
        });
    };

    // SweetAlert untuk Delete Single Notification
    const handleDelete = (id: number, title: string) => {
        Swal.fire({
            title: 'Hapus Notifikasi?',
            html: `Apakah Anda yakin ingin menghapus notifikasi "<strong>${title}</strong>"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, hapus!',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/notifications/${id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire({
                            title: 'Terhapus!',
                            text: 'Notifikasi berhasil dihapus.',
                            icon: 'success',
                            confirmButtonColor: '#22c55e',
                            timer: 1500,
                            showConfirmButton: false,
                        });
                        router.reload({
                            only: ['notifications', 'unreadCount'],
                        });
                    },
                    onError: () => {
                        Swal.fire({
                            title: 'Error!',
                            text: 'Gagal menghapus notifikasi.',
                            icon: 'error',
                            confirmButtonColor: '#ef4444',
                        });
                    },
                });
            }
        });
    };

    // SweetAlert untuk Clear All Notifications
    const handleClearAll = () => {
        const totalCount = initialNotifications.total || 0;

        if (totalCount === 0) {
            Swal.fire({
                title: 'Informasi',
                text: 'Tidak ada notifikasi yang dapat dihapus.',
                icon: 'info',
                confirmButtonColor: '#3b82f6',
            });
            return;
        }

        Swal.fire({
            title: 'Hapus Semua Notifikasi?',
            html: `Anda akan menghapus <strong>${totalCount}</strong> notifikasi secara permanen.<br>Tindakan ini tidak dapat dibatalkan.`,
            icon: 'error',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, hapus semua!',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(
                    '/notifications/clear-all',
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Terhapus!',
                                text: 'Semua notifikasi berhasil dihapus.',
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                                timer: 1500,
                                showConfirmButton: false,
                            });
                            router.reload({
                                only: ['notifications', 'unreadCount'],
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Gagal menghapus notifikasi.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    },
                );
            }
        });
    };

    // SweetAlert untuk Generate Low Stock
    const handleGenerateLowStock = () => {
        Swal.fire({
            title: 'Generate Low Stock Notifications?',
            text: 'Sistem akan memeriksa barang dengan stok rendah dan membuat notifikasi.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f59e0b',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, generate!',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Memproses...',
                    text: 'Sedang memeriksa stok barang.',
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                });

                router.post(
                    '/notifications/generate-low-stock',
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Berhasil!',
                                text: 'Notifikasi stok rendah berhasil dibuat.',
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                            });
                            router.reload({
                                only: ['notifications', 'unreadCount'],
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Gagal membuat notifikasi stok rendah.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    },
                );
            }
        });
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'low_stock':
                return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
            case 'transaction_completed':
                return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'stock_alert':
                return <Package className="h-4 w-4 text-red-500" />;
            default:
                return <Bell className="h-4 w-4 text-blue-500" />;
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'low_stock':
                return (
                    <Badge className="bg-yellow-100 text-yellow-800">
                        Low Stock
                    </Badge>
                );
            case 'transaction_completed':
                return (
                    <Badge className="bg-green-100 text-green-800">
                        Transaction
                    </Badge>
                );
            case 'stock_alert':
                return (
                    <Badge className="bg-red-100 text-red-800">
                        Stock Alert
                    </Badge>
                );
            default:
                return (
                    <Badge variant="outline">
                        {type.replace('_', ' ').toUpperCase()}
                    </Badge>
                );
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AppLayout>
            <Head title="Notifications" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Bell className="h-8 w-8 text-muted-foreground" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-5 w-5 animate-pulse items-center justify-center rounded-full bg-red-500 text-xs text-white">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">
                                Notifications
                            </h1>
                            <p className="text-muted-foreground">
                                {unreadCount} unread notification
                                {unreadCount !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {unreadCount > 0 && (
                            <Button
                                variant="outline"
                                onClick={handleMarkAllRead}
                                size="sm"
                                className="gap-2"
                            >
                                <CheckCheck className="h-4 w-4" /> Mark All Read
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            onClick={handleClearAll}
                            size="sm"
                            className="gap-2"
                        >
                            <Trash2 className="h-4 w-4" /> Clear All
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleGenerateLowStock}
                            size="sm"
                            className="gap-2"
                        >
                            <RefreshCw className="h-4 w-4" /> Check Low Stock
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                            size="sm"
                            className="gap-2"
                        >
                            <Filter className="h-4 w-4" /> Filters
                        </Button>
                    </div>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search by title or message..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-9 pl-9"
                        />
                    </div>
                    <Button type="submit" size="sm" className="h-9">
                        Search
                    </Button>
                </form>

                {/* Filters Panel */}
                {showFilters && (
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Filters</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                                <div className="flex-1 space-y-1">
                                    <Label className="text-sm">Type</Label>
                                    <select
                                        value={typeFilter}
                                        onChange={(e) =>
                                            setTypeFilter(e.target.value)
                                        }
                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                    >
                                        <option value="">All Types</option>
                                        {types.map((type) => (
                                            <option key={type} value={type}>
                                                {type
                                                    .replace('_', ' ')
                                                    .toUpperCase()}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1 space-y-1">
                                    <Label className="text-sm">Status</Label>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) =>
                                            setStatusFilter(e.target.value)
                                        }
                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                    >
                                        <option value="">All Status</option>
                                        <option value="unread">Unread</option>
                                        <option value="read">Read</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={applyFilters}
                                        disabled={isFiltering}
                                        size="sm"
                                        className="h-9"
                                    >
                                        Apply
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleResetFilters}
                                        size="sm"
                                        className="h-9"
                                    >
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Notifications Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Notification List</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]">
                                            No
                                        </TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Title / Message</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {initialNotifications.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="py-8 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <Bell className="h-12 w-12 text-muted-foreground" />
                                                    <p className="text-muted-foreground">
                                                        No notifications found
                                                    </p>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={
                                                            handleGenerateLowStock
                                                        }
                                                        className="gap-2"
                                                    >
                                                        <RefreshCw className="h-4 w-4" />{' '}
                                                        Generate Low Stock
                                                        Notifications
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        initialNotifications.data.map(
                                            (notification, index) => (
                                                <TableRow
                                                    key={notification.id}
                                                    className={
                                                        !notification.is_read
                                                            ? 'bg-blue-50/50 hover:bg-blue-100/50'
                                                            : 'hover:bg-gray-50'
                                                    }
                                                >
                                                    <TableCell>
                                                        {getRowNumber(index)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {getTypeIcon(
                                                                notification.type,
                                                            )}
                                                            {getTypeBadge(
                                                                notification.type,
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <p
                                                                className={`font-medium ${!notification.is_read ? 'text-blue-800' : ''}`}
                                                            >
                                                                {
                                                                    notification.title
                                                                }
                                                            </p>
                                                            <p className="line-clamp-2 text-sm text-muted-foreground">
                                                                {
                                                                    notification.message
                                                                }
                                                            </p>
                                                            {notification.data &&
                                                                notification
                                                                    .data
                                                                    .item_name && (
                                                                    <div className="mt-1 text-xs text-muted-foreground">
                                                                        Item:{' '}
                                                                        {
                                                                            notification
                                                                                .data
                                                                                .item_name
                                                                        }
                                                                        {notification
                                                                            .data
                                                                            .current_stock &&
                                                                            ` | Stok: ${notification.data.current_stock}`}
                                                                        {notification
                                                                            .data
                                                                            .minimum_stock &&
                                                                            ` | Min: ${notification.data.minimum_stock}`}
                                                                    </div>
                                                                )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {notification.is_read ? (
                                                            <Badge
                                                                variant="outline"
                                                                className="gap-1 text-gray-500"
                                                            >
                                                                <EyeOff className="h-3 w-3" />{' '}
                                                                Read
                                                            </Badge>
                                                        ) : (
                                                            <Badge className="gap-1 bg-blue-100 text-blue-800">
                                                                <Eye className="h-3 w-3" />{' '}
                                                                Unread
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-sm whitespace-nowrap">
                                                        {formatDate(
                                                            notification.created_at,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-1">
                                                            {!notification.is_read && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleMarkAsRead(
                                                                            notification.id,
                                                                            notification.title,
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center rounded-md p-2 text-green-600 transition-colors hover:bg-green-50"
                                                                    title="Mark as Read"
                                                                >
                                                                    <CheckCircle className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        notification.id,
                                                                        notification.title,
                                                                    )
                                                                }
                                                                className="inline-flex items-center justify-center rounded-md p-2 text-red-600 transition-colors hover:bg-red-50"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="text-xs text-muted-foreground">
                                Showing {initialNotifications.from} -{' '}
                                {initialNotifications.to} of{' '}
                                {initialNotifications.total} notifications
                            </div>
                            <div className="flex gap-2">
                                {initialNotifications.prev_page_url && (
                                    <Link
                                        href={
                                            initialNotifications.prev_page_url
                                        }
                                        preserveScroll
                                    >
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs"
                                        >
                                            Previous
                                        </Button>
                                    </Link>
                                )}
                                <span className="self-center text-xs text-muted-foreground">
                                    Page {initialNotifications.current_page} of{' '}
                                    {initialNotifications.last_page}
                                </span>
                                {initialNotifications.next_page_url && (
                                    <Link
                                        href={
                                            initialNotifications.next_page_url
                                        }
                                        preserveScroll
                                    >
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs"
                                        >
                                            Next
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
