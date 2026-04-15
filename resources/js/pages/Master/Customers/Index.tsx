import { Head, Link, usePage, router } from '@inertiajs/react';
import { Plus, Users, UserCheck, UserX } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { DataTable, type DataTableRow } from '@/components/data-table';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Customer {
    id: number;
    code: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

// Struktur response dari Laravel pagination
interface CustomersResponse {
    data: Customer[];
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

export default function CustomersIndex() {
    const { props } = usePage();

    // WRAP dengan useMemo agar stabil
    const initialCustomers = useMemo(() => {
        return (
            (props.customers as CustomersResponse) || {
                data: [],
                total: 0,
                current_page: 1,
                per_page: 10,
                from: 0,
                to: 0,
                last_page: 1,
            }
        );
    }, [props.customers]);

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
    const [customers, setCustomers] = useState(initialCustomers.data);

    // Fungsi untuk mendapatkan nomor urut
    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialCustomers.current_page || 1;
            const perPage = initialCustomers.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialCustomers.current_page, initialCustomers.per_page],
    );

    // Filter data secara local (TANPA RELOAD)
    const filteredCustomers = useMemo(() => {
        return initialCustomers.data.filter((customer) => {
            const matchesSearch =
                searchTerm === '' ||
                customer.code
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                customer.name.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === '' ||
                (statusFilter === 'active' && customer.is_active) ||
                (statusFilter === 'inactive' && !customer.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [initialCustomers.data, searchTerm, statusFilter]);

    // Siapkan data dengan nomor urut
    const tableData = useMemo(() => {
        return filteredCustomers.map((customer, index) => ({
            ...customer,
            no: getRowNumber(index),
            created_at_formatted: new Date(
                customer.created_at,
            ).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }),
            status_text: customer.is_active ? 'Aktif' : 'Tidak Aktif',
            status_variant: customer.is_active ? 'default' : 'secondary',
            email_display: customer.email || '-',
            phone_display: customer.phone || '-',
            address_display: customer.address || '-',
        }));
    }, [filteredCustomers, getRowNumber]);

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
    }, []);

    const handleStatusFilter = useCallback((status: string) => {
        setStatusFilter(status);
    }, []);

    const handleDelete = useCallback((id: number | string) => {
        if (confirm('Apakah Anda yakin ingin menghapus customer ini?')) {
            router.delete(`/customers/${id}`, {
                preserveState: true,
                onSuccess: () => {
                    setCustomers((prev) =>
                        prev.filter((customer) => customer.id !== Number(id)),
                    );
                    alert('Customer berhasil dihapus');
                },
            });
        }
    }, []);

    // Summary cards data
    const summary = useMemo(() => {
        const total = initialCustomers.total || 0;
        const active = initialCustomers.data.filter((c) => c.is_active).length;
        const inactive = total - active;
        return { total, active, inactive };
    }, [initialCustomers.total, initialCustomers.data]);

    return (
        <AppLayout>
            <Head title="Customers" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Customers</h1>
                        <p className="text-muted-foreground">
                            Manage your inventory customers
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/customers/create">
                            <Plus className="mr-2 h-4 w-4" /> Create Customer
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
                                        Total Customers
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.total}
                                    </p>
                                </div>
                                <Users className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Active Customers
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {summary.active}
                                    </p>
                                </div>
                                <UserCheck className="h-8 w-8 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Inactive Customers
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {summary.inactive}
                                    </p>
                                </div>
                                <UserX className="h-8 w-8 text-red-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Customer List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <SearchBar
                                onSearch={handleSearch}
                                placeholder="Search by code or name..."
                                initialValue={searchTerm}
                                debounceMs={300}
                                className="flex-1"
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
                                { key: 'name', label: 'Name' },
                                { key: 'email_display', label: 'Email' },
                                { key: 'phone_display', label: 'Phone' },
                                { key: 'address_display', label: 'Address' },
                                { key: 'is_active', label: 'Status' },
                                {
                                    key: 'created_at_formatted',
                                    label: 'Created At',
                                },
                            ]}
                            data={tableData as unknown as DataTableRow[]}
                            actions={{
                                editRoute: (id) => `/customers/${id}/edit`,
                                deleteRoute: handleDelete,
                            }}
                        />

                        {/* Info jumlah data */}
                        <div className="text-sm text-muted-foreground">
                            Showing {filteredCustomers.length} of{' '}
                            {initialCustomers.total || 0} customers
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
