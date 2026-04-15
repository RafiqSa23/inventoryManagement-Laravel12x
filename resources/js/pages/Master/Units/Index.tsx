import { Head, Link, usePage, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { DataTable, type DataTableRow } from '@/components/data-table';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Unit {
    id: number;
    name: string;
    abbreviation: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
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

export default function UnitsIndex() {
    const { props } = usePage();

    // Ambil data awal dari server
    const initialUnits = (props.units as {
        data: Unit[];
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
    const [units, setUnits] = useState(initialUnits.data);

    // Fungsi untuk mendapatkan nomor urut
    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialUnits.meta?.current_page || 1;
            const perPage = initialUnits.meta?.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialUnits.meta?.current_page, initialUnits.meta?.per_page],
    );

    // Filter data secara local (TANPA RELOAD)
    const filteredUnits = useMemo(() => {
        return initialUnits.data.filter((unit) => {
            const matchesSearch =
                searchTerm === '' ||
                unit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                unit.abbreviation
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === '' ||
                (statusFilter === 'active' && unit.is_active) ||
                (statusFilter === 'inactive' && !unit.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [initialUnits.data, searchTerm, statusFilter]);

    // Siapkan data dengan nomor urut
    const tableData = useMemo(() => {
        return filteredUnits.map((unit, index) => ({
            ...unit,
            no: getRowNumber(index),
            created_at_formatted: new Date(unit.created_at).toLocaleDateString(
                'id-ID',
                {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                },
            ),
            status_text: unit.is_active ? 'Aktif' : 'Tidak Aktif',
            status_variant: unit.is_active ? 'default' : 'secondary',
        }));
    }, [filteredUnits, getRowNumber]);

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
    }, []);

    const handleStatusFilter = useCallback((status: string) => {
        setStatusFilter(status);
    }, []);

    const handleDelete = useCallback((id: number | string) => {
        if (confirm('Are you sure you want to delete this unit?')) {
            router.delete(`/units/${id}`, {
                preserveState: true,
                onSuccess: () => {
                    setUnits((prev) =>
                        prev.filter((unit) => unit.id !== Number(id)),
                    );
                    alert('Unit deleted successfully');
                },
            });
        }
    }, []);

    return (
        <AppLayout>
            <Head title="Units" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Units</h1>
                        <p className="text-muted-foreground">
                            Manage your inventory units
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/units/create">
                            <Plus className="mr-2 h-4 w-4" /> Create Unit
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Unit List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <SearchBar
                                onSearch={handleSearch}
                                placeholder="Search units..."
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
                                { key: 'name', label: 'Name' },
                                { key: 'abbreviation', label: 'Abbreviation' },
                                { key: 'is_active', label: 'Status' },
                                {
                                    key: 'created_at_formatted',
                                    label: 'Created At',
                                },
                            ]}
                            data={tableData as unknown as DataTableRow[]}
                            actions={{
                                editRoute: (id) => `/units/${id}/edit`,
                                deleteRoute: handleDelete,
                            }}
                        />

                        <div className="text-sm text-muted-foreground">
                            Showing {filteredUnits.length} of{' '}
                            {initialUnits.meta?.total || 0} units
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
