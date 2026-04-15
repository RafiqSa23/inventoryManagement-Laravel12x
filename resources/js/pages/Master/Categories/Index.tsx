import { Head, Link, usePage, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { DataTable, type DataTableRow } from '@/components/data-table';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Category {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by?: {
        id: number;
        name: string;
    };
    updated_by?: {
        id: number;
        name: string;
    };
}

interface PaginationLinks {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    links: PaginationLinks[];
    path: string;
    per_page: number;
    to: number;
    total: number;
}

export default function CategoriesIndex() {
    const { props } = usePage();

    // Ambil data awal dari server
    const initialCategories = (props.categories as {
        data: Category[];
        links: PaginationLinks[];
        meta: PaginationMeta;
    }) || { data: [], links: [], meta: {} as PaginationMeta };

    const initialFilters =
        (props.filters as {
            search?: string;
            status?: string;
        }) || {};

    // State local untuk filter dan data
    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.status || '',
    );
    const [categories, setCategories] = useState(initialCategories.data);

    //  FUNGSI UNTUK MENDAPATKAN NOMOR URUT
    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialCategories.meta?.current_page || 1;
            const perPage = initialCategories.meta?.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [
            initialCategories.meta?.current_page,
            initialCategories.meta?.per_page,
        ],
    );

    // Filter data secara local (TANPA RELOAD)
    const filteredCategories = useMemo(() => {
        return initialCategories.data.filter((category) => {
            const matchesSearch =
                searchTerm === '' ||
                category.name.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === '' ||
                (statusFilter === 'active' && category.is_active) ||
                (statusFilter === 'inactive' && !category.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [initialCategories.data, searchTerm, statusFilter]);

    // SIAPKAN DATA DENGAN NOMOR URUT
    const tableData = useMemo(() => {
        return filteredCategories.map((category, index) => ({
            ...category,
            no: getRowNumber(index), // Tambah field 'no' untuk nomor urut
            // Format tanggal (opsional)
            created_at_formatted: new Date(
                category.created_at,
            ).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }),
            status_text: category.is_active ? 'Aktif' : 'Tidak Aktif',
            status_variant: category.is_active ? 'default' : 'secondary',
        }));
    }, [filteredCategories, getRowNumber]);

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
    }, []);

    const handleStatusFilter = useCallback((status: string) => {
        setStatusFilter(status);
    }, []);

    const handleDelete = useCallback((id: number | string) => {
        if (confirm('Are you sure you want to delete this category?')) {
            router.delete(`/categories/${id}`, {
                preserveState: true,
                onSuccess: () => {
                    setCategories((prev) =>
                        prev.filter((cat) => cat.id !== Number(id)),
                    );
                    alert('Category deleted successfully');
                },
            });
        }
    }, []);

    return (
        <AppLayout>
            <Head title="Categories" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Categories</h1>
                        <p className="text-muted-foreground">
                            Manage your inventory categories
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/categories/create">
                            <Plus className="mr-2 h-4 w-4" /> Create Category
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Category List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <SearchBar
                                onSearch={handleSearch}
                                placeholder="Search categories..."
                                initialValue={searchTerm}
                                debounceMs={300}
                            />
                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    handleStatusFilter(e.target.value)
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <DataTable
                            columns={[
                                { key: 'no', label: 'No' },
                                { key: 'id', label: 'ID' },
                                { key: 'name', label: 'Name' },
                                { key: 'description', label: 'Description' },
                                { key: 'is_active', label: 'Status' },
                                {
                                    key: 'created_at_formatted',
                                    label: 'Created At',
                                },
                            ]}
                            data={tableData as unknown as DataTableRow[]}
                            actions={{
                                editRoute: (id) => `/categories/${id}/edit`,
                                deleteRoute: handleDelete,
                            }}
                        />

                        <div className="text-sm text-muted-foreground">
                            Showing {filteredCategories.length} of{' '}
                            {initialCategories.meta?.total || 0} categories
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
