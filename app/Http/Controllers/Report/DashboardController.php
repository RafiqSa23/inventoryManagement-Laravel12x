<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use App\Models\Item;
use App\Models\StockIn;
use App\Models\StockOut;
use App\Models\User;
use App\Models\Category;
use App\Models\Supplier;
use App\Models\Customer;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        // Get statistics
        $stats = [
            'total_items' => Item::count(),
            'total_stock' => Item::sum('current_stock'),
            'total_value' => Item::sum(DB::raw('current_stock * selling_price')),
            'total_categories' => Category::count(),
            'total_suppliers' => Supplier::count(),
            'total_customers' => Customer::count(),
            'total_users' => User::count(),
            'low_stock_items' => Item::where('current_stock', '<', 50)->count(),
            'out_of_stock' => Item::where('current_stock', 0)->count(),
            'active_items' => Item::where('is_active', true)->count(),
        ];

        // Get recent transactions
        $recentStockIns = StockIn::with(['supplier:id,company_name', 'createdBy:id,name'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'transaction_number' => $item->transaction_number,
                    'date' => $item->transaction_date,
                    'party' => $item->supplier->company_name ?? '-',
                    'total' => $item->total_amount,
                    'status' => $item->status,
                    'type' => 'in',
                ];
            });

        $recentStockOuts = StockOut::with(['customer:id,name', 'createdBy:id,name'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'transaction_number' => $item->transaction_number,
                    'date' => $item->transaction_date,
                    'party' => $item->customer->name ?? '-',
                    'total' => $item->total_amount,
                    'status' => $item->status,
                    'type' => 'out',
                ];
            });

        $recentTransactions = $recentStockIns->concat($recentStockOuts)
            ->sortByDesc('date')
            ->take(10)
            ->values();

        // Get chart data (last 7 days)
        $chartData = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $dateStr = $date->format('Y-m-d');
            
            $stockInTotal = StockIn::whereDate('transaction_date', $dateStr)
                ->where('status', 'completed')
                ->sum('total_amount');
                
            $stockOutTotal = StockOut::whereDate('transaction_date', $dateStr)
                ->where('status', 'completed')
                ->sum('total_amount');
            
            $chartData[] = [
                'date' => $date->format('d M'),
                'stock_in' => $stockInTotal,
                'stock_out' => $stockOutTotal,
            ];
        }

        // Get top items
        $topItems = Item::orderBy('current_stock', 'desc')
            ->limit(5)
            ->get(['id', 'code', 'name', 'current_stock', 'selling_price']);

        // Get recent notifications
        $recentNotifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'title' => $notification->title,
                    'message' => $notification->message,
                    'type' => $notification->type,
                    'is_read' => $notification->is_read,
                    'created_at' => $notification->created_at->diffForHumans(),
                ];
            });

        $unreadCount = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Dashboard/Index', [
            'stats' => $stats,
            'recentTransactions' => $recentTransactions,
            'chartData' => $chartData,
            'topItems' => $topItems,
            'recentNotifications' => $recentNotifications,
            'unreadCount' => $unreadCount,
        ]);
    }

    public function chartData(Request $request)
    {
        $period = $request->period ?? 'week'; // week, month, year
        
        if ($period === 'week') {
            $days = 7;
            $format = 'd M';
            $groupBy = 'day';
        } elseif ($period === 'month') {
            $days = 30;
            $format = 'd M';
            $groupBy = 'day';
        } else {
            $days = 12;
            $format = 'M Y';
            $groupBy = 'month';
        }

        $data = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $dateStr = $date->format('Y-m-d');
            
            $stockInTotal = StockIn::whereDate('transaction_date', $dateStr)
                ->where('status', 'completed')
                ->sum('total_amount');
                
            $stockOutTotal = StockOut::whereDate('transaction_date', $dateStr)
                ->where('status', 'completed')
                ->sum('total_amount');
            
            $data[] = [
                'date' => $date->format($format),
                'stock_in' => $stockInTotal,
                'stock_out' => $stockOutTotal,
            ];
        }

        return response()->json($data);
    }
}