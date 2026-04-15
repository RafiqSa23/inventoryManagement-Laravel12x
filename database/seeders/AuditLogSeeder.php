<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\AuditLog;
use App\Models\User;

class AuditLogSeeder extends Seeder
{
    
    public function run(): void
    {
        $users = User::all();
        $actions = ['create', 'update', 'delete', 'login', 'logout'];
        $modules = ['users', 'categories', 'items', 'suppliers', 'customers', 'stock_ins', 'stock_outs'];

        // Create 50 audit logs
        for ($i = 1; $i <= 50; $i++) {
            $user = $users->random();
            $action = $actions[array_rand($actions)];
            $module = $modules[array_rand($modules)];

            AuditLog::create([
                'user_id' => $user->id,
                'action' => $action,
                'module' => $module,
                'record_id' => rand(1, 100),
                'old_values' => $action === 'update' ? json_encode(['name' => 'Old Name']) : null,
                'new_values' => in_array($action, ['create', 'update']) ? json_encode(['name' => 'New Name']) : null,
                'ip_address' => '192.168.1.' . rand(1, 254),
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'created_at' => now()->subDays(rand(1, 30))->subHours(rand(1, 23)),
            ]);
        }

        $this->command->info('✓ Audit Logs created: 50');
    }
}
