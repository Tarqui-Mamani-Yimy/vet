<?php

namespace App\Http\Requests;

use App\Enums\AdministrationRoute;
use App\Enums\Role;
use App\Models\Consultation;
use App\Models\Medication;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTreatmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === Role::Veterinario;
    }

    public function rules(): array
    {
        return [
            'medication_id' => ['nullable', 'integer', Rule::exists('medications', 'id')],
            'medication_name' => ['required_without:medication_id', 'nullable', 'string', 'max:255'],
            'dose_mg' => ['required', 'numeric', 'gt:0'],
            'dose_volume' => ['nullable', 'numeric', 'gt:0'],
            'route' => ['required', Rule::enum(AdministrationRoute::class)],
            'frequency' => ['required', 'string', 'max:255'],
            'duration_days' => ['required', 'integer', 'min:1', 'max:65535'],
            'instructions' => ['nullable', 'string', 'max:2000'],
            'allergy_confirmed' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [function ($validator): void {
            $consultation = $this->route('consultation');
            if ($consultation instanceof Consultation && $consultation->status->value !== 'abierta') {
                $validator->errors()->add('consultation', 'La consulta está cerrada; no se pueden agregar tratamientos.');
            }

            $medicationId = $this->input('medication_id');
            if ($medicationId && ! Medication::query()->whereKey($medicationId)->where('is_active', true)->exists()) {
                $validator->errors()->add('medication_id', 'El medicamento seleccionado está inactivo.');
            }
        }];
    }
}
