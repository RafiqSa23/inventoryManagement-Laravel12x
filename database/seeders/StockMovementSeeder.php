<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\StockMovement;
use App\Models\Item;
use App\Models\User;

class StockMovementSeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $items = Item::all();

        // Create some manual stock adjustments
        for ($i = 1; $i <= 5; $i++) {
            $item = $items->random();
            $quantityBefore = $item->current_stock;
            $quantityChange = rand(-10, 10); // Random adjustment
            
            // Skip if it would make stock negative
            if ($quantityBefore + $quantityChange < 0) continue;

            $quantityAfter = $quantityBefore + $quantityChange;

            StockMovement::create([
                'item_id' => $item->id,
                'transaction_date' => now()->subDays(rand(1, 15)),
                'transaction_type' => $quantityChange > 0 ? 'adjustment_in' : 'adjustment_out',
                'reference_number' => 'ADJ-' . now()->format('Ymd') . '-' . str_pad($i, 4, '0', STR_PAD_LEFT),
                'reference_id' => 0,
                'reference_type' => 'manual_adjustment',
                'quantity_before' => $quantityBefore,
                'quantity_change' => $quantityChange,
                'quantity_after' => $quantityAfter,
                'notes' => "Penyesuaian manual stok #$i",
                'created_by' => $admin->id,
            ]);

            // Update item stock
            $item->update(['current_stock' => $quantityAfter]);
        }

        $this->command->info('✓ Stock Movements created: 5 (manual adjustments)');
    }
}
