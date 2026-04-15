import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    Package,
    TrendingUp,
    AlertTriangle,
    Box,
    CheckCircle,
    Search,
    Filter,
    X,
    Download,
    Printer,
} from 'lucide-react';
import { useState, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';

// Tipe data
interface Category {
    id: number;
    name: string;
}

interface Unit {
    id: number;
    name: string;
    abbreviation: string;
}

interface Item {
    id: number;
    code: string;
    name: string;
    category_id: number;
    unit_id: number;
    current_stock: number;
    minimum_stock: number;
    selling_price: number;
    last_purchase_price: number;
    is_active: boolean;
    category?: Category;
    unit?: Unit;
}

interface StockSummary {
    total_items: number;
    total_stock: number;
    total_value: number;
    low_stock_items: number;
    out_of_stock: number;
    active_items: number;
}

interface ItemsResponse {
    data: Item[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Props {
    items: ItemsResponse;
    categories: Category[];
    summary: StockSummary;
    filters: {
        search?: string;
        category_id?: string;
        stock_status?: string;
    };
}

export default function StockReportIndex() {
    const { props } = usePage<Props>();

    const initialItems = props.items || {
        data: [],
        total: 0,
        current_page: 1,
        per_page: 15,
        from: 0,
        to: 0,
        last_page: 1,
    };
    const categories = props.categories || [];
    const summary = props.summary || {};
    const initialFilters = props.filters || {};

    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(
        initialFilters.category_id || '',
    );
    const [stockStatusFilter, setStockStatusFilter] = useState(
        initialFilters.stock_status || '',
    );
    const [isFiltering, setIsFiltering] = useState(false);

    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialItems.current_page || 1;
            const perPage = initialItems.per_page || 15;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialItems.current_page, initialItems.per_page],
    );

    const applyFilters = useCallback(() => {
        setIsFiltering(true);
        router.get(
            '/reports/stock',
            {
                search: searchTerm || undefined,
                category_id: categoryFilter || undefined,
                stock_status: stockStatusFilter || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    }, [searchTerm, categoryFilter, stockStatusFilter]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setCategoryFilter('');
        setStockStatusFilter('');
        router.get(
            '/reports/stock',
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (categoryFilter) params.append('category_id', categoryFilter);
        if (stockStatusFilter) params.append('stock_status', stockStatusFilter);

        // Download file CSV
        window.location.href = `/reports/stock/export?${params.toString()}`;
    };

    const handlePrint = () => {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (categoryFilter) params.append('category_id', categoryFilter);
        if (stockStatusFilter) params.append('stock_status', stockStatusFilter);

        const printWindow = window.open(
            `/reports/stock/print?${params.toString()}`,
            '_blank',
        );
        if (printWindow) {
            printWindow.focus();
        }
    };

    const getStockStatus = (currentStock: number) => {
        if (currentStock === 0) {
            return { label: 'Habis', color: 'bg-red-100 text-red-800' };
        } else if (currentStock < 50) {
            return { label: 'Rendah', color: 'bg-yellow-100 text-yellow-800' };
        } else if (currentStock < 100) {
            return { label: 'Menipis', color: 'bg-orange-100 text-orange-800' };
        }
        return { label: 'Normal', color: 'bg-green-100 text-green-800' };
    };

    // PERBAIKI: Format currency dengan benar
    const formatCurrency = (value: number) => {
        if (!value && value !== 0) return 'Rp 0';
        if (isNaN(value)) return 'Rp 0';

        // Format dengan pemisah ribuan dan tanpa desimal
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const formatNumber = (value: number) => {
        if (!value && value !== 0) return '0';
        return new Intl.NumberFormat('id-ID').format(value);
    };

    return (
        <AppLayout>
            <Head title="Stock Report" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Stock Report</h1>
                        <p className="text-muted-foreground">
                            Current inventory stock status report
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={handleExport}
                            size="sm"
                        >
                            <Download className="mr-2 h-4 w-4" /> Export CSV
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handlePrint}
                            size="sm"
                        >
                            <Printer className="mr-2 h-4 w-4" /> Print
                        </Button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Items
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {formatNumber(summary.total_items || 0)}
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
                                        Total Stock
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {formatNumber(summary.total_stock || 0)}
                                    </p>
                                </div>
                                <Box className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Value
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {formatCurrency(
                                            summary.total_value || 0,
                                        )}
                                    </p>
                                </div>
                                <TrendingUp className="h-8 w-8 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Low Stock
                                    </p>
                                    <p className="text-2xl font-bold text-yellow-600">
                                        {formatNumber(
                                            summary.low_stock_items || 0,
                                        )}
                                    </p>
                                </div>
                                <AlertTriangle className="h-8 w-8 text-yellow-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Out of Stock
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {formatNumber(
                                            summary.out_of_stock || 0,
                                        )}
                                    </p>
                                </div>
                                <Box className="h-8 w-8 text-red-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Active Items
                                    </p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {formatNumber(
                                            summary.active_items || 0,
                                        )}
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-blue-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Stock List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Filters */}
                        <div className="flex flex-col gap-4">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex flex-col gap-4 sm:flex-row"
                            >
                                <div className="relative flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search by code or name..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                        className="pl-9"
                                    />
                                </div>

                                <select
                                    value={categoryFilter}
                                    onChange={(e) =>
                                        setCategoryFilter(e.target.value)
                                    }
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none sm:w-[180px]"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={stockStatusFilter}
                                    onChange={(e) =>
                                        setStockStatusFilter(e.target.value)
                                    }
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none sm:w-[160px]"
                                >
                                    <option value="">All Stock</option>
                                    <option value="normal">Normal</option>
                                    <option value="low">Low Stock</option>
                                    <option value="warning">Warning</option>
                                </select>

                                <div className="flex gap-2">
                                    <Button
                                        type="submit"
                                        disabled={isFiltering}
                                    >
                                        <Filter className="mr-2 h-4 w-4" />
                                        Apply
                                    </Button>
                                    {(searchTerm ||
                                        categoryFilter ||
                                        stockStatusFilter) && (
                                        <Button
                                            variant="outline"
                                            onClick={handleResetFilters}
                                        >
                                            <X className="mr-2 h-4 w-4" />
                                            Reset
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]">
                                            No
                                        </TableHead>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead className="text-right">
                                            Stock
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Min
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Price
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Value
                                        </TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {initialItems.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={9}
                                                className="py-8 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <Package className="h-12 w-12 text-muted-foreground" />
                                                    <p className="text-muted-foreground">
                                                        No items found
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        initialItems.data.map((item, index) => {
                                            const stockStatus = getStockStatus(
                                                item.current_stock,
                                            );
                                            const stockValue =
                                                item.current_stock *
                                                item.selling_price;

                                            return (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        {getRowNumber(index)}
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs">
                                                        {item.code}
                                                    </TableCell>
                                                    <TableCell>
                                                        {item.name}
                                                        <div className="text-xs text-muted-foreground">
                                                            Unit:{' '}
                                                            {item.unit
                                                                ?.abbreviation ||
                                                                '-'}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {item.category?.name ||
                                                            '-'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {formatNumber(
                                                            item.current_stock,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right text-muted-foreground">
                                                        {formatNumber(
                                                            item.minimum_stock,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {formatCurrency(
                                                            item.selling_price,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {formatCurrency(
                                                            stockValue,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            className={
                                                                stockStatus.color
                                                            }
                                                        >
                                                            {stockStatus.label}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="text-sm text-muted-foreground">
                                Showing {initialItems.from} - {initialItems.to}{' '}
                                of {initialItems.total} items
                            </div>
                            <div className="flex gap-2">
                                {initialItems.prev_page_url && (
                                    <Link
                                        href={initialItems.prev_page_url}
                                        preserveScroll
                                    >
                                        <Button variant="outline" size="sm">
                                            Previous
                                        </Button>
                                    </Link>
                                )}
                                <span className="self-center text-sm text-muted-foreground">
                                    Page {initialItems.current_page} of{' '}
                                    {initialItems.last_page}
                                </span>
                                {initialItems.next_page_url && (
                                    <Link
                                        href={initialItems.next_page_url}
                                        preserveScroll
                                    >
                                        <Button variant="outline" size="sm">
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
