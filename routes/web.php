<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Report\DashboardController;
use App\Http\Controllers\Report\StockReportController; 
use App\Http\Controllers\UserController;
use App\Http\Controllers\Master\CategoryController;
use App\Http\Controllers\Master\UnitController;
use App\Http\Controllers\Master\ItemController;
use App\Http\Controllers\Master\SupplierController;
use App\Http\Controllers\Master\CustomerController;
use App\Http\Controllers\Transaction\StockInController;
use App\Http\Controllers\Transaction\StockOutController;
use App\Http\Controllers\System\NotificationController;
use App\Http\Controllers\System\AuditLogController;
use App\Http\Controllers\Report\TransactionReportController; 


Route::middleware(['auth', 'verified'])->group(function () {
    
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/chart-data', [DashboardController::class, 'chartData'])->name('dashboard.chart-data');
    
    // User Management (Admin only)
    Route::resource('users', UserController::class);
    
    // Routes tambahan untuk restore dan force-delete
    Route::post('users/{id}/restore', [UserController::class, 'restore'])->name('users.restore');
    Route::delete('users/{id}/force-delete', [UserController::class, 'forceDelete'])->name('users.force-delete');
    
    // Master Data
    Route::resource('categories', CategoryController::class);
    Route::resource('units', UnitController::class);
    Route::resource('items', ItemController::class);
    Route::resource('suppliers', SupplierController::class);
    Route::resource('customers', CustomerController::class);
    
    // Transactions
    Route::resource('stock-in', StockInController::class);
    Route::patch('stock-in/{stockIn}/complete', [StockInController::class, 'complete'])->name('stock-in.complete');
    Route::patch('stock-in/{stockIn}/cancel', [StockInController::class, 'cancel'])->name('stock-in.cancel');
    
    Route::resource('stock-out', StockOutController::class);
    Route::patch('stock-out/{stockOut}/complete', [StockOutController::class, 'complete'])->name('stock-out.complete');
    Route::patch('stock-out/{stockOut}/cancel', [StockOutController::class, 'cancel'])->name('stock-out.cancel');
    
    // Reports
    Route::prefix('reports')->name('reports.')->group(function () {
        Route::get('/stock', [StockReportController::class, 'index'])->name('stock');
        Route::get('/stock/export', [StockReportController::class, 'export'])->name('stock.export');
        Route::get('/stock/print', [StockReportController::class, 'print'])->name('stock.print');

        // Transaction Report
        Route::get('/transaction', [TransactionReportController::class, 'index'])->name('transaction');
        Route::get('/transaction/export', [TransactionReportController::class, 'export'])->name('transaction.export');
        Route::get('/transaction/print', [TransactionReportController::class, 'print'])->name('transaction.print');
    });
    
    // Audit Logs
    Route::get('audit-logs/export', [AuditLogController::class, 'export'])->name('audit-logs.export');
    Route::get('audit-logs/statistics', [AuditLogController::class, 'statistics'])->name('audit-logs.statistics');
    Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
    Route::get('audit-logs/{auditLog}', [AuditLogController::class, 'show'])->name('audit-logs.show');
    
    // Notifications
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('notifications/{notification}', [NotificationController::class, 'update'])->name('notifications.update');
    Route::delete('notifications/{notification}', [NotificationController::class, 'destroy'])->name('notifications.destroy');
    Route::patch('notifications/mark-all-read', [NotificationController::class, 'markAllRead'])->name('notifications.mark-all-read');
    Route::post('notifications/generate-low-stock', [NotificationController::class, 'generateLowStockNotifications'])->name('notifications.generate-low-stock');
    Route::delete('notifications/clear-all', [NotificationController::class, 'clearAll'])->name('notifications.clear-all');
    Route::get('notifications/recent', [NotificationController::class, 'recent'])->name('notifications.recent');
    Route::get('notifications/unread-count', [NotificationController::class, 'unreadCount'])->name('notifications.unread-count');
    
    // Fallback to dashboard
    Route::get('/', function () {
        return redirect()->route('dashboard');
    });
});

Route::get('/', function () {
    return redirect()->route('dashboard');
})->name('home');