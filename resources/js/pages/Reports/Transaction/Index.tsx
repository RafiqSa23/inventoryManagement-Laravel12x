import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    TrendingUp,
    TrendingDown,
    Package,
    ArrowUpDown,
    Download,
    Printer,
    Filter,
    X,
    Eye,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';

interface Transaction {
    id: number;
    type: 'in' | 'out';
    transaction_number: string;
    date: string;
    party: string;
    total_amount: number;
    status: string;
    created_by: string;
}

interface Summary {
    total_stock_in: number;
    total_stock_out: number;
    total_stock_in_qty: number;
    total_stock_out_qty: number;
    difference: number;
    transaction_count_in: number;
    transaction_count_out: number;
}

interface DailyData {
    date: string;
    stock_in: number;
    stock_out: number;
}

interface TopItem {
    id: number;
    code: string;
    name: string;
    total_quantity: number;
}

interface Props {
    transactions: Transaction[];
    summary: Summary;
    dailyData: DailyData[];
    topItemsIn: TopItem[];
    topItemsOut: TopItem[];
    categories: any[];
    suppliers: any[];
    customers: any[];
    filters: {
        month: string;
        year: string;
        type: string;
        category_id?: string;
        supplier_id?: string;
        customer_id?: string;
    };
    months: Record<number, string>;
    years: number[];
}

export default function TransactionReportIndex() {
    const { props } = usePage<Props>();

    const [month, setMonth] = useState(props.filters.month);
    const [year, setYear] = useState(props.filters.year);
    const [type, setType] = useState(props.filters.type);
    const [showFilters, setShowFilters] = useState(false);

    const applyFilters = () => {
        router.get(
            '/reports/transaction',
            {
                month,
                year,
                type,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilters = () => {
        setMonth(String(new Date().getMonth() + 1));
        setYear(String(new Date().getFullYear()));
        setType('all');
        router.get(
            '/reports/transaction',
            {
                month: String(new Date().getMonth() + 1),
                year: String(new Date().getFullYear()),
                type: 'all',
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleExport = () => {
        window.location.href = `/reports/transaction/export?month=${month}&year=${year}&type=${type}`;
    };

    const handlePrint = () => {
        window.open(
            `/reports/transaction/print?month=${month}&year=${year}&type=${type}`,
            '_blank',
        );
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const formatNumber = (value: number) => {
        return new Intl.NumberFormat('id-ID').format(value || 0);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getMaxValue = () => {
        const maxIn = Math.max(...props.dailyData.map((d) => d.stock_in), 0);
        const maxOut = Math.max(...props.dailyData.map((d) => d.stock_out), 0);
        return Math.max(maxIn, maxOut);
    };

    const maxValue = getMaxValue();

    return (
        <AppLayout>
            <Head title="Transaction Report" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Transaction Report
                        </h1>
                        <p className="text-muted-foreground">
                            Monthly transaction report - Stock In & Stock Out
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

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                            <div className="flex-1">
                                <label className="mb-1 block text-sm font-medium">
                                    Bulan
                                </label>
                                <select
                                    value={month}
                                    onChange={(e) => setMonth(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    {Object.entries(props.months).map(
                                        ([key, name]) => (
                                            <option key={key} value={key}>
                                                {name}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="mb-1 block text-sm font-medium">
                                    Tahun
                                </label>
                                <select
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    {props.years.map((y) => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="mb-1 block text-sm font-medium">
                                    Tipe Transaksi
                                </label>
                                <select
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="all">Semua Transaksi</option>
                                    <option value="stock_in">
                                        Barang Masuk
                                    </option>
                                    <option value="stock_out">
                                        Barang Keluar
                                    </option>
                                </select>
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={applyFilters}>
                                    <Filter className="mr-2 h-4 w-4" />
                                    Apply
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={resetFilters}
                                >
                                    <X className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-l-4 border-l-green-500">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Total Barang Masuk
                                    </p>
                                    <p className="text-xl font-bold text-green-600">
                                        {formatCurrency(
                                            props.summary.total_stock_in,
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatNumber(
                                            props.summary.total_stock_in_qty,
                                        )}{' '}
                                        items
                                    </p>
                                </div>
                                <TrendingUp className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-red-500">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Total Barang Keluar
                                    </p>
                                    <p className="text-xl font-bold text-red-600">
                                        {formatCurrency(
                                            props.summary.total_stock_out,
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatNumber(
                                            props.summary.total_stock_out_qty,
                                        )}{' '}
                                        items
                                    </p>
                                </div>
                                <TrendingDown className="h-8 w-8 text-red-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Selisih
                                    </p>
                                    <p
                                        className={`text-xl font-bold ${props.summary.difference >= 0 ? 'text-blue-600' : 'text-orange-600'}`}
                                    >
                                        {formatCurrency(
                                            props.summary.difference,
                                        )}
                                    </p>
                                </div>
                                <ArrowUpDown className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-purple-500">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Jumlah Transaksi
                                    </p>
                                    <p className="text-xl font-bold text-purple-600">
                                        {props.summary.transaction_count_in +
                                            props.summary.transaction_count_out}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Masuk:{' '}
                                        {props.summary.transaction_count_in} |
                                        Keluar:{' '}
                                        {props.summary.transaction_count_out}
                                    </p>
                                </div>
                                <Package className="h-8 w-8 text-purple-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Chart - Simple Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Grafik Transaksi Harian</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <div className="min-w-[600px]">
                                <div className="flex h-64 items-end gap-1">
                                    {props.dailyData.map((day, index) => {
                                        const inHeight =
                                            maxValue > 0
                                                ? (day.stock_in / maxValue) *
                                                  200
                                                : 0;
                                        const outHeight =
                                            maxValue > 0
                                                ? (day.stock_out / maxValue) *
                                                  200
                                                : 0;
                                        const dayNum = index + 1;

                                        return (
                                            <div
                                                key={index}
                                                className="flex flex-1 flex-col items-center gap-1"
                                            >
                                                <div className="relative flex h-52 w-full justify-center gap-1">
                                                    <div
                                                        className="w-3 rounded-t bg-green-500 transition-all hover:bg-green-600"
                                                        style={{
                                                            height: `${inHeight}px`,
                                                        }}
                                                        title={`Masuk: ${formatCurrency(day.stock_in)}`}
                                                    />
                                                    <div
                                                        className="w-3 rounded-t bg-red-500 transition-all hover:bg-red-600"
                                                        style={{
                                                            height: `${outHeight}px`,
                                                        }}
                                                        title={`Keluar: ${formatCurrency(day.stock_out)}`}
                                                    />
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {dayNum}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="mt-4 flex justify-center gap-4">
                                    <div className="flex items-center gap-1">
                                        <div className="h-3 w-3 rounded bg-green-500"></div>
                                        <span className="text-xs">
                                            Barang Masuk
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="h-3 w-3 rounded bg-red-500"></div>
                                        <span className="text-xs">
                                            Barang Keluar
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Top Items */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-green-600">
                                Top 10 Barang Paling Sering Masuk
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {props.topItemsIn.length === 0 ? (
                                    <p className="py-4 text-center text-muted-foreground">
                                        Tidak ada data
                                    </p>
                                ) : (
                                    props.topItemsIn.map((item, index) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between border-b py-2"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-6 text-sm font-medium text-muted-foreground">
                                                    {index + 1}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {item.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge
                                                variant="outline"
                                                className="bg-green-50 text-green-800"
                                            >
                                                {formatNumber(
                                                    item.total_quantity,
                                                )}{' '}
                                                pcs
                                            </Badge>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-red-600">
                                Top 10 Barang Paling Sering Keluar
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {props.topItemsOut.length === 0 ? (
                                    <p className="py-4 text-center text-muted-foreground">
                                        Tidak ada data
                                    </p>
                                ) : (
                                    props.topItemsOut.map((item, index) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between border-b py-2"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="w-6 text-sm font-medium text-muted-foreground">
                                                    {index + 1}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {item.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge
                                                variant="outline"
                                                className="bg-red-50 text-red-800"
                                            >
                                                {formatNumber(
                                                    item.total_quantity,
                                                )}{' '}
                                                pcs
                                            </Badge>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Transaction Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Transaksi</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>No</TableHead>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>No Transaksi</TableHead>
                                        <TableHead>Tipe</TableHead>
                                        <TableHead>Supplier/Customer</TableHead>
                                        <TableHead className="text-right">
                                            Total
                                        </TableHead>
                                        <TableHead>Dibuat Oleh</TableHead>
                                        <TableHead className="text-center">
                                            Aksi
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {props.transactions.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="py-8 text-center"
                                            >
                                                <p className="text-muted-foreground">
                                                    Tidak ada transaksi
                                                </p>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        props.transactions.map(
                                            (transaction, index) => (
                                                <TableRow key={index}>
                                                    <TableCell>
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell className="whitespace-nowrap">
                                                        {formatDate(
                                                            transaction.date,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="font-mono text-sm">
                                                        {
                                                            transaction.transaction_number
                                                        }
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            className={
                                                                transaction.type ===
                                                                'in'
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : 'bg-red-100 text-red-800'
                                                            }
                                                        >
                                                            {transaction.type ===
                                                            'in'
                                                                ? 'Barang Masuk'
                                                                : 'Barang Keluar'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {transaction.party}
                                                    </TableCell>
                                                    <TableCell className="text-right font-medium">
                                                        {formatCurrency(
                                                            transaction.total_amount,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {transaction.created_by}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Link
                                                            href={`/${transaction.type === 'in' ? 'stock-in' : 'stock-out'}/${transaction.id}`}
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
