<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\StockOut;
use App\Models\StockOutDetail;
use App\Models\Customer;
use App\Models\Item;
use App\Models\User;

class StockOutSeeder extends Seeder
{
    
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $customers = Customer::all();
        $items = Item::where('current_stock', '>', 0)->get();

        // Create 8 stock out transactions
        for ($i = 1; $i <= 8; $i++) {
            $transactionDate = now()->subDays(rand(1, 25));
            $transactionNumber = 'OUT-' . $transactionDate->format('Ymd') . '-' . str_pad($i, 5, '0', STR_PAD_LEFT);
            
            $customer = $customers->random();
            $transactionType = ['sales', 'internal_use', 'damaged', 'return'][rand(0, 3)];

            $stockOut = StockOut::create([
                'transaction_number' => $transactionNumber,
                'transaction_date' => $transactionDate,
                'customer_id' => $customer->id,
                'transaction_type' => $transactionType,
                'status' => 'completed',
                'notes' => "Penjualan barang #$i ke {$customer->name}",
                'total_amount' => 0,
                'created_by' => $admin->id,
                'completed_by' => $admin->id,
                'completed_at' => $transactionDate,
            ]);

            $totalAmount = 0;
            $itemCount = rand(2, 5); // Random 2-5 items per transaction

            // Select random items with available stock
            $availableItems = $items->filter(fn($item) => $item->current_stock > 0);
            if ($availableItems->count() < $itemCount) continue;

            $selectedItems = $availableItems->random($itemCount);

            foreach ($selectedItems as $index => $item) {
                $maxQuantity = min($item->current_stock, 20);
                $quantity = rand(1, $maxQuantity);
                $sellingPrice = $item->selling_price ?: rand(60000, 6000000);

                $detail = StockOutDetail::create([
                    'stock_out_id' => $stockOut->id,
                    'item_id' => $item->id,
                    'quantity' => $quantity,
                    'selling_price' => $sellingPrice,
                    'notes' => "Item #" . ($index + 1),
                ]);

                $totalAmount += $detail->subtotal;

                // Update item stock
                $item->decrement('current_stock', $quantity);
            }

            $stockOut->update(['total_amount' => $totalAmount]);
        }

        $this->command->info('✓ Stock Out transactions created: 8');
    }
}
