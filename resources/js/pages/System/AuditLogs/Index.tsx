import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    Eye,
    Search,
    Filter,
    X,
    Download,
    Users,
    Activity,
    Clock,
} from 'lucide-react';
import { useState, useCallback } from 'react';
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
import type { AuditLogsResponse, AuditLogFilters } from '@/types/audit-log';

interface Props {
    auditLogs: AuditLogsResponse;
    modules: string[];
    actions: string[];
    users: { id: number; name: string; email: string }[];
    filters: AuditLogFilters;
}

export default function AuditLogsIndex() {
    const { props } = usePage<Props>();

    const initialLogs = props.auditLogs || {
        data: [],
        total: 0,
        current_page: 1,
        per_page: 20,
    };
    const modules = props.modules || [];
    const actions = props.actions || [];
    const users = props.users || [];
    const initialFilters = props.filters || {};

    const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');
    const [moduleFilter, setModuleFilter] = useState(
        initialFilters.module || '',
    );
    const [actionFilter, setActionFilter] = useState(
        initialFilters.action || '',
    );
    const [userIdFilter, setUserIdFilter] = useState(
        initialFilters.user_id || '',
    );
    const [dateFrom, setDateFrom] = useState(initialFilters.date_from || '');
    const [dateTo, setDateTo] = useState(initialFilters.date_to || '');
    const [showFilters, setShowFilters] = useState(false);
    const [isFiltering, setIsFiltering] = useState(false);

    const getRowNumber = useCallback(
        (index: number) => {
            const currentPage = initialLogs.current_page || 1;
            const perPage = initialLogs.per_page || 20;
            return (currentPage - 1) * perPage + index + 1;
        },
        [initialLogs.current_page, initialLogs.per_page],
    );

    const applyFilters = useCallback(() => {
        setIsFiltering(true);
        router.get(
            '/audit-logs',
            {
                search: searchTerm || undefined,
                module: moduleFilter || undefined,
                action: actionFilter || undefined,
                user_id: userIdFilter || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    }, [
        searchTerm,
        moduleFilter,
        actionFilter,
        userIdFilter,
        dateFrom,
        dateTo,
    ]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setModuleFilter('');
        setActionFilter('');
        setUserIdFilter('');
        setDateFrom('');
        setDateTo('');
        router.get(
            '/audit-logs',
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (moduleFilter) params.append('module', moduleFilter);
        if (dateFrom) params.append('date_from', dateFrom);
        if (dateTo) params.append('date_to', dateTo);

        window.location.href = `/audit-logs/export?${params.toString()}`;
    };

    const getActionBadge = (action: string) => {
        switch (action.toLowerCase()) {
            case 'create':
            case 'created':
                return (
                    <Badge className="bg-green-100 text-green-800">
                        CREATE
                    </Badge>
                );
            case 'update':
            case 'updated':
                return (
                    <Badge className="bg-blue-100 text-blue-800">UPDATE</Badge>
                );
            case 'delete':
            case 'deleted':
                return (
                    <Badge className="bg-red-100 text-red-800">DELETE</Badge>
                );
            case 'restore':
                return (
                    <Badge className="bg-purple-100 text-purple-800">
                        RESTORE
                    </Badge>
                );
            case 'login':
                return (
                    <Badge className="bg-indigo-100 text-indigo-800">
                        LOGIN
                    </Badge>
                );
            case 'logout':
                return (
                    <Badge className="bg-gray-100 text-gray-800">LOGOUT</Badge>
                );
            default:
                return <Badge variant="outline">{action.toUpperCase()}</Badge>;
        }
    };

    const getModuleBadge = (module: string) => {
        const colors: Record<string, string> = {
            user: 'bg-purple-100 text-purple-800',
            category: 'bg-orange-100 text-orange-800',
            unit: 'bg-teal-100 text-teal-800',
            item: 'bg-blue-100 text-blue-800',
            supplier: 'bg-green-100 text-green-800',
            customer: 'bg-pink-100 text-pink-800',
            'stock-in': 'bg-cyan-100 text-cyan-800',
            'stock-out': 'bg-red-100 text-red-800',
        };

        const colorClass =
            colors[module.toLowerCase()] || 'bg-gray-100 text-gray-800';
        return <Badge className={colorClass}>{module}</Badge>;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    return (
        <AppLayout>
            <Head title="Audit Logs" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Audit Logs</h1>
                        <p className="text-muted-foreground">
                            Track all user activities and system changes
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
                            onClick={() => setShowFilters(!showFilters)}
                            size="sm"
                        >
                            <Filter className="mr-2 h-4 w-4" /> Filters
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                {(showFilters ||
                    searchTerm ||
                    moduleFilter ||
                    actionFilter ||
                    userIdFilter ||
                    dateFrom ||
                    dateTo) && (
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Filters</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-4">
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    <div className="space-y-1">
                                        <Label className="text-sm">
                                            Module
                                        </Label>
                                        <select
                                            value={moduleFilter}
                                            onChange={(e) =>
                                                setModuleFilter(e.target.value)
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="">
                                                All Modules
                                            </option>
                                            {modules.map((module) => (
                                                <option
                                                    key={module}
                                                    value={module}
                                                >
                                                    {module}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm">
                                            Action
                                        </Label>
                                        <select
                                            value={actionFilter}
                                            onChange={(e) =>
                                                setActionFilter(e.target.value)
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="">
                                                All Actions
                                            </option>
                                            {actions.map((action) => (
                                                <option
                                                    key={action}
                                                    value={action}
                                                >
                                                    {action.toUpperCase()}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm">User</Label>
                                        <select
                                            value={userIdFilter}
                                            onChange={(e) =>
                                                setUserIdFilter(e.target.value)
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="">All Users</option>
                                            {users.map((user) => (
                                                <option
                                                    key={user.id}
                                                    value={user.id}
                                                >
                                                    {user.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm">
                                            Date From
                                        </Label>
                                        <Input
                                            type="date"
                                            value={dateFrom}
                                            onChange={(e) =>
                                                setDateFrom(e.target.value)
                                            }
                                            className="h-9"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm">
                                            Date To
                                        </Label>
                                        <Input
                                            type="date"
                                            value={dateTo}
                                            onChange={(e) =>
                                                setDateTo(e.target.value)
                                            }
                                            className="h-9"
                                        />
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <Button
                                            onClick={applyFilters}
                                            disabled={isFiltering}
                                            size="sm"
                                            className="h-9"
                                        >
                                            <Filter className="mr-2 h-3 w-3" />
                                            Apply
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={handleResetFilters}
                                            size="sm"
                                            className="h-9"
                                        >
                                            <X className="mr-2 h-3 w-3" />
                                            Reset
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Search Bar */}
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search by action, module, or user..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-9 pl-9"
                        />
                    </div>
                    <Button type="submit" size="sm" className="h-9">
                        Search
                    </Button>
                </form>

                {/* Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Activity Log</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]">
                                            No
                                        </TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Module</TableHead>
                                        <TableHead>Record ID</TableHead>
                                        <TableHead>IP Address</TableHead>
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead className="text-right">
                                            Details
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {initialLogs.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="py-8 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <Activity className="h-12 w-12 text-muted-foreground" />
                                                    <p className="text-muted-foreground">
                                                        No audit logs found
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        initialLogs.data.map((log, index) => (
                                            <TableRow key={log.id}>
                                                <TableCell>
                                                    {getRowNumber(index)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Users className="h-3 w-3 text-muted-foreground" />
                                                        <span className="text-sm">
                                                            {log.user?.name ||
                                                                'System'}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {log.user?.email || '-'}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {getActionBadge(log.action)}
                                                </TableCell>
                                                <TableCell>
                                                    {getModuleBadge(log.module)}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {log.record_id || '-'}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {log.ip_address || '-'}
                                                </TableCell>
                                                <TableCell className="text-sm whitespace-nowrap">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3 text-muted-foreground" />
                                                        {formatDate(
                                                            log.created_at,
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Link
                                                        href={`/audit-logs/${log.id}`}
                                                        className="inline-flex items-center justify-center rounded-md p-2 text-blue-600 hover:bg-blue-50"
                                                        title="View Details"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="text-xs text-muted-foreground">
                                Showing {initialLogs.from} - {initialLogs.to} of{' '}
                                {initialLogs.total} logs
                            </div>
                            <div className="flex gap-2">
                                {initialLogs.prev_page_url && (
                                    <Link
                                        href={initialLogs.prev_page_url}
                                        preserveScroll
                                    >
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs"
                                        >
                                            Previous
                                        </Button>
                                    </Link>
                                )}
                                <span className="self-center text-xs text-muted-foreground">
                                    Page {initialLogs.current_page} of{' '}
                                    {initialLogs.last_page}
                                </span>
                                {initialLogs.next_page_url && (
                                    <Link
                                        href={initialLogs.next_page_url}
                                        preserveScroll
                                    >
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs"
                                        >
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
