<?php

namespace Database\Seeders;


// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Database\Seeders\UserSeeder;
use Database\Seeders\CategorySeeder;
use Database\Seeders\UnitSeeder;
use Database\Seeders\SupplierSeeder;
use Database\Seeders\CustomerSeeder;
use Database\Seeders\ItemSeeder;
use Database\Seeders\StockInSeeder;
use Database\Seeders\StockOutSeeder;
use Database\Seeders\StockMovementSeeder;
use Database\Seeders\StockOpnameSeeder;
use Database\Seeders\AuditLogSeeder;
use Database\Seeders\NotificationSeeder;

class DatabaseSeeder extends Seeder
{
    
    public function run(): void
    {
       $this->call([
        // Master Data
        UserSeeder::class,
        CategorySeeder::class,
        UnitSeeder::class,
        SupplierSeeder::class,
        CustomerSeeder::class,
        ItemSeeder::class,

         // Transactions
         StockInSeeder::class,
         StockOutSeeder::class,
         StockMovementSeeder::class,

         // Stock Management
         StockOpnameSeeder::class,
            
         // System
         AuditLogSeeder::class,
         NotificationSeeder::class,
       ]);

       $this->command->info('====================================');
       $this->command->info('✓ Database seeding completed!');
       $this->command->info('====================================');
       $this->command->info('');
       $this->command->info('Default Login Credentials:');
       $this->command->info('------------------------------------');
       $this->command->info('Admin: admin@inventory.test / admin123');
       $this->command->info('Staff 1: staff1@inventory.test / staff123');
       $this->command->info('Staff 2: staff2@inventory.test / staff123');
       $this->command->info('Manager: manager@inventory.test / manager123');
       $this->command->info('====================================');
    }

    private function truncateAllTables(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS = 0');

        $tables = DB::select('SELECT table_name FROM information_schema.tables WHERE table_schema = ?', [DB::getDatabaseName()]);
        
        foreach ($tables as $table) {
            $tableName = $table->table_name;
            if ($tableName !== 'migrations' && Schema::hasTable($tableName)) {
                DB::table($tableName)->truncate();
            }
        }

        DB::statement('SET FOREIGN_KEY_CHECKS = 1');
    }
}
