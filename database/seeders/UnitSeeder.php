<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Unit;


class UnitSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            ['name' => 'Pieces', 'abbreviation' => 'pcs', 'is_active' => true],
            ['name' => 'Box', 'abbreviation' => 'box', 'is_active' => true],
            ['name' => 'Kilogram', 'abbreviation' => 'kg', 'is_active' => true],
            ['name' => 'Gram', 'abbreviation' => 'g', 'is_active' => true],
            ['name' => 'Liter', 'abbreviation' => 'l', 'is_active' => true],
            ['name' => 'Milliliter', 'abbreviation' => 'ml', 'is_active' => true],
            ['name' => 'Pack', 'abbreviation' => 'pack', 'is_active' => true],
            ['name' => 'Roll', 'abbreviation' => 'roll', 'is_active' => true],
            ['name' => 'Set', 'abbreviation' => 'set', 'is_active' => true],
            ['name' => 'Meter', 'abbreviation' => 'm', 'is_active' => true],
            ['name' => 'Centimeter', 'abbreviation' => 'cm', 'is_active' => true],
            ['name' => 'Dus', 'abbreviation' => 'dus', 'is_active' => true],
            ['name' => 'Rim', 'abbreviation' => 'rim', 'is_active' => true],
            ['name' => 'Lusin', 'abbreviation' => 'lusin', 'is_active' => true],
            ['name' => 'Karung', 'abbreviation' => 'karung', 'is_active' => true],
        ];

        foreach ($units as $unit) {
            Unit::create($unit);
        }

        $this->command->info('✓ Units created: ' . count($units));
    }
}
