<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class StockInDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'stock_in_id', 'item_id', 'quantity', 'purchase_price', 'notes'
    ];

    protected $casts = [
        'purchase_price' => 'decimal:2',
        'subtotal' => 'decimal:2',
    ];

    protected $appends = ['subtotal'];

    // Relations
    public function stockIn()
    {
        return $this->belongsTo(StockIn::class);
    }

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    // Accessor for subtotal (calculated)
    public function getSubtotalAttribute()
    {
        return $this->quantity * $this->purchase_price;
    }
}
