<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Notification;
use App\Models\User;

class NotificationSeeder extends Seeder
{
   
    public function run(): void
    {
        $users = User::all();

        // Create notifications for each user
        foreach ($users as $user) {
            // Low stock notification
            Notification::create([
                'user_id' => $user->id,
                'type' => 'low_stock',
                'title' => 'Stok Barang Menipis',
                'message' => 'Beberapa barang memiliki stok di bawah batas minimum. Silakan cek dashboard.',
                'data' => json_encode(['count' => rand(3, 10)]),
                'is_read' => false,
                'created_at' => now()->subHours(rand(1, 48)),
            ]);

            // Transaction completed notification
            if ($user->role !== 'manager') {
                Notification::create([
                    'user_id' => $user->id,
                    'type' => 'transaction_completed',
                    'title' => 'Transaksi Berhasil',
                    'message' => 'Transaksi barang masuk #' . rand(1000, 9999) . ' telah berhasil diproses.',
                    'data' => json_encode(['transaction_number' => 'IN-' . now()->format('Ymd') . '-' . str_pad(rand(1, 999), 5, '0', STR_PAD_LEFT)]),
                    'is_read' => rand(0, 1) == 1,
                    'created_at' => now()->subHours(rand(1, 24)),
                ]);
            }
        }

        $this->command->info('✓ Notifications created: ' . ($users->count() * 2));
    }
}
