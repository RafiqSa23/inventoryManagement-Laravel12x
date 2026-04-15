import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, User, Calendar, Globe, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { AuditLog } from '@/types/audit-log';

interface Props {
    auditLog: AuditLog;
}

export default function AuditLogsShow({ auditLog }: Props) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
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

    const formatValue = (value: any) => {
        if (value === null) return '-';
        if (typeof value === 'object') {
            return JSON.stringify(value, null, 2);
        }
        return String(value);
    };

    return (
        <AppLayout>
            <Head title={`Audit Log - #${auditLog.id}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/audit-logs">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">
                            Audit Log Details
                        </h1>
                        <p className="text-muted-foreground">
                            View detailed information about this activity
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Info - 2 columns */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Activity Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Action
                                        </p>
                                        <div className="mt-1">
                                            {getActionBadge(auditLog.action)}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Module
                                        </p>
                                        <div className="mt-1">
                                            {getModuleBadge(auditLog.module)}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Record ID
                                        </p>
                                        <p className="font-mono text-sm">
                                            {auditLog.record_id || '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            User
                                        </p>
                                        <div className="mt-1 flex items-center gap-2">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            <span>
                                                {auditLog.user?.name ||
                                                    'System'}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                ({auditLog.user?.email || '-'})
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Date & Time
                                        </p>
                                        <div className="mt-1 flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <span>
                                                {formatDate(
                                                    auditLog.created_at,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            IP Address
                                        </p>
                                        <div className="mt-1 flex items-center gap-2">
                                            <Globe className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-mono text-sm">
                                                {auditLog.ip_address || '-'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Changes Comparison */}
                        {(auditLog.old_values || auditLog.new_values) && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Data Changes</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {auditLog.old_values && (
                                            <div>
                                                <p className="mb-2 text-sm font-medium text-red-600">
                                                    Old Values
                                                </p>
                                                <pre className="overflow-x-auto rounded-md bg-red-50 p-3 text-xs text-black">
                                                    {formatValue(
                                                        auditLog.old_values,
                                                    )}
                                                </pre>
                                            </div>
                                        )}
                                        {auditLog.new_values && (
                                            <div>
                                                <p className="mb-2 text-sm font-medium text-green-600">
                                                    New Values
                                                </p>
                                                <pre className="overflow-x-auto rounded-md bg-green-50 p-3 text-xs text-black">
                                                    {formatValue(
                                                        auditLog.new_values,
                                                    )}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar - 1 column */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>System Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Log ID
                                    </p>
                                    <p className="font-mono text-sm">
                                        #{auditLog.id}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Created At
                                    </p>
                                    <div className="mt-1 flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {formatDate(auditLog.created_at)}
                                        </span>
                                    </div>
                                </div>
                                {auditLog.updated_at !==
                                    auditLog.created_at && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Last Updated
                                        </p>
                                        <div className="mt-1 flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm">
                                                {formatDate(
                                                    auditLog.updated_at,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>User Agent</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md bg-muted p-3">
                                    <p className="font-mono text-xs break-words">
                                        {auditLog.user_agent || '-'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
