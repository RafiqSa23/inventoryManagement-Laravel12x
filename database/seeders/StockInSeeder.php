<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\StockIn;
use App\Models\StockInDetail;
use App\Models\Supplier;
use App\Models\Item;
use App\Models\User;

class StockInSeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $suppliers = Supplier::all();
        $items = Item::all();

        // Create 10 stock in transactions
        for ($i = 1; $i <= 10; $i++) {
            $transactionDate = now()->subDays(rand(1, 30));
            $transactionNumber = 'IN-' . $transactionDate->format('Ymd') . '-' . str_pad($i, 5, '0', STR_PAD_LEFT);
            
            $supplier = $suppliers->random();
            $transactionType = ['purchase', 'return', 'adjustment', 'other'][rand(0, 3)];

            $stockIn = StockIn::create([
                'transaction_number' => $transactionNumber,
                'transaction_date' => $transactionDate,
                'supplier_id' => $supplier->id,
                'transaction_type' => $transactionType,
                'status' => 'completed',
                'notes' => "Pembelian barang batch #$i dari {$supplier->company_name}",
                'total_amount' => 0,
                'created_by' => $admin->id,
                'completed_by' => $admin->id,
                'completed_at' => $transactionDate,
            ]);

            $totalAmount = 0;
            $itemCount = rand(3, 7); // Random 3-7 items per transaction

            // Select random items for this transaction
            $selectedItems = $items->random($itemCount);

            foreach ($selectedItems as $index => $item) {
                $quantity = rand(5, 50);
                $purchasePrice = $item->last_purchase_price ?: rand(50000, 5000000);

                $detail = StockInDetail::create([
                    'stock_in_id' => $stockIn->id,
                    'item_id' => $item->id,
                    'quantity' => $quantity,
                    'purchase_price' => $purchasePrice,
                    'notes' => "Item #" . ($index + 1),
                ]);

                $totalAmount += $detail->subtotal;

                // Update item stock
                $item->increment('current_stock', $quantity);
                $item->update(['last_purchase_price' => $purchasePrice]);
            }

            $stockIn->update(['total_amount' => $totalAmount]);
        }

        $this->command->info('✓ Stock In transactions created: 10');
    }
}
