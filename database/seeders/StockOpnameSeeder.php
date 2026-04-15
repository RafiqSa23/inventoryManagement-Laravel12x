<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\StockOpname;
use App\Models\StockOpnameDetail;
use App\Models\Item;
use App\Models\User;

class StockOpnameSeeder extends Seeder
{
   
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $items = Item::all();

        // Create 3 stock opname records
        for ($i = 1; $i <= 3; $i++) {
            $opnameDate = now()->subDays($i * 10);
            $opnameNumber = 'SO-' . $opnameDate->format('Ymd') . '-' . str_pad($i, 5, '0', STR_PAD_LEFT);

            $stockOpname = StockOpname::create([
                'opname_number' => $opnameNumber,
                'opname_date' => $opnameDate,
                'status' => 'approved',
                'notes' => "Stock opname bulan " . $opnameDate->format('F Y'),
                'total_adjustment' => 0,
                'created_by' => $admin->id,
                'approved_by' => $admin->id,
                'approved_at' => $opnameDate->addHours(2),
            ]);

            $totalAdjustment = 0;
            $itemCount = rand(5, 10);

            $selectedItems = $items->random($itemCount);

            foreach ($selectedItems as $item) {
                $systemStock = $item->current_stock;
                $physicalStock = $systemStock + rand(-5, 5); // Random difference
                
                // Ensure physical stock is not negative
                $physicalStock = max(0, $physicalStock);
                
                $difference = $physicalStock - $systemStock;
                $totalAdjustment += abs($difference);

                StockOpnameDetail::create([
                    'stock_opname_id' => $stockOpname->id,
                    'item_id' => $item->id,
                    'system_stock' => $systemStock,
                    'physical_stock' => $physicalStock,
                    'notes' => "Perbedaan: " . ($difference > 0 ? '+' : '') . $difference,
                ]);

                // Update item stock if there's a difference
                if ($difference != 0) {
                    $item->update(['current_stock' => $physicalStock]);
                }
            }

            $stockOpname->update(['total_adjustment' => $totalAdjustment]);
        }

        $this->command->info('✓ Stock Opnames created: 3');
    }
}
