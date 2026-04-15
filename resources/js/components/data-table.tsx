import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export interface DataTableRow {
    id: number | string;
    [key: string]: unknown;
}

interface DataTableProps {
    columns: { key: string; label: string }[];
    data: DataTableRow[];
    actions?: {
        viewRoute?: (id: number | string) => string | null;
        editRoute?: (id: number | string) => string | null;
        deleteRoute?: (id: number | string) => void;
    };
}

export function DataTable({ columns, data, actions }: DataTableProps) {
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHead key={column.key}>
                                {column.label}
                            </TableHead>
                        ))}
                        {actions && (
                            <TableHead className="w-[130px] text-center">
                                Actions
                            </TableHead>
                        )}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((row) => (
                        <TableRow key={String(row.id)}>
                            {columns.map((column) => (
                                <TableCell key={column.key}>
                                    {column.key === 'is_active' ? (
                                        <Badge
                                            variant={
                                                row[column.key]
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {row[column.key]
                                                ? 'Active'
                                                : 'Inactive'}
                                        </Badge>
                                    ) : (
                                        String(row[column.key] ?? '-')
                                    )}
                                </TableCell>
                            ))}
                            {actions && (
                                <TableCell>
                                    <div className="flex justify-center gap-2">
                                        {/* View Button */}
                                        {actions.viewRoute &&
                                            (() => {
                                                const viewUrl =
                                                    actions.viewRoute?.(row.id);
                                                if (!viewUrl) return null;
                                                return (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        asChild
                                                        className="bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        <Link href={viewUrl}>
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                );
                                            })()}

                                        {/* Edit Button */}
                                        {actions.editRoute &&
                                            (() => {
                                                const editUrl =
                                                    actions.editRoute?.(row.id);
                                                if (!editUrl) return null;
                                                return (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        asChild
                                                        className="bg-yellow-600 hover:bg-yellow-700"
                                                    >
                                                        <Link href={editUrl}>
                                                            <Pencil className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                );
                                            })()}

                                        {/* Delete Button */}
                                        {actions.deleteRoute && (
                                            <Button
                                                variant="default"
                                                size="sm"
                                                className="bg-red-700 hover:bg-red-800"
                                                onClick={() => {
                                                    if (actions.deleteRoute) {
                                                        actions.deleteRoute(
                                                            row.id,
                                                        );
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
