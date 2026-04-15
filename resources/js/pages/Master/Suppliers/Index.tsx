import { Head, Link, usePage, router } from '@inertiajs/react';
import { Plus, Building2 } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { DataTable, type DataTableRow } from '@/components/data-table';
import { SearchBar } from '@/components/search-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Supplier {
    id: number;
    code: string;
    company_name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

// Struktur pagination dari Laravel
interface PaginationLinks {
    url: string | null;
    label: string;
    active: boolean;
}

interface SuppliersResponse {
    data: Supplier[];
    current_page: number;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: PaginationLinks[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

export default function SuppliersIndex() {
    const { props } = usePage();

    // WRAP dengan useMemo agar tidak berubah setiap render
    const initialSuppliers = useMemo(() => {
        return (
            (props.suppliers as SuppliersResponse) || {
                data: [],
                total: 0,
                current_page: 1,
                per_page: 10,
                from: 0,
                to: 0,
                last_page: 1,
            }
        );
    }, [props.suppliers]);

    const initialFilters = useMemo(() => {
        return (
            (props.filters as {
                search?: string;
                status?: string;
            }) || {}
        );
    }, [props.filters]);

    // State local untuk filter dan data
    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.status || '',
    );
    const [suppliers, setSuppliers] = useState(initialSuppliers.data);

    // Fungsi untuk mendapatkan nomor urut
    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialSuppliers.current_page || 1;
            const perPage = initialSuppliers.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialSuppliers.current_page, initialSuppliers.per_page],
    );

    // Filter data secara local (TANPA RELOAD)
    const filteredSuppliers = useMemo(() => {
        return initialSuppliers.data.filter((supplier) => {
            const matchesSearch =
                searchTerm === '' ||
                supplier.code
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                supplier.company_name
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                (supplier.contact_name &&
                    supplier.contact_name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()));

            const matchesStatus =
                statusFilter === '' ||
                (statusFilter === 'active' && supplier.is_active) ||
                (statusFilter === 'inactive' && !supplier.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [initialSuppliers.data, searchTerm, statusFilter]);

    // Siapkan data dengan nomor urut
    const tableData = useMemo(() => {
        return filteredSuppliers.map((supplier, index) => ({
            ...supplier,
            no: getRowNumber(index),
            created_at_formatted: new Date(
                supplier.created_at,
            ).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }),
            status_text: supplier.is_active ? 'Aktif' : 'Tidak Aktif',
            status_variant: supplier.is_active ? 'default' : 'secondary',
            contact_display: supplier.contact_name || '-',
            phone_display: supplier.phone || '-',
            email_display: supplier.email || '-',
        }));
    }, [filteredSuppliers, getRowNumber]);

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
    }, []);

    const handleStatusFilter = useCallback((status: string) => {
        setStatusFilter(status);
    }, []);

    const handleDelete = useCallback((id: number | string) => {
        if (confirm('Are you sure you want to delete this supplier?')) {
            router.delete(`/suppliers/${id}`, {
                preserveState: true,
                onSuccess: () => {
                    setSuppliers((prev) =>
                        prev.filter((supplier) => supplier.id !== Number(id)),
                    );
                    alert('Supplier deleted successfully');
                },
            });
        }
    }, []);

    // Summary cards data - FIX: Gunakan initialSuppliers.total langsung
    const summary = useMemo(() => {
        const total = initialSuppliers.total || 0;
        const active = initialSuppliers.data.filter((s) => s.is_active).length;
        const inactive = total - active;
        return { total, active, inactive };
    }, [initialSuppliers.total, initialSuppliers.data]);

    return (
        <AppLayout>
            <Head title="Suppliers" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Suppliers</h1>
                        <p className="text-muted-foreground">
                            Manage your inventory suppliers
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/suppliers/create">
                            <Plus className="mr-2 h-4 w-4" /> Create Supplier
                        </Link>
                    </Button>
                </div>

                {/* Summary Cards - FIX: Gunakan nilai yang benar */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Suppliers
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.total}
                                    </p>
                                </div>
                                <Building2 className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Active Suppliers
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {summary.active}
                                    </p>
                                </div>
                                <Badge
                                    variant="default"
                                    className="bg-green-100 text-green-800"
                                >
                                    Active
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Inactive Suppliers
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {summary.inactive}
                                    </p>
                                </div>
                                <Badge variant="secondary">Inactive</Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Supplier List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <SearchBar
                                onSearch={handleSearch}
                                placeholder="Search by code, company name, or contact person..."
                                initialValue={searchTerm}
                                debounceMs={300}
                            />
                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    handleStatusFilter(e.target.value)
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-[150px]"
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <DataTable
                            columns={[
                                { key: 'no', label: 'No' },
                                { key: 'code', label: 'Code' },
                                { key: 'company_name', label: 'Company Name' },
                                {
                                    key: 'contact_display',
                                    label: 'Contact Person',
                                },
                                { key: 'phone_display', label: 'Phone' },
                                { key: 'email_display', label: 'Email' },
                                { key: 'is_active', label: 'Status' },
                                {
                                    key: 'created_at_formatted',
                                    label: 'Created At',
                                },
                            ]}
                            data={tableData as unknown as DataTableRow[]}
                            actions={{
                                editRoute: (id) => `/suppliers/${id}/edit`,
                                deleteRoute: handleDelete,
                            }}
                        />

                        {/* Info jumlah data */}
                        <div className="text-sm text-muted-foreground">
                            Showing {filteredSuppliers.length} of{' '}
                            {initialSuppliers.total || 0} suppliers
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
