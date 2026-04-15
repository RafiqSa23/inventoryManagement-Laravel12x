import { Head, Link, usePage, router } from '@inertiajs/react';
import { Plus, Package, AlertTriangle, Box } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { DataTable, type DataTableRow } from '@/components/data-table';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { Item, Category, ItemFilters } from '@/types/item';

// Struktur response dari Laravel pagination
interface ItemsResponse {
    data: Item[];
    current_page: number;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

interface Props {
    items: ItemsResponse;
    categories: Category[];
    filters: ItemFilters;
}

export default function ItemsIndex() {
    const { props } = usePage<Props>();

    // WRAP dengan useMemo agar stabil
    const initialItems = useMemo(() => {
        return (
            props.items || {
                data: [],
                total: 0,
                current_page: 1,
                per_page: 10,
                from: 0,
                to: 0,
                last_page: 1,
            }
        );
    }, [props.items]);

    const initialFilters = useMemo(() => {
        return props.filters || {};
    }, [props.filters]);

    const categories = useMemo(() => {
        return props.categories || [];
    }, [props.categories]);

    // State untuk filter
    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(
        initialFilters.category_id?.toString() || '',
    );
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.status || '',
    );
    const [stockStatusFilter, setStockStatusFilter] = useState(
        initialFilters.stock_status || '',
    );

    // Fungsi untuk mendapatkan nomor urut
    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialItems.current_page || 1;
            const perPage = initialItems.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialItems.current_page, initialItems.per_page],
    );

    // Filter data secara local
    const filteredItems = useMemo(() => {
        return initialItems.data.filter((item) => {
            // Filter search
            const matchesSearch =
                searchTerm === '' ||
                item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.name.toLowerCase().includes(searchTerm.toLowerCase());

            // Filter kategori
            const matchesCategory =
                categoryFilter === '' ||
                item.category_id.toString() === categoryFilter;

            // Filter status aktif
            const matchesStatus =
                statusFilter === '' ||
                (statusFilter === 'active' && item.is_active) ||
                (statusFilter === 'inactive' && !item.is_active);

            // Filter status stok
            const matchesStockStatus =
                stockStatusFilter === '' ||
                (stockStatusFilter === 'low' &&
                    item.current_stock < item.minimum_stock) ||
                (stockStatusFilter === 'warning' &&
                    item.current_stock <= item.minimum_stock &&
                    item.current_stock > 0);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus &&
                matchesStockStatus
            );
        });
    }, [
        initialItems.data,
        searchTerm,
        categoryFilter,
        statusFilter,
        stockStatusFilter,
    ]);

    // Siapkan data untuk tabel
    const tableData = useMemo(() => {
        return filteredItems.map((item, index) => ({
            ...item,
            no: getRowNumber(index),
            category_name: item.category?.name || '-',
            unit_name: item.unit?.abbreviation || item.unit?.name || '-',
            selling_price_formatted: new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }).format(item.selling_price),
            created_at_formatted: new Date(item.created_at).toLocaleDateString(
                'id-ID',
                {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                },
            ),
            status_text: item.is_active ? 'Aktif' : 'Tidak Aktif',
            status_variant: item.is_active ? 'default' : 'secondary',
            stock_status:
                item.current_stock < 50
                    ? 'Low'
                    : item.current_stock <= item.minimum_stock
                      ? 'Warning'
                      : 'Normal',
            stock_status_color:
                item.current_stock < 50
                    ? 'text-red-600'
                    : item.current_stock <= item.minimum_stock
                      ? 'text-yellow-600'
                      : 'text-green-600',
        }));
    }, [filteredItems, getRowNumber]);

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
    }, []);

    // Handle filter kategori
    const handleCategoryFilter = useCallback((value: string) => {
        setCategoryFilter(value);
    }, []);

    // Handle filter status
    const handleStatusFilter = useCallback((value: string) => {
        setStatusFilter(value);
    }, []);

    // Handle filter stok
    const handleStockStatusFilter = useCallback((value: string) => {
        setStockStatusFilter(value);
    }, []);

    // Handle reset filter
    const handleResetFilters = useCallback(() => {
        setSearchTerm('');
        setCategoryFilter('');
        setStatusFilter('');
        setStockStatusFilter('');
    }, []);

    // Handle delete
    const handleDelete = useCallback((id: number | string) => {
        if (confirm('Apakah Anda yakin ingin menghapus item ini?')) {
            router.delete(`/items/${id}`, {
                preserveState: true,
                onSuccess: () => {},
            });
        }
    }, []);

    // Hitung summary - FIX: Gunakan initialItems.total langsung
    const summary = useMemo(() => {
        // Total items dari response (bukan dari filtered)
        const total = initialItems.total || 0;

        // Low Stock: items dengan current_stock < 50 (sesuai permintaan)
        const lowStock = initialItems.data.filter(
            (i) => i.current_stock < 50,
        ).length;

        // Out of Stock: items dengan current_stock === 0
        const outOfStock = initialItems.data.filter(
            (i) => i.current_stock === 0,
        ).length;

        // Total nilai inventory
        const totalValue = initialItems.data.reduce(
            (sum, item) => sum + item.current_stock * item.selling_price,
            0,
        );

        return { total, lowStock, outOfStock, totalValue };
    }, [initialItems.total, initialItems.data]);

    return (
        <AppLayout>
            <Head title="Items" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Items</h1>
                        <p className="text-muted-foreground">
                            Manage your inventory items
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/items/create">
                            <Plus className="mr-2 h-4 w-4" /> Create Item
                        </Link>
                    </Button>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Items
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
                                        Low Stock
                                    </p>
                                    <p className="text-2xl font-bold text-yellow-600">
                                        {summary.lowStock}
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
                                        {summary.outOfStock}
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
                                        Total Value
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {new Intl.NumberFormat('id-ID', {
                                            style: 'currency',
                                            currency: 'IDR',
                                            minimumFractionDigits: 0,
                                            maximumFractionDigits: 0,
                                        }).format(summary.totalValue)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Item List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Filters */}
                        <div className="flex flex-col flex-wrap gap-4 sm:flex-row">
                            <SearchBar
                                onSearch={handleSearch}
                                placeholder="Search by code or name..."
                                initialValue={searchTerm}
                                debounceMs={300}
                                className="min-w-[200px] flex-1"
                            />

                            <select
                                value={categoryFilter}
                                onChange={(e) =>
                                    handleCategoryFilter(e.target.value)
                                }
                                className="flex h-10 w-full min-w-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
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
                                value={statusFilter}
                                onChange={(e) =>
                                    handleStatusFilter(e.target.value)
                                }
                                className="flex h-10 w-full min-w-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>

                            <select
                                value={stockStatusFilter}
                                onChange={(e) =>
                                    handleStockStatusFilter(e.target.value)
                                }
                                className="flex h-10 w-full min-w-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="">All Stock</option>
                                <option value="low">Low Stock (&lt; 50)</option>
                                <option value="warning">Warning Stock</option>
                            </select>

                            {(searchTerm ||
                                categoryFilter ||
                                statusFilter ||
                                stockStatusFilter) && (
                                <Button
                                    variant="outline"
                                    onClick={handleResetFilters}
                                >
                                    Reset Filters
                                </Button>
                            )}
                        </div>

                        {/* Data Table */}
                        <DataTable
                            columns={[
                                { key: 'no', label: 'No' },
                                { key: 'code', label: 'Code' },
                                { key: 'name', label: 'Name' },
                                { key: 'category_name', label: 'Category' },
                                { key: 'unit_name', label: 'Unit' },
                                {
                                    key: 'current_stock',
                                    label: 'Stock',
                                    render: (row: any) => (
                                        <span
                                            className={row.stock_status_color}
                                        >
                                            {row.current_stock}
                                            {row.current_stock < 50 && (
                                                <span className="ml-1 text-xs text-red-500">
                                                    (Low!)
                                                </span>
                                            )}
                                            {row.current_stock <=
                                                row.minimum_stock &&
                                                row.current_stock >= 50 && (
                                                    <span className="ml-1 text-xs text-yellow-500">
                                                        (min:{' '}
                                                        {row.minimum_stock})
                                                    </span>
                                                )}
                                        </span>
                                    ),
                                },
                                {
                                    key: 'selling_price_formatted',
                                    label: 'Selling Price',
                                },
                                {
                                    key: 'is_active',
                                    label: 'Status',
                                    render: (row: any) => (
                                        <span
                                            className={`rounded-full px-2 py-1 text-xs ${
                                                row.is_active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}
                                        >
                                            {row.status_text}
                                        </span>
                                    ),
                                },
                                {
                                    key: 'created_at_formatted',
                                    label: 'Created At',
                                },
                            ]}
                            data={tableData as unknown as DataTableRow[]}
                            actions={{
                                editRoute: (id) => `/items/${id}/edit`,
                                deleteRoute: handleDelete,
                            }}
                        />

                        {/* Info jumlah data */}
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>
                                Showing {filteredItems.length} of{' '}
                                {initialItems.total || 0} items
                            </span>
                            {filteredItems.length !==
                                initialItems.data.length && (
                                <span className="text-yellow-600">
                                    (Filtered from {initialItems.data.length}{' '}
                                    items)
                                </span>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
