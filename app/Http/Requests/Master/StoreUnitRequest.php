<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUnitRequest extends FormRequest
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
                Rule::unique('units')->whereNull('deleted_at'),
            ],
            'abbreviation' => [
                'required',
                'string',
                'max:20',
                Rule::unique('units')->whereNull('deleted_at'),
            ],
            'is_active' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama satuan wajib diisi',
            'name.unique' => 'Satuan dengan nama ini sudah ada',
            'abbreviation.required' => 'Singkatan satuan wajib diisi',
            'abbreviation.unique' => 'Singkatan satuan sudah digunakan',
        ];
    }
}
