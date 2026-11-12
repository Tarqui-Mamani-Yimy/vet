<?php

namespace App\Http\Requests;

use App\Enums\ProductType;
use App\Enums\Role;
use App\Enums\Species;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVaccineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === Role::Administrador;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'laboratory' => ['required', 'string', 'max:255'],
            'product_type' => ['required', Rule::enum(ProductType::class)],
            'species' => ['required', 'array', 'min:1'],
            'species.*' => ['required', Rule::enum(Species::class)],
            'doses_count' => ['required', 'integer', 'min:1', 'max:65535'],
            'interval_days' => ['nullable', 'integer', 'min:1'],
            'requires_booster' => ['required', 'boolean'],
        ];
    }
}
