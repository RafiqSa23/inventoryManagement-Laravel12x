import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Pencil,
    Trash2,
    CheckCircle,
    XCircle,
    User,
    Calendar,
    FileText,
    TrendingDown,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Customer {
    id: number;
    code: string;
    name: string;
}

interface Item {
    id: number;
    code: string;
    name: string;
    current_stock: number;
    unit?: {
        id: number;
        name: string;
        abbreviation: string;
    };
}

interface StockOutDetail {
    id: number;
    quantity: number;
    selling_price: number;
    subtotal: number;
    notes: string | null;
    item?: Item;
}

interface CreatedBy {
    id: number;
    name: string;
}

interface StockOut {
    id: number;
    transaction_number: string;
    transaction_date: string;
    customer_id: number | null;
    customer?: Customer;
    transaction_type: string;
    status: 'draft' | 'completed' | 'cancelled';
    notes: string | null;
    total_amount: number;
    created_by: number;
    createdBy?: CreatedBy;
    completed_by: number | null;
    completedBy?: CreatedBy;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
    details: StockOutDetail[];
}

interface Props {
    stockOut: StockOut;
}

export default function StockOutShow({ stockOut }: Props) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const getStatusBadge = () => {
        switch (stockOut.status) {
            case 'completed':
                return (
                    <Badge className="bg-green-100 text-green-800">
                        Completed
                    </Badge>
                );
            case 'draft':
                return (
                    <Badge className="bg-yellow-100 text-yellow-800">
                        Draft
                    </Badge>
                );
            case 'cancelled':
                return <Badge variant="destructive">Cancelled</Badge>;
            default:
                return <Badge variant="outline">{stockOut.status}</Badge>;
        }
    };

    const getTransactionTypeLabel = (type: string) => {
        switch (type) {
            case 'sales':
                return 'Penjualan';
            case 'return':
                return 'Return';
            case 'stock_opname':
                return 'Stock Opname';
            case 'adjustment':
                return 'Adjustment';
            case 'other':
                return 'Lainnya';
            default:
                return type;
        }
    };

    const handleComplete = () => {
        Swal.fire({
            title: 'Complete Transaction?',
            html: `Are you sure you want to complete <strong>${stockOut.transaction_number}</strong>?<br>Stock will be deducted immediately.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#22c55e',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, complete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.patch(`/stock-out/${stockOut.id}/complete`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire({
                            title: 'Completed!',
                            text: `Transaction ${stockOut.transaction_number} has been completed.`,
                            icon: 'success',
                            confirmButtonColor: '#22c55e',
                            timer: 2000,
                        }).then(() => {
                            window.location.href = '/stock-out';
                        });
                    },
                    onError: (error) => {
                        Swal.fire({
                            title: 'Error!',
                            text:
                                error?.message ||
                                'Failed to complete transaction. Stock may be insufficient.',
                            icon: 'error',
                            confirmButtonColor: '#ef4444',
                        });
                    },
                });
            }
        });
    };

    const handleCancel = () => {
        Swal.fire({
            title: 'Cancel Transaction?',
            html: `Are you sure you want to cancel <strong>${stockOut.transaction_number}</strong>?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f59e0b',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, cancel it!',
            cancelButtonText: 'No, keep it',
        }).then((result) => {
            if (result.isConfirmed) {
                router.patch(`/stock-out/${stockOut.id}/cancel`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire({
                            title: 'Cancelled!',
                            text: `Transaction ${stockOut.transaction_number} has been cancelled.`,
                            icon: 'success',
                            confirmButtonColor: '#22c55e',
                            timer: 2000,
                        }).then(() => {
                            window.location.href = '/stock-out';
                        });
                    },
                    onError: () => {
                        Swal.fire(
                            'Error!',
                            'Failed to cancel transaction.',
                            'error',
                        );
                    },
                });
            }
        });
    };

    const handleDelete = () => {
        Swal.fire({
            title: 'Delete Transaction?',
            html: `Are you sure you want to delete <strong>${stockOut.transaction_number}</strong>?<br>This action cannot be undone.`,
            icon: 'error',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/stock-out/${stockOut.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire({
                            title: 'Deleted!',
                            text: `Transaction ${stockOut.transaction_number} has been deleted.`,
                            icon: 'success',
                            confirmButtonColor: '#22c55e',
                            timer: 2000,
                        }).then(() => {
                            window.location.href = '/stock-out';
                        });
                    },
                    onError: () => {
                        Swal.fire(
                            'Error!',
                            'Failed to delete transaction.',
                            'error',
                        );
                    },
                });
            }
        });
    };

    return (
        <AppLayout>
            <Head title={`Stock Out - ${stockOut.transaction_number}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/stock-out">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">
                                Stock Out Detail
                            </h1>
                            <p className="text-muted-foreground">
                                Transaction: {stockOut.transaction_number}
                                <span className="ml-2">{getStatusBadge()}</span>
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {stockOut.status === 'draft' && (
                            <>
                                <Button variant="outline" size="sm" asChild>
                                    <Link
                                        href={`/stock-out/${stockOut.id}/edit`}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" /> Edit
                                    </Link>
                                </Button>
                                <Button
                                    variant="default"
                                    size="sm"
                                    onClick={handleComplete}
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" />{' '}
                                    Complete
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCancel}
                                >
                                    <XCircle className="mr-2 h-4 w-4" /> Cancel
                                </Button>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleDelete}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </Button>
                            </>
                        )}
                        {(stockOut.status === 'completed' ||
                            stockOut.status === 'cancelled') && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleDelete}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Information - 2 columns */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Transaction Information Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Transaction Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Transaction Number
                                        </p>
                                        <p className="font-mono font-medium">
                                            {stockOut.transaction_number}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Transaction Date
                                        </p>
                                        <p className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {formatDate(
                                                stockOut.transaction_date,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Customer
                                        </p>
                                        <p className="flex items-center gap-1">
                                            <User className="h-3 w-3" />
                                            {stockOut.customer?.name || '-'}
                                        </p>
                                        {stockOut.customer?.code && (
                                            <p className="text-xs text-muted-foreground">
                                                Code: {stockOut.customer.code}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Transaction Type
                                        </p>
                                        <p className="flex items-center gap-1">
                                            <TrendingDown className="h-3 w-3" />
                                            {getTransactionTypeLabel(
                                                stockOut.transaction_type,
                                            )}
                                        </p>
                                    </div>
                                    <div className="md:col-span-2">
                                        <p className="text-sm text-muted-foreground">
                                            Notes
                                        </p>
                                        <p className="flex items-start gap-1 whitespace-pre-wrap">
                                            <FileText className="mt-0.5 h-3 w-3" />
                                            {stockOut.notes || '-'}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Items Table Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Items</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto rounded-md border">
                                    <table className="w-full min-w-[600px]">
                                        <thead className="bg-muted">
                                            <tr>
                                                <th className="w-[50px] p-3 text-left text-sm font-medium">
                                                    #
                                                </th>
                                                <th className="p-3 text-left text-sm font-medium">
                                                    Item Code
                                                </th>
                                                <th className="p-3 text-left text-sm font-medium">
                                                    Item Name
                                                </th>
                                                <th className="p-3 text-right text-sm font-medium">
                                                    Quantity
                                                </th>
                                                <th className="p-3 text-right text-sm font-medium">
                                                    Selling Price
                                                </th>
                                                <th className="p-3 text-right text-sm font-medium">
                                                    Subtotal
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {stockOut.details?.map(
                                                (detail, index) => (
                                                    <tr
                                                        key={detail.id}
                                                        className="border-t hover:bg-muted/50"
                                                    >
                                                        <td className="p-3 text-sm">
                                                            {index + 1}
                                                        </td>
                                                        <td className="p-3 font-mono text-sm">
                                                            {detail.item?.code}
                                                        </td>
                                                        <td className="p-3 text-sm">
                                                            {detail.item?.name}
                                                            {detail.notes && (
                                                                <div className="mt-1 text-xs text-muted-foreground">
                                                                    {
                                                                        detail.notes
                                                                    }
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="p-3 text-right text-sm">
                                                            {detail.quantity}{' '}
                                                            {
                                                                detail.item
                                                                    ?.unit
                                                                    ?.abbreviation
                                                            }
                                                        </td>
                                                        <td className="p-3 text-right text-sm">
                                                            {formatCurrency(
                                                                detail.selling_price,
                                                            )}
                                                        </td>
                                                        <td className="p-3 text-right text-sm font-medium">
                                                            {formatCurrency(
                                                                detail.subtotal,
                                                            )}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                        <tfoot className="border-t bg-muted/50">
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="p-3 text-right font-semibold"
                                                >
                                                    Total:
                                                </td>
                                                <td className="p-3 text-right font-bold text-green-600">
                                                    {formatCurrency(
                                                        stockOut.total_amount,
                                                    )}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar - 1 column */}
                    <div className="space-y-6">
                        {/* Status Information Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Status Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="rounded-lg bg-muted p-3">
                                    <p className="text-sm text-muted-foreground">
                                        Current Status
                                    </p>
                                    <div className="mt-1">
                                        {getStatusBadge()}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Created By
                                    </p>
                                    <p className="text-sm">
                                        {stockOut.createdBy?.name || '-'}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDateTime(stockOut.created_at)}
                                    </p>
                                </div>
                                {stockOut.completed_at && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Completed By
                                        </p>
                                        <p className="text-sm">
                                            {stockOut.completedBy?.name || '-'}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDateTime(
                                                stockOut.completed_at,
                                            )}
                                        </p>
                                    </div>
                                )}
                                {stockOut.updated_at !== stockOut.created_at &&
                                    !stockOut.completed_at && (
                                        <div>
                                            <p className="text-sm text-muted-foreground">
                                                Last Updated
                                            </p>
                                            <p className="text-sm">
                                                {formatDateTime(
                                                    stockOut.updated_at,
                                                )}
                                            </p>
                                        </div>
                                    )}
                            </CardContent>
                        </Card>

                        {/* Summary Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Transaction Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Total Items:
                                    </span>
                                    <span className="font-medium">
                                        {stockOut.details?.length || 0}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Total Quantity:
                                    </span>
                                    <span className="font-medium">
                                        {stockOut.details?.reduce(
                                            (sum, item) => sum + item.quantity,
                                            0,
                                        ) || 0}
                                    </span>
                                </div>
                                <div className="mt-2 border-t pt-2">
                                    <div className="flex justify-between">
                                        <span className="font-semibold">
                                            Grand Total:
                                        </span>
                                        <span className="text-lg font-bold text-green-600">
                                            {formatCurrency(
                                                stockOut.total_amount,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
