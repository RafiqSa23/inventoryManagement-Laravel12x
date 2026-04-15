<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class StockOpnameDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'stock_opname_id', 'item_id', 'system_stock', 'physical_stock', 'notes'
    ];

    protected $casts = [
        'difference' => 'integer',
    ];

    protected $appends = ['difference'];

    // Relations
    public function stockOpname()
    {
        return $this->belongsTo(StockOpname::class);
    }

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    // Accessor for difference (calculated)
    public function getDifferenceAttribute()
    {
        return $this->physical_stock - $this->system_stock;
    }
}
