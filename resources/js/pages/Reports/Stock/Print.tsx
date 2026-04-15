import React from 'react';

interface Category {
    id: number;
    name: string;
}

interface Unit {
    id: number;
    name: string;
    abbreviation: string;
}

interface Item {
    id: number;
    code: string;
    name: string;
    category_id: number;
    unit_id: number;
    current_stock: number;
    minimum_stock: number;
    selling_price: number;
    last_purchase_price: number;
    is_active: boolean;
    category?: Category;
    unit?: Unit;
}

interface StockSummary {
    total_items: number;
    total_stock: number;
    total_value: number;
    low_stock_items: number;
    out_of_stock: number;
    active_items: number;
}

interface PrintProps {
    items: Item[];
    summary: StockSummary;
    filters: {
        search?: string;
        category_id?: string;
        stock_status?: string;
    };
    user?: {
        name: string;
    };
}

export default function StockReportPrint({
    items,
    summary,
    filters,
    user,
}: PrintProps) {
    const getRowNumber = (index: number) => index + 1;

    const getStockStatus = (currentStock: number) => {
        if (currentStock === 0) return { label: 'Habis', class: 'badge-out' };
        if (currentStock < 50) return { label: 'Rendah', class: 'badge-low' };
        if (currentStock < 100)
            return { label: 'Menipis', class: 'badge-warning' };
        return { label: 'Normal', class: 'badge-normal' };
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

    const getFilterText = () => {
        const filtersText = [];
        if (filters.search) filtersText.push(`Search: ${filters.search}`);
        if (filters.category_id)
            filtersText.push(`Category: ${filters.category_id}`);
        if (filters.stock_status) {
            const statusMap: Record<string, string> = {
                low: 'Low Stock (< 50)',
                warning: 'Warning (≤ 10)',
                normal: 'Normal (> 50)',
            };
            filtersText.push(
                `Stock Status: ${statusMap[filters.stock_status] || filters.stock_status}`,
            );
        }
        return filtersText.length > 0 ? filtersText.join(' | ') : 'All Data';
    };

    return (
        <html>
            <head>
                <title>
                    Stock Report - {new Date().toLocaleDateString('id-ID')}
                </title>
                <meta charSet="UTF-8" />
                <style>
                    {`
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        body {
                            font-family: 'Segoe UI', Arial, sans-serif;
                            margin: 20px;
                            color: #333;
                            background: white;
                        }
                        .print-container {
                            max-width: 1200px;
                            margin: 0 auto;
                        }
                        .print-header {
                            text-align: center;
                            margin-bottom: 30px;
                            border-bottom: 3px solid #2C3E50;
                            padding-bottom: 20px;
                        }
                        .print-header h1 {
                            font-size: 28px;
                            color: #2C3E50;
                            margin-bottom: 8px;
                            letter-spacing: 1px;
                        }
                        .print-header .subtitle {
                            color: #666;
                            font-size: 14px;
                            margin-bottom: 5px;
                        }
                        .print-header .date-info {
                            color: #888;
                            font-size: 12px;
                            margin-top: 5px;
                        }
                        .filter-info {
                            background: #f0f0f0;
                            padding: 8px 15px;
                            border-radius: 5px;
                            margin-bottom: 20px;
                            font-size: 12px;
                            color: #555;
                            text-align: center;
                        }
                        .print-summary {
                            display: flex;
                            gap: 12px;
                            margin-bottom: 30px;
                            flex-wrap: wrap;
                            justify-content: space-between;
                        }
                        .print-summary-card {
                            flex: 1;
                            min-width: 140px;
                            border: 1px solid #e0e0e0;
                            border-radius: 10px;
                            padding: 12px 15px;
                            background: #fafafa;
                            text-align: center;
                            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                        }
                        .print-summary-card h4 {
                            font-size: 11px;
                            color: #888;
                            margin-bottom: 8px;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                        }
                        .print-summary-card p {
                            font-size: 20px;
                            font-weight: bold;
                            color: #2C3E50;
                        }
                        .print-summary-card.total-value p {
                            color: #27ae60;
                        }
                        .print-summary-card.low-stock p {
                            color: #e67e22;
                        }
                        .print-summary-card.out-stock p {
                            color: #e74c3c;
                        }
                        .print-table {
                            width: 100%;
                            border-collapse: collapse;
                            margin-top: 20px;
                            font-size: 11px;
                        }
                        .print-table th {
                            background-color: #2C3E50;
                            color: white;
                            padding: 10px 8px;
                            text-align: left;
                            font-weight: 600;
                            border: 1px solid #2C3E50;
                        }
                        .print-table td {
                            border: 1px solid #ddd;
                            padding: 8px;
                            vertical-align: top;
                        }
                        .print-table tr:nth-child(even) {
                            background-color: #f9f9f9;
                        }
                        .print-table .text-right {
                            text-align: right;
                        }
                        .print-table .text-center {
                            text-align: center;
                        }
                        .print-footer {
                            margin-top: 30px;
                            text-align: center;
                            font-size: 10px;
                            color: #999;
                            border-top: 1px solid #ddd;
                            padding-top: 15px;
                        }
                        .badge-normal {
                            color: #27ae60;
                            font-weight: bold;
                        }
                        .badge-low {
                            color: #e67e22;
                            font-weight: bold;
                        }
                        .badge-out {
                            color: #e74c3c;
                            font-weight: bold;
                        }
                        .badge-warning {
                            color: #f39c12;
                            font-weight: bold;
                        }
                        @media print {
                            body {
                                margin: 0;
                                padding: 15px;
                            }
                            .no-print {
                                display: none;
                            }
                        }
                    `}
                </style>
            </head>
            <body>
                <div className="print-container">
                    {/* Header */}
                    <div className="print-header">
                        <h1>LAPORAN STOK BARANG</h1>
                        <div className="subtitle">
                            Inventory Management System
                        </div>
                        <div className="date-info">
                            Tanggal:{' '}
                            {new Date().toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                            {' | '}
                            Waktu: {new Date().toLocaleTimeString('id-ID')}
                        </div>
                    </div>

                    {/* Filter Info */}
                    <div className="filter-info">
                        <strong>Filter:</strong> {getFilterText()}
                    </div>

                    {/* Summary Cards */}
                    <div className="print-summary">
                        <div className="print-summary-card">
                            <h4>Total Items</h4>
                            <p>{formatNumber(summary.total_items || 0)}</p>
                        </div>
                        <div className="print-summary-card">
                            <h4>Total Stock</h4>
                            <p>{formatNumber(summary.total_stock || 0)}</p>
                        </div>
                        <div className="print-summary-card total-value">
                            <h4>Total Value</h4>
                            <p>{formatCurrency(summary.total_value || 0)}</p>
                        </div>
                        <div className="print-summary-card low-stock">
                            <h4>Low Stock</h4>
                            <p>{formatNumber(summary.low_stock_items || 0)}</p>
                        </div>
                        <div className="print-summary-card out-stock">
                            <h4>Out of Stock</h4>
                            <p>{formatNumber(summary.out_of_stock || 0)}</p>
                        </div>
                        <div className="print-summary-card">
                            <h4>Active Items</h4>
                            <p>{formatNumber(summary.active_items || 0)}</p>
                        </div>
                    </div>

                    {/* Table */}
                    <table className="print-table">
                        <thead>
                            <tr>
                                <th className="text-center" width="40">
                                    No
                                </th>
                                <th width="100">Kode</th>
                                <th width="200">Nama Barang</th>
                                <th width="120">Kategori</th>
                                <th width="60">Satuan</th>
                                <th className="text-right" width="70">
                                    Stok
                                </th>
                                <th className="text-right" width="70">
                                    Min Stok
                                </th>
                                <th className="text-right" width="100">
                                    Harga Jual
                                </th>
                                <th className="text-right" width="120">
                                    Nilai Stok
                                </th>
                                <th width="80">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={10}
                                        style={{
                                            textAlign: 'center',
                                            padding: '40px',
                                        }}
                                    >
                                        Tidak ada data ditemukan
                                    </td>
                                </tr>
                            ) : (
                                items.map((item, index) => {
                                    const stockStatus = getStockStatus(
                                        item.current_stock,
                                    );
                                    const stockValue =
                                        item.current_stock * item.selling_price;

                                    return (
                                        <tr key={item.id}>
                                            <td className="text-center">
                                                {getRowNumber(index)}
                                            </td>
                                            <td>{item.code}</td>
                                            <td>{item.name}</td>
                                            <td>
                                                {item.category?.name || '-'}
                                            </td>
                                            <td>
                                                {item.unit?.abbreviation || '-'}
                                            </td>
                                            <td className="text-right">
                                                {formatNumber(
                                                    item.current_stock,
                                                )}
                                            </td>
                                            <td className="text-right">
                                                {formatNumber(
                                                    item.minimum_stock,
                                                )}
                                            </td>
                                            <td className="text-right">
                                                {formatCurrency(
                                                    item.selling_price,
                                                )}
                                            </td>
                                            <td className="text-right">
                                                {formatCurrency(stockValue)}
                                            </td>
                                            <td className={stockStatus.class}>
                                                {stockStatus.label}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>

                    {/* Footer */}
                    <div className="print-footer">
                        <div>Dicetak oleh: {user?.name || 'Administrator'}</div>
                        <div>
                            &copy; {new Date().getFullYear()} Inventory
                            Management System
                        </div>
                        <div style={{ marginTop: '5px', fontSize: '9px' }}>
                            Laporan ini digenerate secara otomatis oleh sistem
                        </div>
                    </div>
                </div>
            </body>
        </html>
    );
}
