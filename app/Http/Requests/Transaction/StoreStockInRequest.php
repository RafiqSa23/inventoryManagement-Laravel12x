<?php

namespace App\Http\Requests\Transaction;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStockInRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; 
    }

   
    public function rules(): array
    {
        return [
            'transaction_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],
            'supplier_id' => [
                'nullable',
                'integer',
                'exists:suppliers,id',
            ],
            'transaction_type' => [
                'required',
                'string',
                Rule::in(['purchase', 'return', 'adjustment', 'other']),
            ],
            'notes' => 'nullable|string|max:1000',
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.item_id' => [
                'required',
                'integer',
                'exists:items,id',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
                'max:1000000',
            ],
            'items.*.purchase_price' => [
                'required',
                'numeric',
                'min:0',
                'max:999999999.99',
            ],
            'items.*.notes' => 'nullable|string|max:500',
        ];
    }

 
    public function messages(): array
    {
        return [
            'transaction_date.required' => 'Tanggal transaksi wajib diisi',
            'transaction_date.date' => 'Format tanggal tidak valid',
            'transaction_date.before_or_equal' => 'Tanggal transaksi tidak boleh di masa depan',
            'supplier_id.exists' => 'Supplier tidak valid',
            'transaction_type.required' => 'Tipe transaksi wajib dipilih',
            'transaction_type.in' => 'Tipe transaksi tidak valid',
            'notes.max' => 'Catatan maksimal 1000 karakter',
            'items.required' => 'Minimal harus ada 1 item',
            'items.array' => 'Items harus berupa array',
            'items.min' => 'Minimal harus ada 1 item',
            'items.*.item_id.required' => 'Barang wajib dipilih',
            'items.*.item_id.exists' => 'Barang tidak valid',
            'items.*.quantity.required' => 'Jumlah wajib diisi',
            'items.*.quantity.integer' => 'Jumlah harus angka',
            'items.*.quantity.min' => 'Jumlah minimal 1',
            'items.*.quantity.max' => 'Jumlah maksimal 1.000.000',
            'items.*.purchase_price.required' => 'Harga beli wajib diisi',
            'items.*.purchase_price.numeric' => 'Harga beli harus angka',
            'items.*.purchase_price.min' => 'Harga beli tidak boleh negatif',
            'items.*.purchase_price.max' => 'Harga beli terlalu tinggi',
            'items.*.notes.max' => 'Catatan item maksimal 500 karakter',
        ];
    }

    
    protected function prepareForValidation(): void
    {
        $this->merge([
            'transaction_date' => $this->date('transaction_date'),
        ]);
    }
}
