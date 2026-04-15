<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use App\Models\Item;
use App\Models\Category;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class StockReportController extends Controller
{
    public function index(Request $request)
    {
        $query = Item::with(['category:id,name', 'unit:id,name,abbreviation'])
            ->when($request->search, function ($q) use ($request) {
                $q->where('code', 'like', '%' . $request->search . '%')
                  ->orWhere('name', 'like', '%' . $request->search . '%');
            })
            ->when($request->category_id, function ($q) use ($request) {
                $q->where('category_id', $request->category_id);
            })
            ->when($request->stock_status, function ($q) use ($request) {
                if ($request->stock_status === 'low') {
                    $q->where('current_stock', '<', 50);
                } elseif ($request->stock_status === 'warning') {
                    $q->where('current_stock', '<=', 10);
                } elseif ($request->stock_status === 'normal') {
                    $q->where('current_stock', '>', 50);
                }
            })
            ->orderBy('name', 'asc')
            ->paginate(15)
            ->withQueryString();

        $categories = Category::active()->get(['id', 'name']);
        
        $summary = [
            'total_items' => Item::count(),
            'total_stock' => Item::sum('current_stock'),
            'total_value' => Item::sum(DB::raw('current_stock * selling_price')),
            'low_stock_items' => Item::where('current_stock', '<', 50)->count(),
            'out_of_stock' => Item::where('current_stock', 0)->count(),
            'active_items' => Item::where('is_active', true)->count(),
        ];

        return Inertia::render('Reports/Stock/Index', [
            'items' => $query,
            'categories' => $categories,
            'summary' => $summary,
            'filters' => $request->only(['search', 'category_id', 'stock_status']),
        ]);
    }

    // METHOD EXPORT CSV (TANPA PACKAGE)
    public function export(Request $request)
    {
        // Ambil data sesuai filter
        $items = Item::with(['category:id,name', 'unit:id,name,abbreviation'])
            ->when($request->search, function ($q) use ($request) {
                $q->where('code', 'like', '%' . $request->search . '%')
                  ->orWhere('name', 'like', '%' . $request->search . '%');
            })
            ->when($request->category_id, function ($q) use ($request) {
                $q->where('category_id', $request->category_id);
            })
            ->when($request->stock_status, function ($q) use ($request) {
                if ($request->stock_status === 'low') {
                    $q->where('current_stock', '<', 50);
                } elseif ($request->stock_status === 'warning') {
                    $q->where('current_stock', '<=', 10);
                } elseif ($request->stock_status === 'normal') {
                    $q->where('current_stock', '>', 50);
                }
            })
            ->orderBy('name', 'asc')
            ->get();

        // Nama file
        $fileName = 'stock_report_' . date('Y-m-d_His') . '.csv';
        
        // Header CSV
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $fileName . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        // Buat callback untuk menulis CSV
        $callback = function() use ($items) {
            $handle = fopen('php://output', 'w');
            
            // Add BOM for UTF-8 (fix Excel encoding)
            fputs($handle, "\xEF\xBB\xBF");
            
            // Header kolom
            fputcsv($handle, [
                'NO',
                'KODE BARANG',
                'NAMA BARANG',
                'KATEGORI',
                'SATUAN',
                'STOK SAAT INI',
                'STOK MINIMAL',
                'HARGA BELI TERAKHIR',
                'HARGA JUAL',
                'NILAI STOK',
                'STATUS',
                'TANGGAL DIBUAT'
            ]);
            
            // Data rows
            foreach ($items as $index => $item) {
                // Tentukan status
                if ($item->current_stock == 0) {
                    $status = 'HABIS';
                } elseif ($item->current_stock < 50) {
                    $status = 'RENDAH';
                } elseif ($item->current_stock < 100) {
                    $status = 'MENIPIS';
                } else {
                    $status = 'NORMAL';
                }
                
                fputcsv($handle, [
                    $index + 1,
                    $item->code,
                    $item->name,
                    $item->category->name ?? '-',
                    $item->unit->abbreviation ?? '-',
                    $item->current_stock,
                    $item->minimum_stock,
                    $item->last_purchase_price,
                    $item->selling_price,
                    $item->current_stock * $item->selling_price,
                    $status,
                    $item->created_at->format('d/m/Y H:i')
                ]);
            }
            
            fclose($handle);
        };
        
        return response()->stream($callback, 200, $headers);
    }

    public function print(Request $request)
    {
        $items = Item::with(['category:id,name', 'unit:id,name,abbreviation'])
            ->when($request->search, function ($q) use ($request) {
                $q->where('code', 'like', '%' . $request->search . '%')
                  ->orWhere('name', 'like', '%' . $request->search . '%');
            })
            ->when($request->category_id, function ($q) use ($request) {
                $q->where('category_id', $request->category_id);
            })
            ->when($request->stock_status, function ($q) use ($request) {
                if ($request->stock_status === 'low') {
                    $q->where('current_stock', '<', 50);
                } elseif ($request->stock_status === 'warning') {
                    $q->where('current_stock', '<=', 10);
                } elseif ($request->stock_status === 'normal') {
                    $q->where('current_stock', '>', 50);
                }
            })
            ->orderBy('name', 'asc')
            ->get();

        $summary = [
            'total_items' => Item::count(),
            'total_stock' => Item::sum('current_stock'),
            'total_value' => Item::sum(DB::raw('current_stock * selling_price')),
            'low_stock_items' => Item::where('current_stock', '<', 50)->count(),
            'out_of_stock' => Item::where('current_stock', 0)->count(),
            'active_items' => Item::where('is_active', true)->count(),
        ];

        $user = Auth::user();

        return Inertia::render('Reports/Stock/Print', [
            'items' => $items,
            'summary' => $summary,
            'filters' => $request->only(['search', 'category_id', 'stock_status']),
            'user' => $user,
        ]);
    }
}