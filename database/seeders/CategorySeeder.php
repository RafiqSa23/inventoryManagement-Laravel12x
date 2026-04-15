<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\User;

class CategorySeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        $categories = [
            [
                'name' => 'Elektronik',
                'description' => 'Barang elektronik dan gadget seperti laptop, printer, monitor, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Furniture',
                'description' => 'Perabotan kantor dan rumah seperti meja, kursi, lemari, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'ATK',
                'description' => 'Alat Tulis Kantor seperti pulpen, kertas, staples, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Konsumsi',
                'description' => 'Barang konsumsi seperti kopi, air mineral, snack, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Peralatan Kebersihan',
                'description' => 'Alat dan bahan pembersih seperti sapu, pel, cairan pembersih, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Peralatan Kantor',
                'description' => 'Peralatan pendukung kantor seperti stapler, gunting, penggaris, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Perlengkapan IT',
                'description' => 'Perlengkapan IT seperti kabel, router, switch, dll',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Bahan Baku',
                'description' => 'Bahan baku untuk produksi',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }

        $this->command->info('✓ Categories created: ' . count($categories));
    }
}
