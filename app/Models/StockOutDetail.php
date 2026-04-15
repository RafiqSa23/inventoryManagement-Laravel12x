<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class StockOutDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'stock_out_id', 'item_id', 'quantity', 'selling_price', 'notes'
    ];

    protected $casts = [
        'selling_price' => 'decimal:2',
        'subtotal' => 'decimal:2',
    ];

    protected $appends = ['subtotal'];

    // Relations
    public function stockOut()
    {
        return $this->belongsTo(StockOut::class);
    }

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    // Accessor for subtotal (calculated)
    public function getSubtotalAttribute()
    {
        return $this->quantity * $this->selling_price;
    }
}
