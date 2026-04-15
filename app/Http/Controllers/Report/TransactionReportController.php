<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use App\Models\StockIn;
use App\Models\StockOut;
use App\Models\Item;
use App\Models\Category;
use App\Models\Supplier;
use App\Models\Customer;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionReportController extends Controller
{
    public function index(Request $request)
    {
        // Get filter values
        $month = $request->month ?? date('m');
        $year = $request->year ?? date('Y');
        $type = $request->type ?? 'all'; // all, stock_in, stock_out

        // Get stock in transactions (include all status for testing, but filter completed for report)
        $stockInQuery = StockIn::with(['supplier:id,company_name', 'createdBy:id,name'])
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month);

        // Jangan filter status dulu untuk debugging
        // ->where('status', 'completed');

        if ($type === 'stock_in') {
            $stockInQuery->where('status', 'completed');
        }

        $stockIns = $stockInQuery->get();

        // Get stock out transactions
        $stockOutQuery = StockOut::with(['customer:id,name', 'createdBy:id,name'])
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month);

        if ($type === 'stock_out') {
            $stockOutQuery->where('status', 'completed');
        }

        $stockOuts = $stockOutQuery->get();

        // Calculate summary - hanya untuk completed transactions
        $completedStockIns = $stockIns->where('status', 'completed');
        $completedStockOuts = $stockOuts->where('status', 'completed');

        $totalStockIn = $completedStockIns->sum('total_amount');
        $totalStockOut = $completedStockOuts->sum('total_amount');
        
        // Hitung quantity dari details
        $totalStockInQty = 0;
        foreach ($completedStockIns as $stockIn) {
            $totalStockInQty += $stockIn->details->sum('quantity');
        }
        
        $totalStockOutQty = 0;
        foreach ($completedStockOuts as $stockOut) {
            $totalStockOutQty += $stockOut->details->sum('quantity');
        }

        // Get daily transactions for chart (hanya completed)
        $daysInMonth = cal_days_in_month(CAL_GREGORIAN, $month, $year);
        $dailyData = [];
        for ($day = 1; $day <= $daysInMonth; $day++) {
            $date = sprintf('%04d-%02d-%02d', $year, $month, $day);
            $dailyData[$day] = [
                'date' => $date,
                'stock_in' => 0,
                'stock_out' => 0,
                'day' => $day
            ];
        }

        foreach ($completedStockIns as $stockIn) {
            $day = (int) date('d', strtotime($stockIn->transaction_date));
            if (isset($dailyData[$day])) {
                $dailyData[$day]['stock_in'] += $stockIn->total_amount;
            }
        }

        foreach ($completedStockOuts as $stockOut) {
            $day = (int) date('d', strtotime($stockOut->transaction_date));
            if (isset($dailyData[$day])) {
                $dailyData[$day]['stock_out'] += $stockOut->total_amount;
            }
        }

        // Get top items (hanya dari completed transactions)
        $topItemsIn = DB::table('stock_in_details')
            ->join('stock_ins', 'stock_in_details.stock_in_id', '=', 'stock_ins.id')
            ->join('items', 'stock_in_details.item_id', '=', 'items.id')
            ->whereYear('stock_ins.transaction_date', $year)
            ->whereMonth('stock_ins.transaction_date', $month)
            ->where('stock_ins.status', 'completed')
            ->select('items.id', 'items.code', 'items.name', DB::raw('SUM(stock_in_details.quantity) as total_quantity'))
            ->groupBy('items.id', 'items.code', 'items.name')
            ->orderBy('total_quantity', 'desc')
            ->limit(10)
            ->get();

        $topItemsOut = DB::table('stock_out_details')
            ->join('stock_outs', 'stock_out_details.stock_out_id', '=', 'stock_outs.id')
            ->join('items', 'stock_out_details.item_id', '=', 'items.id')
            ->whereYear('stock_outs.transaction_date', $year)
            ->whereMonth('stock_outs.transaction_date', $month)
            ->where('stock_outs.status', 'completed')
            ->select('items.id', 'items.code', 'items.name', DB::raw('SUM(stock_out_details.quantity) as total_quantity'))
            ->groupBy('items.id', 'items.code', 'items.name')
            ->orderBy('total_quantity', 'desc')
            ->limit(10)
            ->get();

        // Get categories for filter
        $categories = Category::active()->get(['id', 'name']);
        $suppliers = Supplier::active()->get(['id', 'company_name']);
        $customers = Customer::active()->get(['id', 'name']);

        // Prepare data for Inertia - TAMPILKAN SEMUA TRANSAKSI (termasuk draft)
        $transactions = [];
        
        if ($type === 'all' || $type === 'stock_in') {
            foreach ($stockIns as $stockIn) {
                $transactions[] = [
                    'id' => $stockIn->id,
                    'type' => 'in',
                    'transaction_number' => $stockIn->transaction_number,
                    'date' => $stockIn->transaction_date,
                    'party' => $stockIn->supplier->company_name ?? '-',
                    'total_amount' => $stockIn->total_amount,
                    'status' => $stockIn->status,
                    'created_by' => $stockIn->createdBy->name ?? '-',
                ];
            }
        }

        if ($type === 'all' || $type === 'stock_out') {
            foreach ($stockOuts as $stockOut) {
                $transactions[] = [
                    'id' => $stockOut->id,
                    'type' => 'out',
                    'transaction_number' => $stockOut->transaction_number,
                    'date' => $stockOut->transaction_date,
                    'party' => $stockOut->customer->name ?? '-',
                    'total_amount' => $stockOut->total_amount,
                    'status' => $stockOut->status,
                    'created_by' => $stockOut->createdBy->name ?? '-',
                ];
            }
        }

        // Sort by date
        usort($transactions, function ($a, $b) {
            return strtotime($b['date']) - strtotime($a['date']);
        });

        // Debug - Log untuk cek data
        \Log::info('Transaction Report - Month: ' . $month . ', Year: ' . $year);
        \Log::info('StockIns count: ' . $stockIns->count());
        \Log::info('StockOuts count: ' . $stockOuts->count());
        \Log::info('Completed StockIns: ' . $completedStockIns->count());
        \Log::info('Completed StockOuts: ' . $completedStockOuts->count());

        return Inertia::render('Reports/Transaction/Index', [
            'transactions' => $transactions,
            'summary' => [
                'total_stock_in' => $totalStockIn,
                'total_stock_out' => $totalStockOut,
                'total_stock_in_qty' => $totalStockInQty,
                'total_stock_out_qty' => $totalStockOutQty,
                'difference' => $totalStockIn - $totalStockOut,
                'transaction_count_in' => $completedStockIns->count(),
                'transaction_count_out' => $completedStockOuts->count(),
            ],
            'dailyData' => array_values($dailyData),
            'topItemsIn' => $topItemsIn,
            'topItemsOut' => $topItemsOut,
            'categories' => $categories,
            'suppliers' => $suppliers,
            'customers' => $customers,
            'filters' => [
                'month' => $month,
                'year' => $year,
                'type' => $type,
            ],
            'months' => [
                1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
                5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
                9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember'
            ],
            'years' => range(2024, date('Y')),
        ]);
    }

    public function export(Request $request)
    {
        $month = $request->month ?? date('m');
        $year = $request->year ?? date('Y');
        $type = $request->type ?? 'all';

        $stockIns = StockIn::with(['supplier:id,company_name', 'createdBy:id,name'])
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month)
            ->where('status', 'completed')
            ->get();

        $stockOuts = StockOut::with(['customer:id,name', 'createdBy:id,name'])
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month)
            ->where('status', 'completed')
            ->get();

        $fileName = 'transaction_report_' . $year . '_' . $month . '_' . date('Y-m-d_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $fileName . '"',
        ];

        $callback = function() use ($stockIns, $stockOuts, $type, $month, $year) {
            $handle = fopen('php://output', 'w');
            fputs($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['LAPORAN TRANSAKSI BULANAN', '', '', '', '']);
            fputcsv($handle, ['Periode: ' . date('F Y', strtotime("$year-$month-01")), '', '', '', '']);
            fputcsv($handle, []);

            fputcsv($handle, ['RINGKASAN', '', '', '', '']);
            fputcsv($handle, ['Total Transaksi Masuk', number_format($stockIns->sum('total_amount')), '', '', '']);
            fputcsv($handle, ['Total Transaksi Keluar', number_format($stockOuts->sum('total_amount')), '', '', '']);
            fputcsv($handle, ['Selisih', number_format($stockIns->sum('total_amount') - $stockOuts->sum('total_amount')), '', '', '']);
            fputcsv($handle, []);

            if ($type === 'all' || $type === 'stock_in') {
                fputcsv($handle, ['TRANSAKSI MASUK', '', '', '', '']);
                fputcsv($handle, ['No', 'Tanggal', 'No Transaksi', 'Supplier', 'Total', 'Status', 'Dibuat Oleh']);
                foreach ($stockIns as $index => $stockIn) {
                    fputcsv($handle, [
                        $index + 1,
                        date('d/m/Y', strtotime($stockIn->transaction_date)),
                        $stockIn->transaction_number,
                        $stockIn->supplier->company_name ?? '-',
                        number_format($stockIn->total_amount),
                        ucfirst($stockIn->status),
                        $stockIn->createdBy->name ?? '-'
                    ]);
                }
                fputcsv($handle, []);
            }

            if ($type === 'all' || $type === 'stock_out') {
                fputcsv($handle, ['TRANSAKSI KELUAR', '', '', '', '']);
                fputcsv($handle, ['No', 'Tanggal', 'No Transaksi', 'Customer', 'Total', 'Status', 'Dibuat Oleh']);
                foreach ($stockOuts as $index => $stockOut) {
                    fputcsv($handle, [
                        $index + 1,
                        date('d/m/Y', strtotime($stockOut->transaction_date)),
                        $stockOut->transaction_number,
                        $stockOut->customer->name ?? '-',
                        number_format($stockOut->total_amount),
                        ucfirst($stockOut->status),
                        $stockOut->createdBy->name ?? '-'
                    ]);
                }
            }

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function print(Request $request)
    {
        $month = $request->month ?? date('m');
        $year = $request->year ?? date('Y');
        $type = $request->type ?? 'all';

        $stockIns = StockIn::with(['supplier:id,company_name', 'createdBy:id,name'])
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month)
            ->where('status', 'completed')
            ->get();

        $stockOuts = StockOut::with(['customer:id,name', 'createdBy:id,name'])
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month)
            ->where('status', 'completed')
            ->get();

        $summary = [
            'total_stock_in' => $stockIns->sum('total_amount'),
            'total_stock_out' => $stockOuts->sum('total_amount'),
            'difference' => $stockIns->sum('total_amount') - $stockOuts->sum('total_amount'),
        ];

        return Inertia::render('Reports/Transaction/Print', [
            'stockIns' => $stockIns,
            'stockOuts' => $stockOuts,
            'summary' => $summary,
            'filters' => [
                'month' => $month,
                'year' => $year,
                'type' => $type,
            ],
            'monthName' => date('F', strtotime("$year-$month-01")),
        ]);
    }
}