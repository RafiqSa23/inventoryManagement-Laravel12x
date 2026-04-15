import React from 'react';

interface StockIn {
    id: number;
    transaction_number: string;
    transaction_date: string;
    total_amount: number;
    supplier?: { company_name: string };
    createdBy?: { name: string };
}

interface StockOut {
    id: number;
    transaction_number: string;
    transaction_date: string;
    total_amount: number;
    customer?: { name: string };
    createdBy?: { name: string };
}

interface Props {
    stockIns: StockIn[];
    stockOuts: StockOut[];
    summary: {
        total_stock_in: number;
        total_stock_out: number;
        difference: number;
    };
    filters: {
        month: string;
        year: string;
        type: string;
    };
    monthName: string;
}

export default function TransactionReportPrint({
    stockIns,
    stockOuts,
    summary,
    filters,
    monthName,
}: Props) {
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value || 0);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID');
    };

    return (
        <html>
            <head>
                <title>
                    Transaction Report - {monthName} {filters.year}
                </title>
                <meta charSet="UTF-8" />
                <style>
                    {`
                        body {
                            font-family: Arial, sans-serif;
                            margin: 20px;
                            font-size: 12px;
                        }
                        .header {
                            text-align: center;
                            margin-bottom: 30px;
                            border-bottom: 2px solid #333;
                            padding-bottom: 10px;
                        }
                        .header h1 {
                            margin: 0;
                            font-size: 20px;
                        }
                        .summary {
                            display: flex;
                            gap: 20px;
                            margin-bottom: 30px;
                            flex-wrap: wrap;
                        }
                        .summary-card {
                            border: 1px solid #ddd;
                            padding: 10px;
                            min-width: 150px;
                            background: #f5f5f5;
                        }
                        table {
                            width: 100%;
                            border-collapse: collapse;
                            margin-top: 20px;
                        }
                        th, td {
                            border: 1px solid #ddd;
                            padding: 8px;
                            text-align: left;
                        }
                        th {
                            background-color: #2C3E50;
                            color: white;
                        }
                        .text-right {
                            text-align: right;
                        }
                        .footer {
                            margin-top: 30px;
                            text-align: center;
                            font-size: 10px;
                            color: #666;
                            border-top: 1px solid #ddd;
                            padding-top: 10px;
                        }
                    `}
                </style>
            </head>
            <body>
                <div className="header">
                    <h1>LAPORAN TRANSAKSI BULANAN</h1>
                    <p>
                        Periode: {monthName} {filters.year}
                    </p>
                </div>

                <div className="summary">
                    <div className="summary-card">
                        <strong>Total Barang Masuk</strong>
                        <p>{formatCurrency(summary.total_stock_in)}</p>
                    </div>
                    <div className="summary-card">
                        <strong>Total Barang Keluar</strong>
                        <p>{formatCurrency(summary.total_stock_out)}</p>
                    </div>
                    <div className="summary-card">
                        <strong>Selisih</strong>
                        <p>{formatCurrency(summary.difference)}</p>
                    </div>
                </div>

                {(filters.type === 'all' || filters.type === 'stock_in') &&
                    stockIns.length > 0 && (
                        <>
                            <h3>TRANSAKSI BARANG MASUK</h3>
                            <table>
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Tanggal</th>
                                        <th>No Transaksi</th>
                                        <th>Supplier</th>
                                        <th className="text-right">Total</th>
                                        <th>User</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stockIns.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                {formatDate(
                                                    item.transaction_date,
                                                )}
                                            </td>
                                            <td>{item.transaction_number}</td>
                                            <td>
                                                {item.supplier?.company_name ||
                                                    '-'}
                                            </td>
                                            <td className="text-right">
                                                {formatCurrency(
                                                    item.total_amount,
                                                )}
                                            </td>
                                            <td>
                                                {item.createdBy?.name || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}

                {(filters.type === 'all' || filters.type === 'stock_out') &&
                    stockOuts.length > 0 && (
                        <>
                            <h3>TRANSAKSI BARANG KELUAR</h3>
                            <table>
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Tanggal</th>
                                        <th>No Transaksi</th>
                                        <th>Customer</th>
                                        <th className="text-right">Total</th>
                                        <th>User</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stockOuts.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                {formatDate(
                                                    item.transaction_date,
                                                )}
                                            </td>
                                            <td>{item.transaction_number}</td>
                                            <td>
                                                {item.customer?.name || '-'}
                                            </td>
                                            <td className="text-right">
                                                {formatCurrency(
                                                    item.total_amount,
                                                )}
                                            </td>
                                            <td>
                                                {item.createdBy?.name || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}

                <div className="footer">
                    <p>Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
                </div>
            </body>
        </html>
    );
}
