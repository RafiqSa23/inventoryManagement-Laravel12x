<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Item;
use App\Models\Category;
use App\Models\Unit;
use App\Models\User;

class ItemSeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        // Get categories
        $electronicsCat = Category::where('name', 'Elektronik')->first();
        $furnitureCat = Category::where('name', 'Furniture')->first();
        $atkCat = Category::where('name', 'ATK')->first();
        $consumptionCat = Category::where('name', 'Konsumsi')->first();
        $cleaningCat = Category::where('name', 'Peralatan Kebersihan')->first();
        $officeCat = Category::where('name', 'Peralatan Kantor')->first();
        $itCat = Category::where('name', 'Perlengkapan IT')->first();

        // Get units
        $pcsUnit = Unit::where('abbreviation', 'pcs')->first();
        $boxUnit = Unit::where('abbreviation', 'box')->first();
        $kgUnit = Unit::where('abbreviation', 'kg')->first();
        $lUnit = Unit::where('abbreviation', 'l')->first();
        $setUnit = Unit::where('abbreviation', 'set')->first();
        $rollUnit = Unit::where('abbreviation', 'roll')->first();
        $rimUnit = Unit::where('abbreviation', 'rim')->first();
        $dusUnit = Unit::where('abbreviation', 'dus')->first();

        $items = [
            // Electronics (10 items)
            [
                'code' => 'BRG-000001',
                'name' => 'Laptop Dell Inspiron 15',
                'category_id' => $electronicsCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Laptop Dell Inspiron 15 3000 Series, Intel Core i5, 8GB RAM, 256GB SSD',
                'minimum_stock' => 5,
                'current_stock' => 15,
                'last_purchase_price' => 8500000,
                'selling_price' => 9500000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000002',
                'name' => 'Printer HP LaserJet Pro',
                'category_id' => $electronicsCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Printer Laser Monochrome, A4, 20ppm',
                'minimum_stock' => 3,
                'current_stock' => 8,
                'last_purchase_price' => 2500000,
                'selling_price' => 2800000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000003',
                'name' => 'Monitor LG 24 inch',
                'category_id' => $electronicsCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Monitor LED 24 inch Full HD IPS',
                'minimum_stock' => 5,
                'current_stock' => 12,
                'last_purchase_price' => 1800000,
                'selling_price' => 2100000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000004',
                'name' => 'Mouse Wireless Logitech',
                'category_id' => $electronicsCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Mouse Wireless Logitech M185',
                'minimum_stock' => 10,
                'current_stock' => 25,
                'last_purchase_price' => 85000,
                'selling_price' => 95000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000005',
                'name' => 'Keyboard Mechanical',
                'category_id' => $electronicsCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Keyboard Mechanical RGB, Blue Switch',
                'minimum_stock' => 8,
                'current_stock' => 18,
                'last_purchase_price' => 650000,
                'selling_price' => 750000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],

            // Furniture (8 items)
            [
                'code' => 'BRG-000006',
                'name' => 'Meja Kerja Kayu Jati',
                'category_id' => $furnitureCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Meja kerja dari kayu jati ukuran 120x60x75 cm',
                'minimum_stock' => 2,
                'current_stock' => 6,
                'last_purchase_price' => 1200000,
                'selling_price' => 1500000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000007',
                'name' => 'Kursi Ergonomis Kantor',
                'category_id' => $furnitureCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Kursi kantor ergonomis dengan sandaran punggung',
                'minimum_stock' => 4,
                'current_stock' => 10,
                'last_purchase_price' => 800000,
                'selling_price' => 950000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000008',
                'name' => 'Lemari Arsip Besi',
                'category_id' => $furnitureCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Lemari arsip besi 4 pintu',
                'minimum_stock' => 2,
                'current_stock' => 5,
                'last_purchase_price' => 1500000,
                'selling_price' => 1800000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],

            // ATK (10 items)
            [
                'code' => 'BRG-000009',
                'name' => 'Pulpen Pilot G2',
                'category_id' => $atkCat->id,
                'unit_id' => $boxUnit->id,
                'description' => 'Pulpen gel warna hitam, isi 12 pcs',
                'minimum_stock' => 10,
                'current_stock' => 25,
                'last_purchase_price' => 45000,
                'selling_price' => 55000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000010',
                'name' => 'Kertas HVS A4 70gsm',
                'category_id' => $atkCat->id,
                'unit_id' => $rimUnit->id,
                'description' => 'Kertas HVS A4, 1 rim = 500 lembar',
                'minimum_stock' => 15,
                'current_stock' => 30,
                'last_purchase_price' => 35000,
                'selling_price' => 42000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000011',
                'name' => 'Staples Kecil',
                'category_id' => $atkCat->id,
                'unit_id' => $boxUnit->id,
                'description' => 'Staples ukuran kecil isi 1000',
                'minimum_stock' => 8,
                'current_stock' => 20,
                'last_purchase_price' => 28000,
                'selling_price' => 35000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000012',
                'name' => 'Penghapus Karet',
                'category_id' => $atkCat->id,
                'unit_id' => $boxUnit->id,
                'description' => 'Penghapus karet putih isi 24 pcs',
                'minimum_stock' => 12,
                'current_stock' => 28,
                'last_purchase_price' => 18000,
                'selling_price' => 22000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000013',
                'name' => 'Pensil 2B',
                'category_id' => $atkCat->id,
                'unit_id' => $dusUnit->id,
                'description' => 'Pensil 2B isi 12 lusin',
                'minimum_stock' => 8,
                'current_stock' => 18,
                'last_purchase_price' => 25000,
                'selling_price' => 30000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],

            // Consumption (8 items)
            [
                'code' => 'BRG-000014',
                'name' => 'Kopi Sachet',
                'category_id' => $consumptionCat->id,
                'unit_id' => $boxUnit->id,
                'description' => 'Kopi instan sachet, isi 50 pcs',
                'minimum_stock' => 5,
                'current_stock' => 15,
                'last_purchase_price' => 65000,
                'selling_price' => 75000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000015',
                'name' => 'Air Mineral 600ml',
                'category_id' => $consumptionCat->id,
                'unit_id' => $dusUnit->id,
                'description' => 'Air mineral kemasan 600ml, isi 24 botol',
                'minimum_stock' => 8,
                'current_stock' => 20,
                'last_purchase_price' => 18000,
                'selling_price' => 22000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000016',
                'name' => 'Snack Wafer',
                'category_id' => $consumptionCat->id,
                'unit_id' => $boxUnit->id,
                'description' => 'Snack wafer coklat isi 48 pcs',
                'minimum_stock' => 6,
                'current_stock' => 16,
                'last_purchase_price' => 42000,
                'selling_price' => 50000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],

            // Cleaning Equipment (5 items)
            [
                'code' => 'BRG-000017',
                'name' => 'Sapu Ijuk',
                'category_id' => $cleaningCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Sapu ijuk berkualitas',
                'minimum_stock' => 3,
                'current_stock' => 8,
                'last_purchase_price' => 25000,
                'selling_price' => 30000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000018',
                'name' => 'Pel Microfiber',
                'category_id' => $cleaningCat->id,
                'unit_id' => $setUnit->id,
                'description' => 'Set pel microfiber lengkap dengan ember',
                'minimum_stock' => 2,
                'current_stock' => 6,
                'last_purchase_price' => 75000,
                'selling_price' => 90000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],

            // Office Equipment (5 items)
            [
                'code' => 'BRG-000019',
                'name' => 'Stapler Besar',
                'category_id' => $officeCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Stapler besar untuk dokumen tebal',
                'minimum_stock' => 4,
                'current_stock' => 10,
                'last_purchase_price' => 45000,
                'selling_price' => 55000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000020',
                'name' => 'Gunting Stainless',
                'category_id' => $officeCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Gunting stainless steel ukuran sedang',
                'minimum_stock' => 5,
                'current_stock' => 12,
                'last_purchase_price' => 35000,
                'selling_price' => 42000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],

            // IT Equipment (5 items)
            [
                'code' => 'BRG-000021',
                'name' => 'Kabel LAN CAT6',
                'category_id' => $itCat->id,
                'unit_id' => $rollUnit->id,
                'description' => 'Kabel LAN CAT6 305 meter',
                'minimum_stock' => 2,
                'current_stock' => 6,
                'last_purchase_price' => 550000,
                'selling_price' => 650000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'BRG-000022',
                'name' => 'Switch 8 Port',
                'category_id' => $itCat->id,
                'unit_id' => $pcsUnit->id,
                'description' => 'Network switch 8 port gigabit',
                'minimum_stock' => 2,
                'current_stock' => 5,
                'last_purchase_price' => 350000,
                'selling_price' => 420000,
                'is_active' => true,
                'created_by' => $admin->id,
            ],
        ];

        foreach ($items as $item) {
            Item::create($item);
        }

        $this->command->info('✓ Items created: ' . count($items));
    }
}
