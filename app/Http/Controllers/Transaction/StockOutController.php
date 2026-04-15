<?php

namespace App\Http\Controllers\Transaction;

use App\Models\StockOut;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use Inertia\Inertia;
use App\Http\Requests\Transaction\StoreStockOutRequest;
use App\Http\Requests\Transaction\UpdateStockOutRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use App\Models\Item;

class StockOutController extends Controller
{
    public function index(Request $request)
    {
        $query = StockOut::with(['customer:id,name', 'createdBy:id,name'])
            ->when($request->search, function ($q) use ($request) {
                $q->where('transaction_number', 'like', '%' . $request->search . '%');
            })
            ->when($request->status, function ($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->date_from, function ($q) use ($request) {
                $q->whereDate('transaction_date', '>=', $request->date_from);
            })
            ->when($request->date_to, function ($q) use ($request) {
                $q->whereDate('transaction_date', '<=', $request->date_to);
            })
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Transactions/StockOut/Index', [
            'stockOuts' => $query,
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to']),
        ]);
    }

    public function create()
    {
        $customers = Customer::active()->get(['id', 'code', 'name']);
        $items = Item::active()->with('unit:id,name,abbreviation')
            ->get(['id', 'code', 'name', 'current_stock', 'unit_id']);
        
        return Inertia::render('Transactions/StockOut/Create', [
            'customers' => $customers,
            'items' => $items,
        ]);
    }

    public function store(StoreStockOutRequest $request)
    {
        DB::beginTransaction();
        
        try {
            $transactionNumber = $this->generateTransactionNumber();
            
            $stockOut = StockOut::create([
                'transaction_number' => $transactionNumber,
                'transaction_date' => $request->transaction_date,
                'customer_id' => $request->customer_id,
                'transaction_type' => $request->transaction_type,
                'status' => 'draft',
                'notes' => $request->notes,
                'created_by' => Auth::id(),
            ]);

            $totalAmount = 0;
            
            foreach ($request->items as $itemData) {
                $detail = $stockOut->details()->create([
                    'item_id' => $itemData['item_id'],
                    'quantity' => $itemData['quantity'],
                    'selling_price' => $itemData['selling_price'],
                    'notes' => $itemData['notes'] ?? null,
                ]);
                
                $totalAmount += $detail->subtotal;
            }
            
            $stockOut->update(['total_amount' => $totalAmount]);
            
            DB::commit();
            
            return redirect()->route('stock-out.index', $stockOut)
                ->with('success', 'Transaksi barang keluar berhasil dibuat');
                
        } catch (\Exception $e) {
            DB::rollback();
            throw $e;
        }
    }

    public function show(StockOut $stockOut)
    {
        $stockOut->load([
            'customer:id,code,name',
            'details' => function ($q) {
                $q->with('item:id,code,name,category_id,unit_id,current_stock');
            },
            'createdBy:id,name',
            'completedBy:id,name'
        ]);
        
        return Inertia::render('Transactions/StockOut/Show', compact('stockOut'));
    }

    public function edit(StockOut $stockOut)
    {
        if ($stockOut->status !== 'draft') {
            return redirect()->route('stock-out.show', $stockOut)
                ->with('error', 'Tidak dapat mengedit transaksi yang sudah completed');
        }
        
        $stockOut->load(['customer:id,code,name', 'details.item']);
        $customers = Customer::active()->get(['id', 'code', 'name']);
        
        return Inertia::render('Transactions/StockOut/Edit', [
            'stockOut' => $stockOut,
            'customers' => $customers,
        ]);
    }

    public function update(UpdateStockOutRequest $request, StockOut $stockOut)
    {
        if ($stockOut->status !== 'draft') {
            return redirect()->route('stock-out.show', $stockOut)
                ->with('error', 'Tidak dapat mengedit transaksi yang sudah completed');
        }
        
        DB::beginTransaction();
        
        try {
            $stockOut->update([
                'transaction_date' => $request->transaction_date,
                'customer_id' => $request->customer_id,
                'transaction_type' => $request->transaction_type,
                'notes' => $request->notes,
            ]);
            
            // Delete old details
            $stockOut->details()->delete();
            
            // Create new details
            $totalAmount = 0;
            
            foreach ($request->items as $itemData) {
                $detail = $stockOut->details()->create([
                    'item_id' => $itemData['item_id'],
                    'quantity' => $itemData['quantity'],
                    'selling_price' => $itemData['selling_price'],
                    'notes' => $itemData['notes'] ?? null,
                ]);
                
                $totalAmount += $detail->subtotal;
            }
            
            $stockOut->update(['total_amount' => $totalAmount]);
            
            DB::commit();
            
            return redirect()->route('stock-out.show', $stockOut)
                ->with('success', 'Transaksi berhasil diupdate');
                
        } catch (\Exception $e) {
            DB::rollback();
            throw $e;
        }
    }

    public function destroy(StockOut $stockOut)
    {
        if ($stockOut->status === 'completed') {
            return redirect()->route('stock-out.index')
                ->with('error', 'Tidak dapat menghapus transaksi yang sudah completed');
        }
        
        $stockOut->delete();
        
        return redirect()->route('stock-out.index')
            ->with('success', 'Transaksi berhasil dihapus');
    }

    public function complete(StockOut $stockOut)
    {
        if ($stockOut->status !== 'draft') {
            return redirect()->route('stock-out.show', $stockOut)
                ->with('error', 'Transaksi sudah diproses');
        }
        
        DB::beginTransaction();
        
        try {
            $stockOut->update([
                'status' => 'completed',
                'completed_by' => Auth::id(),
                'completed_at' => now(),
            ]);
            
            // Update stock and create movements
            foreach ($stockOut->details as $detail) {
                $item = $detail->item;
                
                // Validate stock availability
                if ($item->current_stock < $detail->quantity) {
                    DB::rollback();
                    return redirect()->route('stock-out.show', $stockOut)
                        ->with('error', "Stok barang {$item->name} tidak mencukupi");
                }
                
                $quantityBefore = $item->current_stock;
                $quantityChange = -$detail->quantity; // Negative for stock out
                $quantityAfter = $quantityBefore + $quantityChange;
                
                // Update item stock
                $item->update([
                    'current_stock' => $quantityAfter,
                ]);
                
                // Create stock movement
                \App\Models\StockMovement::create([
                    'item_id' => $item->id,
                    'transaction_date' => $stockOut->transaction_date,
                    'transaction_type' => 'stock_out',
                    'reference_number' => $stockOut->transaction_number,
                    'reference_id' => $stockOut->id,
                    'reference_type' => 'stock_out',
                    'quantity_before' => $quantityBefore,
                    'quantity_change' => $quantityChange,
                    'quantity_after' => $quantityAfter,
                    'notes' => "Barang keluar: {$stockOut->transaction_number}",
                    'created_by' => Auth::id(),
                ]);
            }
            
            DB::commit();
            
            return redirect()->route('stock-out.show', $stockOut)
                ->with('success', 'Transaksi berhasil di-completed');
                
        } catch (\Exception $e) {
            DB::rollback();
            throw $e;
        }
    }

    public function cancel(StockOut $stockOut)
    {
        if ($stockOut->status === 'completed') {
            return redirect()->route('stock-out.show', $stockOut)
                ->with('error', 'Tidak dapat membatalkan transaksi yang sudah completed');
        }
        
        $stockOut->update(['status' => 'cancelled']);
        
        return redirect()->route('stock-out.show', $stockOut)
            ->with('success', 'Transaksi berhasil dibatalkan');
    }

    private function generateTransactionNumber()
    {
        $date = now()->format('Ymd');
        $lastTransaction = StockOut::whereDate('created_at', today())
            ->orderBy('id', 'desc')
            ->first();
            
        $sequence = $lastTransaction ? (intval(substr($lastTransaction->transaction_number, -5)) + 1) : 1;
        
        return 'OUT-' . $date . '-' . str_pad($sequence, 5, '0', STR_PAD_LEFT);
    }
}
