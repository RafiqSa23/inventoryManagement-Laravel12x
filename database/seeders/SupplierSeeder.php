<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Supplier;
use App\Models\User;

class SupplierSeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        $suppliers = [
            [
                'code' => 'SUP-000001',
                'company_name' => 'PT. Elektronik Mandiri',
                'contact_name' => 'Budi Santoso',
                'email' => 'budi@elektronikmandiri.com',
                'phone' => '081234567890',
                'address' => 'Jl. Industri No. 123, Jakarta Pusat, DKI Jakarta 10350',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000002',
                'company_name' => 'CV. Furniture Jaya Abadi',
                'contact_name' => 'Siti Rahayu',
                'email' => 'siti@furniturejaya.com',
                'phone' => '082345678901',
                'address' => 'Jl. Kayu Manis No. 45, Bandung, Jawa Barat 40123',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000003',
                'company_name' => 'Toko ATK Sentosa',
                'contact_name' => 'Ahmad Fauzi',
                'email' => 'ahmad@atksentosa.com',
                'phone' => '083456789012',
                'address' => 'Jl. Pendidikan No. 78, Surabaya, Jawa Timur 60123',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000004',
                'company_name' => 'PT. Konsumsi Sehat Bersama',
                'contact_name' => 'Dewi Lestari',
                'email' => 'dewi@konsumsisehat.com',
                'phone' => '084567890123',
                'address' => 'Jl. Pangan No. 56, Yogyakarta 55231',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000005',
                'company_name' => 'CV. Clean & Fresh Indonesia',
                'contact_name' => 'Rudi Hermawan',
                'email' => 'rudi@cleanfresh.com',
                'phone' => '085678901234',
                'address' => 'Jl. Bersih No. 89, Medan, Sumatera Utara 20152',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000006',
                'company_name' => 'PT. Teknologi Komputer Indonesia',
                'contact_name' => 'Andi Wijaya',
                'email' => 'andi@teknokomputer.com',
                'phone' => '081345678901',
                'address' => 'Jl. Teknologi No. 100, Jakarta Selatan 12430',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000007',
                'company_name' => 'CV. Alat Tulis Mandiri',
                'contact_name' => 'Lina Marlina',
                'email' => 'lina@atkmadiri.com',
                'phone' => '082456789012',
                'address' => 'Jl. Kantor No. 23, Semarang, Jawa Tengah 50132',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'SUP-000008',
                'company_name' => 'PT. Minuman Segar Indonesia',
                'contact_name' => 'Bambang Sutrisno',
                'email' => 'bambang@minumansegar.com',
                'phone' => '083567890123',
                'address' => 'Jl. Minuman No. 67, Bandung, Jawa Barat 40234',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
        ];

        foreach ($suppliers as $supplier) {
            Supplier::create($supplier);
        }

        $this->command->info('✓ Suppliers created: ' . count($suppliers));
    }
}
