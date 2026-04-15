import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    Plus,
    Pencil,
    Eye,
    Trash2,
    CheckCircle,
    XCircle,
    Package,
    Calendar,
} from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import Swal from 'sweetalert2';
import { SearchBar } from '@/components/search-bar';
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

// ... interface definitions tetap sama ...

export default function StockInIndex() {
    const { props } = usePage();

    const initialStockIns = useMemo(() => {
        return (
            (props.stockIns as StockInsResponse) || {
                data: [],
                total: 0,
                current_page: 1,
                per_page: 10,
                from: 0,
                to: 0,
                last_page: 1,
            }
        );
    }, [props.stockIns]);

    const initialFilters = useMemo(() => {
        return (props.filters as StockInFilters) || {};
    }, [props.filters]);

    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.status || '',
    );
    const [dateFrom, setDateFrom] = useState(initialFilters.date_from || '');
    const [dateTo, setDateTo] = useState(initialFilters.date_to || '');
    const [isFiltering, setIsFiltering] = useState(false);

    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialStockIns.current_page || 1;
            const perPage = initialStockIns.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialStockIns.current_page, initialStockIns.per_page],
    );

    const applyFilters = useCallback(
        (search: string, status: string, from: string, to: string) => {
            router.get(
                '/stock-in',
                {
                    search: search || undefined,
                    status: status || undefined,
                    date_from: from || undefined,
                    date_to: to || undefined,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                },
            );
        },
        [],
    );

    const handleSearch = useCallback(
        (value: string) => {
            setSearchTerm(value);
            applyFilters(value, statusFilter, dateFrom, dateTo);
        },
        [statusFilter, dateFrom, dateTo, applyFilters],
    );

    const handleApplyFilters = () => {
        setIsFiltering(true);
        applyFilters(searchTerm, statusFilter, dateFrom, dateTo);
        setTimeout(() => setIsFiltering(false), 500);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setStatusFilter('');
        setDateFrom('');
        setDateTo('');
        router.get(
            '/stock-in',
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    // SweetAlert untuk Complete
    const handleComplete = useCallback(
        (id: number, transactionNumber: string) => {
            Swal.fire({
                title: 'Complete Transaction?',
                html: `Are you sure you want to complete <strong>${transactionNumber}</strong>?<br>Stock will be updated immediately.`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#22c55e',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, complete it!',
                cancelButtonText: 'Cancel',
                reverseButtons: true,
            }).then((result) => {
                if (result.isConfirmed) {
                    router.patch(`/stock-in/${id}/complete`, {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Completed!',
                                text: `Transaction ${transactionNumber} has been completed.`,
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                                timer: 2000,
                                showConfirmButton: true,
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Failed to complete transaction.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    });
                }
            });
        },
        [],
    );

    // SweetAlert untuk Cancel
    const handleCancel = useCallback(
        (id: number, transactionNumber: string) => {
            Swal.fire({
                title: 'Cancel Transaction?',
                html: `Are you sure you want to cancel <strong>${transactionNumber}</strong>?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#f59e0b',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, cancel it!',
                cancelButtonText: 'No, keep it',
                reverseButtons: true,
            }).then((result) => {
                if (result.isConfirmed) {
                    router.patch(`/stock-in/${id}/cancel`, {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Cancelled!',
                                text: `Transaction ${transactionNumber} has been cancelled.`,
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                                timer: 2000,
                                showConfirmButton: true,
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Failed to cancel transaction.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    });
                }
            });
        },
        [],
    );

    // SweetAlert untuk Delete
    const handleDelete = useCallback(
        (id: number, transactionNumber: string) => {
            Swal.fire({
                title: 'Delete Transaction?',
                html: `Are you sure you want to delete <strong>${transactionNumber}</strong>?<br>This action cannot be undone.`,
                icon: 'error',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, delete it!',
                cancelButtonText: 'Cancel',
                reverseButtons: true,
            }).then((result) => {
                if (result.isConfirmed) {
                    router.delete(`/stock-in/${id}`, {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                title: 'Deleted!',
                                text: `Transaction ${transactionNumber} has been deleted.`,
                                icon: 'success',
                                confirmButtonColor: '#22c55e',
                                timer: 2000,
                                showConfirmButton: true,
                            });
                        },
                        onError: () => {
                            Swal.fire({
                                title: 'Error!',
                                text: 'Failed to delete transaction.',
                                icon: 'error',
                                confirmButtonColor: '#ef4444',
                            });
                        },
                    });
                }
            });
        },
        [],
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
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
                return <Badge variant="outline">{status}</Badge>;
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
            case 'other':
                return 'Lainnya';
            default:
                return type;
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const summary = useMemo(() => {
        const total = initialStockIns.total || 0;
        const draft = initialStockIns.data.filter(
            (s) => s.status === 'draft',
        ).length;
        const completed = initialStockIns.data.filter(
            (s) => s.status === 'completed',
        ).length;
        const cancelled = initialStockIns.data.filter(
            (s) => s.status === 'cancelled',
        ).length;

        return { total, draft, completed, cancelled };
    }, [initialStockIns]);

    return (
        <AppLayout>
            <Head title="Stock In" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Stock In</h1>
                        <p className="text-muted-foreground">
                            Manage incoming stock transactions
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/stock-in/create">
                            <Plus className="mr-2 h-4 w-4" /> Create Stock In
                        </Link>
                    </Button>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Transactions
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.total}
                                    </p>
                                </div>
                                <Package className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Draft
                                    </p>
                                    <p className="text-2xl font-bold text-yellow-600">
                                        {summary.draft}
                                    </p>
                                </div>
                                <Pencil className="h-8 w-8 text-yellow-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Completed
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {summary.completed}
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Stock In List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Filters - sama seperti sebelumnya */}
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-4 sm:flex-row">
                                <SearchBar
                                    onSearch={handleSearch}
                                    placeholder="Search by transaction number..."
                                    initialValue={searchTerm}
                                    debounceMs={300}
                                />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value);
                                        applyFilters(
                                            searchTerm,
                                            e.target.value,
                                            dateFrom,
                                            dateTo,
                                        );
                                    }}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none sm:w-[150px]"
                                >
                                    <option value="">All Status</option>
                                    <option value="draft">Draft</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                <div className="flex-1">
                                    <Label className="text-sm text-muted-foreground">
                                        Date From
                                    </Label>
                                    <Input
                                        type="date"
                                        value={dateFrom}
                                        onChange={(e) =>
                                            setDateFrom(e.target.value)
                                        }
                                        className="mt-1"
                                    />
                                </div>
                                <div className="flex-1">
                                    <Label className="text-sm text-muted-foreground">
                                        Date To
                                    </Label>
                                    <Input
                                        type="date"
                                        value={dateTo}
                                        onChange={(e) =>
                                            setDateTo(e.target.value)
                                        }
                                        className="mt-1"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={handleApplyFilters}
                                        disabled={isFiltering}
                                    >
                                        <Calendar className="mr-2 h-4 w-4" />
                                        Apply
                                    </Button>
                                    {(searchTerm ||
                                        statusFilter ||
                                        dateFrom ||
                                        dateTo) && (
                                        <Button
                                            variant="outline"
                                            onClick={handleResetFilters}
                                        >
                                            Reset
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto rounded-md border">
                            <Table className="min-w-full">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]">
                                            No
                                        </TableHead>
                                        <TableHead>Transaction No</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-[250px] text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {initialStockIns.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="py-8 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <Package className="h-12 w-12 text-muted-foreground" />
                                                    <p className="text-muted-foreground">
                                                        No stock in transactions
                                                        found
                                                    </p>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link href="/stock-in/create">
                                                            <Plus className="mr-2 h-4 w-4" />
                                                            Create First
                                                            Transaction
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        initialStockIns.data.map(
                                            (stockIn, index) => (
                                                <TableRow key={stockIn.id}>
                                                    <TableCell className="font-medium">
                                                        {getRowNumber(index)}
                                                    </TableCell>
                                                    <TableCell className="font-mono text-sm">
                                                        {
                                                            stockIn.transaction_number
                                                        }
                                                    </TableCell>
                                                    <TableCell className="text-sm">
                                                        {formatDate(
                                                            stockIn.transaction_date,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {stockIn.supplier
                                                            ?.company_name ||
                                                            '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="text-sm">
                                                            {getTransactionTypeLabel(
                                                                stockIn.transaction_type,
                                                            )}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        {getStatusBadge(
                                                            stockIn.status,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            {/* View Button */}
                                                            <Link
                                                                href={`/stock-in/${stockIn.id}`}
                                                                className="inline-flex items-center justify-center rounded-md p-2 text-blue-600 hover:bg-blue-50"
                                                                title="View Details"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Link>

                                                            {/* Edit Button - Only for draft */}
                                                            {stockIn.status ===
                                                                'draft' && (
                                                                <Link
                                                                    href={`/stock-in/${stockIn.id}/edit`}
                                                                    className="inline-flex items-center justify-center rounded-md p-2 text-yellow-600 hover:bg-yellow-50"
                                                                    title="Edit"
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </Link>
                                                            )}

                                                            {/* Complete Button - Only for draft */}
                                                            {stockIn.status ===
                                                                'draft' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleComplete(
                                                                            stockIn.id,
                                                                            stockIn.transaction_number,
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center rounded-md p-2 text-green-600 hover:bg-green-50"
                                                                    title="Complete"
                                                                >
                                                                    <CheckCircle className="h-4 w-4" />
                                                                </button>
                                                            )}

                                                            {/* Cancel Button - Only for draft */}
                                                            {stockIn.status ===
                                                                'draft' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleCancel(
                                                                            stockIn.id,
                                                                            stockIn.transaction_number,
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center rounded-md p-2 text-orange-600 hover:bg-orange-50"
                                                                    title="Cancel"
                                                                >
                                                                    <XCircle className="h-4 w-4" />
                                                                </button>
                                                            )}

                                                            {/* Delete Button - Only for draft and cancelled */}
                                                            {(stockIn.status ===
                                                                'draft' ||
                                                                stockIn.status ===
                                                                    'cancelled') && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            stockIn.id,
                                                                            stockIn.transaction_number,
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center rounded-md p-2 text-red-600 hover:bg-red-50"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="text-sm text-muted-foreground">
                            Showing {initialStockIns.from} -{' '}
                            {initialStockIns.to} of {initialStockIns.total}{' '}
                            transactions
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
