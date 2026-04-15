<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AuditLogController extends Controller
{
    public function index(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        abort_unless($user && $user->canViewReports(), 403);

        $query = AuditLog::with('user:id,name,email')
            ->when($request->search, function ($q) use ($request) {
                $q->where('action', 'like', '%' . $request->search . '%')
                  ->orWhere('module', 'like', '%' . $request->search . '%')
                  ->orWhereHas('user', function ($userQuery) use ($request) {
                      $userQuery->where('name', 'like', '%' . $request->search . '%')
                                ->orWhere('email', 'like', '%' . $request->search . '%');
                  });
            })
            ->when($request->module, function ($q) use ($request) {
                $q->where('module', $request->module);
            })
            ->when($request->action, function ($q) use ($request) {
                $q->where('action', $request->action);
            })
            ->when($request->user_id, function ($q) use ($request) {
                $q->where('user_id', $request->user_id);
            })
            ->when($request->date_from, function ($q) use ($request) {
                $q->whereDate('created_at', '>=', $request->date_from);
            })
            ->when($request->date_to, function ($q) use ($request) {
                $q->whereDate('created_at', '<=', $request->date_to);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        // Get unique modules for filter
        $modules = AuditLog::select('module')
            ->distinct()
            ->orderBy('module')
            ->pluck('module');

        // Get unique actions for filter
        $actions = AuditLog::select('action')
            ->distinct()
            ->orderBy('action')
            ->pluck('action');

        // Get users for filter
        $users = User::active()
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('System/AuditLogs/Index', [
            'auditLogs' => $query,
            'modules' => $modules,
            'actions' => $actions,
            'users' => $users,
            'filters' => $request->only(['search', 'module', 'action', 'user_id', 'date_from', 'date_to']),
        ]);
    }

    /**
     * Display the specified audit log.
     */
    public function show(AuditLog $auditLog)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        abort_unless($user && $user->canViewReports(), 403);

        $auditLog->load('user:id,name,email');

        return Inertia::render('System/AuditLogs/Show', [
            'auditLog' => $auditLog,
        ]);
    }

    /**
     * Export audit logs to CSV/Excel.
     */
    public function export(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        $logs = AuditLog::with('user:id,name,email')
            ->when($request->module, function ($q) use ($request) {
                $q->where('module', $request->module);
            })
            ->when($request->date_from, function ($q) use ($request) {
                $q->whereDate('created_at', '>=', $request->date_from);
            })
            ->when($request->date_to, function ($q) use ($request) {
                $q->whereDate('created_at', '<=', $request->date_to);
            })
            ->orderBy('created_at', 'desc')
            ->get();

        // Generate CSV
        $filename = 'audit-logs-' . now()->format('Y-m-d-His') . '.csv';
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($logs) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'User', 'Action', 'Module', 'Record ID', 'IP Address', 'Date']);

            foreach ($logs as $log) {
                fputcsv($file, [
                    $log->id,
                    $log->user->name ?? 'System',
                    $log->action,
                    $log->module,
                    $log->record_id ?? '-',
                    $log->ip_address ?? '-',
                    $log->created_at->format('d/m/Y H:i:s'),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Get statistics for audit logs.
     */
    public function statistics()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        abort_unless($user && $user->canViewReports(), 403);

        $stats = [
            'total_logs' => AuditLog::count(),
            'today_logs' => AuditLog::whereDate('created_at', today())->count(),
            'this_week_logs' => AuditLog::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'this_month_logs' => AuditLog::whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])->count(),
            'most_active_user' => AuditLog::select('user_id', DB::raw('COUNT(*) as count'))
                ->groupBy('user_id')
                ->orderBy('count', 'desc')
                ->first(),
            'most_active_module' => AuditLog::select('module', DB::raw('COUNT(*) as count'))
                ->groupBy('module')
                ->orderBy('count', 'desc')
                ->first(),
            'most_common_action' => AuditLog::select('action', DB::raw('COUNT(*) as count'))
                ->groupBy('action')
                ->orderBy('count', 'desc')
                ->first(),
        ];

        return response()->json($stats);
    }
}
