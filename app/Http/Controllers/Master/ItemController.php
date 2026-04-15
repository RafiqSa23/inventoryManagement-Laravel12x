<?php

namespace App\Http\Controllers\Master;

use App\Models\Item;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Category;
use App\Models\Unit;
use App\Http\Controllers\Controller;
use App\Http\Requests\Master\StoreItemRequest;
use App\Http\Requests\Master\UpdateItemRequest;
use Illuminate\Support\Facades\Auth;

class ItemController extends Controller
{
    public function index(Request $request)
    {
        $query = Item::with(['category:id,name', 'unit:id,name,abbreviation'])
            ->when($request->search, function ($q) use ($request) {
                $q->where('code', 'like', '%' . $request->search . '%')
                  ->orWhere('name', 'like', '%' . $request->search . '%');
            })
            ->when($request->category_id, function ($q) use ($request) {
                $q->where('category_id', $request->category_id);
            })
            ->when($request->status, function ($q) use ($request) {
                $q->where('is_active', $request->status === 'active');
            })
            ->when($request->stock_status, function ($q) use ($request) {
                if ($request->stock_status === 'low') {
                    $q->lowStock();
                } elseif ($request->stock_status === 'warning') {
                    $q->warningStock();
                }
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        $categories = Category::active()->get(['id', 'name']);

        return Inertia::render('Master/Items/Index', [
            'items' => $query,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category_id', 'status', 'stock_status']),
        ]);
    }

    public function create()
    {
        $categories = Category::active()->get(['id', 'name']);
        $units = Unit::active()->get(['id', 'name', 'abbreviation']);
        
        return Inertia::render('Master/Items/Create', [
            'categories' => $categories,
            'units' => $units,
        ]);
    }

    public function store(StoreItemRequest $request)
    {
        $code = 'BRG-' . str_pad(Item::count() + 1, 6, '0', STR_PAD_LEFT);

        Item::create([
            'code' => $code,
            'name' => $request->name,
            'category_id' => $request->category_id,
            'unit_id' => $request->unit_id,
            'description' => $request->description,
            'minimum_stock' => $request->minimum_stock,
            'selling_price' => $request->selling_price,
            'is_active' => $request->boolean('is_active'),
            'created_by' => Auth::id(),
        ]);

        return redirect()->route('items.index')
            ->with('success', 'Barang berhasil ditambahkan');
    }

    public function edit(Item $item)
    {
        $categories = Category::active()->get(['id', 'name']);
        $units = Unit::active()->get(['id', 'name', 'abbreviation']);
        
        $item->load(['category', 'unit']);
        
        return Inertia::render('Master/Items/Edit', [
            'item' => $item,
            'categories' => $categories,
            'units' => $units,
        ]);
    }

    public function update(UpdateItemRequest $request, Item $item)
    {
        $item->update([
            'name' => $request->name,
            'category_id' => $request->category_id,
            'unit_id' => $request->unit_id,
            'description' => $request->description,
            'minimum_stock' => $request->minimum_stock,
            'selling_price' => $request->selling_price,
            'is_active' => $request->boolean('is_active'),
            'updated_by' => Auth::id(),
        ]);

        return redirect()->route('items.index')
            ->with('success', 'Barang berhasil diupdate');
    }

    public function destroy(Item $item)
    {
        $item->delete();
        return redirect()->route('items.index')
            ->with('success', 'Barang berhasil dihapus');
    }
}
