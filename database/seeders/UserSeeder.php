<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    
    public function run(): void
    {
       // Create Super Admin
       User::create([
        'name' => 'Super Administrator',
        'email' => 'admin@inventory.test',
        'password' => Hash::make('admin123'),
        'role' => 'admin',
        'is_active' => true,
    ]);

    // Create Staff Users
    User::create([
        'name' => 'Staff Gudang 1',
        'email' => 'staff1@inventory.test',
        'password' => Hash::make('staff123'),
        'role' => 'staff',
        'is_active' => true,
    ]);

    User::create([
        'name' => 'Staff Gudang 2',
        'email' => 'staff2@inventory.test',
        'password' => Hash::make('staff123'),
        'role' => 'staff',
        'is_active' => true,
    ]);

    User::create([
        'name' => 'Staff Gudang 3',
        'email' => 'staff3@inventory.test',
        'password' => Hash::make('staff123'),
        'role' => 'staff',
        'is_active' => true,
    ]);

    // Create Manager Users
    User::create([
        'name' => 'Manager Inventory',
        'email' => 'manager@inventory.test',
        'password' => Hash::make('manager123'),
        'role' => 'manager',
        'is_active' => true,
    ]);

    User::create([
        'name' => 'Manager Operasional',
        'email' => 'manager2@inventory.test',
        'password' => Hash::make('manager123'),
        'role' => 'manager',
        'is_active' => true,
    ]);

    $this->command->info('✓ Users created: 6 (1 admin, 3 staff, 2 manager)');
    }
}
