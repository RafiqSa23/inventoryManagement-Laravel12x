import { usePage } from '@inertiajs/react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ChartData {
    date: string;
    stock_in: number;
    stock_out: number;
}

// Pindahkan CustomTooltip ke OUTSIDE komponen utama
const CustomTooltip = ({ active, payload, label }: any) => {
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    if (active && payload && payload.length) {
        return (
            <div className="rounded-lg border bg-white p-3 shadow-lg">
                <p className="font-medium">{label}</p>
                <p className="text-sm text-green-600">
                    Barang Masuk: {formatCurrency(payload[0]?.value || 0)}
                </p>
                <p className="text-sm text-red-600">
                    Barang Keluar: {formatCurrency(payload[1]?.value || 0)}
                </p>
            </div>
        );
    }
    return null;
};

export function ChartBarMultiple() {
    const { props } = usePage();
    const chartData = (props.chartData as ChartData[]) || [];

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Grafik Transaksi 7 Hari Terakhir</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{
                                top: 20,
                                right: 30,
                                left: 20,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis
                                tickFormatter={(value) => formatCurrency(value)}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar
                                dataKey="stock_in"
                                name="Barang Masuk"
                                fill="#22c55e"
                                radius={[4, 4, 0, 0]}
                            />
                            <Bar
                                dataKey="stock_out"
                                name="Barang Keluar"
                                fill="#ef4444"
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
