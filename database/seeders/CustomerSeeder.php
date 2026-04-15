<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;
use App\Models\User;

class CustomerSeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        $customers = [
            [
                'code' => 'CUST-000001',
                'name' => 'PT. Teknologi Indonesia',
                'email' => 'procurement@teknologi.id',
                'phone' => '021-12345678',
                'address' => 'Menara Astra, Jl. Jend. Sudirman Kav. 59, Jakarta Pusat 10220',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000002',
                'name' => 'Hotel Grand Pacific',
                'email' => 'purchasing@grandpacific.com',
                'phone' => '022-23456789',
                'address' => 'Jl. Asia Afrika No. 100, Bandung, Jawa Barat 40111',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000003',
                'name' => 'Sekolah Global Mandiri',
                'email' => 'admin@globalmandiri.sch.id',
                'phone' => '031-34567890',
                'address' => 'Jl. Pendidikan No. 1, Surabaya, Jawa Timur 60234',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000004',
                'name' => 'Rumah Sakit Sehat Selalu',
                'email' => 'logistik@sehatselalu.co.id',
                'phone' => '0274-45678901',
                'address' => 'Jl. Kesehatan No. 50, Yogyakarta 55281',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000005',
                'name' => 'Kantor Pemerintahan Kota',
                'email' => 'umum@kotaku.go.id',
                'phone' => '061-56789012',
                'address' => 'Jl. Pemerintahan No. 1, Medan, Sumatera Utara 20151',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000006',
                'name' => 'PT. Media Informasi',
                'email' => 'logistik@media.co.id',
                'phone' => '021-67890123',
                'address' => 'Gedung Media, Jl. MH. Thamrin No. 10, Jakarta Pusat 10350',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000007',
                'name' => 'Universitas Teknologi Bandung',
                'email' => 'procurement@utb.ac.id',
                'phone' => '022-78901234',
                'address' => 'Jl. Ganesha No. 10, Bandung, Jawa Barat 40132',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
            [
                'code' => 'CUST-000008',
                'name' => 'Toko Retail ABC',
                'email' => 'purchasing@retailabc.com',
                'phone' => '031-89012345',
                'address' => 'Jl. Raya Darmo No. 50, Surabaya, Jawa Timur 60264',
                'is_active' => true,
                'created_by' => $admin->id,
            ],
        ];

        foreach ($customers as $customer) {
            Customer::create($customer);
        }

        $this->command->info('✓ Customers created: ' . count($customers));
    }
}
