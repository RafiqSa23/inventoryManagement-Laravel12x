<?php

namespace App\Http\Controllers\System;

use App\Models\Item;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
        public function index(Request $request)
    {
        $user = Auth::user();

        $query = Notification::where('user_id', $user->id)
            ->when($request->type, function ($q) use ($request) {
                $q->where('type', $request->type);
            })
            ->when($request->status, function ($q) use ($request) {
                if ($request->status === 'read') {
                    $q->where('is_read', true);
                } elseif ($request->status === 'unread') {
                    $q->where('is_read', false);
                }
            })
            ->when($request->search, function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                  ->orWhere('message', 'like', '%' . $request->search . '%');
            })
            ->orderBy('is_read', 'asc') // Unread first
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        // Get unread count
        $unreadCount = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        // Get notification types
        $types = Notification::where('user_id', $user->id)
            ->select('type')
            ->distinct()
            ->pluck('type');

        return Inertia::render('System/Notifications/Index', [
            'notifications' => $query,
            'unreadCount' => $unreadCount,
            'types' => $types,
            'filters' => $request->only(['type', 'status', 'search']),
        ]);
    }

    /**
     * Mark a notification as read.
     */
    public function update(Notification $notification)
    {
        $user = Auth::user();

        // Only allow user to update their own notification
        abort_unless($notification->user_id === $user->id, 403);

        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return redirect()->back()
            ->with('success', 'Notifikasi ditandai sebagai sudah dibaca');
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllRead(Request $request)
    {
        $user = Auth::user();

        Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return redirect()->back()
            ->with('success', 'Semua notifikasi ditandai sebagai sudah dibaca');
    }

    /**
     * Remove the specified notification.
     */
    public function destroy(Notification $notification)
    {
        $user = Auth::user();

        // Only allow user to delete their own notification
        abort_unless($notification->user_id === $user->id, 403);

        $notification->delete();

        return redirect()->back()
            ->with('success', 'Notifikasi berhasil dihapus');
    }

    /**
     * Get unread notifications count for current user.
     */
    public function unreadCount()
    {
        $user = Auth::user();

        $count = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'count' => $count,
        ]);
    }

    /**
     * Generate low stock notifications.
     */
    public function generateLowStockNotifications()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        abort_unless($user && $user->isAdmin(), 403);

        $lowStockItems = Item::lowStock()->get();

        foreach ($lowStockItems as $item) {
            // Check if notification already exists
            $existing = Notification::where('user_id', $user->id)
                ->where('type', 'low_stock')
                ->where('data->item_id', $item->id)
                ->where('is_read', false)
                ->first();

            if (!$existing) {
                Notification::create([
                    'user_id' => $user->id,
                    'type' => 'low_stock',
                    'title' => 'Stok Barang Menipis: ' . $item->name,
                    'message' => "Stok barang {$item->name} ({$item->code}) sudah di bawah batas minimum. Stok saat ini: {$item->current_stock}, Batas minimum: {$item->minimum_stock}",
                    'data' => [
                        'item_id' => $item->id,
                        'item_code' => $item->code,
                        'item_name' => $item->name,
                        'current_stock' => $item->current_stock,
                        'minimum_stock' => $item->minimum_stock,
                    ],
                    'is_read' => false,
                ]);
            }
        }

        return redirect()->back()
            ->with('success', "Notifikasi stok rendah berhasil dibuat untuk {$lowStockItems->count()} barang");
    }

    /**
     * Clear all notifications for current user.
     */
    public function clearAll()
    {
        $user = Auth::user();

        Notification::where('user_id', $user->id)->delete();

        return redirect()->back()
            ->with('success', 'Semua notifikasi berhasil dihapus');
    }

    /**
     * Get recent notifications for dropdown.
     */
    public function recent()
    {
        $user = Auth::user();

        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('is_read', 'asc')
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get()
            ->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'type' => $notification->type,
                    'title' => $notification->title,
                    'message' => $notification->message,
                    'is_read' => $notification->is_read,
                    'created_at' => $notification->created_at->diffForHumans(),
                    'created_at_formatted' => $notification->created_at->format('d/m/Y H:i'),
                ];
            });

        $unreadCount = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ]);
    }
}
