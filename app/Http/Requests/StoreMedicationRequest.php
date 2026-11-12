<?php

namespace App\Http\Requests;

use App\Enums\ConcentrationUnit;
use App\Enums\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreMedicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === Role::Administrador;
    }

    public function rules(): array
    {
        return [
            'active_ingredient' => ['required', 'string', 'max:255'],
            'commercial_name' => ['nullable', 'string', 'max:255'],
            'presentation' => ['required', 'string', 'max:255'],
            'concentration' => ['required', 'numeric', 'gt:0'],
            'concentration_unit' => ['required', Rule::enum(ConcentrationUnit::class)],
            'dose_min_mg_kg' => ['required', 'numeric', 'gt:0'],
            'dose_max_mg_kg' => ['required', 'numeric', 'gt:0', 'gte:dose_min_mg_kg'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            $minimum = $this->input('dose_min_mg_kg');
            $maximum = $this->input('dose_max_mg_kg');
            if (is_numeric($minimum) && is_numeric($maximum) && (float) $maximum < (float) $minimum) {
                $validator->errors()->add('dose_min_mg_kg', 'La dosis máxima debe ser mayor o igual a la dosis mínima.');
            }
        }];
    }
}
