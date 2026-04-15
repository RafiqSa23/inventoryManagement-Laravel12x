import { Head, Link, usePage, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { DataTable, type DataTableRow } from '@/components/data-table';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff' | 'manager';
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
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

interface Props {
    users: {
        data: User[];
        links: PaginationLinks[];
        meta: PaginationMeta;
    };
    filters: {
        search?: string;
        role?: string;
        status?: string;
    };
    roles: Record<string, string>;
}

export default function UsersIndex() {
    const { props } = usePage<Props>();

    const initialUsers = (props.users as {
        data: User[];
        links: PaginationLinks[];
        meta: PaginationMeta;
    }) || { data: [], links: [], meta: {} as PaginationMeta };

    const initialFilters =
        (props.filters as {
            search?: string;
            role?: string;
            status?: string;
        }) || {};

    const roles = props.roles || {};

    // State local untuk filter dan data
    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [roleFilter, setRoleFilter] = useState(initialFilters.role || '');
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.status || '',
    );
    const [users, setUsers] = useState(initialUsers.data);

    // Fungsi untuk mendapatkan nomor urut
    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialUsers.meta?.current_page || 1;
            const perPage = initialUsers.meta?.per_page || 10;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialUsers.meta?.current_page, initialUsers.meta?.per_page],
    );

    // Filter data secara local (TANPA RELOAD)
    const filteredUsers = useMemo(() => {
        return initialUsers.data.filter((user) => {
            // Filter search
            const matchesSearch =
                searchTerm === '' ||
                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase());

            // Filter role
            const matchesRole = roleFilter === '' || user.role === roleFilter;

            // Filter status
            const matchesStatus =
                statusFilter === '' ||
                (statusFilter === 'active' &&
                    user.is_active &&
                    !user.deleted_at) ||
                (statusFilter === 'inactive' &&
                    !user.is_active &&
                    !user.deleted_at) ||
                (statusFilter === 'deleted' && user.deleted_at);

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [initialUsers.data, searchTerm, roleFilter, statusFilter]);

    // Siapkan data dengan nomor urut
    const tableData = useMemo(() => {
        return filteredUsers.map((user, index) => ({
            ...user,
            no: getRowNumber(index),
            created_at_formatted: new Date(user.created_at).toLocaleDateString(
                'id-ID',
                {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                },
            ),
            role_label:
                user.role === 'admin'
                    ? 'Administrator'
                    : user.role === 'staff'
                      ? 'Staff'
                      : 'Manager',
            role_variant:
                user.role === 'admin'
                    ? 'destructive'
                    : user.role === 'staff'
                      ? 'default'
                      : 'secondary',
            status_text: user.deleted_at
                ? 'Terhapus'
                : user.is_active
                  ? 'Aktif'
                  : 'Tidak Aktif',
            status_variant: user.deleted_at
                ? 'destructive'
                : user.is_active
                  ? 'default'
                  : 'secondary',
            is_deleted: !!user.deleted_at,
        }));
    }, [filteredUsers, getRowNumber]);

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
    }, []);

    const handleRoleFilter = useCallback((role: string) => {
        setRoleFilter(role);
    }, []);

    const handleStatusFilter = useCallback((status: string) => {
        setStatusFilter(status);
    }, []);

    const handleDelete = useCallback((id: number | string) => {
        if (confirm('Apakah Anda yakin ingin menghapus user ini?')) {
            router.delete(`/users/${id}`, {
                preserveState: true,
                onSuccess: () => {
                    setUsers((prev) =>
                        prev.filter((user) => user.id !== Number(id)),
                    );
                    alert('User deleted successfully');
                },
            });
        }
    }, []);

    // Summary stats
    const summary = useMemo(() => {
        const total = initialUsers.meta?.total || 0;
        const active = initialUsers.data.filter(
            (u) => u.is_active && !u.deleted_at,
        ).length;
        const inactive = initialUsers.data.filter(
            (u) => !u.is_active && !u.deleted_at,
        ).length;
        const deleted = initialUsers.data.filter((u) => u.deleted_at).length;
        const admin = initialUsers.data.filter(
            (u) => u.role === 'admin' && !u.deleted_at,
        ).length;
        const staff = initialUsers.data.filter(
            (u) => u.role === 'staff' && !u.deleted_at,
        ).length;
        const manager = initialUsers.data.filter(
            (u) => u.role === 'manager' && !u.deleted_at,
        ).length;

        return { total, active, inactive, deleted, admin, staff, manager };
    }, [initialUsers]);

    return (
        <AppLayout>
            <Head title="Users" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Users</h1>
                        <p className="text-muted-foreground">
                            Manage system users and their roles
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/users/create">
                            <Plus className="mr-2 h-4 w-4" /> Create User
                        </Link>
                    </Button>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Users
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {summary.total}
                                    </p>
                                </div>
                                <svg
                                    className="h-8 w-8 text-muted-foreground"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                                    />
                                </svg>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Active
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {summary.active}
                                    </p>
                                </div>
                                <svg
                                    className="h-8 w-8 text-green-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Inactive
                                    </p>
                                    <p className="text-2xl font-bold text-yellow-600">
                                        {summary.inactive}
                                    </p>
                                </div>
                                <svg
                                    className="h-8 w-8 text-yellow-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Deleted
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {summary.deleted}
                                    </p>
                                </div>
                                <svg
                                    className="h-8 w-8 text-red-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                </svg>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Admin
                                    </p>
                                    <p className="text-2xl font-bold text-purple-600">
                                        {summary.admin}
                                    </p>
                                </div>
                                <svg
                                    className="h-8 w-8 text-purple-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                    />
                                </svg>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Staff/Manager
                                    </p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {summary.staff + summary.manager}
                                    </p>
                                </div>
                                <svg
                                    className="h-8 w-8 text-blue-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                    />
                                </svg>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>User List</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <SearchBar
                                onSearch={handleSearch}
                                placeholder="Search by name or email..."
                                initialValue={searchTerm}
                                debounceMs={300}
                            />
                            <select
                                value={roleFilter}
                                onChange={(e) =>
                                    handleRoleFilter(e.target.value)
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-[150px]"
                            >
                                <option value="">All Roles</option>
                                {Object.entries(roles).map(([key, label]) => (
                                    <option key={key} value={key}>
                                        {label}
                                    </option>
                                ))}
                            </select>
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
                                <option value="deleted">Deleted</option>
                            </select>
                        </div>

                        <DataTable
                            columns={[
                                { key: 'no', label: 'No' },
                                { key: 'name', label: 'Name' },
                                { key: 'email', label: 'Email' },
                                { key: 'role_label', label: 'Role' },
                                { key: 'is_active', label: 'Status' },
                                {
                                    key: 'created_at_formatted',
                                    label: 'Created At',
                                },
                            ]}
                            data={tableData as unknown as DataTableRow[]}
                            actions={{
                                viewRoute: (id) => {
                                    if (!id || id === 'create') return null;
                                    const userId = Number(id);
                                    if (isNaN(userId) || userId <= 0)
                                        return null;
                                    return `/users/${userId}`;
                                },
                                editRoute: (id) => {
                                    // Cek apakah user sudah didelete
                                    const user = filteredUsers.find(
                                        (u) => u.id === Number(id),
                                    );
                                    if (user?.deleted_at) return null;
                                    return `/users/${id}/edit`;
                                },
                                deleteRoute: (id, row) => {
                                    // Cek apakah user sudah didelete
                                    if (row.is_deleted) return null;
                                    return () => handleDelete(id);
                                },
                                viewRoute: (id) => `/users/${id}`,
                            }}
                        />

                        {/* Info jumlah data */}
                        <div className="text-sm text-muted-foreground">
                            Showing {filteredUsers.length} of{' '}
                            {initialUsers.meta?.total || 0} users
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
