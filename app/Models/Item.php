<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class Item extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'code', 'name', 'category_id', 'unit_id', 'description',
        'image_path', 'minimum_stock', 'current_stock',
        'last_purchase_price', 'selling_price', 'is_active',
        'created_by', 'updated_by'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'last_purchase_price' => 'decimal:2',
        'selling_price' => 'decimal:2',
    ];

    // Relations
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }

    public function stockIns()
    {
        return $this->hasManyThrough(
            StockIn::class,
            StockInDetail::class,
            'item_id',
            'id',
            'id',
            'stock_in_id'
        );
    }

    public function stockOuts()
    {
        return $this->hasManyThrough(
            StockOut::class,
            StockOutDetail::class,
            'item_id',
            'id',
            'id',
            'stock_out_id'
        );
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    // Accessors
    public function getStockStatusAttribute()
    {
        if ($this->current_stock < $this->minimum_stock) {
            return 'low';
        } elseif ($this->current_stock === $this->minimum_stock) {
            return 'warning';
        }
        return 'normal';
    }

    public function getStockValueAttribute()
    {
        return $this->current_stock * $this->last_purchase_price;
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeLowStock($query)
    {
        return $query->whereColumn('current_stock', '<', 'minimum_stock');
    }

    public function scopeWarningStock($query)
    {
        return $query->whereColumn('current_stock', '=', 'minimum_stock');
    }
}
