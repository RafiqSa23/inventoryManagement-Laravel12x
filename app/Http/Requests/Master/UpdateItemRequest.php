<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $item = $this->route('item');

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
            'minimum_stock' => [
                'required',
                'integer',
                'min:0',
                'max:1000000',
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
            'name.required' => 'Nama barang wajib diisi',
            'category_id.required' => 'Kategori wajib dipilih',
            'category_id.exists' => 'Kategori tidak valid',
            'unit_id.required' => 'Satuan wajib dipilih',
            'unit_id.exists' => 'Satuan tidak valid',
            'minimum_stock.required' => 'Stok minimum wajib diisi',
            'minimum_stock.min' => 'Stok minimum tidak boleh negatif',
            'selling_price.required' => 'Harga jual wajib diisi',
            'selling_price.min' => 'Harga jual tidak boleh negatif',
        ];
    }
}
