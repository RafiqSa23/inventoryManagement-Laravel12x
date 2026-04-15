<?php

namespace App\Http\Controllers\Transaction;

use App\Models\StockIn;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Models\Item;  // TAMBAHKAN INI
use Inertia\Inertia;
use App\Http\Requests\Transaction\StoreStockInRequest;
use App\Http\Requests\Transaction\UpdateStockInRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class StockInController extends Controller
{
    public function index(Request $request)
    {
        $query = StockIn::with(['supplier:id,company_name', 'createdBy:id,name'])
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

        return Inertia::render('Transactions/StockIn/Index', [
            'stockIns' => $query,
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to']),
        ]);
    }

    public function create()
    {
        // Ambil semua supplier yang aktif
        $suppliers = Supplier::active()->get(['id', 'code', 'company_name']);
        
        // TAMBAHKAN: Ambil semua items yang aktif beserta unitnya
        $items = Item::active()
            ->with('unit:id,name,abbreviation')
            ->get(['id', 'code', 'name', 'current_stock', 'unit_id']);
        
        // Debug: cek apakah items ada (opsional, hapus setelah jadi)
        //Log::info('Items count for create: ' . $items->count());
        
        return Inertia::render('Transactions/StockIn/Create', [
            'suppliers' => $suppliers,
            'items' => $items, 
        ]);
    }

    public function store(StoreStockInRequest $request)
    {
        DB::beginTransaction();
        
        try {
            $transactionNumber = $this->generateTransactionNumber();
            
            $stockIn = StockIn::create([
                'transaction_number' => $transactionNumber,
                'transaction_date' => $request->transaction_date,
                'supplier_id' => $request->supplier_id,
                'transaction_type' => $request->transaction_type,
                'status' => 'draft',
                'notes' => $request->notes,
                'created_by' => Auth::id(),
            ]);

            $totalAmount = 0;
            
            foreach ($request->items as $itemData) {
                $detail = $stockIn->details()->create([
                    'item_id' => $itemData['item_id'],
                    'quantity' => $itemData['quantity'],
                    'purchase_price' => $itemData['purchase_price'],
                    'notes' => $itemData['notes'] ?? null,
                ]);
                
                $totalAmount += $detail->subtotal;
            }
            
            $stockIn->update(['total_amount' => $totalAmount]);
            
            DB::commit();
            
            return redirect()->route('stock-in.index', $stockIn)
                ->with('success', 'Transaksi barang masuk berhasil dibuat');
                
        } catch (\Exception $e) {
            DB::rollback();
            throw $e;
        }
    }

    public function show(StockIn $stockIn)
    {
        $stockIn->load([
            'supplier:id,code,company_name',
            'details' => function ($q) {
                $q->with('item:id,code,name,category_id,unit_id,current_stock');
            },
            'createdBy:id,name',
            'completedBy:id,name'
        ]);
        
        return Inertia::render('Transactions/StockIn/Show', compact('stockIn'));
    }

    public function edit(StockIn $stockIn)
    {
        if ($stockIn->status !== 'draft') {
            return redirect()->route('stock-in.show', $stockIn)
                ->with('error', 'Tidak dapat mengedit transaksi yang sudah completed');
        }
        
        $stockIn->load(['supplier:id,code,company_name', 'details.item']);
        $suppliers = Supplier::active()->get(['id', 'code', 'company_name']);
        
        // TAMBAHKAN: Ambil items untuk edit juga
        $items = Item::active()
            ->with('unit:id,name,abbreviation')
            ->get(['id', 'code', 'name', 'current_stock', 'unit_id']);
        
        return Inertia::render('Transactions/StockIn/Edit', [
            'stockIn' => $stockIn,
            'suppliers' => $suppliers,
            'items' => $items,  // TAMBAHKAN INI
        ]);
    }
    
    public function update(UpdateStockInRequest $request, StockIn $stockIn)
    {
        if ($stockIn->status !== 'draft') {
            return redirect()->route('stock-in.show', $stockIn)
                ->with('error', 'Tidak dapat mengedit transaksi yang sudah completed');
        }
        
        DB::beginTransaction();
        
        try {
            $stockIn->update([
                'transaction_date' => $request->transaction_date,
                'supplier_id' => $request->supplier_id,
                'transaction_type' => $request->transaction_type,
                'notes' => $request->notes,
            ]);
            
            // Delete old details
            $stockIn->details()->delete();
            
            // Create new details
            $totalAmount = 0;
            
            foreach ($request->items as $itemData) {
                $detail = $stockIn->details()->create([
                    'item_id' => $itemData['item_id'],
                    'quantity' => $itemData['quantity'],
                    'purchase_price' => $itemData['purchase_price'],
                    'notes' => $itemData['notes'] ?? null,
                ]);
                
                $totalAmount += $detail->subtotal;
            }
            
            $stockIn->update(['total_amount' => $totalAmount]);
            
            DB::commit();
            
            return redirect()->route('stock-in.show', $stockIn)
                ->with('success', 'Transaksi berhasil diupdate');
                
        } catch (\Exception $e) {
            DB::rollback();
            throw $e;
        }
    }

    public function destroy(StockIn $stockIn)
    {
        if ($stockIn->status === 'completed') {
            return redirect()->route('stock-in.index')
                ->with('error', 'Tidak dapat menghapus transaksi yang sudah completed');
        }
        
        $stockIn->delete();
        
        return redirect()->route('stock-in.index')
            ->with('success', 'Transaksi berhasil dihapus');
    }

    public function complete(StockIn $stockIn)
    {
        if ($stockIn->status !== 'draft') {
            return redirect()->route('stock-in.show', $stockIn)
                ->with('error', 'Transaksi sudah diproses');
        }
        
        DB::beginTransaction();
        
        try {
            $stockIn->update([
                'status' => 'completed',
                'completed_by' => Auth::id(),
                'completed_at' => now(),
            ]);
            
            // Update stock and create movements
            foreach ($stockIn->details as $detail) {
                $item = $detail->item;
                
                $quantityBefore = $item->current_stock;
                $quantityChange = $detail->quantity;
                $quantityAfter = $quantityBefore + $quantityChange;
                
                // Update item stock
                $item->update([
                    'current_stock' => $quantityAfter,
                    'last_purchase_price' => $detail->purchase_price,
                ]);
                
                // Create stock movement
                \App\Models\StockMovement::create([
                    'item_id' => $item->id,
                    'transaction_date' => $stockIn->transaction_date,
                    'transaction_type' => 'stock_in',
                    'reference_number' => $stockIn->transaction_number,
                    'reference_id' => $stockIn->id,
                    'reference_type' => 'stock_in',
                    'quantity_before' => $quantityBefore,
                    'quantity_change' => $quantityChange,
                    'quantity_after' => $quantityAfter,
                    'notes' => "Barang masuk: {$stockIn->transaction_number}",
                    'created_by' => Auth::id(),
                ]);
            }
            
            DB::commit();
            
            return redirect()->route('stock-in.show', $stockIn)
                ->with('success', 'Transaksi berhasil di-completed');
                
        } catch (\Exception $e) {
            DB::rollback();
            throw $e;
        }
    }

    public function cancel(StockIn $stockIn)
    {
        if ($stockIn->status === 'completed') {
            return redirect()->route('stock-in.show', $stockIn)
                ->with('error', 'Tidak dapat membatalkan transaksi yang sudah completed');
        }
        
        $stockIn->update(['status' => 'cancelled']);
        
        return redirect()->route('stock-in.show', $stockIn)
            ->with('success', 'Transaksi berhasil dibatalkan');
    }

    private function generateTransactionNumber()
    {
        $date = now()->format('Ymd');
        $lastTransaction = StockIn::whereDate('created_at', today())
            ->orderBy('id', 'desc')
            ->first();
            
        $sequence = $lastTransaction ? (intval(substr($lastTransaction->transaction_number, -5)) + 1) : 1;
        
        return 'IN-' . $date . '-' . str_pad($sequence, 5, '0', STR_PAD_LEFT);
    }
}