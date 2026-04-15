import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Supplier {
    id: number;
    code: string;
    company_name: string;
}

interface Item {
    id: number;
    code: string;
    name: string;
    current_stock: number;
}

interface StockInDetail {
    id: number;
    quantity: number;
    purchase_price: number;
    subtotal: number;
    notes: string | null;
    item?: Item;
}

interface CreatedBy {
    id: number;
    name: string;
}

interface StockIn {
    id: number;
    transaction_number: string;
    transaction_date: string;
    supplier_id: number | null;
    supplier?: Supplier;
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
    details: StockInDetail[];
}

interface Props {
    stockIn: StockIn;
}

export default function StockInShow({ stockIn }: Props) {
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
        }).format(value);
    };

    const handleComplete = () => {
        if (
            confirm(
                'Complete this transaction? Stock will be updated immediately.',
            )
        ) {
            router.patch(`/stock-in/${stockIn.id}/complete`, {
                preserveScroll: true,
                onSuccess: () => {
                    window.location.href = '/stock-in';
                },
            });
        }
    };

    const handleCancel = () => {
        if (confirm('Cancel this transaction?')) {
            router.patch(`/stock-in/${stockIn.id}/cancel`, {
                preserveScroll: true,
                onSuccess: () => {
                    window.location.href = '/stock-in';
                },
            });
        }
    };

    const handleDelete = () => {
        if (confirm('Delete this transaction?')) {
            router.delete(`/stock-in/${stockIn.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    window.location.href = '/stock-in';
                },
            });
        }
    };

    const getStatusBadge = () => {
        switch (stockIn.status) {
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
                return <Badge variant="outline">{stockIn.status}</Badge>;
        }
    };

    const getTransactionTypeLabel = (type: string) => {
        switch (type) {
            case 'purchase':
                return 'Pembelian';
            case 'return':
                return 'Return';
            case 'stock_opname':
                return 'Stock Opname';
            case 'adjustment':
                return 'Adjustment';
            default:
                return type;
        }
    };

    return (
        <AppLayout>
            <Head title={`Stock In - ${stockIn.transaction_number}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/stock-in">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">
                                Stock In Detail
                            </h1>
                            <p className="text-muted-foreground">
                                Transaction: {stockIn.transaction_number}
                                <span className="ml-2">{getStatusBadge()}</span>
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {stockIn.status === 'draft' && (
                            <>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/stock-in/${stockIn.id}/edit`}>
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
                        {(stockIn.status === 'completed' ||
                            stockIn.status === 'cancelled') && (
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
                    {/* Main Information */}
                    <div className="space-y-6 lg:col-span-2">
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
                                            {stockIn.transaction_number}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Transaction Date
                                        </p>
                                        <p>
                                            {formatDate(
                                                stockIn.transaction_date,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Supplier
                                        </p>
                                        <p>
                                            {stockIn.supplier?.company_name ||
                                                '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Transaction Type
                                        </p>
                                        <p>
                                            {getTransactionTypeLabel(
                                                stockIn.transaction_type,
                                            )}
                                        </p>
                                    </div>
                                    <div className="md:col-span-2">
                                        <p className="text-sm text-muted-foreground">
                                            Notes
                                        </p>
                                        <p className="whitespace-pre-wrap">
                                            {stockIn.notes || '-'}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Items Table */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Items</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border">
                                    <table className="w-full">
                                        <thead className="bg-muted">
                                            <tr>
                                                <th className="p-3 text-left text-sm font-medium">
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
                                                    Purchase Price
                                                </th>
                                                <th className="p-3 text-right text-sm font-medium">
                                                    Subtotal
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {stockIn.details?.map(
                                                (detail, index) => (
                                                    <tr
                                                        key={detail.id}
                                                        className="border-t"
                                                    >
                                                        <td className="p-3 text-sm">
                                                            {index + 1}
                                                        </td>
                                                        <td className="p-3 font-mono text-sm">
                                                            {detail.item?.code}
                                                        </td>
                                                        <td className="p-3 text-sm">
                                                            {detail.item?.name}
                                                        </td>
                                                        <td className="p-3 text-right text-sm">
                                                            {detail.quantity}
                                                        </td>
                                                        <td className="p-3 text-right text-sm">
                                                            {formatCurrency(
                                                                detail.purchase_price,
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
                                                        stockIn.total_amount,
                                                    )}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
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
                                        Created At
                                    </p>
                                    <p className="text-sm">
                                        {formatDateTime(stockIn.created_at)}
                                    </p>
                                </div>
                                {stockIn.completed_at && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Completed At
                                        </p>
                                        <p className="text-sm">
                                            {formatDateTime(
                                                stockIn.completed_at,
                                            )}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            By: {stockIn.completedBy?.name}
                                        </p>
                                    </div>
                                )}
                                {stockIn.updated_at !== stockIn.created_at && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Last Updated
                                        </p>
                                        <p className="text-sm">
                                            {formatDateTime(stockIn.updated_at)}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
