<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class StockMovement extends Model
{
    use HasFactory;

    protected $fillable = [
        'item_id', 'transaction_date', 'transaction_type',
        'reference_number', 'reference_id', 'reference_type',
        'quantity_before', 'quantity_change', 'quantity_after',
        'notes', 'created_by'
    ];

    protected $casts = [
        'transaction_date' => 'date',
    ];

    // Relations
    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Scopes
    public function scopeStockIn($query)
    {
        return $query->where('transaction_type', 'stock_in');
    }

    public function scopeStockOut($query)
    {
        return $query->where('transaction_type', 'stock_out');
    }
}
