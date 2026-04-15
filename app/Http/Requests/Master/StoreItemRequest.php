<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;

class StoreItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'category_id' => [
                'required',
                'integer',
                'exists:categories,id',
            ],
            'unit_id' => [
                'required',
                'integer',
                'exists:units,id',
            ],
            'description' => 'nullable|string|max:1000',
            'image_path' => 'nullable|string|max:500',
            'minimum_stock' => [
                'required',
                'integer',
                'min:0',
                'max:1000000',
            ],
            'current_stock' => [ 
                'nullable',
                'integer',
                'min:0',
                'max:1000000',
            ],
            'last_purchase_price' => [ 
                'nullable',
                'numeric',
                'min:0',
                'max:999999999.99',
            ],
            'selling_price' => [
                'required',
                'numeric',
                'min:0',
                'max:999999999.99',
            ],
            'is_active' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            // Name
            'name.required' => 'Nama barang wajib diisi',
            'name.string' => 'Nama barang harus berupa teks',
            'name.max' => 'Nama barang maksimal 255 karakter',
            
            // Category
            'category_id.required' => 'Kategori wajib dipilih',
            'category_id.integer' => 'Kategori tidak valid',
            'category_id.exists' => 'Kategori yang dipilih tidak ditemukan',
            
            // Unit
            'unit_id.required' => 'Satuan wajib dipilih',
            'unit_id.integer' => 'Satuan tidak valid',
            'unit_id.exists' => 'Satuan yang dipilih tidak ditemukan',
            
            // Description
            'description.string' => 'Deskripsi harus berupa teks',
            'description.max' => 'Deskripsi maksimal 1000 karakter',
            
            // Minimum Stock
            'minimum_stock.required' => 'Stok minimum wajib diisi',
            'minimum_stock.integer' => 'Stok minimum harus berupa angka',
            'minimum_stock.min' => 'Stok minimum tidak boleh negatif',
            'minimum_stock.max' => 'Stok minimum maksimal 1.000.000',
            
            // Current Stock
            'current_stock.integer' => 'Stok saat ini harus berupa angka',
            'current_stock.min' => 'Stok saat ini tidak boleh negatif',
            'current_stock.max' => 'Stok saat ini maksimal 1.000.000',
            
            // Last Purchase Price
            'last_purchase_price.numeric' => 'Harga beli terakhir harus berupa angka',
            'last_purchase_price.min' => 'Harga beli terakhir tidak boleh negatif',
            'last_purchase_price.max' => 'Harga beli terakhir terlalu tinggi',
            
            // Selling Price
            'selling_price.required' => 'Harga jual wajib diisi',
            'selling_price.numeric' => 'Harga jual harus berupa angka',
            'selling_price.min' => 'Harga jual tidak boleh negatif',
            'selling_price.max' => 'Harga jual terlalu tinggi',
            
            // Image
            'image_path.string' => 'Path gambar tidak valid',
            'image_path.max' => 'Path gambar terlalu panjang',
            
            // Active
            'is_active.boolean' => 'Status aktif tidak valid',
        ];
    }

    protected function prepareForValidation(): void
    {
        // Sanitize boolean values
        $this->merge([
            'is_active' => $this->boolean('is_active'),
            'minimum_stock' => $this->integer('minimum_stock'),
            'current_stock' => $this->integer('current_stock') ?? 0,
            'last_purchase_price' => $this->decimal('last_purchase_price', 2) ?? 0,
            'selling_price' => $this->decimal('selling_price', 2),
        ]);
    }
}
